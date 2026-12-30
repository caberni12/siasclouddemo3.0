/* SiasCloud C13. Shared, in-memory filtering of records already loaded for the active company. */
(() => {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-CL').trim();
  const normalizeRut = value => normalize(value).replace(/[.\s-]/g,'').toUpperCase();
  const textMatch = (query, fields) => {
    const words=normalize(query).split(/\s+/).filter(Boolean);
    const haystack=normalize(fields.filter(x=>x!==null&&x!==undefined).join(' '));
    return words.every(word=>haystack.includes(word));
  };
  const rutMatch = (query, value) => !String(query??'').trim() || (Boolean(normalizeRut(query)) && normalizeRut(value).includes(normalizeRut(query)));
  function calendarDate(value) {
    const raw=String(value??'');
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const [y,m,d]=raw.split('-').map(Number),dt=new Date(raw+'T12:00:00Z');
      return y>0&&Number.isFinite(dt.getTime())&&dt.getUTCFullYear()===y&&dt.getUTCMonth()+1===m&&dt.getUTCDate()===d?raw:'';
    }
    // Account creation timestamps are shown and filtered in the user's local calendar.
    if (!/^\d{4}-\d{2}-\d{2}T/.test(raw) || !calendarDate(raw.slice(0,10))) return '';
    const dt=new Date(raw);if(!Number.isFinite(dt.getTime()))return '';
    return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
  }
  const validMonth = value => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value||'')) && Number(String(value).slice(0,4))>0;
  function rangeError(values, monthly=false) {
    const valid=monthly?validMonth:value=>Boolean(calendarDate(value));
    if ((values.from&&!valid(values.from))||(values.to&&!valid(values.to)))return monthly?'Introduce un período válido.':'Introduce una fecha válida.';
    return values.from&&values.to&&values.from>values.to?'“Desde” debe ser anterior o igual a “Hasta”.':'';
  }
  function inRange(value, values, monthly=false) {
    if(rangeError(values,monthly))return false;
    if(!values.from&&!values.to)return true;
    const key=monthly?(validMonth(value)?String(value):''):calendarDate(value);
    return Boolean(key)&&(!values.from||key>=values.from)&&(!values.to||key<=values.to);
  }
  function overlaps(start, end, values) {
    if(rangeError(values))return false;
    if(!values.from&&!values.to)return true;
    const first=calendarDate(start),last=end?calendarDate(end):'';
    return Boolean(first)&&(!end||Boolean(last))&&(!last||last>=first)&&(!values.from||!last||last>=values.from)&&(!values.to||first<=values.to);
  }
  function render({id,fields,values,note=''}) {
    return `<section id="${escape(id)}" class="sias-record-filters" aria-label="Buscador y filtros"><div class="sias-filter-heading"><strong>Buscar y filtrar</strong><button type="button" class="sias-filter-clear" data-filter-reset>Limpiar filtros</button></div><div class="sias-filter-grid">${fields.map(field=>{
      const value=values[field.key]??field.default??'',controlId=field.id||`${id}-${field.key}`;
      const common=`id="${escape(controlId)}" data-filter-key="${escape(field.key)}"`;
      const control=field.options?`<select ${common}>${field.options.map(([v,label])=>`<option value="${escape(v)}"${String(v)===String(value)?' selected':''}>${escape(label)}</option>`).join('')}</select>`:`<input ${common} type="${escape(field.type||'search')}" value="${escape(value)}" placeholder="${escape(field.placeholder||'')}" autocomplete="off"${field.type==='date'||field.type==='month'?'':' maxlength="180"'}>`;
      return `<label class="sias-filter-field" for="${escape(controlId)}"><span>${escape(field.label)}</span>${control}</label>`;
    }).join('')}</div><div class="sias-filter-footer"><span data-filter-count role="status" aria-live="polite"></span>${note?`<small>${escape(note)}</small>`:''}</div><p class="sias-filter-error" data-filter-error role="alert" hidden></p></section>`;
  }
  function feedback(container,{shown,total,noun='registros',error=''}) {
    const count=container?.querySelector('[data-filter-count]'),message=container?.querySelector('[data-filter-error]');
    if(count)count.textContent=`${Number(shown).toLocaleString('es-CL')} de ${Number(total).toLocaleString('es-CL')} ${noun} cargados`;
    if(message){message.textContent=error;message.hidden=!error;}
    for(const input of container?.querySelectorAll('[data-filter-key="from"],[data-filter-key="to"]')||[])input.setAttribute('aria-invalid',error?'true':'false');
  }
  function bind(container, values, onChange, defaults={}) {
    if(!container)return;
    const change=event=>{
      const input=event.target.closest('[data-filter-key]');if(!input||!container.contains(input))return;
      const key=input.dataset.filterKey;if(values[key]===input.value)return;
      values[key]=input.value;onChange();
    };
    container.addEventListener('input',change);container.addEventListener('change',change);
    container.addEventListener('click',event=>{
      if(!event.target.closest('[data-filter-reset]'))return;
      for(const key of Object.keys(values))delete values[key];Object.assign(values,defaults);
      for(const input of container.querySelectorAll('[data-filter-key]'))input.value=values[input.dataset.filterKey]??'';
      onChange();
    });
  }
  window.SiasRecordFilters=Object.freeze({normalize,normalizeRut,textMatch,rutMatch,calendarDate,validMonth,rangeError,inRange,overlaps,render,feedback,bind});
})();
