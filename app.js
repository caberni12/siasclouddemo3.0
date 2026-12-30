(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
  const idioma=()=>window.SiasIdioma;
  const nombreModulo=(v)=>idioma()?.modulo(v)||String(v??'');
  const nombrePermiso=(v)=>idioma()?.permiso(v)||String(v?.name||v?.code||'Permiso');
  const nombreRol=(v)=>idioma()?.rol(v)||String(v?.name||v?.code||'Rol');
  const estadoVisible=(v)=>idioma()?.estado(v)||String(v??'');
  const accionVisible=(v)=>idioma()?.accion(v)||String(v??'');
  const fmtDate = (v) => v ? new Date(v).toLocaleString("es-CL") : "—";
  function formData(form){ if(!form || String(form.tagName).toUpperCase()!=="FORM") throw new Error("Formulario inválido. Recarga la página con Ctrl + F5."); return new FormData(form); }

  function bindPasswordToggles(root=document){
    $$("[data-password-toggle]",root).forEach(btn=>{
      if(btn.dataset.bound==="1") return;
      btn.dataset.bound="1";
      btn.addEventListener("click",()=>{
        const input=document.querySelector(btn.dataset.passwordToggle);
        if(!input) return;
        const showing=input.type==="text";
        input.type=showing?"password":"text";
        btn.classList.toggle("showing",!showing);
        btn.setAttribute("aria-label",showing?"Mostrar contraseña":"Ocultar contraseña");
        btn.innerHTML=showing
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A11 11 0 0 1 12 6c6.5 0 10 6 10 6a18 18 0 0 1-3 3.8M6.6 6.6C3.6 8.5 2 12 2 12s3.5 6 10 6c1.8 0 3.4-.5 4.8-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
      });
    });
  }
  function hideErpSplash(){
    window.SiasSplash.finishBoot();
  }

  const ICONS={
    dashboard:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>',
    products:'<svg viewBox="0 0 24 24"><path d="m12 3 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4"/><path d="m4 17 8 4 8-4"/></svg>',
    inventory:'<svg viewBox="0 0 24 24"><path d="M4 7h16v14H4z"/><path d="M8 7V3h8v4"/><path d="M8 12h8"/></svg>',
    customers:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.8"/><path d="M17 15a5 5 0 0 1 3.5 4"/></svg>',
    sales:'<svg viewBox="0 0 24 24"><path d="M4 19V9"/><path d="M10 19V5"/><path d="M16 19v-7"/><path d="M22 19H2"/></svg>',
    purchases:'<svg viewBox="0 0 24 24"><path d="M6 6h15l-2 8H8L6 3H3"/><circle cx="9" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></svg>',
    wholesale:'<svg viewBox="0 0 24 24"><path d="M3 10h18"/><path d="M5 10V7l2-3h10l2 3v3"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>',
    reports:'<svg viewBox="0 0 24 24"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
    billing:'<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
    companies:'<svg viewBox="0 0 24 24"><path d="M4 21V5h10v16"/><path d="M14 9h6v12"/><path d="M8 9h2M8 13h2M8 17h2M17 13h1M17 17h1"/></svg>',
    users:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    security:'<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 2.8 8.4 7 10 4.2-1.6 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    modules:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/></svg>',
    sii:'<svg viewBox="0 0 24 24"><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></svg>',
    notifications:'<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
    audit:'<svg viewBox="0 0 24 24"><path d="M12 8v5l3 2"/><circle cx="12" cy="12" r="9"/><path d="M3 4v5h5"/></svg>',
    settings:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9.6v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3V9.6h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.1A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.3.1.0.7.6 1 .3.3.7.4 1.1.4h.1v4h-.1a1.7 1.7 0 0 0-1.7.6Z"/></svg>'
  };
  function icon(name){return ICONS[name]||ICONS.dashboard;}
  function friendlyValue(v){
    if(v===null||v===undefined||v==='') return '<span class="muted">Sin configurar</span>';
    if(typeof v==='boolean') return `<span class="badge ${v?'ok':'off'}">${v?'Activado':'Desactivado'}</span>`;
    if(typeof v==='string'||typeof v==='number') return `<span class="setting-value">${esc(v)}</span>`;
    if(Array.isArray(v)) return v.length?`<div class="value-chips">${v.slice(0,6).map(x=>`<span>${esc(typeof x==='object'?'Elemento':x)}</span>`).join('')}${v.length>6?`<span>+${v.length-6}</span>`:''}</div>`:'<span class="muted">Sin elementos</span>';
    if(typeof v==='object'){const entries=Object.entries(v).slice(0,5);return entries.length?`<div class="value-summary">${entries.map(([k,val])=>`<span><b>${esc(k.replace(/_/g,' '))}</b>${esc(typeof val==='object'?'Configurado':String(val))}</span>`).join('')}</div>`:'<span class="muted">Sin configurar</span>';}
    return `<span class="setting-value">${esc(String(v))}</span>`;
  }
  function settingSignature(x){ return `${String(x?.module||'').toUpperCase()}:${String(x?.key||'')}`; }
  function settingName(x){
    const sig=settingSignature(x);
    return ({'BRANDING:theme':'Apariencia del sistema','SECURITY:session':'Seguridad de sesión','SYSTEM:locale':'Región e idioma'})[sig] || `${x.module} · ${x.key}`;
  }
  function themeSwatch(label,color){return `<span class="theme-chip"><i style="background:${esc(color)}"></i>${esc(label)}</span>`;}
  function settingPreview(x){
    const v=x?.value||{}, sig=settingSignature(x);
    if(sig==='BRANDING:theme') return `<div class="theme-preview-list">${themeSwatch('Principal',v.primary||'#2563EB')}${themeSwatch('Menú',v.secondary||'#0B1830')}${themeSwatch('Fondo',v.background||'#F5F7FB')}${themeSwatch('Texto botón',v.button_text||'#FFFFFF')}</div>`;
    if(sig==='SECURITY:session') return `<div class="value-summary"><span><b>Duración</b>${esc(v.minutes??480)} min</span><span><b>Bloqueo</b>${esc(v.lock_minutes??15)} min</span><span><b>Intentos</b>${esc(v.max_failed_attempts??5)}</span><span><b>Autenticación</b>Sesión SiasCloud</span></div>`;
    if(sig==='SYSTEM:locale') return `<div class="value-summary"><span><b>País</b>${esc(v.country||'CL')}</span><span><b>Moneda</b>${esc(v.currency||'CLP')}</span><span><b>Idioma</b>${esc(v.language||'es-CL')}</span><span><b>Zona horaria</b>${esc(v.timezone||'America/Santiago')}</span></div>`;
    return friendlyValue(v);
  }
  function shadeColor(hex,percent){
    const h=String(hex||'').replace('#',''); if(!/^[0-9a-f]{6}$/i.test(h)) return hex;
    const n=parseInt(h,16), amt=Math.round(2.55*percent), r=Math.max(0,Math.min(255,(n>>16)+amt)), g=Math.max(0,Math.min(255,((n>>8)&255)+amt)), b=Math.max(0,Math.min(255,(n&255)+amt));
    return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1).toUpperCase();
  }
  function applyTheme(value={}){
    const root=document.documentElement, primary=value.primary||'#2563EB', secondary=value.secondary||'#0B1830', background=value.background||'#F5F7FB', buttonText=value.button_text||'#FFFFFF';
    root.style.setProperty('--primary',primary); root.style.setProperty('--primary-hover',shadeColor(primary,-12)); root.style.setProperty('--primary-soft',shadeColor(primary,43));
    root.style.setProperty('--sidebar',secondary); root.style.setProperty('--sidebar-2',shadeColor(secondary,6)); root.style.setProperty('--bg',background); root.style.setProperty('--button-text',buttonText);
    localStorage.setItem('sias_theme_cache',JSON.stringify({primary,secondary,background,button_text:buttonText}));
  }
  function applyCachedTheme(){try{const v=JSON.parse(localStorage.getItem('sias_theme_cache')||'{}');if(v&&Object.keys(v).length)applyTheme(v)}catch{}}
  applyCachedTheme();
  async function loadThemeSettings(){
    if(!can('SETTINGS_VIEW')) return;
    try{const r=await call('settings.list');const row=(r.rows||[]).find(x=>settingSignature(x)==='BRANDING:theme');if(row?.value)applyTheme(row.value)}catch{}
  }

  const cfg = window.SIASCLOUD_CONFIG || {};
  if(cfg.fixedConnection && cfg.functionsBaseUrl) localStorage.removeItem("sias_functions_url");
  const state = { token: sessionStorage.getItem("sias_token") || "", me:null, route:"dashboard", moduleRoute:null, branchScope:null, viewRevision:0, cache:{}, notificationTimer:null, notificationKnown:null, notificationBusy:false };

  const desktopClock=new Intl.DateTimeFormat('es-CL',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  let installedRelease = {
    version: String(cfg.releaseVersion || '3.3.0.30.9'),
    build: String(cfg.releaseBuild || '')
  };
  function applyInstalledRelease() {
    const label = document.getElementById('siasReleaseVersion');
    if (label) label.textContent = String(cfg.releaseLabel || "B28.16 · Facturacion.cl");
    updateDesktopTitle();
  }
  async function loadInstalledRelease() {
    try {
      const response = await fetch(new URL('sias-build.json', document.baseURI), {cache:'no-store'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!/^\d+(?:\.\d+){2,6}$/.test(String(data?.release_version || data?.version || ''))) {
        throw new Error('Version de paquete invalida');
      }
      installedRelease = { version: String(data.release_version || data.version), build: String(data.build || '') };
    } catch (error) {
      console.warn('[SiasCloud] Metadatos de version no disponibles:', error?.message || error);
    }
    applyInstalledRelease();
  }
  let connectionState='checking',probeActive=false;
  function updateDesktopTitle(){
    const pill=document.querySelector('.status-pill');
    if(pill){pill.classList.toggle('is-offline',connectionState==='offline');pill.classList.toggle('is-checking',connectionState==='checking');pill.innerHTML=`<i class="status-dot"></i> ${connectionState==='online'?'Conectado':connectionState==='offline'?'Sin conexión':'Comprobando'}`;}
    if(!window.SiasDesktop?.isDesktop)return;
    const company=(state.me?.companies||[]).find(c=>c.id===state.me?.companyId);
    const companyName=String(company?.trade_name||company?.legal_name||'').replace(/\s+/g,' ').trim();
    const userName=String(state.me?.user?.full_name||state.me?.user?.email||'').replace(/\s+/g,' ').trim();
    const led=connectionState==='online'?'🟢':connectionState==='offline'?'🔴':'🟡';
    const pieces=[`SiasCloud ERP ${cfg.releaseLabel || installedRelease.version}`,led,desktopClock.format(new Date()).replace(',','')];
    if(userName)pieces.push(userName.slice(0,32));
    if(companyName&&window.innerWidth>=1040)pieces.push(companyName.slice(0,39));
    const branch=(state.me?.branches||[]).find(x=>x.id===state.me?.branchId);
    if(state.me?.branchesEnabled)pieces.push(state.branchScope==='ALL'?'Sucursales: Todas':(branch?'Sucursal: '+branch.name:'Sin sucursal'));
    const title=pieces.join('  |  ');if(document.title!==title)document.title=title;
  }
  async function probeConnection(){
    if(probeActive)return;
    if(navigator.onLine===false){connectionState='offline';updateDesktopTitle();return;}
    probeActive=true;
    const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),7000);
    try{
      const response=await fetch(endpoint(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scope:'system',action:'status',payload:{}}),cache:'no-store',signal:ctrl.signal});
      const result=await response.json();connectionState=response.ok&&result?.ok===true?'online':'offline';
    }catch{connectionState='offline';}finally{clearTimeout(timeout);probeActive=false;updateDesktopTitle();}
  }
  applyInstalledRelease();
  loadInstalledRelease();
  setInterval(updateDesktopTitle,1000);
  setInterval(probeConnection,20000);
  window.addEventListener('online',probeConnection);
  window.addEventListener('offline',()=>{connectionState='offline';updateDesktopTitle();});
  window.addEventListener('pageshow',()=>{updateDesktopTitle();probeConnection();});
  window.addEventListener('resize',updateDesktopTitle);
  probeConnection();

  const viewStamp=()=>({revision:state.viewRevision,route:state.route,company:state.me?.companyId,token:state.token});
  const sameView=s=>s.revision===state.viewRevision&&s.route===state.route&&s.company===state.me?.companyId&&s.token===state.token;


  const DRAFT_PREFIX="sias_draft_v2";
  const DRAFT_MAX_AGE=14*24*60*60*1000;
  const draftScope=()=>`${state.me?.companyId||"none"}:${state.me?.user?.id||"anon"}`;
  function draftKey(kind,id=""){return `${DRAFT_PREFIX}:${draftScope()}:${String(kind||"general")}:${String(id||"default")}`;}
  function saveDraft(key,data){if(!key||!state.me)return;try{localStorage.setItem(key,JSON.stringify({saved_at:Date.now(),route:state.route,data}))}catch{}}
  function loadDraft(key){if(!key)return null;try{const raw=localStorage.getItem(key);if(!raw)return null;const box=JSON.parse(raw);if(!box||Date.now()-Number(box.saved_at||0)>DRAFT_MAX_AGE){localStorage.removeItem(key);return null;}return box.data??null;}catch{return null;}}
  function clearDraft(key){if(key)try{localStorage.removeItem(key)}catch{}}
  function isSensitiveControl(el){
    if(!el||!el.name||el.disabled)return true;
    const type=String(el.type||"").toLowerCase(),auto=String(el.autocomplete||"").toLowerCase(),name=String(el.name||"").toLowerCase();
    return type==="password"||type==="file"||auto.includes("password")||/(password|clave|secret|token|credential|api[_-]?key|^confirm_|^accept_|^confirmation$|^understandall$|^testconfirmed$|acknowledge|approval)/.test(name);
  }
  function serializeFormDraft(form){
    const out={},controls=[...form.elements];
    controls.forEach(el=>{
      if(isSensitiveControl(el))return;
      const type=String(el.type||"").toLowerCase(),same=controls.filter(x=>x.name===el.name&&!isSensitiveControl(x));
      if(type==="radio"){if(el.checked)out[el.name]={type:"radio",value:el.value};return;}
      if(type==="checkbox"&&same.length>1){if(!out[el.name])out[el.name]={type:"checkbox-group",value:[]};if(el.checked)out[el.name].value.push(el.value);return;}
      if(type==="checkbox"){out[el.name]={type,checked:el.checked,value:el.value};return;}
      if(el.tagName==="SELECT"&&el.multiple){out[el.name]={type:"select-multiple",value:[...el.selectedOptions].map(o=>o.value)};return;}
      out[el.name]={type,value:el.value};
    });
    return out;
  }
  function restoreFormDraft(form,data){
    if(!data||typeof data!=="object")return;
    [...form.elements].forEach(el=>{
      if(isSensitiveControl(el)||!Object.prototype.hasOwnProperty.call(data,el.name))return;
      const item=data[el.name]||{},type=String(el.type||"").toLowerCase();
      if(type==="radio")el.checked=String(el.value)===String(item.value);
      else if(type==="checkbox"&&item.type==="checkbox-group")el.checked=new Set(Array.isArray(item.value)?item.value:[]).has(el.value);
      else if(type==="checkbox")el.checked=Boolean(item.checked);
      else if(el.tagName==="SELECT"&&el.multiple){const set=new Set(Array.isArray(item.value)?item.value:[]);[...el.options].forEach(o=>o.selected=set.has(o.value));}
      else if(item.value!==undefined)el.value=item.value;
      el.dispatchEvent(new Event("input",{bubbles:true}));
      el.dispatchEvent(new Event("change",{bubbles:true}));
    });
  }
  let draftTimer=null;
  function modalDraftId(title){
    const hiddenId=$("#modalBody input[name='id']")?.value||"";
    return `${state.route}:${title}:${hiddenId||"new"}`;
  }
  function initModalDraft(title){
    const hasSensitive=$$("#modalForm input[type='password']").length>0;
    const hasEditable=[...modalForm.elements].some(el=>el.name&&!isSensitiveControl(el));
    delete modal.dataset.draftKey;delete modal.dataset.extraDraftKey;
    if(hasSensitive||!hasEditable)return;
    const key=draftKey("modal",modalDraftId(title));
    modal.dataset.draftKey=key;
    const saved=loadDraft(key);
    if(saved)queueMicrotask(()=>{if(modal.open&&modal.dataset.draftKey===key)restoreFormDraft(modalForm,saved);});
  }
  function saveActiveModalDraft(){
    const key=modal?.dataset?.draftKey;if(!key||!modal.open)return;
    clearTimeout(draftTimer);draftTimer=setTimeout(()=>saveDraft(key,serializeFormDraft(modalForm)),100);
  }
  function attachModalDraft(key){if(modal?.open&&key)modal.dataset.extraDraftKey=key;}
  function contentFormKey(form){return form?.id?draftKey("form",`${state.route}:${form.id}`):"";}
  function initContentFormDraft(form){
    if(!form?.id||["serverForm","setupForm","loginForm","modalForm"].includes(form.id))return;
    if(form.querySelector('input[type="password"]'))return;
    const key=contentFormKey(form),saved=loadDraft(key);
    form.dataset.siasDraftKey=key;
    if(saved)restoreFormDraft(form,saved);
  }
  function clearContentFormDraft(form){clearDraft(form?.dataset?.siasDraftKey||contentFormKey(form));}

  function serverUrl(){ return (cfg.functionsBaseUrl || localStorage.getItem("sias_functions_url") || "").replace(/\/$/, ""); }
  function endpoint(sii=false){ return window.SiasConnections.get('system'); }
  function erpEndpoint(){ return window.SiasConnections.get('erp'); }
  function setBusy(btn,on,label="Procesando…"){
    if(!btn)return;
    if(on){
      if(btn.dataset.busy==="1")return;
      btn.dataset.oldHtml=btn.innerHTML;
      btn.dataset.wasDisabled=String(btn.disabled);
      btn.dataset.busy="1";
      btn.classList.add("is-loading");
      btn.innerHTML=`<span class="button-spinner" aria-hidden="true"></span><span class="button-loading-text">${esc(label)}</span>`;
      btn.disabled=true;
      btn.setAttribute("aria-busy","true");
    }else{
      if(btn.dataset.busy!=="1")return;
      btn.innerHTML=btn.dataset.oldHtml||btn.innerHTML;
      btn.disabled=btn.dataset.wasDisabled==="true";
      btn.classList.remove("is-loading");
      btn.removeAttribute("aria-busy");
      delete btn.dataset.busy;
      delete btn.dataset.oldHtml;
      delete btn.dataset.wasDisabled;
    }
  }
  function toast(msg, error=false){ if(!msg)return;const t=$("#toast"); t.textContent=msg; t.className=`toast show${error?" error":""}`; clearTimeout(toast.t); toast.t=setTimeout(()=>t.className="toast",3200); }
  function bootMessage(msg=""){ $("#bootMessage").textContent=msg; }
  function documentErrorText(message){
    const errors={
      DOCUMENTO_CON_DTE_REQUIERE_NOTA_TRIBUTARIA:'Este documento tiene un DTE emitido o una emisión pendiente. Revisa su estado en Facturación; si ya está emitido, corresponde una nota tributaria.',
      DOCUMENTO_CON_DERIVADOS_ACTIVOS:'Anula primero los documentos derivados activos. Puedes identificarlos en Ver flujo.',
      DOCUMENTO_CON_PAGOS_CONFIRMADOS:'Este documento tiene pagos confirmados. Revisa y resuelve esos pagos antes de anularlo.',
      SOLO_BORRADOR_EDITABLE:'Solo puedes editar el detalle de un borrador. Para un documento confirmado, usa Responsables y notas o el flujo de corrección correspondiente.',
      ORIGEN_YA_TIENE_DOCUMENTO_DERIVADO:'Este documento ya tiene un derivado activo. Abre Ver flujo y continúa desde ese documento.',
      FLUJO_DOCUMENTAL_CERRADO:'El flujo de este documento está cerrado y no permite nuevas conversiones.',
      ORIGEN_DEBE_ESTAR_CONFIRMADO:'Confirma el documento de origen antes de convertirlo.',
      CONVERSION_NO_VALIDA:'La conversión seleccionada no corresponde al tipo de documento de origen.',
      FACTURAR_DESDE_GUIA_DERIVADA:'Continúa la venta desde la guía ya creada. Puedes abrirla en Ver flujo.',
      FACTURAR_DESDE_PEDIDO_DERIVADO:'Continúa la venta desde el pedido ya creado. Puedes abrirlo en Ver flujo.',
      FACTURA_BOLETA_EMITIDA_REQUERIDA:'Para cerrar el flujo debe existir la factura o boleta emitida en el ambiente activo. Esto no impide imprimir la guía.',
      DTE_EMITIDO_NO_ELIMINABLE:'Este DTE ya está emitido y no se puede eliminar. Debe corregirse mediante nota tributaria.',
      DTE_PRODUCCION_NO_LIBERABLE_SIN_RECHAZO_CONFIRMADO:'En producción no se libera un intento mientras exista posibilidad de que el proveedor lo haya emitido. Usa Revisar para reconciliarlo.',
      DTE_PRODUCCION_NO_SE_ELIMINA:'Los registros tributarios de producción no se eliminan. SUPERADMIN puede reconciliar o liberar únicamente rechazos confirmados.',
      DTE_CON_FOLIO_NO_ELIMINABLE:'El registro tiene un folio o PDF asociado y debe conservarse por trazabilidad.',
      MOTIVO_CORRECCION_REQUERIDO:'Ingresa un motivo de al menos 8 caracteres para corregir un documento confirmado.',
      DOCUMENTO_NO_EDITABLE:'Este documento está anulado o ya no permite esta modificación.',
      DOCUMENTO_ANULADO:'Este documento está anulado y no se puede confirmar.',
      RESPALDO_REQUERIDO:'Primero genera y descarga un respaldo completo de esta empresa.',
      RESPALDO_NO_CONFIRMADO:'El respaldo obligatorio todavía no está confirmado como descargado.',
      RESPALDO_VENCIDO:'El respaldo de seguridad tiene más de 24 horas. Genera uno nuevo antes de reiniciar.',
      RESPALDO_INVALIDO:'El respaldo seleccionado no es válido.',
      RESPALDO_NO_CORRESPONDE_EMPRESA:'El archivo pertenece a otra empresa y no puede restaurarse aquí.',
      RESPALDO_INTEGRIDAD_INVALIDA:'El archivo de respaldo fue modificado o está incompleto.',
      CONFIRMACION_REINICIO_INVALIDA:'Escribe exactamente REINICIAR SIASCLOUD para confirmar.',
      CONFIRMACION_RESTAURACION_INVALIDA:'Escribe exactamente RESTAURAR SIASCLOUD para confirmar.',
      MOTIVO_REINICIO_REQUERIDO:'Ingresa un motivo de al menos 8 caracteres.',
      MODO_REINICIO_INVALIDO:'La modalidad de reinicio no es válida.',
      SOLO_SUPERADMIN:'Esta operación está disponible exclusivamente para SUPERADMIN.',
      ACTUALIZACION_BASE_REQUERIDA:'La estructura de SiasCloud necesita actualización. Administración debe aplicar SQL_MAESTRO_SIASCLOUD_V3_3_0.sql y actualizar el backend.'
    };
    const raw=String(message).trim();
    if(/(?:column|relation|function).*does not exist|could not find.*(?:column|table|function)|schema cache|PGRST204|42703/i.test(raw))return errors.ACTUALIZACION_BASE_REQUERIDA;
    const normalized=raw.replaceAll('_',' ');
    const key=Object.keys(errors).find(code=>normalized===code.replaceAll('_',' ')||normalized.startsWith(code.replaceAll('_',' ')+' |'));
    return key?errors[key]:message;
  }
  function errorText(v,fallback="Error inesperado"){ if(v?.code==='OBSOLETE_VIEW')return '';if(typeof v==="string"&&v.trim()) return documentErrorText(idioma()?.mensaje(v)||v); if(v&&typeof v==="object"){ const a=[v.message,v.details,v.hint,v.code].filter(x=>typeof x==="string"&&x.trim()); if(a.length) return documentErrorText(idioma()?.mensaje(a.join(" | "))||a.join(" | ")); console.error("SiasCloud error detail:",v); } return fallback; }
  async function apiFetch(url,action,payload={},scope="erp"){
    const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),action.startsWith('system.backup.')||action.startsWith('system.reset.')||action.startsWith('system.cleanup.')?240000:action.startsWith('imports.bulk.')?60000:90000);
    try{
    const stamp=viewStamp(),screenRead=action!=='notifications.list'&&/(?:\.(?:list|get|catalog|summary|sessions|search|flow|meta|items)$|^dashboard$)/.test(action);
    const headers={"Content-Type":"application/json"}; if(state.token) headers["X-Sias-Session"]=state.token;
    if(scope==='sii')throw Object.assign(new Error('Motor propio retirado. Utiliza Facturacion.cl.'),{code:'MOTOR_PROPIO_RETIRADO'});
    const throughErp=false;
    const target=throughErp?erpEndpoint():url;
    const wireScope=throughErp?'sii-proxy':scope;
    const res=await fetch(target,{method:"POST",headers,body:JSON.stringify({scope:wireScope,action,payload}),cache:"no-store",signal:abort.signal});
    let data={}; try{data=await res.json();}catch{throw new Error(`Respuesta inválida del servidor (${res.status})`)}
    if(stamp.token!==state.token||(screenRead&&!sameView(stamp)))throw Object.assign(new Error(''),{code:'OBSOLETE_VIEW'});
    if(!res.ok||!data.ok){ if(res.status===401 && state.token){ sessionStorage.removeItem("sias_token"); state.token=""; state.me=null; showLogin("La sesión expiró. Ingresa nuevamente."); } throw Object.assign(new Error(errorText(data.message ?? data.error ?? data, data.code||`Error ${res.status}`)),{code:data.code||'API_ERROR'}); }
    if((action==='config.save'&&scope==='sii')||(['billing.config.save','billing.provider.switch'].includes(action)&&scope==='erp'))queueMicrotask(refreshEnvironment);
    return data;
    }catch(error){
      if(abort.signal.aborted)throw new Error("No se confirmó la respuesta del servidor. Consulta el estado antes de repetir una operación.");
      if(error instanceof TypeError&&scope==='sii')throw Object.assign(new Error('No se pudo conectar al motor SII a través del ERP. Comprueba el estado del caso antes de repetir la operación.'),{code:'SII_PROXY_RED'});
      throw error;
    }finally{clearTimeout(timeout);}
  }
  const ALL_BRANCH_READ_ACTIONS=new Set(['dashboard','documents.list','documents.get','documents.flow','reports.summary','inventory.list','inventory.history','warehouses.list','movements.catalog','movements.history']);
  const ALL_BRANCH_ROUTES=new Set(['dashboard','documents','sales','quotes','orders','purchases','requests','inventory','warehouses','movements','reports']);
  async function call(action,payload={},sii=false){ return apiFetch(endpoint(sii),action,payload,sii?"sii":"system"); }
  async function erpCall(action,payload={}){
    if(state.branchScope==='ALL'){
      if(action==='printing.config.get')return apiFetch(erpEndpoint(),action,payload);
      if(!ALL_BRANCH_READ_ACTIONS.has(action))throw new Error('Para registrar o modificar información selecciona una sucursal concreta en el encabezado.');
      payload={...payload,branch_filter:'ALL'};
    }
    return apiFetch(erpEndpoint(),action,payload);
  }
  let environmentRequestId=0, environmentTimer=null;
  async function refreshEnvironment(){
    const reqId=++environmentRequestId,companyId=state.me?.companyId;
    if(!companyId||!state.token){window.SiasEnvironment?.unavailable('Inicia sesión para comprobar el proveedor');return;}
    window.SiasEnvironment?.pending();
    const current=()=>reqId===environmentRequestId&&state.me?.companyId===companyId&&Boolean(state.token);
    let provider;
    try{
      const selected=await apiFetch(erpEndpoint(),'billing.provider.status',{});
      if(!current())return;
      provider=selected.provider;
      if(!provider)throw new Error('Selector del proveedor no disponible');
    }catch(e){if(!current())return;window.SiasEnvironment?.unavailable('No se pudo consultar el proveedor activo. Publica siascloud-erp C30 R19.');return;}
    window.SiasEnvironment?.render({provider});

  }
  window.SiasEnvironment?.init(refreshEnvironment);
  function hideAuthForms(){ ["#serverForm","#setupForm","#loginForm"].forEach(x=>$(x).classList.add("hidden")); $("#bootLoading").classList.add("hidden"); }
  function showServer(msg=""){ hideAuthForms(); $("#serverForm").classList.remove("hidden"); $("#serverForm [name=functions_url]").value=serverUrl(); bootMessage(msg); hideErpSplash(); }
  function showLogin(msg=""){document.body.classList.remove("menu-open");$("#sidebar").classList.remove("open");if(location.hash)history.replaceState(null,"",location.href.split("#")[0]);clearInterval(environmentTimer);environmentTimer=null;environmentRequestId++;window.SiasEnvironment?.unavailable('Inicia sesión para comprobar el proveedor');window.SiasManual?.close();window.SiasManual?.setContext({route:"",allowedRoutes:[]});state.branchScope=null;updateDesktopTitle(); const notice=sessionStorage.getItem("sias_cleanup_notice")||"";sessionStorage.removeItem("sias_cleanup_notice");msg=msg||notice;state.viewRevision++;if(modal?.open)closeModal(true);$("#app").classList.add("hidden"); $("#boot").classList.remove("hidden"); hideAuthForms(); $("#loginForm").classList.remove("hidden"); bootMessage(msg); bindPasswordToggles($("#loginForm")); hideErpSplash(); }
  function showSetup(){ hideAuthForms(); $("#setupForm").classList.remove("hidden"); bootMessage(""); bindPasswordToggles($("#setupForm")); hideErpSplash(); }

  async function boot(){
    await window.SiasConnections.load();
    if(!serverUrl()){ showServer(); return; }
    try{
      const s=await call("status");
      if(typeof cfg.checkBackendVersion!=='function')throw new Error('Actualiza config.js y recarga el sitio con Ctrl+F5.');
      cfg.checkBackendVersion(s.function_version);
      if(s.billing_mode!=='FACTURACION_CL_ONLY'){const error=new Error('Actualiza primero el backend B28.16 desde MENU_SIASCLOUD.bat, opción 8. Esta versión no usa el motor tributario propio.');error.code='BACKEND_VERSION_INCOMPATIBLE';throw error;}
      if(!s.installed){ showSetup(); return; }
      if(state.token){ try{ const me=await call("me"); state.me=me; startApp(); return; }catch{} }
      showLogin();
    }catch(e){ const m=errorText(e,"Error de conexión"); if(cfg.fixedConnection){ hideAuthForms(); bootMessage(e.code==='BACKEND_VERSION_INCOMPATIBLE'?m:`No fue posible conectar con el servidor configurado: ${m}`); hideErpSplash(); } else { showServer(e.code==='BACKEND_VERSION_INCOMPATIBLE'?m:`No fue posible conectar: ${m}`); } }
  }

  $("#serverForm").addEventListener("submit",async e=>{ e.preventDefault(); const btn=e.submitter; setBusy(btn,true,"Comprobando…"); try{ const v=formData(e.currentTarget).get("functions_url").trim().replace(/\/$/,""); if(!/^https:\/\/.+\/functions\/v1$/i.test(v)) throw new Error("Usa la URL de Servicios Cloud SiasCloud indicada por Administración"); localStorage.setItem("sias_functions_url",v); const s=await call("status"); s.installed?showLogin("Servidor conectado correctamente."):showSetup(); }catch(err){bootMessage(errorText(err,"No se pudo completar la operación"))}finally{setBusy(btn,false)} });
  $("#changeServerBtn").addEventListener("click",()=>showServer());
  if(cfg.fixedConnection) $("#changeServerBtn").classList.add("hidden");
  $("#setupForm").addEventListener("submit",async e=>{ e.preventDefault(); const btn=e.submitter; setBusy(btn,true,"Creando sistema…"); bootMessage(""); try{ const f=Object.fromEntries(formData(e.currentTarget)); await call("bootstrap",f); toast("Instalación inicial completada"); showLogin("Sistema creado. Ingresa con la clave que acabas de definir."); }catch(err){bootMessage(errorText(err,"No se pudo completar la operación"))}finally{setBusy(btn,false)} });
  $("#loginForm").addEventListener("submit",async e=>{ e.preventDefault(); const btn=e.submitter; setBusy(btn,true,"Ingresando…"); bootMessage(""); try{ const f=Object.fromEntries(formData(e.currentTarget)); const r=await call("login",f); state.token=r.token; sessionStorage.setItem("sias_token",r.token); state.me=await call('me');startApp(); }catch(err){bootMessage(errorText(err,"No se pudo completar la operación"))}finally{setBusy(btn,false)} });

  const navItems=[
    ["importer","products","Importadores XLSX","IMPORT_VIEW","Administración"],
    ["billing-provider","billing","Proveedor de facturación","BILLING_MANAGE","Administración"],
    ["pos","purchases","Punto de venta","POS_VIEW","Operación"],
    ["cash","billing","Caja y cierres","POS_VIEW","Operación"],
    ["credits","billing","Créditos de clientes","CREDIT_VIEW","Comercial"],
    ["prices","products","Listas de precios","PRODUCT_VIEW","Comercial"],
    ["staff","users","Responsables","SALES_VIEW","Comercial"],
    ["books","reports","Libros y mayor","REPORT_VIEW","Análisis"],
    ["dashboard","dashboard","Panel de control","DASHBOARD_VIEW","Operación"],
    ["products","products","Maestro de Productos","PRODUCT_VIEW","Operación"],
    ["aslabelpro","products","ASLabelPro · Etiquetas","PRODUCT_VIEW","Integraciones"],
    ...window.SiasSectionNavigation.navItems("hr"),
    ...window.SiasSectionNavigation.navItems("banks"),
    ["inventory","inventory","Inventario","INVENTORY_VIEW","Operación"],
    ["movements","inventory","Libro de Movimientos","INVENTORY_VIEW","Operación"],
    ["receipts","purchases","Ingresos de mercadería","INVENTORY_VIEW","Operación"],
    ["supplies","products","Insumos y costos","PRODUCT_VIEW","Operación"],
    ["warehouses","inventory","Bodegas","INVENTORY_VIEW","Operación"],
    ["customers","customers","Clientes","CUSTOMER_VIEW","Comercial"],
    ["sales","sales","Ventas","SALES_VIEW","Comercial"],
    ["documents","billing","Documentos","SALES_VIEW","Comercial"],
    ["quotes","billing","Cotizaciones","SALES_VIEW","Comercial"],
    ["orders","purchases","Pedidos","SALES_VIEW","Comercial"],
    ["requests","notifications","Solicitudes web","SALES_VIEW","Comercial"],
    ["purchases","purchases","Compras","PURCHASE_VIEW","Comercial"],
    ["suppliers","purchases","Proveedores","SUPPLIER_VIEW","Comercial"],
    ["wholesale","wholesale","Mayoristas","WHOLESALE_VIEW","Comercial"],
    ["reports","reports","Reportes","REPORT_VIEW","Análisis"],
    ["billing","billing","Emitir documentos","BILLING_VIEW","Documentos y web"],
    ["store","wholesale","Sitio para clientes","SETTINGS_VIEW","Documentos y web"],
    ["companies","companies","Empresa","COMPANY_VIEW","Administración"],
    ["sellers","users","Vendedores","SELLERS_ADMIN","Administración"],
    ["users","users","Usuarios","USER_VIEW","Administración"],
    ["security","security","Roles y permisos","ROLE_VIEW","Administración"],
    ["modules","modules","Módulos","MODULE_MANAGE","Administración"],
    ["audit","audit","Auditoría","AUDIT_VIEW","Sistema"],
    ["print-formats","billing","Formatos de impresión","SETTINGS_VIEW","Sistema"],
    ["settings","settings","Configuración","SETTINGS_VIEW","Sistema"],
    ["connections","settings","Conexiones y servicios","SUPERADMIN_ONLY","Administración"]
  ];
  const hiddenRoutes=[["notifications","notifications","Notificaciones","NOTIFICATION_VIEW","Sistema"]];
  const allRoutes=[...navItems,...hiddenRoutes];
  function can(code){ if(code==='SELLERS_ADMIN')return !!(state.me?.posAdmin||state.me?.user?.superadmin||state.me?.branchOwner)&&can('POS_VIEW'); if(state.branchScope==='ALL'&&(/_MANAGE$/.test(code)||['BILLING_ISSUE','BILLING_CREDIT_NOTE'].includes(code)))return false; if(code==='SUPERADMIN_ONLY')return state.me?.user?.superadmin===true;return state.me?.user?.superadmin || state.me?.permissions?.includes(code); }
  function userInitials(user={}){return String(user.full_name||user.email||"SC").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase()||"SC";}
  function avatarInner(user={}){const initials=userInitials(user),url=String(user.profile_photo_url||"").trim();return `<span>${esc(initials)}</span>${url?`<img src="${esc(url)}" alt="" loading="lazy">`:""}`;}
  function refreshIdentity(){updateDesktopTitle();
    if(!state.me?.user)return;
    $("#sessionUser").innerHTML=`<div class="session-avatar">${avatarInner(state.me.user)}</div><div class="session-meta"><strong>${esc(state.me.user.full_name)}</strong><span>${esc(state.me.user.email)}</span></div>`;
    const top=$("#topProfileAvatar"); if(top) top.innerHTML=avatarInner(state.me.user);
  }
  function activeCompany(){return (state.me?.companies||[]).find(x=>x.id===state.me?.companyId)||{};}
  function companyInitials(c={}){return String(c.trade_name||c.legal_name||"EMP").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase()||"EMP";}
  function refreshCompanyIdentity(){updateDesktopTitle();
    const c=activeCompany(),name=$("#activeCompanyName"),rut=$("#activeCompanyRut"),img=$("#activeCompanyLogo"),fallback=$("#activeCompanyFallback");
    if(!name||!rut||!img||!fallback)return;
    name.textContent=c.trade_name||c.legal_name||"Empresa no seleccionada";
    rut.textContent=`RUT ${c.rut||"—"}`;
    fallback.textContent=companyInitials(c);
    const url=String(c.logo_url||"").trim();
    if(url){
      img.onload=()=>{img.classList.remove("hidden");fallback.classList.add("hidden")};
      img.onerror=()=>{img.classList.add("hidden");fallback.classList.remove("hidden")};
      img.src=url;
      img.alt=`Logo ${c.trade_name||c.legal_name||"empresa"}`;
    }else{img.removeAttribute("src");img.classList.add("hidden");fallback.classList.remove("hidden");}
  }
  async function refreshNotificationBell(openDropdown=false){
    const bell=$("#notificationBell"),drop=$("#notificationDropdown"),badge=$("#notificationBadge");
    if(!bell||!drop||!badge)return;
    if(state.notificationBusy){
      if(openDropdown){drop.classList.remove("hidden");bell.setAttribute("aria-expanded","true");}
      return;
    }
    const allowed=can("NOTIFICATION_VIEW")&&!state.me?.user?.must_change_password;
    bell.classList.toggle("hidden",!allowed); if(!allowed){drop.classList.add("hidden");return;}
    state.notificationBusy=true;
    try{
      const r=await call("notifications.list"),rows=r.rows||[],unreadRows=rows.filter(x=>!x.read),unread=Number(r.unread_count??unreadRows.length);
      const currentIds=unreadRows.map(x=>String(x.id));
      const previous=Array.isArray(state.notificationKnown)?state.notificationKnown:null;
      const fresh=previous?unreadRows.filter(x=>!previous.includes(String(x.id))):[];
      state.notificationKnown=currentIds;
      badge.textContent=unread>99?"99+":String(unread);badge.classList.toggle("hidden",unread===0);
      drop.innerHTML=`<div class="notification-dropdown-head"><strong>Notificaciones</strong>${unread?'<button type="button" id="headerReadAll">Marcar leídas</button>':''}</div><div class="notification-mini-list">${rows.slice(0,7).map(x=>`<button type="button" class="notification-mini ${x.read?'':'unread'}" data-id="${esc(x.id)}" data-module="${esc(x.module||'')}" data-ref="${esc(x.reference_id||'')}"><i class="notification-mini-dot"></i><span class="notification-mini-copy"><strong>${esc(x.title)}</strong><span>${esc(x.message)}</span><small>${esc(fmtDate(x.created_at))}</small></span></button>`).join("")||'<div class="empty">Sin notificaciones.</div>'}</div><div class="notification-dropdown-foot"><button type="button" class="btn secondary small" id="openNotifications">Ver todas</button></div>`;
      $("#headerReadAll",drop)?.addEventListener("click",async e=>{e.stopPropagation();const b=e.currentTarget;setBusy(b,true,"Actualizando…");try{await call("notifications.readAll");await refreshNotificationBell(true);if(state.route==="notifications")render();}finally{if(b.isConnected)setBusy(b,false);}});
      $$(".notification-mini",drop).forEach(b=>b.addEventListener("click",async()=>{setBusy(b,true,"Abriendo…");try{if(b.classList.contains("unread"))await call("notifications.read",{id:b.dataset.id});drop.classList.add("hidden");bell.setAttribute("aria-expanded","false");const mod=String(b.dataset.module||"").toUpperCase();navigate(mod==="WHOLESALE"?"wholesale":mod==="ORDERS"?"orders":"notifications");}finally{if(b.isConnected)setBusy(b,false);}}));
      $("#openNotifications",drop)?.addEventListener("click",()=>{drop.classList.add("hidden");bell.setAttribute("aria-expanded","false");navigate("notifications")});
      if(fresh.length){
        const newest=fresh[0],isOrder=String(newest.module||"").toUpperCase()==="WHOLESALE"||/pedido mayorista/i.test(String(newest.title||""));
        toast(`${newest.title}${newest.message?` · ${newest.message}`:""}`);
        if(isOrder&&["wholesale","orders"].includes(state.route))render();
      }
      if(openDropdown){drop.classList.remove("hidden");bell.setAttribute("aria-expanded","true");}
    }catch(e){console.warn("No se pudo actualizar la campana",e);}
    finally{state.notificationBusy=false;}
  }
  function startApp(){
    hideErpSplash();
    $("#boot").classList.add("hidden"); $("#app").classList.remove("hidden");
    loadThemeSettings();
    refreshIdentity();
    refreshCompanyIdentity();
    refreshEnvironment();
    clearInterval(environmentTimer);environmentTimer=setInterval(()=>{if(!document.hidden&&state.token&&state.me)refreshEnvironment()},120000);
    const companySwitcher=$("#companySwitcher"), companies=state.me.companies||[];
    companySwitcher.innerHTML=companies.map(x=>`<option value="${esc(x.id)}" ${x.id===state.me.companyId?'selected':''}>${esc(x.trade_name||x.legal_name)}</option>`).join("");
    companySwitcher.classList.toggle("hidden",companies.length<=1||state.me.user.must_change_password);
    const branchSwitcher=$('#branchSwitcher'),branchWrap=$('#branchSwitcherWrap');
    const branches=state.me.branches||[];
    if(branchSwitcher){branchSwitcher.innerHTML=(state.me.branchesEnabled&&branches.length>1?`<option value="ALL" ${state.branchScope==='ALL'?'selected':''}>Todas las sucursales (${branches.length}) · Consultas</option>`:'')+branches.map(x=>`<option value="${esc(x.id)}" ${state.branchScope!=='ALL'&&x.id===state.me.branchId?'selected':''}>${esc(x.name)} · ${esc(x.commune||'Comuna sin especificar')}</option>`).join('');}
    if(branchWrap)branchWrap.classList.toggle('hidden',!state.me.branchesEnabled||!branches.length);
    updateDesktopTitle();
    if(!state.me.user.must_change_password)inicio.init();else {$("#nav").replaceChildren();inicio.drawer(false);$("#goHome").hidden=true;}
    if(state.me.user.must_change_password){
      window.SiasManual?.setContext({route:"",allowedRoutes:[]});
      $("#pageTitle").textContent="Cambio de clave obligatorio";
      $("#pageSub").textContent="Seguridad de la cuenta";
      $("#content").innerHTML='<div class="card"><h2>Debes definir una nueva clave</h2><p class="muted">Hasta completar este cambio no se habilitarán los módulos del ERP.</p></div>';
      forcePasswordChange();
      return;
    }
    state.notificationKnown=null;
    refreshNotificationBell();
    clearInterval(state.notificationTimer);state.notificationTimer=setInterval(()=>{if(!document.hidden&&state.token&&state.me)refreshNotificationBell()},15000);
    const requested=location.hash.replace("#","");
    navigate(requested||inicio.start());
  }
  function navigate(route){
    if(!state.me?.user||state.me.user.must_change_password)return;
    if(!['inicio','mas'].includes(route)&&!allRoutes.some(x=>x[0]===route&&can(x[3])))route='inicio';
    inicio.changed(route);
    const moduleRoute=window.SiasSectionNavigation.resolve(route)?.family||route;
    const openingModule=state.moduleRoute!==moduleRoute;
    state.route=route;
    document.getElementById("app").dataset.route=route;
    state.moduleRoute=moduleRoute;
    history.replaceState(null,"",`#${route}`);
    window.SiasManual?.setContext({route,allowedRoutes:allRoutes.filter(x=>can(x[3])).map(x=>x[0])});
    const item=allRoutes.find(x=>x[0]===route);
    $("#pageTitle").textContent=route==='inicio'?'Inicio':route==='mas'?'Más':item?inicio.label(item):'SiasCloud ERP';
    $("#pageSub").textContent=route==='inicio'?'Espacio de trabajo':route==='mas'?'Directorio de módulos':(item?.[4]||'Operaciones');
    $("#sidebar").classList.remove("open");document.body.classList.remove("menu-open");
    $("#notificationDropdown")?.classList.add("hidden");$("#notificationBell")?.setAttribute("aria-expanded","false");
    render(openingModule);
  }
  async function render(showModuleSplash=false){
    const item=allRoutes.find(x=>x[0]===state.route),endModuleSplash=showModuleSplash?window.SiasSplash.beginModule(`Abriendo ${item?.[2]||'módulo'}…`,{minimum:220}):()=>{};
    state.viewRevision++;const stamp=viewStamp(),c=$("#content");
    if(!state.route){c.innerHTML='<div class="card"><h3>Sin módulos asignados</h3><p class="muted">Solicita al administrador los permisos para tu trabajo.</p></div>';endModuleSplash();return;}
    c.innerHTML=`<div class="center"><span class="spinner"></span><p>Cargando…</p></div>`;
    try{
      if(['inicio','mas'].includes(state.route)){inicio.render();return;}
      if(state.branchScope==='ALL'&&!ALL_BRANCH_ROUTES.has(state.route)){
        c.innerHTML='<div class="card"><h3>Selecciona una sucursal para operar</h3><p>La vista «Todas las sucursales» permite consultar información consolidada en Panel de control, Documentos, Inventario, Libro de Movimientos, Bodegas y Reportes. Para operaciones y otros módulos selecciona una sede concreta en el encabezado.</p></div>';return;
      }
      const section=window.SiasSectionNavigation.resolve(state.route);
      const financeContext={call:erpCall,esc,can,modal:openModal,toast,setBusy,refresh:()=>render(false),scopeKey:draftScope(),section:section?.section,navigate:tab=>{
        const target=window.SiasSectionNavigation.routeFor(section?.family,tab);
        if(target)navigate(target);
      }};
      await ({importer:()=>window.SiasImporters.render(),'billing-provider':()=>window.SiasOperations.billingProvider(),pos:()=>window.SiasRetail.pos(),cash:()=>window.SiasRetail.cash(),credits:()=>window.SiasRetail.credits(),prices:()=>window.SiasRetail.prices(),staff:()=>window.SiasRetail.staff(),books:()=>window.SiasRetail.books(),dashboard:renderDashboard,products:renderProducts,aslabelpro:renderASLabelPro,inventory:renderInventory,movements:()=>window.SiasRetail.movements(),receipts:()=>window.SiasOperations.documents("RECEIPTS"),supplies:()=>window.SiasOperations.products("SUPPLY"),warehouses:()=>window.SiasOperations.warehouses(),documents:()=>window.SiasOperations.documents("ALL"),quotes:()=>window.SiasOperations.documents("QUOTE"),orders:()=>window.SiasOperations.documents("ORDER"),requests:()=>window.SiasOperations.documents("REQUEST"),suppliers:()=>window.SiasOperations.suppliers(),store:()=>window.SiasOperations.store(),customers:renderCustomers,sales:renderSales,purchases:renderPurchases,wholesale:renderWholesale,reports:renderReports,billing:renderBilling,companies:renderCompanies,sellers:renderSellers,users:renderUsers,security:renderSecurity,modules:renderModules,hr:()=>window.SiasFinanceHr.renderHr(financeContext),banks:()=>window.SiasFinanceHr.renderBanks(financeContext),notifications:renderNotifications,audit:renderAudit,'print-formats':renderPrintFormats,settings:renderSettings,connections:renderConnections}[section?.family||state.route]||renderDashboard)();
      if(!sameView(stamp))return;
      window.SiasImporters.attach(state.route);
    }catch(e){
      if(!sameView(stamp)||e?.code==='OBSOLETE_VIEW')return;
      const detail=errorText(e,"No fue posible cargar este módulo"),schemaMissing=/(?:column|relation|function).*does not exist|could not find.*(?:column|table|function)|schema cache/i.test(detail);
      if(schemaMissing)console.error("SiasCloud: estructura pendiente de actualizar",e);
      c.innerHTML=`<div class="card"><h3>${schemaMissing?"Actualización de la base requerida":"Error"}</h3><p class="danger-text">${esc(schemaMissing?"La estructura de la base necesita actualizarse. Solicita a Administración aplicar SQL_MAESTRO_SIASCLOUD_V3_3_0.sql incluido en esta entrega y vuelve a intentar.":detail)}</p><button class="btn primary" id="retry">Reintentar</button></div>`;
      $("#retry")?.addEventListener("click",()=>render(false));
    }finally{endModuleSplash();}
  }
  $("#refreshBtn").addEventListener("click",()=>{render();refreshNotificationBell();refreshEnvironment();});
  const inicio=window.SiasInicio({state,can,items:allRoutes,icon,esc,navigate,allowedAll:ALL_BRANCH_ROUTES,loadOverview:()=>erpCall("dashboard"),money,fmtQty:(v)=>fmtQty(v)});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && state.token && state.me) refreshNotificationBell();
  });
  $("#logoutBtn").addEventListener("click",async e=>{const b=e.currentTarget;setBusy(b,true,"Saliendo…");try{try{await call("logout")}catch{}sessionStorage.removeItem("sias_token");state.token="";state.me=null;state.branchScope=null;showLogin("Sesión cerrada.");}finally{if(b.isConnected)setBusy(b,false);}});
  $("#changePasswordBtn")?.addEventListener("click",()=>passwordModal(false));
  $("#profileBtn")?.addEventListener("click",()=>profileModal());
  $("#sessionUser")?.addEventListener("click",()=>profileModal());
  $("#notificationBell")?.addEventListener("click",e=>{
    e.stopPropagation();
    const b=e.currentTarget,drop=$("#notificationDropdown"),open=drop.classList.contains("hidden");
    if(!open){drop.classList.add("hidden");b.setAttribute("aria-expanded","false");return;}

    if(!drop.innerHTML.trim())drop.innerHTML='<div class="empty notification-quick-loading">Actualizando notificaciones…</div>';
    drop.classList.remove("hidden");
    b.setAttribute("aria-expanded","true");

    Promise.resolve(refreshNotificationBell(false)).catch(err=>{
      console.warn("No se pudo actualizar la campana",err);
      if(drop.querySelector(".notification-quick-loading"))
        drop.innerHTML='<div class="empty">No fue posible actualizar las notificaciones.</div>';
    });
  });
  document.addEventListener("click",e=>{const wrap=$(".notification-menu-wrap");if(wrap&&!wrap.contains(e.target)){ $("#notificationDropdown")?.classList.add("hidden");$("#notificationBell")?.setAttribute("aria-expanded","false"); }});
  window.addEventListener("focus",()=>{if(state.token&&state.me){refreshNotificationBell();refreshEnvironment();}});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&state.token&&state.me)refreshNotificationBell();});
  $('#branchSwitcher')?.addEventListener('change',async e=>{
    const select=e.currentTarget,old=state.branchScope==='ALL'?'ALL':state.me?.branchId;
    state.viewRevision++;closeModal(true);select.disabled=true;
    try{
      if(select.value==='ALL'){
        if((state.me?.branches||[]).length<2)throw new Error('No tienes dos sucursales autorizadas.');
        state.branchScope='ALL';state.cache={};startApp();navigate('dashboard');toast('Consulta consolidada de sucursales autorizadas');
      }else{await call('branches.switch',{branch_id:select.value});state.me=await call('me');state.branchScope=null;state.cache={};startApp();toast('Sucursal activa actualizada');}
    }
    catch(err){select.value=old||'';toast(errorText(err),true);}finally{select.disabled=false;}
  });
  $("#companySwitcher")?.addEventListener("change",async e=>{const select=e.currentTarget;const old=state.me?.companyId;state.viewRevision++;closeModal(true);select.disabled=true;try{await call("companies.switch",{company_id:select.value});const me=await call("me");state.me=me;state.branchScope=null;state.cache={};startApp();toast("Empresa activa actualizada");}catch(err){select.value=old||"";toast(errorText(err),true)}finally{select.disabled=false}});

  const modal=$("#modal"), modalForm=$("#modalForm"); let modalHandler=null;
  function openModal(title,html,handler,saveLabel="Guardar",locked=false){
    const save=$("#modalActions .primary");
    $("#modalTitle").textContent=title; $("#modalBody").innerHTML=html; save.textContent=saveLabel; save.type="submit"; save.onclick=null; modalHandler=handler;
    modal.dataset.locked=locked?"1":"0"; $("#modalClose").classList.toggle("hidden",locked); $("#modalCancel").classList.toggle("hidden",locked); modal.showModal();
    initModalDraft(title);
    $("#modalBody").scrollTop=0;
  }
  function closeModal(force=false,preserveDraft=false){
    if(!force&&modal.dataset.submitting==="1")return;if(modal.dataset.locked==="1"&&!force)return;
    if(!preserveDraft){clearDraft(modal.dataset.draftKey);clearDraft(modal.dataset.extraDraftKey);}
    clearTimeout(draftTimer);modal.close();modalHandler=null;modal.dataset.locked="0";delete modal.dataset.draftKey;delete modal.dataset.extraDraftKey;
  }
  $("#modalClose").addEventListener("click",()=>closeModal()); $("#modalCancel").addEventListener("click",()=>closeModal());
  modal.addEventListener("cancel",e=>{if(modal.dataset.locked==="1"||modal.dataset.submitting==="1")e.preventDefault();else{e.preventDefault();closeModal();}});
  modalForm.addEventListener("input",saveActiveModalDraft,true);modalForm.addEventListener("change",saveActiveModalDraft,true);
  const contentDraftObserver=new MutationObserver(()=>{$$("#content form[id]").forEach(form=>{if(form.dataset.siasDraftReady!=="1"){form.dataset.siasDraftReady="1";initContentFormDraft(form);}})});
  contentDraftObserver.observe($("#content"),{childList:true,subtree:true});
  const saveContentDraft=e=>{const form=e.target?.closest?.("#content form[id]");if(!form||!form.dataset.siasDraftKey)return;saveDraft(form.dataset.siasDraftKey,serializeFormDraft(form));};
  document.addEventListener("input",saveContentDraft,true);document.addEventListener("change",saveContentDraft,true);
  modalForm.addEventListener("submit",async e=>{
    e.preventDefault();if(!modalHandler||modal.dataset.submitting==="1")return;
    const handler=modalHandler,btn=$("#modalActions .primary");let saved=false;modal.dataset.submitting="1";setBusy(btn,true,"Guardando…");
    try{const outcome=await handler(formData(e.currentTarget));saved=true;closeModal(true);if(!outcome?.skipRender)await render();setBusy(btn,false);modal.dataset.submitting="0";toast(outcome?.toast||"Cambios guardados");if(typeof outcome?.afterSave==="function")await outcome.afterSave();}
    catch(err){const detail=errorText(err);if(detail)toast(saved?'Cambios guardados. No se pudo completar la actualización de pantalla: '+detail:detail,true);}
    finally{modal.dataset.submitting="0";if(btn.disabled)setBusy(btn,false);}
  });

  function fileToDataUrl(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result||""));r.onerror=()=>reject(new Error("No fue posible leer la imagen"));r.readAsDataURL(file);});}
  async function prepareProfilePhoto(file){
    if(!(file instanceof File)||!file.size)return null;
    if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Usa una imagen JPG, PNG o WEBP");
    if(file.size>8*1024*1024)throw new Error("La fotografía no puede superar 8 MB");
    const src=await fileToDataUrl(file);
    return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{const max=720,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale)),canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);resolve(canvas.toDataURL("image/jpeg",.88));}catch(e){reject(e)}};img.onerror=()=>reject(new Error("La imagen seleccionada no es válida"));img.src=src;});
  }
  function bindProfilePreview(){const input=$("#profilePhotoInput"),preview=$("#profilePhotoPreview"),placeholder=$("#profilePhotoPlaceholder"),remove=$("#profilePhotoRemove");input?.addEventListener("change",()=>{const f=input.files?.[0];if(!f)return;const url=URL.createObjectURL(f);if(preview){preview.src=url;preview.classList.remove("hidden")}placeholder?.classList.add("hidden");if(remove)remove.checked=false;});remove?.addEventListener("change",()=>{if(remove.checked){preview?.classList.add("hidden");placeholder?.classList.remove("hidden")}});}
  async function prepareCompanyLogo(file,zoom=1.06){
    if(!(file instanceof File)||!file.size)return null;
    if(file.size>8*1024*1024)throw new Error("El logotipo no puede superar 8 MB antes de optimizarse");
    zoom=Math.max(1,Math.min(1.65,Number(zoom)||1.06));
    const src=await fileToDataUrl(file);
    return await new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        try{
          if(!img.naturalWidth||!img.naturalHeight)throw new Error("IMAGEN_INVALIDA");
          const scanMax=1400,scanScale=Math.min(1,scanMax/Math.max(img.naturalWidth,img.naturalHeight));
          const sw=Math.max(1,Math.round(img.naturalWidth*scanScale)),sh=Math.max(1,Math.round(img.naturalHeight*scanScale));
          const scan=document.createElement("canvas");scan.width=sw;scan.height=sh;
          const sctx=scan.getContext("2d",{willReadFrequently:true,alpha:true});if(!sctx)throw new Error("CANVAS_NO_DISPONIBLE");
          sctx.clearRect(0,0,sw,sh);sctx.drawImage(img,0,0,sw,sh);
          const data=sctx.getImageData(0,0,sw,sh).data;
          const corner=(x,y)=>{const i=(y*sw+x)*4;return [data[i],data[i+1],data[i+2],data[i+3]]};
          const cs=[corner(0,0),corner(sw-1,0),corner(0,sh-1),corner(sw-1,sh-1)];
          const bg=[0,0,0,0];for(const c of cs){for(let k=0;k<4;k++)bg[k]+=c[k]/4;}
          const alphaBg=bg[3]<40;
          let minX=sw,minY=sh,maxX=-1,maxY=-1;
          const step=Math.max(1,Math.floor(Math.max(sw,sh)/900));
          for(let y=0;y<sh;y+=step){for(let x=0;x<sw;x+=step){const i=(y*sw+x)*4,a=data[i+3];let fg=false;if(alphaBg){fg=a>28;}else if(a>24){const dr=data[i]-bg[0],dg=data[i+1]-bg[1],db=data[i+2]-bg[2];const dist=Math.sqrt(dr*dr+dg*dg+db*db);const chroma=Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2]);fg=dist>31||chroma>34;}if(fg){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}}
          if(maxX<minX||maxY<minY){minX=0;minY=0;maxX=sw-1;maxY=sh-1;}
          const inv=1/scanScale;let x=minX*inv,y=minY*inv,w=(maxX-minX+1)*inv,h=(maxY-minY+1)*inv;
          const pad=Math.max(8,Math.round(Math.max(w,h)*.07));x=Math.max(0,x-pad);y=Math.max(0,y-pad);w=Math.min(img.naturalWidth-x,w+pad*2);h=Math.min(img.naturalHeight-y,h+pad*2);
          const zw=w/zoom,zh=h/zoom;x+=Math.max(0,(w-zw)/2);y+=Math.max(0,(h-zh)/2);w=zw;h=zh;
          const maxOut=1000,scale=Math.min(1,maxOut/Math.max(w,h)),ow=Math.max(1,Math.round(w*scale)),oh=Math.max(1,Math.round(h*scale));
          const canvas=document.createElement("canvas");canvas.width=ow;canvas.height=oh;const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw new Error("CANVAS_NO_DISPONIBLE");
          ctx.clearRect(0,0,ow,oh);const radius=Math.max(8,Math.min(ow,oh)*.075);ctx.beginPath();ctx.moveTo(radius,0);ctx.arcTo(ow,0,ow,oh,radius);ctx.arcTo(ow,oh,0,oh,radius);ctx.arcTo(0,oh,0,0,radius);ctx.arcTo(0,0,ow,0,radius);ctx.closePath();ctx.clip();ctx.drawImage(img,x,y,w,h,0,0,ow,oh);
          if(!alphaBg){
            const image=ctx.getImageData(0,0,ow,oh),px=image.data,seen=new Uint8Array(ow*oh),queue=new Int32Array(ow*oh);let head=0,tail=0;
            const threshold=44,nearBg=i=>{const dr=px[i]-bg[0],dg=px[i+1]-bg[1],db=px[i+2]-bg[2];return px[i+3]>0&&Math.sqrt(dr*dr+dg*dg+db*db)<=threshold;};
            const push=(xx,yy)=>{if(xx<0||yy<0||xx>=ow||yy>=oh)return;const pos=yy*ow+xx;if(seen[pos])return;const i=pos*4;if(!nearBg(i))return;seen[pos]=1;queue[tail++]=pos;};
            for(let xx=0;xx<ow;xx++){push(xx,0);push(xx,oh-1)}for(let yy=0;yy<oh;yy++){push(0,yy);push(ow-1,yy)}
            while(head<tail){const pos=queue[head++],xx=pos%ow,yy=(pos/ow)|0,i=pos*4;px[i+3]=0;push(xx-1,yy);push(xx+1,yy);push(xx,yy-1);push(xx,yy+1)}
            ctx.putImageData(image,0,0);
          }
          let out=canvas.toDataURL("image/webp",.93);if(!out.startsWith("data:image/webp;base64,"))out=canvas.toDataURL("image/png");
          const approx=Math.ceil((out.length-(out.indexOf(',')+1))*3/4);if(approx>3*1024*1024)throw new Error("LOGO_RESULTANTE_MUY_GRANDE");
          resolve(out);
        }catch(err){reject(err)}
      };
      img.onerror=()=>reject(new Error("El archivo no contiene una imagen JPG, PNG o WebP válida"));img.src=src;
    }).catch(err=>{if(String(err?.message||err).includes("MUY_GRANDE"))throw new Error("El logotipo optimizado supera 3 MB. Usa una imagen más pequeña.");throw err;});
  }
  function bindCompanyLogoPreview(){
    const input=$("#companyLogoInput"),preview=$("#companyLogoPreview"),fallback=$("#companyLogoFallback"),remove=$("#companyLogoRemove"),meta=$("#companyLogoMeta"),zoom=$("#companyLogoZoom");
    let ticket=0;
    const update=async()=>{const f=input?.files?.[0];if(!f)return;const mine=++ticket;if(meta)meta.textContent="Optimizando y recortando márgenes…";try{const out=await prepareCompanyLogo(f,zoom?.value||1.06);if(mine!==ticket)return;if(preview){preview.src=out;preview.classList.remove("hidden")}fallback?.classList.add("hidden");if(remove)remove.checked=false;if(meta)meta.textContent=`${f.name} · encuadre ${Math.round(Number(zoom?.value||1.06)*100)}% · márgenes recortados automáticamente`;}catch(err){if(meta)meta.textContent=String(err?.message||err);}};
    input?.addEventListener("change",update);zoom?.addEventListener("input",update);
    remove?.addEventListener("change",()=>{if(remove.checked){preview?.classList.add("hidden");fallback?.classList.remove("hidden");if(meta)meta.textContent="Se quitará el logotipo actual"}});
  }
  function profileModal(){
    const u=state.me.user||{},initials=userInitials(u),hasPhoto=Boolean(u.profile_photo_url);
    openModal("Mi perfil",`<div class="profile-editor"><div class="profile-photo-panel"><img id="profilePhotoPreview" class="profile-photo-preview ${hasPhoto?'':'hidden'}" src="${esc(u.profile_photo_url||'')}" alt="Foto de perfil"><div id="profilePhotoPlaceholder" class="profile-photo-placeholder ${hasPhoto?'hidden':''}">${esc(initials)}</div><label class="btn secondary small profile-upload-label">Cambiar foto<input id="profilePhotoInput" name="profile_photo" type="file" accept="image/jpeg,image/png,image/webp"></label>${hasPhoto?'<label class="switch-row"><input id="profilePhotoRemove" type="checkbox" name="remove_photo"> Quitar foto</label>':''}<small>JPG, PNG o WEBP. El sistema optimiza la imagen automáticamente.</small></div><div class="profile-fields"><label>Nombre completo<input name="full_name" required value="${esc(u.full_name||'')}"></label><label>Correo<input name="email" type="email" required value="${esc(u.email||'')}"></label><div class="profile-role-note">Desde aquí puedes actualizar tus datos y fotografía. Los roles se administran en <strong>Administración → Roles y permisos</strong>.</div></div></div>`,async fd=>{const file=fd.get("profile_photo"),payload={full_name:fd.get("full_name"),email:fd.get("email"),profile_photo_remove:fd.get("remove_photo")==="on"};if(file instanceof File&&file.size)payload.profile_photo_data=await prepareProfilePhoto(file);const r=await call("profile.save",payload);return{toast:"Perfil actualizado",afterSave:async()=>{state.me=await call("me");refreshIdentity();await refreshNotificationBell();}}});
    bindProfilePreview();
  }

  function passwordModal(locked=false){
    openModal(locked?"Cambio de clave obligatorio":"Cambiar mi clave",`<div class="form-stack"><label>Clave actual<input name="current_password" type="password" required autocomplete="current-password"></label><label>Nueva clave<input name="new_password" type="password" required minlength="10" autocomplete="new-password" placeholder="Mayúscula + minúscula + número"></label><label>Repetir nueva clave<input name="confirm_password" type="password" required minlength="10" autocomplete="new-password"></label><div class="section-note">La clave debe tener mínimo 10 caracteres, una mayúscula, una minúscula y un número.</div></div>`,async fd=>{const current=String(fd.get("current_password")||"");const next=String(fd.get("new_password")||"");const confirm=String(fd.get("confirm_password")||"");if(next!==confirm)throw new Error("Las nuevas claves no coinciden");await call("password.change",{current_password:current,new_password:next});state.me.user.must_change_password=false;if(locked)startApp();},"Cambiar clave",locked);
  }
  function forcePasswordChange(){passwordModal(true)}

  async function renderSystemDashboardLegacy(){ const r=await call("dashboard"); const k=r.kpis; $("#content").innerHTML=`<div class="grid kpis"><div class="card kpi"><span>Usuarios activos</span><strong>${k.users}</strong></div><div class="card kpi"><span>Empresas</span><strong>${k.companies}</strong></div><div class="card kpi"><span>Módulos activos</span><strong>${k.modules}</strong></div><div class="card kpi"><span>Notificaciones</span><strong>${k.unread}</strong></div></div><div class="card mt"><div class="toolbar"><h2>Actividad reciente</h2></div>${tableAudit(r.recentAudit)}</div>`; }
  function tableAudit(rows){ if(!rows?.length)return`<div class="empty">Sin actividad registrada.</div>`;return`<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Módulo</th><th>Acción</th><th>Entidad</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(fmtDate(x.created_at))}</td><td>${esc(nombreModulo(x.module||"—"))}</td><td>${esc(accionVisible(x.action))}</td><td>${esc(x.entity||"—")} ${esc(x.entity_id||"")}</td></tr>`).join("")}</tbody></table></div>`; }

  async function renderCompanies(){ const r=await call("companies.list"); state.cache.companies=r.rows; $("#content").innerHTML=`<div class="card"><div class="toolbar"><h2>Empresas</h2>${can("COMPANY_MANAGE")&&state.me.user.superadmin?'<button class="btn primary" id="newCompany">+ Nueva empresa</button>':""}</div>${r.rows.length?`<div class="table-wrap"><table><thead><tr><th>RUT</th><th>Razón social</th><th>Ciudad</th><th>Correo</th><th>Estado</th><th></th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${esc(x.rut||"—")}</td><td><strong>${esc(x.legal_name)}</strong><br><span class="muted">${esc(x.trade_name||"")}</span></td><td>${esc(x.city||x.commune||"—")}</td><td>${esc(x.email||"—")}</td><td>${x.active?'<span class="badge ok">ACTIVA</span>':'<span class="badge off">INACTIVA</span>'}</td><td><button class="btn secondary small editCompany" data-id="${x.id}">Editar</button>${(state.me.user.superadmin||state.me.branchOwner)&&x.id===state.me.companyId?`<button class="btn secondary small manageBranches" data-id="${x.id}">Sucursales</button>`:''}</td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">No hay empresas.</div>'}</div>`; $("#newCompany")?.addEventListener("click",()=>companyModal(null)); $$(".editCompany").forEach(b=>b.addEventListener("click",()=>companyModal(r.rows.find(x=>x.id===b.dataset.id))));$$(".manageBranches").forEach(b=>b.addEventListener('click',renderBranches)); }
  function companyModal(x){
    x=x||{};
    const companyName=x.trade_name||x.legal_name||"Empresa",initials=companyName.split(/\s+/).filter(Boolean).slice(0,2).map(v=>v[0]).join("").toUpperCase()||"EM";
    openModal(x.id?"Editar empresa":"Nueva empresa",`<div class="form-grid"><input type="hidden" name="id" value="${esc(x.id||"")}"><label>RUT<input name="rut" value="${esc(x.rut||"")}"></label><label>Razón social<input name="legal_name" required value="${esc(x.legal_name||"")}"></label><label>Nombre fantasía<input name="trade_name" value="${esc(x.trade_name||"")}"></label><label>Giro<input name="business_activity" value="${esc(x.business_activity||"")}"></label><label class="full">Dirección<input name="address" value="${esc(x.address||"")}"></label><label>Comuna<input name="commune" value="${esc(x.commune||"")}"></label><label>Ciudad<input name="city" value="${esc(x.city||"")}"></label><label>Región<input name="region" value="${esc(x.region||"")}"></label><label>Teléfono<input name="phone" value="${esc(x.phone||"")}"></label><label>Correo<input name="email" type="email" value="${esc(x.email||"")}"></label><label>Web<input name="website" value="${esc(x.website||"")}"></label><div class="full company-logo-editor"><div class="company-logo-preview-wrap"><img id="companyLogoPreview" class="company-logo-preview ${x.logo_url?'':'hidden'}" src="${esc(x.logo_url||'')}" alt="Logotipo de la empresa"><div id="companyLogoFallback" class="company-logo-fallback ${x.logo_url?'hidden':''}">${esc(initials)}</div></div><div class="company-logo-copy"><strong>Logotipo de la empresa</strong><label class="btn secondary small company-logo-upload">Seleccionar imagen<input id="companyLogoInput" name="logo_file" type="file" accept="image/*,.png,.jpg,.jpeg,.webp"></label><small id="companyLogoMeta">SiasCloud recorta márgenes vacíos y redondea suavemente el logo antes de guardarlo.</small><label class="company-logo-zoom">Encuadre <input id="companyLogoZoom" type="range" min="1" max="1.65" step="0.05" value="1.06"><span>Acerca el contenido si aún queda pequeño</span></label>${x.logo_url?'<label class="switch-row"><input id="companyLogoRemove" name="logo_remove" type="checkbox"> Quitar logotipo actual</label>':''}</div></div><label class="toggle-card full"><input name="show_logo_documents" type="checkbox" ${x.show_logo_documents!==false?"checked":""}><span><strong>Mostrar logotipo en documentos</strong><small>Aplica a documentos internos y formatos A4/80/58 generados por SiasCloud. El PDF A4 oficial de Facturacion.cl no se modifica.</small></span></label><label class="toggle-card full"><input name="branches_enabled" type="checkbox" ${x.branches_enabled===true?'checked':''}><span><strong>Operación por sucursales</strong><small>La Casa Matriz se conserva y cada usuario tendrá las sedes autorizadas.</small></span></label><label class="switch"><input name="active" type="checkbox" ${x.active!==false?"checked":""}> Empresa activa</label></div>`,async fd=>{
      const o=Object.fromEntries([...fd].filter(([k])=>k!=="logo_file"));
      o.active=fd.get("active")==="on";o.branches_enabled=fd.get('branches_enabled')==='on';o.show_logo_documents=fd.get("show_logo_documents")==="on";o.logo_url=x.logo_url||null;o.logo_remove=fd.get("logo_remove")==="on";
      const file=fd.get("logo_file");if(file instanceof File&&file.size)o.logo_data=await prepareCompanyLogo(file,$("#companyLogoZoom")?.value||1.06);
      await call("companies.save",o);const me=await call("me");state.me=me;refreshCompanyIdentity();startApp();
    });
    bindCompanyLogoPreview();
  }

  async function renderBranches(){
    const data=await call('branches.list');
    const rows=data.rows||[];
    const status=state.me?.branchesEnabled?'<span class="badge ok">Activadas</span>':'<span class="badge off">Desactivadas</span>';
    $('#content').innerHTML=`<div class="card"><div class="toolbar"><div><h2>Sucursales de la empresa</h2><div class="muted">Casa Matriz, comunas, responsables y accesos. ${status}</div></div><div class="row-actions"><button type="button" class="btn secondary" id="backCompanies">Volver a Empresa</button>${state.me?.user?.superadmin?'<button type="button" class="btn secondary" id="ownerBranch">Propietario</button>':''}${data.owner?'<button type="button" class="btn primary" id="newBranch">+ Nueva sucursal</button>':''}</div></div><div class="table-wrap"><table><thead><tr><th>Sucursal</th><th>Código</th><th>Comuna</th><th>Región</th><th>Estado</th><th></th></tr></thead><tbody>${rows.map(x=>`<tr><td><strong>${esc(x.name)}</strong> ${x.is_headquarters?'<span class="badge">Casa Matriz</span>':''}</td><td>${esc(x.code)}</td><td>${esc(x.commune||'—')}</td><td>${esc(x.region||'—')}</td><td>${x.active?'Activa':'Inactiva'}</td><td>${data.owner?`<button class="btn secondary small branchEdit" data-id="${esc(x.id)}">Editar</button>`:''}</td></tr>`).join('')}</tbody></table></div><div class="section-note mt">Las asignaciones de acceso se administran desde Usuarios. Una bodega pertenece a una sola sucursal.</div></div>`;
    $('#backCompanies')?.addEventListener('click',renderCompanies);
    $('#newBranch')?.addEventListener('click',()=>editBranch({}));
    $('#ownerBranch')?.addEventListener('click',assignBranchOwner);
    $$('.branchEdit').forEach(el=>el.addEventListener('click',()=>editBranch(rows.find(x=>x.id===el.dataset.id))));
  }
  async function assignBranchOwner(){
    const r=await call('users.list');
    const us=(r.rows||[]).filter(x=>x.active);
    openModal('Propietario de la empresa',`<div class="form-stack"><p class="muted">Este usuario podrá administrar todas las sucursales y asignar permisos. Solo SUPERADMIN puede designarlo.</p><label>Propietario<select name="user_id" required>${us.map(x=>`<option value="${esc(x.id)}">${esc(x.full_name)} · ${esc(x.email)}</option>`).join('')}</select></label></div>`,async fd=>{await call('branches.owner.set',{user_id:fd.get('user_id')});state.me=await call('me');startApp();await renderBranches();});
  }
  function editBranch(x){
    x=x||{};
    openModal(x.id?'Editar sucursal':'Nueva sucursal',`<div class="form-grid"><input type="hidden" name="id" value="${esc(x.id||'')}"><label>Código<input required maxlength="25" name="code" value="${esc(x.code||'')}" placeholder="SUC-002"></label><label>Nombre de sucursal<input required name="name" value="${esc(x.name||'')}"></label><label>Región<input name="region" value="${esc(x.region||'')}"></label><label>Comuna<input name="commune" list="comunasChile" value="${esc(x.commune||'')}" placeholder="Escribe y selecciona comuna"></label><datalist id="comunasChile">${['Santiago','Independencia','Providencia','Las Condes','Ñuñoa','Maipú','Puente Alto','La Florida','Quilicura','Conchalí','Huechuraba','Recoleta','Vitacura','Estación Central','Cerrillos','Pudahuel','Lo Barnechea','La Reina','San Bernardo','Peñalolén','Macul','San Miguel','Rancagua','Valparaíso','Viña del Mar','Quillota','Concepción','Talcahuano','Temuco','Puerto Montt','Antofagasta','Calama','La Serena','Coquimbo','Iquique','Arica','Copiapó','Talca','Chillán','Valdivia','Osorno','Punta Arenas','Coyhaique'].map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist><label class="full">Dirección<input name="address" value="${esc(x.address||'')}"></label><label>Teléfono<input name="phone" value="${esc(x.phone||'')}"></label><label class="switch-row"><input type="checkbox" name="active" ${x.active!==false?'checked':''} ${x.is_headquarters?'disabled':''}> Sucursal activa</label></div>`,async fd=>{
      await call('branches.save',{id:fd.get('id')||null,code:fd.get('code'),name:fd.get('name'),region:fd.get('region'),commune:fd.get('commune'),address:fd.get('address'),phone:fd.get('phone'),active:x.is_headquarters?true:fd.get('active')==='on'});
      state.me=await call('me');refreshCompanyIdentity();startApp();await renderBranches();
    });
  }

  async function getRoles(){ const r=await call("roles.list"); state.cache.roles=r; return r; }
  async function renderSellers(){
    if(!can('SELLERS_ADMIN'))throw new Error('SIN_PERMISO');
    const branch=state.me.branchId,company=state.me.companyId;
    let rows,legacy=false;
    try{({rows}=await erpCall('pos.sellers'))}
    catch(e){
      if(e.code!=='ACCION_NO_EXISTE')throw e;
      if(state.route!=='sellers'||state.me?.branchId!==branch||state.me?.companyId!==company)return;
      legacy=true;
      rows=[];
      if(can('USER_VIEW')&&(!state.me.branchesEnabled||branch)){
        const users=await call('users.list');
        rows=users.rows.filter(x=>x.active===true&&(!state.me.branchesEnabled||x.branch_ids?.includes(branch))&&
          x.roles?.some(r=>r.active!==false&&['VENDEDOR','SELLER','SALESPERSON'].includes(String(r.code).trim().toUpperCase())))
          .map(x=>({id:x.id,name:x.full_name}));
      }
    }
    if(state.route!=='sellers'||state.me?.branchId!==branch||state.me?.companyId!==company)return;
    const name=state.me.branches?.find(x=>x.id===branch)?.name||'Empresa actual';
    const manage=can('USER_VIEW')&&can('USER_MANAGE');
    $('#content').innerHTML=`<section class="card"><div class="toolbar"><div><span class="eyebrow">${esc(name)}</span><h2>Vendedores (${rows.length})</h2></div><div class="row-actions">${manage&&can('SETTINGS_MANAGE')&&can('SALES_VIEW')?'<button class="btn secondary" id="newLinkedSeller">Responsables y correos</button>':''}${manage?'<button class="btn secondary" id="sellerAccounts" >Asignar rol en Usuarios</button>':''}${legacy?'':'<button class="btn primary" id="sellerPos">Ir al punto de venta</button>'}</div></div>
    <p class="muted">${legacy?'Consulta de cuentas. El servidor aún no admite la selección en caja. Ejecuta MENU_SIASCLOUD.bat, opción 8, y vuelve a iniciar sesión.':'Elige al vendedor al cobrar en el punto de venta.'}${manage?' Para agregar una cuenta, entra en Usuarios, selecciona Editar y marca el rol Vendedor y su sucursal.':''}</p>
    <div class="list">${rows.sort((a,b)=>a.name.localeCompare(b.name,'es')).map(x=>`<div class="list-item"><strong>${esc(x.name)}</strong><span class="badge ok">Activo</span></div>`).join('')||(legacy?'<p>No hay cuentas de vendedor visibles para esta sucursal.</p>':'<p>Sin vendedores activos en esta sucursal.</p>')}</div></section>`;
    $('#newLinkedSeller')?.addEventListener('click',()=>navigate('staff'));
    $('#sellerAccounts')?.addEventListener('click',()=>navigate('users'));
    $('#sellerPos')?.addEventListener('click',()=>navigate('pos'));
  }
  async function renderUsers(){
    const [u,rr]=await Promise.all([call("users.list"),getRoles()]); state.cache.users=u.rows;
    $("#content").innerHTML=`<div class="card"><div class="toolbar"><div><h2>Usuarios</h2><div class="muted">Edita datos, fotografía, roles, clave y estado de acceso.</div></div>${can("USER_MANAGE")?'<button class="btn primary" id="newUser">+ Nuevo usuario</button>':""}</div><div class="table-wrap"><table><thead><tr><th>Usuario</th><th>Roles</th><th>Último ingreso</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${u.rows.map(x=>{const editable=can("USER_MANAGE")&&(!x.superadmin||state.me.user.superadmin);const canToggle=editable&&x.id!==state.me.user.id&&!x.superadmin;return `<tr><td><div class="user-cell"><div class="avatar-frame">${avatarInner(x)}</div><div class="user-cell-copy"><strong>${esc(x.full_name)}</strong><span class="muted">${esc(x.email)}</span></div></div></td><td>${x.superadmin?'<span class="badge warn">SUPERADMIN</span>':(x.roles||[]).map(z=>`<span class="badge off">${esc(nombreRol(z))}</span>`).join(" ")||"—"}</td><td>${esc(fmtDate(x.last_login_at))}</td><td>${x.active?'<span class="badge ok">ACTIVO</span>':'<span class="badge off">INACTIVO</span>'}</td><td><div class="row-actions">${editable?`<button class="btn secondary small editUser" data-id="${x.id}">Editar</button>${!x.superadmin&&can('USER_MANAGE')&&can('ROLE_MANAGE')?`<button class="btn secondary small permissionsUser" data-id="${x.id}">Permisos${x.permissions_customized?' · Personalizados':''}</button>`:''}${x.id!==state.me.user.id?`<button class="btn secondary small resetUser" data-id="${x.id}">Clave</button>`:''}${canToggle?`<button class="btn ${x.active?'danger':'primary'} small toggleUser" data-id="${x.id}" data-active="${!x.active}">${x.active?'Desactivar':'Activar'}</button>`:''}`:"—"}</div></td></tr>`}).join("")}</tbody></table></div></div>`;
    $("#newUser")?.addEventListener("click",()=>userModal(null,rr.roles));
    $$(".editUser").forEach(b=>b.addEventListener("click",()=>userModal(u.rows.find(x=>x.id===b.dataset.id),rr.roles)));
    $$(".permissionsUser").forEach(b=>b.addEventListener("click",()=>userPermissionsModal(u.rows.find(x=>x.id===b.dataset.id),b)));
    $$(".resetUser").forEach(b=>b.addEventListener("click",()=>resetPassword(b.dataset.id)));
    $$(".toggleUser").forEach(b=>b.addEventListener("click",async()=>{setBusy(b,true,"Actualizando…");try{await call("users.toggle",{id:b.dataset.id,active:b.dataset.active==="true"});toast("Estado actualizado");render()}catch(e){toast(errorText(e),true)}finally{if(b.isConnected)setBusy(b,false)}}));
  }
  function userModal(x,roles){
    x=x||{};const selected=new Set((x.roles||[]).map(z=>z.code)),hasPhoto=Boolean(x.profile_photo_url),initials=userInitials(x),roleOptions=roles.filter(r=>r.code!=="SUPERADMIN"&&r.active!==false);
    openModal(x.id?"Editar usuario":"Nuevo usuario",`<div class="profile-editor"><div class="profile-photo-panel"><img id="profilePhotoPreview" class="profile-photo-preview ${hasPhoto?'':'hidden'}" src="${esc(x.profile_photo_url||'')}" alt="Foto de perfil"><div id="profilePhotoPlaceholder" class="profile-photo-placeholder ${hasPhoto?'hidden':''}">${esc(initials)}</div><label class="btn secondary small profile-upload-label">${hasPhoto?'Cambiar foto':'Agregar foto'}<input id="profilePhotoInput" name="profile_photo" type="file" accept="image/jpeg,image/png,image/webp"></label>${hasPhoto?'<label class="switch-row"><input id="profilePhotoRemove" type="checkbox" name="remove_photo"> Quitar foto</label>':''}<small>La foto se optimiza antes de enviarse.</small></div><div class="profile-fields"><input type="hidden" name="id" value="${esc(x.id||'')}"><label>Nombre<input name="full_name" required value="${esc(x.full_name||'')}"></label><label>Correo<input name="email" type="email" required value="${esc(x.email||'')}"></label>${!x.id?'<label>Clave inicial<input name="password" type="password" required minlength="10" placeholder="Mayúscula + minúscula + número"></label>':""}${x.superadmin?'<div class="profile-role-note">Este usuario es SUPERADMIN. Sus permisos globales no dependen de roles de empresa.</div>':`<div><strong>Roles de empresa</strong><div class="perm-grid mt">${roleOptions.map(r=>`<label class="perm-item"><input type="checkbox" name="roles" value="${r.id}" ${selected.has(r.code)?"checked":""}> ${esc(r.name)}</label>`).join("")||'<span class="muted">No hay roles activos.</span>'}</div></div>`}${!x.superadmin&&state.me.branchesEnabled?`<div class="full c30-branch-roles"><strong>Sucursales autorizadas</strong><div class="perm-grid mt">${(state.me.branches||[]).map(b=>`<label class="perm-item"><input type="checkbox" name="branches" value="${esc(b.id)}" ${(x.branch_ids||[]).includes(b.id)||!x.id&&b.is_headquarters?'checked':''}> ${esc(b.name)} · ${esc(b.commune||'')}</label>`).join('')||'<span class="muted">No hay sucursales disponibles.</span>'}</div><small>Las sedes no marcadas no estarán disponibles para el usuario.</small></div>`:''}<label class="switch-row"><input name="active" type="checkbox" ${x.active!==false?"checked":""} ${x.id===state.me.user.id?'disabled':''}> Usuario activo</label>${!x.id?'<label class="switch-row"><input name="must_change_password" type="checkbox" checked> Solicitar cambio de clave</label>':""}</div></div>`,async fd=>{const o={id:fd.get("id"),full_name:fd.get("full_name"),email:fd.get("email"),active:x.id===state.me.user.id?true:fd.get("active")==="on",must_change_password:fd.get("must_change_password")==="on",role_ids:x.superadmin?undefined:fd.getAll("roles"),branch_ids:x.superadmin||!state.me.branchesEnabled?undefined:fd.getAll('branches'),profile_photo_remove:fd.get("remove_photo")==="on"};if(!x.id)o.password=fd.get("password");const file=fd.get("profile_photo");if(file instanceof File&&file.size)o.profile_photo_data=await prepareProfilePhoto(file);await call("users.save",o);if(x.id===state.me.user.id){state.me=await call("me");refreshIdentity();}});
    bindProfilePreview();
  }
  async function userPermissionsModal(user,sourceButton){
    if(!user||sourceButton?.dataset.busy==='1')return;
    setBusy(sourceButton,true,'Cargando…');
    try{
      const data=await call('users.permissions.get',{user_id:user.id});
      if(state.route!=='users')return;
      const roleIds=new Set(data.role_permission_ids||[]),savedCustom=new Set(data.custom_permission_ids||[]);
      const all=data.permissions||[],modules=[...new Set(all.map(v=>v.module||'General'))];
      openModal('Permisos de '+(data.full_name||user.full_name),`<div class="sias-individual-permissions">
        <div class="section-note"><strong>Permisos individuales del usuario</strong><p>Si no personalizas, el usuario hereda los permisos actuales de sus roles. Al personalizar se reemplaza el conjunto completo de permisos para este usuario y empresa.</p></div>
        <div class="sias-permission-mode">
          <label class="sias-permission-choice"><input type="radio" name="permission_mode" value="ROLE" ${data.mode==='ROLE'?'checked':''}><span><strong>Heredar permisos del rol</strong><small>Se actualizan cuando cambian los roles.</small></span></label>
          <label class="sias-permission-choice"><input type="radio" name="permission_mode" value="CUSTOM" ${data.mode==='CUSTOM'?'checked':''}><span><strong>Permisos personalizados</strong><small>Aplicar exclusivamente los permisos seleccionados aquí.</small></span></label>
        </div>
        <div class="sias-permission-heading"><strong>Permisos por módulo</strong><span id="individualPermissionCount" class="muted"></span></div>
        ${modules.map(group=>`<div class="sias-permission-group"><div class="sias-permission-group-name">${esc(nombreModulo(group))}</div><div class="perm-grid">${all.filter(v=>(v.module||'General')===group).map(v=>`<label class="perm-item"><input type="checkbox" name="individual_permissions" value="${esc(v.id)}"><span>${esc(nombrePermiso(v))}</span></label>`).join('')}</div></div>`).join('')}
        <div class="muted sias-permission-mode-help" id="individualPermissionHelp"></div>
      </div>`,async fd=>{
        const mode=fd.get('permission_mode')==='CUSTOM'?'CUSTOM':'ROLE';
        const permission_ids=mode==='CUSTOM'?fd.getAll('individual_permissions'):[];
        await call('users.permissions.save',{user_id:user.id,mode,permission_ids});
        return {toast:mode==='CUSTOM'?'Permisos individuales aplicados':'Permisos restaurados desde los roles'};
      },'Guardar permisos');
      const form=$('#modalForm');
      const paint=()=>{
        const mode=form.querySelector('input[name="permission_mode"]:checked')?.value||'ROLE';
        const custom=mode==='CUSTOM',selected=custom?(data.mode==='CUSTOM'?savedCustom:roleIds):roleIds;
        const checkboxes=[...form.querySelectorAll('input[name="individual_permissions"]')];
        for(const box of checkboxes){box.checked=selected.has(box.value);box.disabled=!custom;}
        const count=$('#individualPermissionCount');if(count)count.textContent=`${checkboxes.filter(x=>x.checked).length} de ${checkboxes.length} permisos`;
        const help=$('#individualPermissionHelp');if(help)help.textContent=custom?'Permisos personalizados: solo se aplicará lo seleccionado, aunque posteriormente cambie el rol.':'Permisos heredados: se muestran solo para consulta. Selecciona «Personalizados» para editarlos.';
      };
      form.querySelectorAll('input[name="permission_mode"]').forEach(x=>x.addEventListener('change',paint));
      form.querySelectorAll('input[name="individual_permissions"]').forEach(x=>x.addEventListener('change',()=>{
        if(form.querySelector('input[name="permission_mode"]:checked')?.value==='CUSTOM'){
          savedCustom.clear();form.querySelectorAll('input[name="individual_permissions"]:checked').forEach(c=>savedCustom.add(c.value));
          data.mode='CUSTOM';
          const count=$('#individualPermissionCount');if(count)count.textContent=`${savedCustom.size} de ${all.length} permisos`;
        }
      }));
      paint();
    }catch(error){toast(errorText(error),true);}
    finally{if(sourceButton?.isConnected)setBusy(sourceButton,false);}
  }

  function resetPassword(id){openModal("Restablecer clave",`<div class="form-stack"><label>Nueva clave<input name="password" type="password" required minlength="10"></label><label class="switch-row"><input name="must_change_password" type="checkbox" checked> Solicitar cambio al próximo ingreso</label><div class="section-note">Al guardar se revocarán las sesiones existentes de este usuario.</div></div>`,async fd=>call("users.resetPassword",{id,password:fd.get("password"),must_change_password:fd.get("must_change_password")==="on"}),"Restablecer");}

  async function renderSecurity(){
    const r=await getRoles();
    $("#content").innerHTML=`<div class="card"><div class="toolbar"><div><h2>Roles y permisos</h2><div class="muted">Los roles personalizados son por empresa. Los roles de sistema sólo los puede editar el SUPERADMIN.</div></div>${can("ROLE_MANAGE")?'<div class="row-actions"><button class="btn secondary" type="button" id="installRolePresets">Agregar 9 perfiles operativos</button><button class="btn primary" id="newRole">+ Nuevo rol</button></div>':""}</div><div class="table-wrap"><table><thead><tr><th>Rol</th><th>Permisos</th><th>Tipo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${r.roles.map(x=>{const editable=can("ROLE_MANAGE")&&(!x.system||state.me.user.superadmin);return `<tr><td><strong>${esc(nombreRol(x))}</strong><br><span class="muted">${esc(x.description||"")}</span></td><td>${x.permission_ids.length}</td><td>${x.system?'<span class="badge warn">SISTEMA</span>':'<span class="badge off">PERSONALIZADO</span>'}</td><td>${x.active!==false?'<span class="badge ok">ACTIVO</span>':'<span class="badge off">INACTIVO</span>'}</td><td>${editable?`<button class="btn secondary small editRole" data-id="${x.id}">Editar</button>`:"—"}</td></tr>`}).join("")}</tbody></table></div></div>`;
    $("#installRolePresets")?.addEventListener("click",async e=>{
      const btn=e.currentTarget;if(btn.dataset.busy==="1")return;setBusy(btn,true,'Creando roles…');
      try{const result=await call('roles.presets.install');toast(result.created?`${result.created} perfiles operativos agregados`:'Los perfiles ya existen: se conservan sus permisos');await renderSecurity();}
      catch(error){toast(errorText(error),true);}finally{if(btn.isConnected)setBusy(btn,false);}
    });
    $("#newRole")?.addEventListener("click",()=>roleModal(null,r));
    $$(".editRole").forEach(b=>b.addEventListener("click",()=>roleModal(r.roles.find(x=>x.id===b.dataset.id),r)));
  }
  function roleModal(x,r){
    x=x||{};const selected=new Set(x.permission_ids||[]),isSystem=Boolean(x.system);
    openModal(x.id?"Editar rol":"Nuevo rol",`<div class="form-grid"><input type="hidden" name="id" value="${esc(x.id||'')}"><label>Identificador interno del rol<input name="code" required value="${esc(x.code||'')}" ${isSystem?'readonly':''}></label><label>Nombre<input name="name" required value="${esc(x.name||'')}"></label><label class="full">Descripción<input name="description" value="${esc(x.description||'')}"></label>${isSystem?'<div class="full role-system-note">Rol de sistema global. Como SUPERADMIN puedes editar su nombre, descripción y permisos; el código permanece protegido para no romper integraciones.</div>':''}<div class="full"><strong>Permisos</strong><div class="perm-grid mt">${r.permissions.map(p=>`<label class="perm-item"><input type="checkbox" name="permissions" value="${p.id}" ${selected.has(p.id)?"checked":""}> <strong>${esc(nombreModulo(p.module))}</strong> · ${esc(nombrePermiso(p))}</label>`).join("")}</div></div>${!isSystem?`<label class="switch-row"><input name="active" type="checkbox" ${x.active!==false?'checked':''}> Rol activo</label>`:''}</div>`,async fd=>call("roles.save",{...Object.fromEntries(fd),active:isSystem?true:fd.get("active")==="on",permission_ids:fd.getAll("permissions")}));
  }

  async function renderModules(){const r=await call("modules.list");$("#content").innerHTML=`<div class="card"><div class="toolbar"><h2>Módulos del sistema</h2></div><div class="list">${r.rows.map(x=>`<div class="list-item"><div><strong>${esc(x.name)}</strong><div class="muted">${esc(x.description||"")}</div></div><button class="btn ${x.active?'danger':'primary'} small modToggle" data-code="${x.code}" data-active="${!x.active}" ${(!state.me.user.superadmin||(["DASHBOARD","SETTINGS"].includes(x.code)&&x.active))?'disabled':''}>${x.active?'Desactivar':'Activar'}</button></div>`).join("")}</div></div>`;$$('.modToggle').forEach(b=>b.addEventListener('click',async()=>{setBusy(b,true,'Actualizando…');try{await call('modules.toggle',{code:b.dataset.code,active:b.dataset.active==='true'});toast('Módulo actualizado');render()}catch(e){toast(errorText(e),true)}finally{if(b.isConnected)setBusy(b,false)}}));}

  async function renderNotifications(){const r=await call("notifications.list");$("#content").innerHTML=`<div class="card"><div class="toolbar"><div><h2>Notificaciones</h2><div class="muted">Centro completo de avisos del sistema.</div></div><button class="btn secondary" id="readAll">Marcar todas como leídas</button></div><div class="list">${r.rows.length?r.rows.map(x=>`<div class="list-item"><div><strong>${esc(x.title)}</strong><div>${esc(x.message)}</div><small class="muted">${esc(fmtDate(x.created_at))}</small></div>${x.read?'<span class="badge off">LEÍDA</span>':`<button class="btn primary small readOne" data-id="${x.id}">Marcar leída</button>`}</div>`).join(""):'<div class="empty">Sin notificaciones.</div>'}</div></div>`;$("#readAll")?.addEventListener("click",async e=>{const b=e.currentTarget;setBusy(b,true,"Actualizando…");try{await call("notifications.readAll");toast("Notificaciones actualizadas");await refreshNotificationBell();render()}finally{if(b.isConnected)setBusy(b,false)}});$$(".readOne").forEach(b=>b.addEventListener("click",async()=>{setBusy(b,true,"Actualizando…");try{await call("notifications.read",{id:b.dataset.id});await refreshNotificationBell();render()}finally{if(b.isConnected)setBusy(b,false)}}));}
  const auditViewState={offset:0,limit:50,module:'',operation:'',user_id:'',from:'',to:'',rows:[],sessions:[],actors:[],has_more:false};
  const monitorViewState={offset:0,limit:50,severity:'',category:'',status:'OPEN',from:'',to:'',rows:[],total:0,listError:null,overview:null,overviewError:null,refreshedAt:null};
  let monitorInterval=null;
  const auditLocalTime=v=>v?new Intl.DateTimeFormat('es-CL',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(new Date(v)):'—';
  const auditOrigin=ua=>{const s=String(ua||'');if(/Android|Bliss/i.test(s))return 'Android / Bliss OS';if(/Windows/i.test(s))return 'Windows';if(/Macintosh|Mac OS/i.test(s))return 'macOS';if(/Linux/i.test(s))return 'Linux';return s?'Otro equipo':'No registrado';};
  const auditUser=x=>x.actor_name||x.operator?.full_name||x.actor_email||x.operator?.email||(x.user_id?'Usuario sin ficha':'Sistema');
  function auditCsv(rows){
    const fields=['id','fecha_hora_chile','usuario','correo','modulo','accion','entidad','registro','sesion_inicio_chile','ip','equipo','detalle'];
    const cell=v=>{let t=String(v??'').replaceAll('\\r',' ').replaceAll('\\n',' ');if(/^[\s]*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"';};
    const out=[fields.join(';')];for(const x of rows){const vals=[x.id,auditLocalTime(x.created_at),auditUser(x),x.actor_email||x.operator?.email||'',x.module,x.action,x.entity||'',x.entity_id||'',auditLocalTime(x.session_started_at||x.session?.created_at),x.ip||'',auditOrigin(x.user_agent),JSON.stringify(x.detail||{})];out.push(vals.map(cell).join(';'));}
    const blob=new Blob(['\ufeff'+out.join('\r\n')],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='SiasCloud_Auditoria_'+new Date().toISOString().slice(0,10)+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  }
  function auditDetailDialog(data,kind='event'){
    const dialog=$('#siasAuditDetails');if(!dialog)return;
    const s=data.session||{},actor=data.operator||{};
    const originalId=kind==='session'?data.id:data.session_id;
    const sessionKnown=kind==='session'||Boolean(data.session_exact);
    const fields=kind==='session'?
      [['Usuario',actor.full_name||actor.email||'Usuario sin ficha'],['Correo',actor.email||'—'],['ID usuario',data.user_id||'—'],['Inicio de sesión',auditLocalTime(data.created_at)],['Última actividad',auditLocalTime(data.last_seen_at)],['Expiración',auditLocalTime(data.expires_at)],['Cierre',auditLocalTime(data.revoked_at)],['Estado',data.revoked?'Cerrada':new Date(data.expires_at)<new Date()?'Expirada':'Vigente'],['IP',data.ip||'—'],['Equipo',auditOrigin(data.user_agent)],['ID de sesión',data.id]]:
      [['ID movimiento',data.id],['Fecha y hora',auditLocalTime(data.created_at)],['Usuario responsable',auditUser(data)],['Correo',data.actor_email||actor.email||'—'],['ID usuario',data.user_id||'—'],['Empresa',data.company_id||'—'],['Módulo',nombreModulo(data.module||'—')],['Acción',accionVisible(data.action||'—')],['Entidad',data.entity||'—'],['Registro afectado',data.entity_id||'—'],['Inicio de sesión',sessionKnown?auditLocalTime(data.session_started_at||s.created_at):'Sin vinculación exacta (registro anterior o generado en SQL)'],['Última actividad',s.last_seen_at?auditLocalTime(s.last_seen_at):'No disponible'],['IP',data.ip||s.ip||'—'],['Equipo',auditOrigin(data.user_agent||s.user_agent)],['ID de sesión',originalId||'No registrada']];
    const extra=kind==='session'?'':`<div class="sias-audit-detail-title">Detalle de la operación</div><pre class="sias-audit-json">${esc(JSON.stringify(data.detail||{},null,2))}</pre>`;
    dialog.innerHTML=`<div class="sias-audit-dialog-head"><h3>${kind==='session'?'Detalle de acceso':'Detalle del movimiento'}</h3><button class="icon-btn" type="button" data-audit-close aria-label="Cerrar detalle">×</button></div><div class="sias-audit-detail-grid">${fields.map(([label,v])=>`<div><small>${esc(label)}</small><strong>${esc(v)}</strong></div>`).join('')}</div>${extra}<div class="sias-audit-dialog-foot"><button class="btn secondary" type="button" data-audit-close>Cerrar</button></div>`;
    dialog.querySelectorAll('[data-audit-close]').forEach(btn=>btn.onclick=()=>dialog.close());
    dialog.showModal();
  }
  const monitorSeverity=(value)=>{const v=String(value||'INFO').toUpperCase();return `<span class="badge ${['CRITICAL','ERROR'].includes(v)?'off':v==='WARN'?'warn':'ok'}">${esc(({CRITICAL:'Crítica',ERROR:'Error',WARN:'Advertencia',INFO:'Información'})[v]||v)}</span>`;};
  const monitorCategory=(code)=>({'DTE':'Facturación tributaria','IMPORT':'Importaciones','POS':'Punto de venta','CASH':'Caja','INVENTORY':'Inventario','BACKUP':'Respaldos','SECURITY':'Seguridad','EDGE':'Conexión con servicios','PORTAL':'Portal Mayorista','SYSTEM':'Sistema'})[String(code||'').toUpperCase()]||String(code||'Sin categoría').replaceAll('_',' ');
  const monitorStatus=(v)=>({'CRITICAL':'Crítica','ERROR':'Error','WARN':'Advertencia','INFO':'Información','INDETERMINADO':'Indeterminado','RECHAZADO':'Rechazado','FAILED':'Fallida','ERROR':'Error','GENERATED':'Generado','DOWNLOADED':'Descargado','USED':'Utilizado','RESTORED':'Restaurado','SIN_ALERTAS':'Sin registros problemáticos','ATENCION':'Requiere revisión','NO_DISPONIBLE':'Consulta no disponible','SIN_REGISTROS':'Sin registros','INFORMATIVO':'Informativo'})[String(v||'').toUpperCase()]||String(v||'No informado').replaceAll('_',' ');
  const monitorNumber=x=>Number(x||0).toLocaleString('es-CL');
  function monitorPayload(){const m=monitorViewState;return {limit:m.limit,offset:m.offset,severity:m.severity||undefined,category:m.category||undefined,status:m.status,from:m.from?new Date(m.from+'T00:00:00').toISOString():undefined,to:m.to?new Date(m.to+'T23:59:59.999').toISOString():undefined};}
  async function monitorLoad(){
    const [list,overview]=await Promise.allSettled([call('monitoring.list',monitorPayload()),call('monitoring.overview')]);
    const m=monitorViewState;m.refreshedAt=new Date().toISOString();
    if(list.status==='fulfilled'){m.rows=list.value.rows||[];m.total=Number(list.value.total||0);m.listError=null;}
    else{m.rows=[];m.total=0;m.listError=errorText(list.reason,'No se pudo consultar las incidencias');}
    if(overview.status==='fulfilled'){m.overview=overview.value;m.overviewError=null;}
    else{m.overview=null;m.overviewError=errorText(overview.reason,'No se pudo comprobar el estado de monitoreo');}
    return m;
  }
  function monitorExportCsv(){
    const m=monitorViewState;if(m.listError){toast('No se pueden exportar datos sin una consulta correcta',true);return;}
    const values=[['ID','Fecha Chile','Gravedad','Categoría','Usuario','Incidencia','Registro','Estado','Resuelta el','Solicitud']];
    for(const x of m.rows)values.push([x.id,auditLocalTime(x.created_at),monitorStatus(x.severity),monitorCategory(x.category),x.operator?.full_name||x.operator?.email||'Sistema',x.message||'',`${x.entity||''} ${x.entity_id||''}`,x.resolved?'Resuelta':'Abierta',auditLocalTime(x.resolved_at),x.request_id||'']);
    const cell=v=>{let t=String(v??'').replace(/[\r\n]/g,' ');if(/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"';};
    const out=values.map(row=>row.map(cell).join(';')).join('\r\n');
    const blob=new Blob(['\ufeff'+out],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`SiasCloud_Incidencias_${new Date().toISOString().slice(0,10)}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  }
  function monitorDetails(x){
    const dialog=$('#siasAuditDetails');if(!dialog)return;
    const cells=[['Fecha',auditLocalTime(x.created_at)],['Gravedad',monitorStatus(x.severity)],['Categoría',monitorCategory(x.category)],['Estado',x.resolved?'Resuelta':'Abierta'],['Usuario',x.operator?.full_name||x.operator?.email||'Sistema'],['Acción',accionVisible(x.action||'—')],['Registro',`${x.entity||'—'} ${x.entity_id||''}`],['Solicitud',x.request_id||'No registrada'],['Resuelta el',auditLocalTime(x.resolved_at)]];
    dialog.innerHTML=`<div class="sias-audit-dialog-head"><h3>Detalle de incidencia</h3><button type="button" class="icon-btn" data-audit-close aria-label="Cerrar">×</button></div><div class="sias-audit-detail-grid">${cells.map(([label,value])=>`<div><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`).join('')}</div><div class="sias-audit-detail-title">Descripción</div><p>${esc(x.message||'Sin descripción')}</p><div class="sias-audit-detail-title">Información técnica registrada</div><pre class="sias-audit-json">${esc(JSON.stringify(x.detail||{},null,2))}</pre><div class="sias-audit-dialog-foot"><button class="btn secondary" data-audit-close type="button">Cerrar</button></div>`;
    dialog.querySelectorAll('[data-audit-close]').forEach(b=>b.onclick=()=>dialog.close());dialog.showModal();
  }
  function monitorHTML(){
    const m=monitorViewState,o=m.overview;
    const sel=(v,k)=>v===k?' selected':'';
    const counts=o?`<div class="sias-monitor-stats">${[['Abiertas',o.open],['Críticas',o.critical],['Errores',o.error],['Advertencias',o.warning],['Resueltas',o.resolved],['Últimas 24 horas',o.last_24h]].map(([label,n])=>`<div><strong>${monitorNumber(n)}</strong><span>${label}</span></div>`).join('')}</div>`:`<p class="sias-monitor-error" role="alert">No se pudo consultar el resumen: ${esc(m.overviewError||'Servicio no disponible')}. Los contadores no están verificados.</p>`;
    const probes=o?.probes||[];
    const sources=probes.length?`<div class="sias-monitor-sources">${probes.map(x=>`<div class="sias-monitor-source"><div class="sias-monitor-source-title"><strong>${esc(x.label)}</strong><span class="badge ${x.status==='NO_DISPONIBLE'||x.status==='ATENCION'?'warn':'off'}">${esc(monitorStatus(x.status))}</span></div><div class="sias-monitor-source-detail">${x.count===null?(x.latest_at?'Registrado '+esc(auditLocalTime(x.latest_at))+' · '+esc(monitorStatus(x.latest_status)):'Sin fecha confirmada'):monitorNumber(x.count)+' registros'}${x.status==='NO_DISPONIBLE'?' · No se pudo verificar esta fuente':''}</div></div>`).join('')}</div>`:'';
    const rows=m.rows.map(x=>`<tr><td class="sias-audit-date">${esc(auditLocalTime(x.created_at))}</td><td>${monitorSeverity(x.severity)}</td><td>${esc(monitorCategory(x.category))}</td><td>${esc(x.operator?.full_name||x.operator?.email||'Sistema')}</td><td class="sias-monitor-message">${esc(x.message||'—')}</td><td>${esc(x.entity||'—')}<small>${esc(x.entity_id||'')}</small></td><td>${x.resolved?'<span class="badge ok">Resuelta</span>':'<span class="badge warn">Abierta</span>'}</td><td><div class="sias-monitor-actions"><button type="button" class="btn secondary small" data-monitor-detail="${esc(x.id)}">Ver</button>${!x.resolved&&can('SETTINGS_MANAGE')?`<button type="button" class="btn secondary small" data-monitor-resolve="${esc(x.id)}">Marcar resuelta</button>`:''}</div></td></tr>`).join('');
    const empty=m.listError?`<tr><td colspan="8" class="sias-monitor-error" role="alert">Consulta fallida: ${esc(m.listError)}. No se puede concluir que no existan incidencias.</td></tr>`:'<tr><td colspan="8">Sin incidencias para los filtros seleccionados.</td></tr>';
    const health=m.listError||m.overviewError?'Consulta incompleta':probes.some(x=>x.status==='NO_DISPONIBLE')?'Fuentes parcialmente disponibles':o?.critical||o?.error||probes.some(x=>x.status==='ATENCION')?'Requiere atención':'Datos consultados';
    return `<div class="card mt sias-monitor-center"><div class="toolbar sias-monitor-header"><div><h2>Centro de Monitoreo y Diagnóstico</h2><span class="muted">Incidencias y señales operativas registradas en la empresa</span></div><div class="sias-monitor-actions"><span class="sias-monitor-health">${esc(health)}</span><button type="button" class="btn secondary small" id="monitorRefresh">Actualizar</button><button type="button" class="btn secondary small" id="monitorExport" ${m.listError?'disabled':''}>Exportar CSV</button></div></div><p class="sias-monitor-meta">Última consulta: ${esc(auditLocalTime(m.refreshedAt))}. Actualización automática cada 60 segundos cuando esta pantalla está abierta.</p>${counts}${sources}<p class="sias-monitor-note">${esc(o?.explanation||'La falta de registros no garantiza la disponibilidad de servicios externos. La consulta de monitoreo requiere conexión al servidor.')}</p><div class="sias-monitor-filters"><label>Gravedad<select id="monitorSeverity"><option value="">Todas</option>${[['CRITICAL','Crítica'],['ERROR','Error'],['WARN','Advertencia'],['INFO','Información']].map(([v,t])=>`<option value="${v}"${sel(m.severity,v)}>${t}</option>`).join('')}</select></label><label>Estado<select id="monitorStatus"><option value="ALL"${sel(m.status,'ALL')}>Todas</option><option value="OPEN"${sel(m.status,'OPEN')}>Abiertas</option><option value="RESOLVED"${sel(m.status,'RESOLVED')}>Resueltas</option></select></label><label>Categoría<input id="monitorCategory" maxlength="40" placeholder="Ej. POS, DTE, IMPORT" value="${esc(m.category)}"></label><label>Desde<input type="date" id="monitorFrom" value="${esc(m.from)}"></label><label>Hasta<input type="date" id="monitorTo" value="${esc(m.to)}"></label><div class="sias-monitor-actions"><button type="button" class="btn primary small" id="monitorApply">Filtrar</button><button type="button" class="btn secondary small" id="monitorClear">Limpiar</button></div></div><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Nivel</th><th>Categoría</th><th>Usuario</th><th>Incidencia</th><th>Registro</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${rows||empty}</tbody></table></div><div class="sias-audit-pager"><span>Mostrando ${m.rows.length?m.offset+1:0}–${m.offset+m.rows.length} de ${m.listError?'—':monitorNumber(m.total)}</span><button type="button" class="btn secondary small" id="monitorPrev" ${m.offset===0||m.listError?'disabled':''}>Anterior</button><button type="button" class="btn secondary small" id="monitorNext" ${m.listError||m.offset+m.rows.length>=m.total?'disabled':''}>Siguiente</button></div></div>`;
  }
  function monitorBind(){
    const m=monitorViewState;const reload=async(button)=>{if(button)setBusy(button,true,'Actualizando…');try{await monitorLoad();const area=$('#monitorArea');if(area){area.innerHTML=monitorHTML();const badge=$('#monitorOpenAuditSummary');if(badge)badge.textContent=monitorViewState.overview?monitorNumber(monitorViewState.overview.open):'—';monitorBind();}}finally{if(button?.isConnected)setBusy(button,false);}};
    $('#monitorRefresh')?.addEventListener('click',e=>reload(e.currentTarget));
    $('#monitorExport')?.addEventListener('click',monitorExportCsv);
    $('#monitorApply')?.addEventListener('click',e=>{const from=$('#monitorFrom').value,to=$('#monitorTo').value;if(from&&to&&from>to){toast('La fecha inicial no puede superar la final',true);return;}Object.assign(m,{offset:0,severity:$('#monitorSeverity').value,status:$('#monitorStatus').value,category:$('#monitorCategory').value.trim().toUpperCase(),from,to});reload(e.currentTarget);});
    $('#monitorClear')?.addEventListener('click',e=>{Object.assign(m,{offset:0,severity:'',status:'OPEN',category:'',from:'',to:''});reload(e.currentTarget);});
    $('#monitorPrev')?.addEventListener('click',e=>{m.offset=Math.max(0,m.offset-m.limit);reload(e.currentTarget);});
    $('#monitorNext')?.addEventListener('click',e=>{m.offset+=m.limit;reload(e.currentTarget);});
    $$('[data-monitor-detail]').forEach(b=>b.addEventListener('click',()=>{const x=m.rows.find(v=>String(v.id)===b.dataset.monitorDetail);if(x)monitorDetails(x);}));
    $$('[data-monitor-resolve]').forEach(b=>b.addEventListener('click',async()=>{setBusy(b,true,'Actualizando…');try{await call('monitoring.resolve',{id:b.dataset.monitorResolve});toast('Incidencia marcada como resuelta');await reload();}catch(e){toast(errorText(e),true);}finally{if(b.isConnected)setBusy(b,false);}}));
  }
  function monitorAutoRefresh(){
    if(monitorInterval!==null)clearInterval(monitorInterval);
    monitorInterval=setInterval(async()=>{
      if(state.route!=='audit'){clearInterval(monitorInterval);monitorInterval=null;return;}
      const area=$('#monitorArea');if(!area||$('#siasAuditDetails')?.open)return;
      if(area.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement?.tagName))return;
      try{await monitorLoad();if(state.route==='audit'&&area.isConnected){area.innerHTML=monitorHTML();const badge=$('#monitorOpenAuditSummary');if(badge)badge.textContent=monitorViewState.overview?monitorNumber(monitorViewState.overview.open):'—';monitorBind();}}catch(err){console.warn('Monitoreo: actualización no completada',err);}
    },60000);
  }
  async function renderAudit(){
    const a=auditViewState;
    const payload={limit:a.limit,offset:a.offset,module:a.module||undefined,operation:a.operation||undefined,user_id:a.user_id||undefined,
      from:a.from?new Date(a.from+'T00:00:00').toISOString():undefined,to:a.to?new Date(a.to+'T23:59:59.999').toISOString():undefined};
    const [r,sessionResult,actorsResult]=await Promise.all([
      call('audit.list',payload),call('audit.sessions',{limit:40}),call('audit.actors').catch(()=>({rows:[]}))
    ]);
    await monitorLoad();
    a.rows=r.rows||[];a.sessions=sessionResult.rows||[];a.actors=actorsResult.rows||[];a.has_more=Boolean(r.has_more);
    const options=[['','Todos'],...['SECURITY','DOCUMENTS','POS','PRODUCTS','INVENTORY','CUSTOMERS','SALES','BILLING','SII','IMPORT','BANKS','HR','STAFF','SETTINGS','SYSTEM','CASH','STORE','REPORTS'].map(v=>[v,nombreModulo(v)])];
    const selected=(key,val)=>String(key)===String(val)?' selected':'';
    const filterForm=`<div class="sias-audit-filters"><label>Módulo<select id="auditModule">${options.map(([v,t])=>`<option value="${esc(v)}"${selected(v,a.module)}>${esc(t)}</option>`).join('')}</select></label><label>Acción<input id="auditOperation" value="${esc(a.operation)}" placeholder="Filtrar por identificador de acción"></label><label>Usuario<select id="auditUser"><option value="">Todos</option>${a.actors.map(u=>`<option value="${esc(u.id)}"${selected(u.id,a.user_id)}>${esc(u.full_name||u.email||u.id)}</option>`).join('')}</select></label><label>Desde<input id="auditFrom" type="date" value="${esc(a.from)}"></label><label>Hasta<input id="auditTo" type="date" value="${esc(a.to)}"></label><div class="sias-audit-filter-buttons"><button type="button" class="btn primary" id="auditApply">Filtrar</button><button type="button" class="btn secondary" id="auditClear">Limpiar</button></div></div>`;
    const movements=a.rows.map(x=>`<tr><td class="sias-audit-date">${esc(auditLocalTime(x.created_at))}</td><td><strong>${esc(auditUser(x))}</strong><small>${esc(x.actor_email||x.operator?.email||'')}</small></td><td>${esc(nombreModulo(x.module||'—'))}</td><td>${esc(accionVisible(x.action||'—'))}</td><td><strong>${esc(x.entity||'—')}</strong><small>${esc(x.entity_id||'')}</small></td><td>${x.session_exact?`<span class="badge ok">Vinculada</span>`:'<span class="badge off">No vinculada</span>'}</td><td><button class="btn secondary small" data-audit-event="${esc(x.id)}" type="button">Ver detalle</button></td></tr>`).join('');
    const sessions=a.sessions.map(x=>`<tr><td>${esc(auditLocalTime(x.created_at))}</td><td><strong>${esc(x.operator?.full_name||x.operator?.email||'Usuario sin ficha')}</strong><small>${esc(x.operator?.email||'')}</small></td><td>${esc(auditLocalTime(x.last_seen_at))}</td><td>${esc(x.ip||'—')}</td><td>${esc(auditOrigin(x.user_agent))}</td><td>${x.revoked?'<span class="badge off">Cerrada</span>':new Date(x.expires_at)<new Date()?'<span class="badge off">Expirada</span>':'<span class="badge ok">Vigente</span>'}</td><td><button class="btn secondary small" type="button" data-audit-session="${esc(x.id)}">Ver</button></td></tr>`).join('');
    $('#content').innerHTML=`<section class="sias-audit-root">
      <div class="sias-audit-summary"><div><strong>${a.rows.length}</strong><span>Movimientos en esta página</span></div><div><strong>${a.sessions.length}</strong><span>Accesos recientes</span></div><div><strong id="monitorOpenAuditSummary">${monitorViewState.overview?monitorNumber(monitorViewState.overview.open):'—'}</strong><span>Incidencias abiertas verificadas</span></div></div>
      <div class="card"><div class="toolbar"><h2>Auditoría de movimientos</h2><button type="button" id="auditExport" class="btn secondary small">Exportar página CSV</button></div>${filterForm}<div class="table-wrap"><table><thead><tr><th>Fecha / hora (Chile)</th><th>Usuario</th><th>Módulo</th><th>Acción</th><th>Registro afectado</th><th>Sesión</th><th>Detalle</th></tr></thead><tbody>${movements||'<tr><td colspan="7">No se encontraron movimientos.</td></tr>'}</tbody></table></div><div class="sias-audit-pager"><button type="button" id="auditPrev" class="btn secondary small" ${a.offset===0?'disabled':''}>Anterior</button><span>Registros ${a.rows.length?a.offset+1:0}–${a.offset+a.rows.length}</span><button type="button" id="auditNext" class="btn secondary small" ${!a.has_more?'disabled':''}>Siguiente</button></div></div>
      <div class="card mt"><div class="toolbar"><h2>Sesiones de acceso</h2><span class="muted">Inicio, última actividad y cierre</span></div><div class="table-wrap"><table><thead><tr><th>Conectó (Chile)</th><th>Usuario</th><th>Última actividad</th><th>IP</th><th>Equipo</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>${sessions||'<tr><td colspan="7">Sin sesiones registradas.</td></tr>'}</tbody></table></div></div>
      <div id="monitorArea">${monitorHTML()}</div>
      <dialog id="siasAuditDetails" class="sias-audit-dialog" aria-label="Detalles de auditoría"></dialog>
    </section>`;
    const submit=()=>{a.module=$('#auditModule').value;a.operation=$('#auditOperation').value.trim().toUpperCase();a.user_id=$('#auditUser').value;a.from=$('#auditFrom').value;a.to=$('#auditTo').value;if(a.from&&a.to&&a.from>a.to){toast('La fecha inicial no puede superar la final',true);return;}a.offset=0;renderAudit().catch(e=>toast(errorText(e),true));};
    $('#auditApply').onclick=submit;
    $('#auditClear').onclick=()=>{Object.assign(a,{offset:0,module:'',operation:'',user_id:'',from:'',to:''});renderAudit().catch(e=>toast(errorText(e),true));};
    $('#auditPrev').onclick=()=>{a.offset=Math.max(0,a.offset-a.limit);renderAudit().catch(e=>toast(errorText(e),true));};
    $('#auditNext').onclick=()=>{a.offset+=a.limit;renderAudit().catch(e=>toast(errorText(e),true));};
    $('#auditExport').onclick=()=>auditCsv(a.rows);
    $$('[data-audit-event]').forEach(b=>b.onclick=()=>{const x=a.rows.find(v=>String(v.id)===b.dataset.auditEvent);if(x)auditDetailDialog(x);});
    $$('[data-audit-session]').forEach(b=>b.onclick=()=>{const x=a.sessions.find(v=>String(v.id)===b.dataset.auditSession);if(x)auditDetailDialog(x,'session');});
    monitorBind();monitorAutoRefresh();
  }

  const PRINT_FORMAT_LABELS={A4:'A4 · 210 × 297 mm','80MM':'Térmico · 80 mm','58MM':'Térmico · 57/58 mm'};
  const PRINT_DTE_TYPES=[['33','Factura electrónica'],['34','Factura exenta'],['39','Boleta electrónica'],['41','Boleta exenta'],['52','Guía de despacho electrónica'],['56','Nota de débito'],['61','Nota de crédito']];
  const PRINT_SYSTEM_TYPES=[['POS_RECEIPT','Comprobante POS'],['SALE','Venta'],['WHOLESALE','Venta mayorista'],['QUOTE','Cotización'],['ORDER','Pedido'],['REQUEST','Solicitud web'],['PURCHASE','Compra'],['RECEIPT','Ingreso de mercadería'],['ISSUE','Salida de productos'],['TRANSFER','Traslado entre bodegas'],['DELIVERY','Guía / despacho interno'],['CASH_CLOSE','Cierre y arqueo de caja']];
  const printOptions=selected=>Object.entries(PRINT_FORMAT_LABELS).map(([v,l])=>`<option value="${v}" ${selected===v?'selected':''}>${esc(l)}</option>`).join('');
  const printDefaults=()=>({defaults:{tributary:'A4',system:'A4',pos:'80MM'},issuance:{POS:39,SALE:33,WHOLESALE:33},tributary:{'33':'A4','34':'A4','39':'80MM','41':'80MM','52':'A4','56':'A4','61':'A4'},system:{POS_RECEIPT:'80MM',SALE:'A4',WHOLESALE:'A4',QUOTE:'A4',ORDER:'A4',REQUEST:'A4',PURCHASE:'A4',RECEIPT:'A4',ISSUE:'A4',TRANSFER:'A4',DELIVERY:'A4',CASH_CLOSE:'A4'}});
  function normalizePrintUi(value){const base=printDefaults(),v=value&&typeof value==='object'?value:{};for(const k of Object.keys(base.defaults))if(PRINT_FORMAT_LABELS[v.defaults?.[k]])base.defaults[k]=v.defaults[k];for(const k of Object.keys(base.issuance))if([33,34,39,41].includes(Number(v.issuance?.[k])))base.issuance[k]=Number(v.issuance[k]);for(const group of ['tributary','system'])for(const k of Object.keys(base[group]))if(PRINT_FORMAT_LABELS[v[group]?.[k]])base[group][k]=v[group][k];return base;}
  async function renderPrintFormats(){
    const company=state.me.companyId,r=await erpCall('printing.config.get'),formats=normalizePrintUi(r.formats),editable=can('SETTINGS_MANAGE');
    state.cache.printFormats=formats;
    const rows=(defs,group)=>defs.map(([key,label])=>`<div class="print-format-row"><div class="print-format-doc"><strong>${esc(label)}</strong><small>${group==='tributary'?`DTE ${esc(key)} · mismo folio/TED del emisor`:'Documento interno de SiasCloud'}</small></div><select class="print-format-select" data-print-group="${group}" data-print-key="${esc(key)}" ${editable?'':'disabled'}>${printOptions(formats[group][key])}</select><span class="print-paper-chip" data-paper-chip>${esc(formats[group][key].replace('MM',' mm'))}</span></div>`).join('');
    $('#content').innerHTML=`<section class="print-manager-head"><div><h2>Mantenedor de formatos de impresión</h2><p>Define el papel predeterminado por tipo de documento. El formato cambia solamente la representación impresa; nunca vuelve a emitir un DTE ni consume otro folio.</p></div>${editable?'<button type="button" class="btn primary" id="savePrintFormats">Guardar formatos</button>':''}</section><div class="print-defaults card"><div><h3>Reglas generales</h3><p class="muted">Se usan como respaldo para documentos nuevos que aún no tengan una regla individual.</p></div><div class="print-default-grid"><label>Tributarios por defecto<select id="printDefaultTributary" ${editable?'':'disabled'}>${printOptions(formats.defaults.tributary)}</select></label><label>Documentos internos por defecto<select id="printDefaultSystem" ${editable?'':'disabled'}>${printOptions(formats.defaults.system)}</select></label><label>POS por defecto<select id="printDefaultPos" ${editable?'':'disabled'}>${printOptions(formats.defaults.pos)}</select></label></div></div><div class="card mt"><div class="toolbar"><div><h3>Emisión predeterminada</h3><p class="muted">Define qué DTE aparece seleccionado desde el primer modal. El papel se toma automáticamente de la regla del DTE.</p></div></div><div class="print-default-grid"><label>POS<select id="printIssuePos" ${editable?'':'disabled'}>${[[39,'39 · Boleta electrónica'],[41,'41 · Boleta exenta'],[33,'33 · Factura electrónica'],[34,'34 · Factura exenta']].map(([v,l])=>`<option value="${v}" ${Number(formats.issuance.POS)===v?'selected':''}>${l}</option>`).join('')}</select></label><label>Venta<select id="printIssueSale" ${editable?'':'disabled'}>${[[33,'33 · Factura electrónica'],[34,'34 · Factura exenta'],[39,'39 · Boleta electrónica'],[41,'41 · Boleta exenta']].map(([v,l])=>`<option value="${v}" ${Number(formats.issuance.SALE)===v?'selected':''}>${l}</option>`).join('')}</select></label><label>Venta mayorista<select id="printIssueWholesale" ${editable?'':'disabled'}>${[[33,'33 · Factura electrónica'],[34,'34 · Factura exenta'],[39,'39 · Boleta electrónica'],[41,'41 · Boleta exenta']].map(([v,l])=>`<option value="${v}" ${Number(formats.issuance.WHOLESALE)===v?'selected':''}>${l}</option>`).join('')}</select></label></div></div><div class="two-col print-manager-grid"><section class="card"><div class="toolbar"><div><h3>Documentos tributarios</h3><p class="muted">Facturacion.cl continúa siendo el emisor. A4 usa el PDF oficial y los térmicos reutilizan el mismo DTE/TED.</p></div><div class="print-quick"><select id="bulkDteFormat" ${editable?'':'disabled'}>${printOptions(formats.defaults.tributary)}</select>${editable?'<button class="btn secondary small" type="button" id="applyDteFormat">Aplicar a todos</button>':''}</div></div><div class="print-format-list">${rows(PRINT_DTE_TYPES,'tributary')}</div></section><section class="card"><div class="toolbar"><div><h3>Documentos del sistema</h3><p class="muted">Comprobantes comerciales, inventario, POS y caja. Cada documento puede usar su propio papel.</p></div><div class="print-quick"><select id="bulkSystemFormat" ${editable?'':'disabled'}>${printOptions(formats.defaults.system)}</select>${editable?'<button class="btn secondary small" type="button" id="applySystemFormat">Aplicar a todos</button>':''}</div></div><div class="print-format-list">${rows(PRINT_SYSTEM_TYPES,'system')}</div></section></div><div class="card mt print-paper-guide"><div><div class="paper-shape a4"><span>A4</span></div><strong>A4</strong><small>Documentos extensos y archivo PDF.</small></div><div><div class="paper-shape p80"><span>80</span></div><strong>80 mm</strong><small>POS y térmica estándar.</small></div><div><div class="paper-shape p58"><span>58</span></div><strong>57/58 mm</strong><small>Impresoras térmicas compactas.</small></div><div class="section-note">Los formatos DTE térmicos respetan el documento ya emitido. El timbre/TED no se reemplaza ni se vuelve a generar por cambiar el ancho del papel.</div></div>`;
    const previewBox=document.createElement('section');previewBox.className='card paper-manager-visual';
    previewBox.innerHTML='<div class="paper-manager-tools"><span class="pro-eyebrow">PAPEL DE IMPRESIÓN</span><h3>Visualiza el formato seleccionado</h3><p class="muted">Selecciona un documento y comprueba las proporciones de su papel antes de guardar.</p><label>Documento para previsualizar<select id="paperPreviewDocument"><option value="system:POS_RECEIPT">Comprobante POS</option><option value="tributary:39">Boleta electrónica</option><option value="tributary:41">Boleta exenta</option><option value="tributary:33">Factura electrónica</option><option value="system:CASH_CLOSE">Cierre de caja</option></select></label><div class="paper-choice-buttons" id="paperChoiceButtons"></div><small>Los cambios de formatos globales se aplican al pulsar Guardar formatos.</small></div><div id="paperManagerPreview"></div>';
    $('#content .print-manager-head').after(previewBox);
    const selectedControl=()=>{const [g,k]=$('#paperPreviewDocument').value.split(':');return $('.print-format-select[data-print-group="'+g+'"][data-print-key="'+k+'"]')};
    const paintPaper=()=>{const sel=selectedControl(),P=window.SiasPaperUI,f=P.normalized(sel?.value);$('#paperManagerPreview').innerHTML=P.preview(f);$('#paperChoiceButtons').innerHTML=Object.entries(P.formats).map(([key,l])=>'<button type="button" class="btn secondary paper-choice" data-paper-value="'+key+'" aria-pressed="'+(key===f)+'" '+(editable?'':'disabled')+'>'+l.label+'</button>').join('');};
    $('#paperPreviewDocument').addEventListener('change',paintPaper);$('#paperChoiceButtons').addEventListener('click',e=>{const b=e.target.closest('[data-paper-value]');const sel=selectedControl();if(!b||!editable||!sel)return;sel.value=b.dataset.paperValue;syncChip(sel);paintPaper()});
    paintPaper();
    const syncChip=select=>{const chip=select.closest('.print-format-row')?.querySelector('[data-paper-chip]');if(chip)chip.textContent=select.value.replace('MM',' mm');};
    $$('.print-format-select').forEach(x=>x.addEventListener('change',()=>{syncChip(x);paintPaper()}));
    $('#applyDteFormat')?.addEventListener('click',()=>{$$('.print-format-select[data-print-group="tributary"]').forEach(x=>{x.value=$('#bulkDteFormat').value;syncChip(x);});paintPaper();});
    $('#applySystemFormat')?.addEventListener('click',()=>{$$('.print-format-select[data-print-group="system"]').forEach(x=>{x.value=$('#bulkSystemFormat').value;syncChip(x);});paintPaper();});
    $('#savePrintFormats')?.addEventListener('click',async e=>{const btn=e.currentTarget;setBusy(btn,true,'Guardando…');try{const payload=printDefaults();payload.defaults={tributary:$('#printDefaultTributary').value,system:$('#printDefaultSystem').value,pos:$('#printDefaultPos').value};payload.issuance={POS:Number($('#printIssuePos').value),SALE:Number($('#printIssueSale').value),WHOLESALE:Number($('#printIssueWholesale').value)};$$('.print-format-select').forEach(x=>payload[x.dataset.printGroup][x.dataset.printKey]=x.value);const saved=await erpCall('printing.config.save',{formats:payload});state.cache.printFormats=normalizePrintUi(saved.formats);toast('Formatos de impresión guardados');if(state.me.companyId===company&&state.route==='print-formats')await renderPrintFormats();}catch(err){toast(errorText(err),true);}finally{if(btn.isConnected)setBusy(btn,false);}});
  }

  function safeFilePart(value){return String(value||'SiasCloud').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9_-]+/gi,'_').replace(/^_+|_+$/g,'').slice(0,70)||'SiasCloud';}
  function downloadJsonFile(name,data){const blob=new Blob([JSON.stringify(data)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function backupProgress(value,message,indeterminate=false){
    const box=$('#systemBackupProgress'),fill=$('#systemBackupProgressFill'),status=$('#systemBackupProgressText'),bar=$('#systemBackupProgressBar');
    if(!box||!fill||!status)return;
    box.hidden=false;box.classList.toggle('is-indeterminate',indeterminate);
    if(!indeterminate){const v=Math.max(0,Math.min(100,Math.floor(Number(value)||0)));fill.style.width=`${v}%`;bar?.setAttribute('aria-valuenow',String(v));}
    else {bar?.removeAttribute('aria-valuenow');fill.style.width='30%';}
    status.textContent=message;
  }
  let backupRunning=false,verifiedCopy=null,cleanupAttemptUncertain=false;
  const GUARD_RELEASE='CLEANUP_TEST_V2';
  function freshSnapshot(s){return s?.status==='DOWNLOADED'&&s.format_version===2&&s.backup_scope==='COMPANY_FULL'&&
      /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(String(s.id||''))&&
      /^[a-f0-9]{64}$/.test(String(s.checksum||''))&&Boolean(s.downloaded_at)&&Date.now()-Date.parse(s.created_at)>=0&&Date.now()-Date.parse(s.created_at)<=86400000;}
  function backupForStatus(status){return (status?.snapshots||[]).find(freshSnapshot)||null;}
  function offerRegisterRetry(backup,ctx){
    if(ctx!==copyContext())return;
    verifiedCopy={backup,ctx};const area=$('#verifyArea');if(!area)return;
    area.innerHTML='<p>La copia ya se verificó. Reintenta registrar el mismo respaldo, sin generar otro.</p><button type="button" class="btn secondary" id="retryBackupRegister">Reintentar registro</button>';
    $('#retryBackupRegister').onclick=async()=>{
      if(backupRunning||verifiedCopy?.ctx!==copyContext()||verifiedCopy.backup!==backup)return;
      backupBusy(true);try{await recordCopy(backup,ctx);}catch(e){backupMessage('Copia verificada, pero sigue faltando el registro. '+errorText(e));}finally{backupBusy(false);}
    };
  }

  function showBackupFolderButton(visible){
    for(const selector of ['#systemBackupOpenFolder','#backupNativeOpenFolder']){
      const item=$(selector);
      if(item){item.hidden=!visible;item.style.display=visible?'':'none';}
    }
  }
  async function openBackupFolder(button){
    if(!state.me?.user?.superadmin)throw new Error('SOLO_SUPERADMIN');
    if(!window.SiasDesktop?.backups?.openFolder)throw new Error('Esta opción requiere SiasCloud para Windows.');
    setBusy(button,true,'Abriendo…');
    try{
      const result=await window.SiasDesktop.backups.openFolder(state.token);
      if(result?.path)toast('Carpeta de respaldos abierta: '+result.path);
    }finally{if(button.isConnected)setBusy(button,false);}
  }
  function backupMessage(message){
    const node=$('#copyState');if(node)node.textContent=message;
  }
  function copyContext(){return [state.me?.companyId,state.me?.user?.id,state.token].join(':')}
  function backupBusy(on){
    backupRunning=on;
    const b=$('#systemBackupCreate');if(b)setBusy(b,on,'Respaldando…');
    $$('[data-system-cleanup],#systemBackupRestore,#checkCleanup,#verifyLocal,#retryBackupRegister').forEach(b=>b.disabled=on);
  }
  async function recordCopy(backup,ctx){
    if(ctx!==copyContext())return;
    const r=await call('system.backup.confirm',{snapshot_id:backup.snapshot_id,checksum:backup.checksum});
    if(ctx!==copyContext())return;
    if(r.snapshot?.status!=='DOWNLOADED'||r.snapshot?.id!==backup.snapshot_id)throw new Error('El servidor no confirmó el registro de la copia.');
    backupProgress(100,'Archivo verificado y registrado.');
    const latest=$('#lastCopy');if(latest)latest.textContent='Última copia registrada: '+fmtDate(r.snapshot.downloaded_at||backup.created_at);
    const area=$('#verifyArea');if(area)area.replaceChildren();verifiedCopy=null;
    backupMessage('Respaldo confirmado para la empresa activa. Elige una vista previa si deseas continuar. Todavía no se ha borrado nada.');
  }
  function offerDownload(backup,name,data,ctx,reason){
    const area=$('#verifyArea');if(!area||ctx!==copyContext())return;
    area.innerHTML='<p></p><button type="button" class="btn secondary" id="takeCopy">Descargar JSON</button> <label>Verificar el archivo guardado <input type="file" id="verifyLocal" accept=".json,application/json"></label>';
    $('p',area).textContent=reason+' Guarda '+name+' y selecciónalo aquí para verificarlo.';
    const take=$('#takeCopy'),input=$('#verifyLocal');
    take.onclick=()=>{if(ctx===copyContext())downloadJsonFile(name,backup)};
    input.onchange=async()=>{
      const f=input.files[0];if(!f||ctx!==copyContext()||backupRunning)return;
      input.value='';backupBusy(true);
      try{
        if(f.size!==new Blob([data]).size||await f.text()!==data)throw new Error('El archivo elegido no coincide con este respaldo. Selecciona la copia recién descargada.');
        try{await recordCopy(backup,ctx);}catch(e){offerRegisterRetry(backup,ctx);backupMessage('Archivo verificado, pero falta registrar la copia. '+errorText(e));}
      }catch(e){if(ctx===copyContext())backupMessage('Copia sin confirmar. '+errorText(e))}
      finally{backupBusy(false)}
    };
    backupProgress(75,'Pendiente de verificar el archivo descargado.');
    backupMessage(reason+' Selecciona el archivo antes de continuar.');
  }
  async function createSystemBackup(button){
    if(!state.me?.user?.superadmin)throw new Error('SOLO_SUPERADMIN');
    if(backupRunning)return;
    const ctx=copyContext(),company=activeCompany(),nameBase=safeFilePart(company?.trade_name||company?.legal_name||'Empresa');
    backupBusy(true);
    try{
      verifiedCopy=null;showBackupFolderButton(false);$('#verifyArea')?.replaceChildren();
      backupMessage('Preparando la copia de la empresa activa…');
      backupProgress(0,'Leyendo datos del servidor…',true);
      const {backup}=await call('system.backup.export');
      if(ctx!==copyContext())return;
      if(!backup?.snapshot_id||!backup.checksum||!backup.tables||backup.company_id!==state.me.companyId)throw new Error('RESPALDO_INVALIDO');
      const name='SiasCloud_RESPALDO_'+nameBase+'_'+new Date().toISOString().replace(/[:.]/g,'-')+'_'+safeFilePart(backup.snapshot_id)+'.json';
      const data=JSON.stringify(backup);
      if(window.SiasDesktop?.isDesktop&&window.SiasDesktop.backups?.saveExport){
        let saved;
        try{
          saved=await window.SiasDesktop.backups.saveExport(name,data,state.token,p=>{
            if(ctx===copyContext())backupProgress(Math.min(95,Math.floor(p*.95)),'Guardando en Windows… '+Math.floor(p)+'%');
          });
          if(!saved?.backup_path||!saved?.downloads_path||!saved?.verified)throw new Error('Windows no confirmó ambas copias.');
        }catch(e){offerDownload(backup,name,data,ctx,'No se verificaron las dos copias de Windows. '+errorText(e));return}
        if(ctx!==copyContext())return;
        showBackupFolderButton(true);
        if($('#backupNativeStatus'))$('#backupNativeStatus').textContent='Copias verificadas: '+saved.backup_path+' · '+saved.downloads_path;
        backupProgress(98,'Dos copias verificadas. Registrando en el servidor…');
        try{await recordCopy(backup,ctx)}catch(e){if(ctx===copyContext()){backupProgress(98,'Falta registrar la copia.');offerRegisterRetry(backup,ctx);backupMessage('Windows verificó los archivos, pero falló el registro. '+errorText(e))}}
      }else{
        offerDownload(backup,name,data,ctx,'El navegador no puede comprobar por sí solo que guardaste el archivo.');
        downloadJsonFile(name,backup);
      }
    }catch(e){if(ctx===copyContext()){backupProgress(0,'Respaldo incompleto.');backupMessage('No se completó el respaldo. '+errorText(e))}}
    finally{backupBusy(false)}
  }
  async function checkCleanup(scope=''){
    const ctx=copyContext(),status=$('#cleanupStatus');
    if(!status)return null;
    status.textContent='Comprobando motor, copia y alcance…';
    try{
      const h=await call('system.cleanup.health');
      if(ctx!==copyContext()||!status.isConnected)return null;
      if(!h.ready||h.guard_version!==GUARD_RELEASE||h.guard?.guard_version!==GUARD_RELEASE){status.textContent='Protección de pruebas no disponible. Publica el ERP Estabilidad 05 y verifica 01_DIAGNOSTICO.sql; instala únicamente el SQL de protección indicado en el manual. No se puede borrar.';return null;}
      const g=h.guard;if(g.company_id!==state.me?.companyId)throw new Error('La empresa cambió. Vuelve a comprobar.');
      const all=scope==='TOTAL';const prod=Number(all?g.production_global:g.production_active),branches=Number(all?g.secondary_global:g.secondary_active);
      const summary='Empresas con respaldo reciente: '+Number(g.backed_company_count)+' de '+Number(g.company_count)+'. Registros fiscales de producción: '+Number(g.production_global)+'.';
      if(!scope){status.textContent=summary+' El respaldo no inicia el borrado.';return g;}
      if(prod>0){status.textContent=summary+' Limpieza bloqueada: existen documentos o folios reales; no se eliminarán.';return null;}
      if(!all&&branches>0){status.textContent=summary+' Hay sucursales secundarias activas. Se requiere un proceso de respaldo/restauración específico; no se forzará la limpieza.';return null;}
      if(!(all?g.total_allowed:g.custom_allowed)){status.textContent=summary+(all?' Genera y confirma un respaldo por cada empresa antes del reinicio total.':' Genera y confirma una copia reciente de la empresa activa.');return null;}
      status.textContent=summary+(all&&branches>0?' Sucursales de prueba incluidas: '+branches+'.':'')+' Motor protegido disponible. La vista previa no borra datos.';return g;
    }catch(e){status.textContent='No se pudo verificar el servidor. '+errorText(e);return null;}
  }
  function resetModeLabel(mode){return ({TEST:'Limpiar pruebas tributarias',OPERATIONAL:'Reiniciar operación',FULL:'Reinicio total operativo'})[mode]||mode;}
  function resetModeDescription(mode){return ({TEST:'Elimina únicamente DTE de prueba/certificación. No toca documentos tributarios de producción.',OPERATIONAL:'Limpia documentos, caja, pagos, inventario, movimientos e historial operativo. Conserva maestros, empresa, usuarios y configuración.',FULL:'Deja la empresa comercialmente en cero: además limpia productos, clientes, proveedores, listas, personal y bodegas. Conserva empresa, usuarios, configuración y los DTE de producción.'})[mode]||'';}
  function openSystemReset(mode,recovery){
    const snapshot=(recovery?.snapshots||[]).find(x=>x.status==='DOWNLOADED');if(!snapshot){toast('Primero genera y descarga un respaldo completo.',true);return;}
    const counts=recovery?.counts||{},prod=Number(counts.dte_production||0),danger=mode==='FULL'?'danger':'warn';
    openModal(resetModeLabel(mode),`<div class="system-reset-confirm"><div class="section-note ${danger}"><strong>${esc(resetModeDescription(mode))}</strong>${prod?`<br><br>Hay <b>${prod}</b> registro(s) DTE de PRODUCCIÓN. Se conservarán como trazabilidad tributaria y nunca se reutilizarán sus folios.`:''}</div><div class="reset-summary-grid"><div><small>Documentos</small><strong>${Number(counts.documents||0).toLocaleString('es-CL')}</strong></div><div><small>Movimientos</small><strong>${Number(counts.stock_movements||0).toLocaleString('es-CL')}</strong></div><div><small>Productos</small><strong>${Number(counts.products||0).toLocaleString('es-CL')}</strong></div><div><small>Clientes</small><strong>${Number(counts.customers||0).toLocaleString('es-CL')}</strong></div></div><label>Motivo del reinicio<textarea name="reason" minlength="8" required placeholder="Ej. Fin de período de pruebas y preparación de salida a producción"></textarea></label><label>Tu contraseña SUPERADMIN<div class="password-field"><input id="resetAdminPassword" name="password" type="password" autocomplete="current-password" required><button type="button" class="password-toggle" data-password-toggle="#resetAdminPassword" aria-label="Mostrar contraseña"></button></div></label><label>Confirmación<input name="confirmation" required autocomplete="off" placeholder="REINICIAR SIASCLOUD"></label><div class="section-note">Respaldo obligatorio: <span class="mono">${esc(snapshot.id)}</span><br>Descargado ${esc(fmtDate(snapshot.downloaded_at||snapshot.created_at))}</div></div>`,async fd=>{if(String(fd.get('confirmation')||'').trim()!=='REINICIAR SIASCLOUD')throw new Error('CONFIRMACION_REINICIO_INVALIDA');const r=await call('system.reset.execute',{mode,backup_id:snapshot.id,password:fd.get('password'),confirmation:fd.get('confirmation'),reason:fd.get('reason')});state.cache={};return {toast:`${resetModeLabel(mode)} completado`,afterSave:async()=>{await call('me').then(me=>state.me=me).catch(()=>{});}};},mode==='FULL'?'Reiniciar sistema':'Ejecutar limpieza');
    bindPasswordToggles(modalForm);
  }
  function openRestoreBackup(){
    openModal('Restaurar respaldo SiasCloud',`<div class="system-reset-confirm"><div class="section-note warn"><strong>La restauración reemplazará el estado operativo actual por el contenido del respaldo.</strong><br>Los DTE de PRODUCCIÓN existentes se conservan aunque sean posteriores al respaldo.</div><label>Archivo de respaldo<input name="backup_file" type="file" accept="application/json,.json" required></label><label>Motivo<textarea name="reason" minlength="8" required>Restauración controlada de respaldo SiasCloud</textarea></label><label>Tu contraseña SUPERADMIN<div class="password-field"><input id="restoreAdminPassword" name="password" type="password" autocomplete="current-password" required><button type="button" class="password-toggle" data-password-toggle="#restoreAdminPassword" aria-label="Mostrar contraseña"></button></div></label><label>Confirmación<input name="confirmation" required autocomplete="off" placeholder="RESTAURAR SIASCLOUD"></label></div>`,async fd=>{const file=fd.get('backup_file');if(!(file instanceof File)||!file.size)throw new Error('Selecciona un respaldo SiasCloud');if(file.size>45*1024*1024)throw new Error('El respaldo supera 45 MB. Contacta administración para una restauración asistida.');let backup;try{backup=JSON.parse(await file.text())}catch{throw new Error('RESPALDO_INVALIDO')}const r=await call('system.backup.restore',{backup,password:fd.get('password'),confirmation:fd.get('confirmation'),reason:fd.get('reason')});state.cache={};return {toast:'Respaldo restaurado correctamente'};},'Restaurar respaldo');bindPasswordToggles(modalForm);
  }
  const cleanupTableLabels={sias_documents:'Documentos',sias_document_items:'Líneas de documentos',sias_external_dte:'Documentos tributarios',sias_sii_dte:'Emisión tributaria',sias_sii_dte_events:'Eventos tributarios',sias_products:'Productos',sias_product_images:'Imágenes de productos',sias_product_recipe:'Recetas',sias_product_changes:'Cambios de productos',sias_cost_history:'Historial de costos',sias_customers:'Clientes',sias_customer_accounts:'Accesos mayoristas',sias_customer_sessions:'Sesiones mayoristas',sias_customer_credits:'Créditos',sias_credit_applications:'Aplicaciones de crédito',sias_suppliers:'Proveedores',sias_price_lists:'Listas de precios',sias_price_list_items:'Precios por producto',sias_warehouses:'Bodegas',sias_staff:'Personal',sias_stock:'Existencias',sias_stock_movements:'Movimientos de inventario',sias_cash_sessions:'Cajas',sias_cash_movements:'Movimientos de caja',sias_pos_canceled:'Ventas canceladas',sias_payments:'Pagos',sias_journals:'Asientos contables',sias_journal_lines:'Líneas contables',sias_rcv_rows:'Libro de compras y ventas',sias_audit:'Auditoría',sias_operational_events:'Incidencias',sias_sequences:'Numeración interna',sias_users:'Usuarios',sias_user_roles:'Asignaciones de roles',sias_user_companies:'Accesos a empresas',sias_roles:'Roles',sias_role_permissions:'Permisos de roles',sias_sessions:'Sesiones',sias_notifications:'Notificaciones',sias_settings:'Parámetros',sias_secrets:'Credenciales',sias_store_settings:'Configuración de tienda',sias_billing_config:'Configuración de facturación',sias_sii_config:'Configuración tributaria',sias_sii_certificates:'Certificados',sias_sii_cafs:'Autorizaciones de folios',sias_sii_certification_steps:'Certificación',sias_sii_received_dte:'Documentos recibidos',sias_import_jobs:'Importaciones',sias_import_job_rows:'Filas importadas',sias_import_job_uploads:'Archivos importados',sias_import_batches:'Lotes importados',sias_backup_snapshots:'Respaldos registrados',sias_reset_history:'Reinicios registrados',sias_companies:'Empresas'};
  const cleanupLabel=table=>cleanupTableLabels[table]||'Otros registros relacionados';
  function cleanupLocalData(scope,modules){
    const company=state.me?.companyId,global=scope==='TOTAL';
    const clearPos=global||modules.some(x=>['OPERATION','INVENTORY','PRODUCTS','CUSTOMERS','WAREHOUSES','PRICES','STAFF','USERS'].includes(x));
    try{for(const key of Object.keys(localStorage)){
      const draft=key.startsWith(DRAFT_PREFIX+':')&&(global||key.startsWith(DRAFT_PREFIX+':'+company+':'));
      const cart=clearPos&&['sias_pos_cart_v2:','sias_pos_pending_v2:'].some(prefix=>key.startsWith(prefix)&&(global||key.startsWith(prefix+company+':')));
      if(draft||cart||(key==='sias_theme_cache'&&(global||modules.includes('CONFIGURATION'))))localStorage.removeItem(key);
    }}catch{}
    state.cache={};clearInterval(state.notificationTimer);
    if(global){sessionStorage.removeItem('sias_token');state.token='';state.me=null;sessionStorage.setItem('sias_cleanup_notice','Sistema en cero. Ingresa con tu misma cuenta y contraseña SUPERADMIN.');}
  }
  function openCleanupConfirmation(preview,backup){
    const ctx=copyContext();
    if(preview?.guard_version!==GUARD_RELEASE||!freshSnapshot(backup)||backup.id!==preview.guard?.active_backup_id||cleanupAttemptUncertain)throw new Error('No hay una copia vigente para esta vista previa. Comprueba nuevamente el estado.');

    const total=preview.scope==='TOTAL',phrase=total?'BORRAR TODO SIASCLOUD':'LIMPIAR MODULOS SIASCLOUD';
    const technical=['sias_permissions','sias_modules','sias_installation','sias_roles','sias_role_permissions','sias_user_roles','sias_user_companies'];
    const tables=(preview.tables||[]).filter(x=>Number(x.count)>0&&(!total||!technical.includes(x.table))).map(x=>({...x,count:total&&x.table==='sias_users'?Math.max(0,Number(x.count)-1):Number(x.count)})).filter(x=>x.count>0);
    const names=(preview.available_modules||[]).filter(x=>(preview.modules||[]).includes(x.code)).map(x=>x.label);
    const links=(preview.detached_relations||[]).map(x=>`<li>${esc(cleanupLabel(x.table))}: ${Number(x.count).toLocaleString('es-CL')} vínculo(s) con ${esc(cleanupLabel(x.parent))} se retirarán.</li>`).join('');
    const text=total?`Borra los datos de todas las empresas y todos los demás usuarios. Conserva únicamente <b>${esc(state.me.user.email)}</b> como SUPERADMIN y una empresa vacía para volver a configurar.`:`Empresa: <b>${esc(activeCompany().trade_name||activeCompany().legal_name)}</b>. Módulos: ${esc(names.join(', '))}.`;
    openModal(total?'Dejar todo el sistema en cero':'Confirmar limpieza personalizada',`<div class="system-reset-confirm"><div class="section-note danger">${text}<br>El borrado es definitivo. ${total?'El respaldo de una empresa no cubre las demás. Empresas afectadas: '+Number(preview.tables.find(t=>t.table==='sias_companies')?.count||0):''}</div><div class="list mt">${tables.map(x=>`<div class="list-item"><span>${esc(cleanupLabel(x.table))}${x.dependency?' · dato relacionado':''}</span><strong>${x.count.toLocaleString('es-CL')}</strong></div>`).join('')||'<div class="empty">No hay registros para borrar.</div>'}</div>${links?`<div class="section-note warn mt">Se conservarán estos registros y se quitarán los enlaces que ya no existirán:<ul>${links}</ul></div>`:''}<div class="section-note mt">La estructura del sistema y los identificadores de folios de producción ya emitidos se conservan. La limpieza local no anula esos documentos.</div><label>Motivo<textarea name="reason" minlength="8" required>${total?'Reinicio completo solicitado por SUPERADMIN':'Limpieza personalizada solicitada por SUPERADMIN'}</textarea></label><div id="cleanupProblem" role="alert" class="danger-text"></div>${total?'<label><input type="checkbox" required name="understandAll"> Entiendo que se eliminarán los datos de todas las empresas. He revisado los respaldos de todas las empresas y entiendo que los datos y configuración global eliminados no se restauran con un respaldo por empresa.</label>':''}<label><input type="checkbox" required name="testConfirmed"> Confirmo que es un entorno de pruebas y que no contiene información real que deba conservar.</label><div class="section-note">Copia confirmada: ${esc(backup.id)} · ${esc(fmtDate(backup.downloaded_at))}. No se borrará nada sin confirmar esta operación.</div><label>Contraseña SUPERADMIN<div class="password-field"><input id="cleanupAdminPassword"  name="password" type="password" autocomplete="current-password" required><button type="button" class="password-toggle" data-password-toggle="#cleanupAdminPassword" aria-label="Mostrar contraseña"></button></div></label><label>Escribe ${esc(phrase)}<input name="confirmation" required autocomplete="off" placeholder="${esc(phrase)}"></label></div>`,async fd=>{
      if(String(fd.get('confirmation')||'').trim()!==phrase)throw new Error('La confirmación debe ser '+phrase);
      if(ctx!==copyContext()||preview.company_id!==state.me?.companyId||backupRunning||!state.me?.user?.superadmin)throw new Error('La sesión cambió. Vuelve a solicitar una vista previa.');
      if(total&&!fd.get('understandAll'))throw new Error('Confirma el alcance de todas las empresas.');
      if(!fd.get('testConfirmed'))throw new Error('Confirma que es un entorno de pruebas.');
      if(cleanupAttemptUncertain)throw new Error('Resultado anterior no confirmado. Recarga y comprueba el estado antes de intentar de nuevo.');
      try{
        const reply=await call('system.cleanup.execute',{scope:preview.scope,modules:preview.modules||[],plan_token:preview.plan_token,password:fd.get('password'),confirmation:fd.get('confirmation'),reason:fd.get('reason'),backup_id:backup.id,backup_checksum:backup.checksum,test_confirmed:true,global_confirmed:total&&Boolean(fd.get('understandAll'))});
        if(reply?.guard_version!==GUARD_RELEASE||reply?.result?.ok!==true||reply.result.scope!==preview.scope||reply.atomic!==true||reply.superadmin_preserved!==true||(total&&!reply.relogin_required))throw new Error('No se confirmó el resultado. Comprueba el estado antes de repetir.');
      }catch(e){
        if(!e.code||/NO_CONFIRM|TIEMPO_AGOTADO|TIMEOUT|NETWORK|Failed to fetch|No se confirmó/i.test(errorText(e)))cleanupAttemptUncertain=true;
        const message=/MULTISUCURSAL/i.test(String(e.message))?'El servidor bloqueó la limpieza por sucursales activas. Revisa el respaldo y la prueba de restauración.':cleanupFriendlyError(e);
        if($('#cleanupProblem'))$('#cleanupProblem').textContent=message;
        throw new Error(message);
      }
      return {skipRender:true,toast:total?'Sistema en cero. SUPERADMIN conservado.':'Limpieza personalizada completada',afterSave:()=>{cleanupLocalData(preview.scope,preview.modules||[]);window.location.reload();}};
    },total?'Borrar todo':'Limpiar selección');bindPasswordToggles(modalForm);
  }
  function cleanupFriendlyError(error){
    const detail=errorText(error);
    if(/LIMPIEZA_DOCUMENTOS_REALES/i.test(detail))return 'Se detectaron documentos o folios reales. La limpieza de pruebas está bloqueada.';
    if(/RESPALDO_TODAS_EMPRESAS/i.test(detail))return 'Falta confirmar respaldo reciente de una o más empresas.';
    if(/RESPALDO_NO_CONFIRMADO/i.test(detail))return 'Genera y verifica una copia reciente para esta empresa y usuario.';
    if(/ACTUALIZACION_BASE_REQUERIDA|PGRST202|function.*does not exist|schema cache/i.test(detail))
      return 'La base de datos no tiene instalado el motor SQL de limpieza de esta versión. Revisa 01_DIAGNOSTICO.sql antes de modificar el servidor. No se han eliminado datos.';
    if(/LIMPIEZA_SQL_INVALIDO|LIMPIEZA_ESQUEMA_DESACTUALIZADO/i.test(detail))
      return 'El motor SQL no coincide con el esquema actual de la base. No se completó el borrado. Revisa la actualización SQL y el diagnóstico del servidor antes de reintentar.';
    if(/LIMPIEZA_TABLA_SIN_ALCANCE|LIMPIEZA_TABLA_SIN_PK|LIMPIEZA_DEPENDENCIA_EXTERNA|LIMPIEZA_RELACION_OTRA_EMPRESA|LIMPIEZA_DEPENDENCIA_CICLICA/i.test(detail))
      return 'La limpieza se detuvo por una dependencia entre tablas. No se han eliminado datos. Revisa el diagnóstico del servidor antes de cambiar el esquema.';
    if(/LIMPIEZA_TIEMPO_AGOTADO|57014|timeout/i.test(detail))return 'La limpieza no terminó dentro del tiempo permitido. Comprueba el estado de la base antes de reintentar.';
    return detail;
  }
  async function openSystemCleanup(scope,button){
    if(backupRunning||!state.me?.user?.superadmin)return;
    const ctx=copyContext();setBusy(button,true,'Preparando…');try{
      if(cleanupAttemptUncertain){toast('Resultado anterior no confirmado. Recarga y comprueba los datos antes de intentar limpiar.',true);return;}
      const guard=await checkCleanup(scope);if(!guard||ctx!==copyContext())return;
      const status=await call('system.backup.status');if(ctx!==copyContext())return;
      const backup=backupForStatus(status);if(!backup||backup.id!==guard.active_backup_id)throw new Error('RESPALDO_NO_CONFIRMADO');
      if(scope==='TOTAL'){
        const preview=await call('system.cleanup.preview',{scope:'TOTAL',modules:[]});
        if(ctx!==copyContext()||!button.isConnected||backupRunning)return;
        if(preview.guard_version!==GUARD_RELEASE||preview.scope!=='TOTAL'||preview.company_id!==state.me.companyId||!preview.plan_token||!Array.isArray(preview.tables))throw new Error('Vista previa incompleta. No se puede confirmar.');
        openCleanupConfirmation(preview,backup);return;
      }
      const options=await call('system.cleanup.options');if(ctx!==copyContext()||options.guard_version!==GUARD_RELEASE)return;
      openModal('Limpieza personalizada',`<div class="system-reset-confirm"><div class="section-note">Selecciona los módulos de la empresa <b>${esc(activeCompany().trade_name||activeCompany().legal_name)}</b>. La siguiente pantalla muestra también los datos relacionados que se eliminarán.</div><div class="list mt">${(options.modules||[]).map(x=>`<label class="toggle-card"><input type="checkbox" name="cleanup_module" value="${esc(x.code)}"><span><strong>${esc(x.label)}</strong><small>${esc(x.description)}</small></span></label>`).join('')}</div></div>`,async fd=>{
        const modules=fd.getAll('cleanup_module').map(String);if(!modules.length)throw new Error('Selecciona al menos un módulo');
        if(ctx!==copyContext()||backupRunning)throw new Error('La sesión cambió. Vuelve a solicitar una vista previa.');const preview=await call('system.cleanup.preview',{scope:'CUSTOM',modules});if(ctx!==copyContext()||preview.guard_version!==GUARD_RELEASE||preview.scope!=='CUSTOM'||preview.company_id!==state.me.companyId||!preview.plan_token||!Array.isArray(preview.tables))throw new Error('Vista previa incompleta o sesión modificada.');
        return {skipRender:true,toast:'Vista previa preparada',afterSave:()=>openCleanupConfirmation(preview,backup)};
      },'Revisar selección');
    }catch(e){if($('#cleanupStatus'))$('#cleanupStatus').textContent=cleanupFriendlyError(e);toast(cleanupFriendlyError(e),true);}finally{if(button?.isConnected)setBusy(button,false);}
  }

  async function renderConnections(){
    if(state.me?.user?.superadmin!==true)throw new Error('SOLO_SUPERADMIN');
    const svc=window.SiasConnections;
    const keys=svc.keys;
    const labels={erp:'ERP, POS, Portal Mayorista, Tienda y Sistema',sii:'Servicios SII',facturacion:'Proveedor tributario Facturacion.cl'};
    const guidance={erp:'Todos los módulos operativos y administración',sii:'Servicio tributario independiente',facturacion:'Comunicación segura con el proveedor DTE'};
    let actual=svc.current();
    try{const result=await svc.manage('connections.get',{},state.token);if(result.endpoints){svc.apply(result.endpoints);actual=svc.current();}}catch(err){toast('No se pudo leer la configuración central: '+errorText(err),true);}
    const formHtml=keys.map(k=>`<div class="sias-ts-row" data-service="${k}"><div class="sias-ts-row-heading"><strong>${esc(svc.names[k])}</strong><span class="badge off" id="ts-state-${k}">Sin probar</span></div><div class="muted">${esc(labels[k])} · ${esc(guidance[k])}</div><label class="sias-ts-label">URL de la función<input type="url" autocomplete="off" spellcheck="false" id="ts-url-${k}" value="${esc(actual[k])}" placeholder="https://.../functions/v1/${esc(svc.names[k])}" required></label><div class="sias-ts-actions"><button type="button" class="btn secondary small" data-ts-test="${k}">Probar conexión</button><button type="button" class="btn secondary small" data-ts-default="${k}">Restaurar predeterminada</button>${k==='facturacion'?'<button type="button" class="btn secondary small" id="tsConfigureFacturacion">Configurar credenciales</button>':''}</div><small class="muted">De fábrica: ${esc(svc.defaults[k])}</small></div>`).join('');
    $('#content').innerHTML=`<div class="card"><div class="toolbar"><div><span class="eyebrow">ADMINISTRACIÓN · SOLO SUPERADMIN</span><h2>Conexiones y servicios</h2><p class="muted">Dos conexiones operativas: ERP y Facturacion.cl. Las direcciones se conservan al reiniciar el equipo.</p></div><span class="badge ok">2 conexiones</span></div><div class="section-note warn">Usa únicamente servicios que controles: cambiar una URL puede enviar allí las solicitudes y la sesión de ese módulo. Prueba la conexión antes de guardar. No incluyas claves privadas en la URL. Cambiar de proyecto exige que el destino esté autorizado y desplegado.</div><form id="tsSettingsForm"><div class="sias-ts-grid">${formHtml}</div><div class="sias-ts-footer"><button type="button" class="btn secondary" id="tsRestoreAll">Restaurar las tres URL</button><button type="submit" class="btn primary" id="tsSaveAll">Guardar y aplicar conexiones</button></div><div id="tsSettingsMessage" class="section-note mt" aria-live="polite">Sin cambios pendientes.</div></form></div>`;
    $('#tsConfigureFacturacion')?.addEventListener('click',()=>navigate('billing-provider'));
    const tests=Object.create(null), inputs=Object.fromEntries(keys.map(k=>[k,$(`#ts-url-${k}`)]));
    function value(k){return inputs[k].value.trim().replace(/\/+$/,'');}
    function status(k,msg,type='off'){const el=$(`#ts-state-${k}`);el.textContent=msg;el.className=`badge ${type}`;}
    async function facturacionOperationalCheck(candidate){
      if(candidate!==actual.facturacion)return {verified:false,reason:'La URL nueva necesita superar su propia prueba de funcion antes de guardar.'};
      try{
        const r=await erpCall('billing.config.get');
        const c=r?.config||{};
        const primary=c.environment==='PRODUCCION'?'PRODUCCION':'PRUEBA';
        const preferred=primary==='PRODUCCION'?'credentials_ready_produccion':'credentials_ready_prueba';
        const other=primary==='PRODUCCION'?'PRUEBA':'PRODUCCION';
        const alternate=other==='PRODUCCION'?'credentials_ready_produccion':'credentials_ready_prueba';
        const env=c[preferred]?primary:c[alternate]?other:null;
        if(!env)return {verified:false,reason:'No hay credenciales completas para efectuar la prueba real del proveedor.'};
        const test=await erpCall('billing.facturacioncl.test',{environment:env});
        if(test?.login_ok===true)return {verified:true,environment:env,version:test.remote_version||null};
        return {verified:false,reason:'El proveedor no confirmo el inicio de sesion.'};
      }catch(err){return {verified:false,reason:errorText(err)};}
    }
    function dirty(k){tests[k]=null;status(k,'Sin probar');}
    for(const k of keys){inputs[k].addEventListener('input',()=>dirty(k));}
    $$('[data-ts-default]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.tsDefault;inputs[k].value=svc.defaults[k];dirty(k);status(k,'Predeterminada');}));
    $('#tsRestoreAll').addEventListener('click',()=>{for(const k of keys){inputs[k].value=svc.defaults[k];dirty(k);}$('#tsSettingsMessage').textContent='Direcciones de prueba restauradas en el formulario. Pulsa Guardar para aplicarlas.';});
    $$('[data-ts-test]').forEach(b=>b.addEventListener('click',async()=>{
      const k=b.dataset.tsTest,u=value(k);
      setBusy(b,true,'Probando…');status(k,'Comprobando');
      try{
        if(!svc.valid(k,u))throw new Error('URL no válida. Usa HTTPS y la ruta completa de la función.');
        const result=await svc.probe(k,u,state.token);
        if(result.reachable!==true){
          tests[k]=null;
          const operational=k==='facturacion'?await facturacionOperationalCheck(u):null;
          if(operational?.verified===true){
            tests[k]=u;
            status(k,'Conectada','ok');
            $('#tsSettingsMessage').textContent=`Facturacion.cl: conexion confirmada mediante login y consulta de version (${operational.environment})${operational.version?` · ${operational.version}`:''}. La consulta de estado devolvio ${result.status||'respuesta inconclusa'}; la emision no fue modificada.`;
            return;
          }
          const protectedService=result.status==='AUTORIZACION_REQUERIDA';
          const notDeployed=result.status==='FUNCION_NO_DESPLEGADA';
          const wrongService=result.status==='SERVICIO_DIFERENTE';
          status(k,protectedService?'Protegida':notDeployed?'No encontrada':wrongService?'Función distinta':'Sin verificar','warn');
          $('#tsSettingsMessage').textContent=`${svc.names[k]}: ${result.message||'La comprobacion no fue concluyente'}${result.http_status?` (HTTP ${result.http_status})`:''}.${operational?.reason?` Comprobacion del proveedor: ${operational.reason}.`:''} Este estado no implica que la integracion de emision haya dejado de funcionar.`;
          return;
        }
        tests[k]=u;
        if(k==='facturacion'&&result.credentials){
          const pending=['PRUEBA','PRODUCCIÓN'].filter(e=>result.credentials[e==='PRUEBA'?'prueba':'produccion']!==true);
          if(pending.length){
            status(k,'Credenciales pendientes','warn');
            $('#tsSettingsMessage').textContent=`Facturacion.cl: función disponible y verificada. Credenciales pendientes en ${pending.join(' y ')}. Configúralas en Proveedor de facturación. No es un error de URL.`;
          }else{status(k,'Conectada','ok');$('#tsSettingsMessage').textContent='Facturacion.cl: función disponible y credenciales configuradas. El login real se prueba desde Proveedor de facturación.';}
        }else{status(k,'Conectada','ok');$('#tsSettingsMessage').textContent=`${svc.names[k]}: función disponible.`;}
      }catch(err){tests[k]=null;status(k,'Sin verificar','warn');$('#tsSettingsMessage').textContent=`${svc.names[k]}: ${errorText(err)}`;}
      finally{setBusy(b,false);}
    }));
    $('#tsSettingsForm').addEventListener('submit',async e=>{e.preventDefault();const button=$('#tsSaveAll');if(!state.me?.user?.superadmin){toast('Solo SUPERADMIN puede guardar',true);return;}const endpoints={};for(const k of keys){const u=value(k);if(!svc.valid(k,u)){status(k,'URL no válida','warn');$('#tsSettingsMessage').textContent=`Revisa ${svc.names[k]}. Usa HTTPS y la ruta completa de la función.`;return;}endpoints[k]=u;if(actual[k]!==u&&tests[k]!==u){$('#tsSettingsMessage').textContent=`Primero prueba la nueva conexión de ${svc.names[k]}.`;return;}}
      setBusy(button,true,'Guardando…');try{const result=await svc.manage('connections.save',{endpoints},state.token);svc.apply(result.endpoints);actual=svc.current();Object.keys(tests).forEach(k=>delete tests[k]);$('#tsSettingsMessage').textContent='Conexiones guardadas centralmente y aplicadas. Otros navegadores las recogerán al ingresar o actualizar.';toast('Conexiones TS actualizadas');}catch(err){$('#tsSettingsMessage').textContent=errorText(err);toast(errorText(err),true);}finally{setBusy(button,false);}
    });
  }

  async function renderSettings(){
    const company=state.me.companyId,isSuper=state.me?.user?.superadmin===true;
    const [s,secrets,health,recovery,cleanupHealth]=await Promise.all([call("settings.list"),can("SECRETS_MANAGE")?call("secrets.list"):Promise.resolve({rows:[]}),call("status").catch(()=>({security:{}})),isSuper?call('system.reset.preview').catch(e=>({error:errorText(e),counts:{},snapshots:[],history:[]})):Promise.resolve(null),isSuper?call('system.cleanup.health').catch(e=>({ready:false,reason:cleanupFriendlyError(e)})):Promise.resolve(null)]);
    state.cache.settings=s.rows;
    const theme=(s.rows||[]).find(x=>settingSignature(x)==='BRANDING:theme'); if(theme?.value) applyTheme(theme.value);
    const stockRows=(s.rows||[]).filter(x=>settingSignature(x)==='INVENTORY:stock_policy');
    const stockPolicy=stockRows.find(x=>x.company_id===state.me.companyId)||stockRows.find(x=>!x.company_id)||null;
    const allowNegative=stockPolicy?.value?.allow_negative_stock===true;
    const visibleSettings=(s.rows||[]).filter(x=>settingSignature(x)!=='INVENTORY:stock_policy'&&settingSignature(x)!=='CONNECTIONS_TS:edge_function_urls');
    const sec=health.security||{},productionReady=sec.production_mode&&sec.allowed_origin_configured;
    const productionCard=`<div class="card production-readiness-card"><div class="toolbar"><div><span class="eyebrow">SEGURIDAD DE DESPLIEGUE</span><h2>Estado de producción</h2><p class="muted">SiasCloud mantiene autenticación propia; <span class="mono">verify_jwt=false</span> es intencional.</p></div><span class="badge ${productionReady?'ok':'warn'}">${productionReady?'PRODUCCIÓN PROTEGIDA':sec.production_mode?'FALTA ORIGEN':'MODO DESARROLLO'}</span></div><div class="production-readiness-grid"><div><small>Autenticación</small><strong>Sesión SiasCloud</strong></div><div><small>Autenticación Cloud</small><strong>Desactivado por diseño</strong></div><div><small>Origen permitido</small><strong>${sec.allowed_origin_configured?'Configurado':'Pendiente para producción'}</strong></div><div><small>Backend</small><strong>${esc(health.function_version||'—')}</strong></div></div>${sec.production_mode&&!sec.allowed_origin_configured?'<div class="section-note warn mt">Configura <span class="mono">SIASCLOUD_ALLOWED_ORIGIN</span> con el dominio real antes de operar con clientes.</div>':''}</div>`;
    let recoveryCard='';
    if(isSuper){
      const latest=backupForStatus(recovery);
      recoveryCard=`<section class="card system-recovery-card"><h2>Respaldo y limpieza</h2>
      <h3>1. Respaldar empresa activa</h3><p>${esc(activeCompany().trade_name||activeCompany().legal_name||'Empresa activa')} · El archivo cubre solo esta empresa.</p>
      <div class="system-recovery-actions"><button type="button" class="btn primary" id="systemBackupCreate">Generar respaldo</button><button type="button" class="btn secondary" id="systemBackupOpenFolder" hidden style="display:none">Abrir carpeta</button><button type="button" class="btn secondary" id="systemBackupRestore">Restaurar respaldo</button></div>
      <div id="systemBackupProgress" class="sias-backup-progress" hidden><div id="systemBackupProgressBar" class="sias-backup-progress-rail" role="progressbar" aria-label="Respaldo"><div id="systemBackupProgressFill"></div></div><strong id="systemBackupProgressText"></strong></div>
      <p id="backupNativeStatus" style="overflow-wrap:anywhere"></p><div id="verifyArea"></div><p id="copyState" role="status"></p>
      <p id="lastCopy" class="muted">${latest?'Última copia registrada: '+esc(fmtDate(latest.downloaded_at||latest.created_at)):esc(recovery?.error||'Sin copia descargada entre los últimos registros.')}</p>
      <h3>2. Revisar qué se eliminaría</h3><p>La limpieza personalizada afecta a la empresa activa. Dejar todo en cero afecta a todas las empresas y elimina los demás usuarios. Conserva tu SUPERADMIN.</p>
      <div class="section-note mt" id="cleanupStatus" role="status">${cleanupHealth?.ready&&cleanupHealth.guard_version===GUARD_RELEASE?'Motor disponible. Pulsa Verificar motor y revisa la copia antes de limpiar.':'Verifica el motor antes de continuar. '+esc(cleanupHealth?.reason||'')}</div>
      <div class="system-recovery-actions"><button type="button" class="btn secondary" id="checkCleanup">Verificar motor</button><button type="button" class="btn secondary" data-system-cleanup="CUSTOM">Revisar limpieza personalizada</button><button type="button" class="btn danger" data-system-cleanup="TOTAL">Revisar reinicio total de pruebas</button></div></section>`;
    }
    $("#content").innerHTML=productionCard+`<div class="card stock-policy-card"><div class="toolbar"><div><span class="eyebrow">INVENTARIO · POS</span><h2>Política global de stock</h2><p class="muted">Este interruptor controla todas las ventas de la empresa. No necesitas habilitarlo producto por producto.</p></div><span class="badge ${allowNegative?'warn':'ok'}" id="stockPolicyBadge">${allowNegative?'VENTA SIN STOCK ACTIVA':'STOCK PROTEGIDO'}</span></div><label class="toggle-card stock-global-switch"><input type="checkbox" id="allowNegativeStock" ${allowNegative?'checked':''} ${can("SETTINGS_MANAGE")?'':'disabled'}><span><strong>Permitir vender sin stock suficiente</strong><small>Al activarlo, una venta podrá dejar el inventario en negativo. Traslados y salidas manuales seguirán exigiendo stock disponible.</small></span></label><div class="section-note mt">Recomendación: mantenerlo desactivado salvo que tu operación necesite venta anticipada, regularización posterior o stock aún no recepcionado.</div></div>${recoveryCard}<div class="two-col settings-layout"><div class="card"><div class="toolbar"><div><h2>Configuración visual y general</h2><p class="muted">Administra el sistema con controles visuales. No necesitas editar JSON ni códigos técnicos.</p></div>${can("SETTINGS_MANAGE")?'<button class="btn primary small" id="newSetting">+ Parámetro</button>':""}</div><div class="settings-specialized-link" id="settingsConnectionsShortcut"><div><strong>Conexiones y servicios</strong><p>ERP, SII y Facturacion.cl · Las URL se administran en una pantalla protegida, no como parámetro JSON.</p></div>${isSuper?'<button type="button" class="btn secondary small" id="openSettingsConnections">Administrar conexiones</button>':'<span class="badge">Solo SUPERADMIN</span>'}</div><div class="list settings-list">${visibleSettings.map(x=>`<div class="list-item setting-card"><div class="setting-card-main"><strong>${esc(settingName(x))}</strong><div class="muted">${esc(x.description||"")}</div><div class="setting-preview">${settingPreview(x)}</div></div>${can("SETTINGS_MANAGE")&&(x.company_id||isSuper)?`<button class="btn secondary small editSetting" data-id="${x.id}">Editar</button>`:""}</div>`).join("")}</div></div><div class="card"><div class="toolbar"><div><h2>Credenciales protegidas</h2><p class="muted">Contraseñas y claves se cifran en el servidor.</p></div>${can("SECRETS_MANAGE")?'<button class="btn primary small" id="newSecret">+ Guardar secreto</button>':""}</div><div class="section-note">Los valores protegidos nunca se muestran nuevamente en el navegador.</div><div class="list mt">${secrets.rows.map(x=>`<div class="list-item"><div><strong>${esc(x.scope)} · ${esc(x.key)}</strong><div class="muted">${esc(x.hint||"Configurado")} · ${esc(fmtDate(x.updated_at))}</div></div><span class="badge ok">PROTEGIDO</span></div>`).join("")||'<div class="empty">Sin secretos.</div>'}</div></div></div>`;
    $("#allowNegativeStock")?.addEventListener("change",async e=>{const input=e.currentTarget;input.disabled=true;try{await call("settings.save",{id:stockPolicy?.company_id===state.me.companyId?stockPolicy.id:undefined,module:"INVENTORY",key:"stock_policy",description:"Política global de stock para ventas",value:{allow_negative_stock:input.checked},global:false,company_id:company});toast(input.checked?"Venta sin stock habilitada":"Protección de stock habilitada");if(input.isConnected&&state.me?.companyId===company&&state.route==='settings')await render();}catch(err){input.checked=!input.checked;toast(errorText(err),true);input.disabled=false;}});
    $("#newSetting")?.addEventListener("click",()=>settingModal(null));
    $$('.editSetting').forEach(b=>b.addEventListener('click',()=>settingModal(visibleSettings.find(x=>x.id===b.dataset.id))));
    $("#newSecret")?.addEventListener("click",secretModal);
    $("#openSettingsConnections")?.addEventListener("click",()=>navigate("connections"));
    $('#checkCleanup')?.addEventListener('click',()=>checkCleanup());
    if(isSuper&&backupRunning)backupBusy(true);
    $("#systemBackupCreate")?.addEventListener('click',e=>createSystemBackup(e.currentTarget).catch(err=>toast(errorText(err),true)));
    $("#systemBackupOpenFolder")?.addEventListener('click',e=>openBackupFolder(e.currentTarget).catch(err=>toast(errorText(err),true)));
    $$('[data-system-cleanup]').forEach(b=>b.addEventListener('click',()=>openSystemCleanup(b.dataset.systemCleanup,b)));
    $$('[data-system-reset]').forEach(b=>b.addEventListener('click',()=>openSystemReset(b.dataset.systemReset,recovery)));
    $("#systemBackupRestore")?.addEventListener('click',openRestoreBackup);
  }
  function genericSettingRows(value={}){
    const rows=Object.entries(value||{}); if(!rows.length) rows.push(['','']);
    return rows.map(([k,v])=>`<div class="setting-builder-row"><input data-setting-key placeholder="Nombre del campo" value="${esc(k)}"><select data-setting-type><option value="text" ${typeof v==='string'?'selected':''}>Texto</option><option value="number" ${typeof v==='number'?'selected':''}>Número</option><option value="boolean" ${typeof v==='boolean'?'selected':''}>Sí / No</option></select><input data-setting-value value="${esc(typeof v==='boolean'?(v?'true':'false'):v??'')}" placeholder="Valor"><button type="button" class="btn secondary small remove-setting-field">×</button></div>`).join('');
  }
  function settingEditorBody(x){
    const v=x.value||{}, sig=settingSignature(x), base=`<input type="hidden" name="id" value="${esc(x.id||'')}"><div class="form-grid setting-meta"><label>Módulo<input name="module" required ${x.id?'readonly':''} value="${esc(x.module||'SYSTEM')}"></label><label>Clave<input name="key" required ${x.id?'readonly':''} value="${esc(x.key||'')}"></label><label class="full">Descripción<input name="description" value="${esc(x.description||'')}"></label></div>`;
    let body='';
    if(sig==='BRANDING:theme') body=`<div class="visual-config-section"><div class="config-section-head"><div><h3>Colores de SiasCloud</h3><p>Haz clic sobre cada muestra para elegir el color visualmente.</p></div></div><div class="color-picker-grid">${[['primary','Color principal','Botones, selección y acciones',v.primary||'#2563EB'],['secondary','Menú lateral','Navegación principal',v.secondary||'#0B1830'],['background','Fondo general','Área de trabajo del sistema',v.background||'#F5F7FB'],['button_text','Texto de botones','Texto sobre botones principales',v.button_text||'#FFFFFF']].map(([k,l,d,c])=>`<label class="color-picker-card"><span class="color-preview" style="background:${esc(c)}"></span><span class="color-picker-copy"><strong>${esc(l)}</strong><small>${esc(d)}</small></span><input type="color" name="cfg_${k}" value="${esc(c)}" aria-label="${esc(l)}"></label>`).join('')}</div><div class="theme-live-preview"><div class="theme-preview-sidebar">SiasCloud</div><div class="theme-preview-canvas"><span>Vista previa</span><button type="button">Acción principal</button></div></div></div>`;
    else if(sig==='SECURITY:session') body=`<div class="visual-config-section"><div class="config-section-head"><div><h3>Seguridad de sesión</h3><p>Define tiempos y límites de la autenticación propia de SiasCloud.</p></div></div><div class="form-grid"><label>Duración de sesión (minutos)<input type="number" min="5" max="10080" name="cfg_minutes" value="${esc(v.minutes??480)}"></label><label>Bloqueo temporal (minutos)<input type="number" min="1" max="1440" name="cfg_lock_minutes" value="${esc(v.lock_minutes??15)}"></label><label>Intentos fallidos permitidos<input type="number" min="1" max="50" name="cfg_max_failed_attempts" value="${esc(v.max_failed_attempts??5)}"></label><div class="security-architecture-note"><strong>Autenticación propia SiasCloud</strong><small>La Edge Function se mantiene con verify_jwt=false por diseño. Cada ruta protegida valida la sesión, empresa y permisos de SiasCloud.</small></div></div></div>`;
    else if(sig==='SYSTEM:locale') body=`<div class="visual-config-section"><div class="config-section-head"><div><h3>Región e idioma</h3><p>Selecciona los valores desde listas.</p></div></div><div class="form-grid"><label>País<select name="cfg_country"><option value="CL" ${(v.country||'CL')==='CL'?'selected':''}>Chile</option><option value="AR" ${v.country==='AR'?'selected':''}>Argentina</option><option value="PE" ${v.country==='PE'?'selected':''}>Perú</option><option value="CO" ${v.country==='CO'?'selected':''}>Colombia</option><option value="MX" ${v.country==='MX'?'selected':''}>México</option></select></label><label>Moneda<select name="cfg_currency"><option value="CLP" ${(v.currency||'CLP')==='CLP'?'selected':''}>Peso chileno (CLP)</option><option value="USD" ${v.currency==='USD'?'selected':''}>Dólar (USD)</option><option value="EUR" ${v.currency==='EUR'?'selected':''}>Euro (EUR)</option></select></label><label>Idioma<select name="cfg_language"><option value="es-CL" ${(v.language||'es-CL')==='es-CL'?'selected':''}>Español (Chile)</option><option value="es" ${v.language==='es'?'selected':''}>Español</option><option value="en" ${v.language==='en'?'selected':''}>English</option></select></label><label>Zona horaria<select name="cfg_timezone"><option value="America/Santiago" ${(v.timezone||'America/Santiago')==='America/Santiago'?'selected':''}>Santiago, Chile</option><option value="America/Argentina/Buenos_Aires" ${v.timezone==='America/Argentina/Buenos_Aires'?'selected':''}>Buenos Aires</option><option value="America/Lima" ${v.timezone==='America/Lima'?'selected':''}>Lima</option><option value="America/Bogota" ${v.timezone==='America/Bogota'?'selected':''}>Bogotá</option><option value="America/Mexico_City" ${v.timezone==='America/Mexico_City'?'selected':''}>Ciudad de México</option></select></label></div></div>`;
    else body=`<div class="visual-config-section"><div class="config-section-head"><div><h3>Campos del parámetro</h3><p>Agrega los valores uno por uno. No necesitas escribir JSON.</p></div><button type="button" class="btn secondary small" id="addSettingField">+ Agregar campo</button></div><div id="settingFields" class="setting-builder">${genericSettingRows(v)}</div></div>`;
    return `${base}${body}<label class="toggle-card global-setting-toggle"><input name="global" type="checkbox" ${x.company_id?'':'checked'} ${x.id?'disabled':''}>${x.id&&!x.company_id?'<input type="hidden" name="global" value="on">':''}<span><strong>Parámetro global</strong><small>${x.id?'El alcance del parámetro existente está protegido.':'Aplicar esta configuración a todas las empresas.'}</small></span></label>`;
  }
  function parseGenericSetting(){
    const value={}; $$('#settingFields .setting-builder-row',modalForm).forEach(row=>{const key=$('[data-setting-key]',row)?.value.trim();if(!key)return;const type=$('[data-setting-type]',row)?.value||'text';let raw=$('[data-setting-value]',row)?.value??'';if(type==='number'){const n=Number(raw);if(!Number.isFinite(n))throw new Error(`El campo ${key} debe ser numérico`);raw=n}else if(type==='boolean')raw=/^(true|1|si|sí|yes|on)$/i.test(String(raw).trim());value[key]=raw}); return value;
  }
  function settingModal(x){
    x=x||{module:'SYSTEM',key:'',value:{},company_id:state.me?.companyId}; const sig=settingSignature(x);
    openModal(x.id?`Editar · ${settingName(x)}`:'Nuevo parámetro',settingEditorBody(x),async fd=>{
      const currentSig=`${String(fd.get('module')||'SYSTEM').toUpperCase()}:${String(fd.get('key')||'')}`; let value;
      if(currentSig==='BRANDING:theme') value={primary:String(fd.get('cfg_primary')||'#2563EB'),secondary:String(fd.get('cfg_secondary')||'#0B1830'),background:String(fd.get('cfg_background')||'#F5F7FB'),button_text:String(fd.get('cfg_button_text')||'#FFFFFF')};
      else if(currentSig==='SECURITY:session') value={minutes:Number(fd.get('cfg_minutes')||480),max_failed_attempts:Number(fd.get('cfg_max_failed_attempts')||5),lock_minutes:Number(fd.get('cfg_lock_minutes')||15),jwt_enabled:false};
      else if(currentSig==='SYSTEM:locale') value={country:String(fd.get('cfg_country')||'CL'),language:String(fd.get('cfg_language')||'es-CL'),currency:String(fd.get('cfg_currency')||'CLP'),timezone:String(fd.get('cfg_timezone')||'America/Santiago')};
      else value=parseGenericSetting();
      await call('settings.save',{id:fd.get('id')||undefined,module:fd.get('module'),key:fd.get('key'),description:fd.get('description'),value,global:fd.get('global')==='on'}); if(currentSig==='BRANDING:theme') applyTheme(value);
    });
    const add=$('#addSettingField',modalForm); add?.addEventListener('click',()=>{$('#settingFields',modalForm).insertAdjacentHTML('beforeend',genericSettingRows({'':''}));bindSettingBuilder()});
    function bindSettingBuilder(){ $$('.remove-setting-field',modalForm).forEach(b=>b.onclick=()=>{const rows=$$('#settingFields .setting-builder-row',modalForm);if(rows.length>1)b.closest('.setting-builder-row').remove();else{const r=b.closest('.setting-builder-row');$('[data-setting-key]',r).value='';$('[data-setting-value]',r).value='';}}); }
    bindSettingBuilder();
    if(sig==='BRANDING:theme'){
      const refreshPreview=()=>{const p=$('[name=cfg_primary]',modalForm)?.value||'#2563EB',sec=$('[name=cfg_secondary]',modalForm)?.value||'#0B1830',bg=$('[name=cfg_background]',modalForm)?.value||'#F5F7FB',bt=$('[name=cfg_button_text]',modalForm)?.value||'#FFFFFF';$$('.color-picker-card',modalForm).forEach(card=>{const i=$('input[type=color]',card),sw=$('.color-preview',card);if(i&&sw)sw.style.background=i.value});const side=$('.theme-preview-sidebar',modalForm),canvas=$('.theme-preview-canvas',modalForm),btn=$('.theme-preview-canvas button',modalForm);if(side)side.style.background=sec;if(canvas)canvas.style.background=bg;if(btn){btn.style.background=p;btn.style.color=bt}};
      $$('input[type=color]',modalForm).forEach(i=>i.addEventListener('input',refreshPreview));refreshPreview();
    }
  }
  function secretModal(){openModal("Guardar / reemplazar secreto",`<div class="form-grid"><label>Ámbito<input name="scope" value="SYSTEM" required></label><label>Nombre<input name="key" required placeholder="MI_SECRET_KEY"></label><label class="full">Valor secreto<input name="value" type="password" required autocomplete="off"></label><label class="full">Pista opcional<input name="hint" maxlength="120" placeholder="Ej: clave producción terminada en ****"></label><label class="toggle-card secret-global-toggle full"><input name="global" type="checkbox" value="on"><span><strong>Secreto global</strong><small>Disponible para todas las empresas. Solo SUPERADMIN puede activarlo.</small></span></label></div><div class="section-note mt">El valor no podrá visualizarse después. Para cambiarlo debes reemplazarlo.</div>`,async fd=>call("secrets.save",{...Object.fromEntries(fd),global:fd.get("global")==="on"}));}

  function money(v){return new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(Number(v||0))}
  const docLabels={RECEIPT:"Ingreso de mercadería",ISSUE:"Salida",TRANSFER:"Traslado",DELIVERY:"Guía de despacho",QUOTE:"Cotización",ORDER:"Pedido",REQUEST:"Solicitud",SALE:"Venta",WHOLESALE:"Venta mayorista",PURCHASE:"Compra"};
  const statusLabels={DRAFT:"Borrador",POSTED:"Publicado",VOID:"Anulado",PENDING:"Pendiente",PAID:"Pagado",PARTIAL:"Parcial",EMITIDO:"Emitido",INICIADO:"En proceso",INDETERMINADO:"Revisar",ERROR:"Error"};
  const fmtQty=v=>new Intl.NumberFormat("es-CL",{maximumFractionDigits:4}).format(Number(v||0));
  const badge=(value)=>{const v=String(value||"").toUpperCase(),cl=["POSTED","PAID","EMITIDO","ACTIVO"].includes(v)?"ok":["DRAFT","PENDING","PARTIAL","INICIADO","INDETERMINADO"].includes(v)?"warn":"off";return `<span class="badge ${cl}">${esc(statusLabels[v]||estadoVisible(value)||"—")}</span>`};
  const emptyRow=(cols,msg="Sin registros")=>`<tr><td colspan="${cols}" class="empty">${esc(msg)}</td></tr>`;
  const inputValue=(fd,name)=>String(fd.get(name)||"").trim();
  async function fileToBase64(file){
    if(!file||!file.size)return "";
    if(file.size>5*1024*1024)throw new Error("La imagen supera 5 MB");
    if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Usa una imagen JPG, PNG o WEBP");
    return await new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=()=>reject(new Error("No fue posible leer la imagen"));r.onload=()=>resolve(String(r.result||"").split(",")[1]||"");r.readAsDataURL(file)});
  }

  async function renderDashboard(){
    const r=await erpCall("dashboard");
    const today=new Intl.DateTimeFormat("es-CL",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
    $("#content").innerHTML=`
      <section class="dashboard-hero">
        <div><h2>Resumen del negocio</h2><p>${esc(today.charAt(0).toUpperCase()+today.slice(1))}</p></div>
        <div class="hero-actions"><button class="btn secondary" data-go="reports">Ver reportes</button><button class="btn primary" data-go="sales">Nueva venta</button></div>
      </section>
      <div class="operation-shortcuts">${[["billing","billing","Emitir documentos","Facturas, boletas, guías y notas","BILLING_VIEW"],["receipts","inventory","Ingresar productos","Recepciones, folios y costos","INVENTORY_VIEW"],["store","wholesale","Sitio para clientes","Catálogo y pedidos web","SETTINGS_VIEW"],["documents","sales","Documentos","Cotizaciones, pedidos y ventas","SALES_VIEW"]].filter(x=>can(x[4])).map(x=>`<button type="button" class="card operation-shortcut" data-go="${x[0]}"><span>${icon(x[1])}</span><div><strong>${x[2]}</strong><small>${x[3]}</small></div><b>↗</b></button>`).join("")}</div>
      <div class="grid kpis commercial-kpis modern-kpis">
        <div class="card kpi premium-kpi"><div class="kpi-icon blue">${icon('sales')}</div><div><span>Ventas del mes</span><strong>${money(r.sales_month)}</strong></div></div>
        <div class="card kpi premium-kpi"><div class="kpi-icon violet">${icon('purchases')}</div><div><span>Compras del mes</span><strong>${money(r.purchases_month)}</strong></div></div>
        <div class="card kpi premium-kpi"><div class="kpi-icon cyan">${icon('products')}</div><div><span>Productos activos</span><strong>${fmtQty(r.products)}</strong></div></div>
        <div class="card kpi premium-kpi"><div class="kpi-icon green">${icon('customers')}</div><div><span>Clientes</span><strong>${fmtQty(r.customers)}</strong></div></div>
        <div class="card kpi premium-kpi"><div class="kpi-icon amber">${icon('inventory')}</div><div><span>Unidades en stock</span><strong>${fmtQty(r.stock_units)}</strong></div></div>
      </div>
      <div class="dashboard-grid mt">
        <div class="card dashboard-panel">
          <div class="toolbar panel-head"><div><h2>Actividad reciente</h2></div><button class="btn secondary small" data-go="sales">Ver ventas</button></div>
          ${(r.recent||[]).length?`<div class="table-wrap modern-table"><table><thead><tr><th>Fecha</th><th>Documento</th><th>Estado</th><th class="right">Total</th></tr></thead><tbody>${(r.recent||[]).map(x=>`<tr><td>${esc(x.issue_date||"")}</td><td><strong>${esc(docLabels[x.document_type]||x.document_type)}</strong><br><span class="muted">${esc(x.number)}</span></td><td>${badge(x.status)}</td><td class="right"><strong>${money(x.total)}</strong></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty-state"><div class="empty-icon">${icon('sales')}</div><strong>Aún no hay actividad</strong><p>Cuando registres ventas o documentos, aparecerán aquí automáticamente.</p><button class="btn primary small" data-go="sales">Registrar primera venta</button></div>`}
        </div>
        <div class="card dashboard-panel stock-panel">
          <div class="toolbar panel-head"><div><h2>Stock bajo</h2></div><button class="btn secondary small" data-go="inventory">Inventario</button></div>
          <div class="stock-list">${(r.low_stock||[]).map(x=>`<div class="stock-item"><div class="stock-item-icon">${icon('inventory')}</div><div><strong>${esc(x.name)}</strong><span>Mínimo ${fmtQty(x.min_stock)}</span></div><span class="badge warn">Reponer</span></div>`).join("")||`<div class="empty-state compact"><div class="empty-icon success">${icon('inventory')}</div><strong>Stock saludable</strong><p>No hay alertas de stock en este momento.</p></div>`}</div>
        </div>
      </div>`;
    $$('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
  }

  function renderASLabelPro(){
    const download='https://github.com/caberni12/ASLabel360-Windows/releases/latest/download/ASLabel360_Setup.exe';
    const official='https://www.serviciosinformaticosas.cl/';
    $("#content").innerHTML=`<section class="aslabel-integration"><article class="aslabel-hero"><div class="aslabel-brand"><img src="aslabelpro-icon.png" alt="ASLabel360 PRO AI"><div><span>INTEGRACIÓN OFICIAL · PRODUCTO INDEPENDIENTE</span><h2>ASLabel360 PRO AI</h2><p>Diseño e impresión profesional de etiquetas, códigos de barras y QR.</p></div></div><div class="aslabel-link-panel"><span class="badge" id="aslabelState">Comprobando instalación…</span><p id="aslabelMessage">Si está instalado en Windows, podrás abrirlo desde SiasCloud. Si todavía no lo tienes, descarga la edición oficial.</p><button type="button" id="aslabelAction" class="btn primary" disabled>Comprobando…</button><a id="aslabelManualDownload" href="${download}" target="_blank" rel="noopener noreferrer" hidden>Descarga manual de Windows</a></div></article><div class="aslabel-features"><article class="card"><h3>Diseña tus etiquetas</h3><p>Crea diseños editables con tus textos, imágenes, logos, códigos y QR.</p></article><article class="card"><h3>Impresión profesional</h3><p>Configura papel, rollos, medidas y datos variables desde ASLabelPro.</p></article><article class="card"><h3>Producto separado</h3><p>ASLabelPro tiene su propia licencia. SiasCloud mantiene el escaneo, la búsqueda y el stock sin generar etiquetas.</p></article></div><p class="muted">La descarga no instala automáticamente ni activa una licencia. <a href="${official}" target="_blank" rel="noopener noreferrer">Servicios Informáticos AS</a></p></section>`;
    const b=$("#aslabelAction"),status=$("#aslabelState"),message=$("#aslabelMessage"),link=$("#aslabelManualDownload");
    let busy=false,native=false;
    const present=(label,info,kind='')=>{if(!b.isConnected)return;status.textContent=label;status.className='badge '+kind;message.textContent=info;};
    function enableWeb(){native=false;b.textContent='Descargar ASLabelPro';b.disabled=false;link.hidden=true;present('Descarga oficial','Desde la web no es posible detectar aplicaciones instaladas. Usa el escritorio Windows de SiasCloud para abrir ASLabelPro automáticamente.');}
    function fallback(){native=false;b.textContent='Descargar ASLabelPro';b.disabled=false;link.hidden=true;present('Detección no disponible','El controlador local no respondió. Puedes descargar manualmente o reinstalar SiasCloud B28.16 para habilitar la apertura automática.','warn');}
    b.onclick=async()=>{
      if(busy)return;
      if(!native){window.open(download,'_blank','noopener,noreferrer');return;}
      busy=true;b.disabled=true;
      try{const result=await window.SiasDesktop.asLabelRequest('open',state.token);
        if(!b.isConnected)return;
        if(result.state==='opened'){b.textContent='Abrir ASLabelPro';present('Instalación detectada','Windows recibió la solicitud de apertura.','ok');}
        else if(result.state==='download_started'){b.textContent='Abrir o descargar ASLabelPro';present('Descarga solicitada','Instala el archivo descargado. Al volver a pulsar el botón, SiasCloud comprobará de nuevo la instalación.','warn');}
        else throw new Error('Respuesta inesperada');
      }catch{fallback();link.hidden=false;}finally{busy=false;if(b.isConnected)b.disabled=false;}
    };
    if(!window.SiasDesktop?.isDesktop){enableWeb();return;}
    window.SiasDesktop.asLabelRequest('status',state.token).then(result=>{
      if(!b.isConnected)return;native=true;b.disabled=false;
      if(result.state==='installed'){b.textContent='Abrir ASLabelPro';present('Instalación detectada','ASLabelPro está instalado en este equipo.','ok');}
      else if(result.state==='not_installed'){b.textContent='Descargar ASLabelPro';present('No instalado','Descarga el instalador oficial. Después de instalar, este mismo botón abrirá ASLabelPro.','warn');}
      else fallback();
    }).catch(fallback);
  }

  async function renderProducts(){return window.SiasOperations.products();}

  function productModal(x={}){return window.SiasOperations.productModal(x);}

  async function renderInventory(){return window.SiasOperations.inventory();}

  async function inventoryMovementChart(productId,warehouseId){
    try{const r=await erpCall('inventory.history',{product_id:productId,warehouse_id:warehouseId||null,limit:300}),rows=r.rows||[];if(!rows.length){toast('No hay historial para este producto');return;}const vals=rows.map(x=>Number(x.balance_after||0)),min=Math.min(0,...vals),max=Math.max(1,...vals),W=760,H=240,P=28,dx=(W-P*2)/Math.max(1,rows.length-1),y=v=>H-P-((v-min)/(max-min||1))*(H-P*2),points=rows.map((x,i)=>`${P+i*dx},${y(Number(x.balance_after||0))}`).join(' '),last=rows[rows.length-1],first=rows[0];openModal(`Movimientos · ${esc(last.sias_products?.name||'Producto')}`,`<div class="inventory-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de stock"><line x1="${P}" y1="${H-P}" x2="${W-P}" y2="${H-P}" class="chart-axis"/><polyline points="${points}" class="chart-line" fill="none"/></svg><div class="chart-stats"><div><span>Saldo inicial</span><strong>${fmtQty(first.balance_after)}</strong></div><div><span>Saldo actual</span><strong>${fmtQty(last.balance_after)}</strong></div><div><span>Movimientos</span><strong>${rows.length}</strong></div></div></div><div class="table-wrap mt"><table><thead><tr><th>Fecha</th><th>Tipo</th><th class="right">Movimiento</th><th class="right">Saldo</th><th>Nota</th></tr></thead><tbody>${rows.slice().reverse().map(x=>`<tr><td>${fmtDate(x.created_at)}</td><td>${esc(x.movement_type)}</td><td class="right ${Number(x.quantity)<0?'danger-text':'positive-text'}">${Number(x.quantity)>0?'+':''}${fmtQty(x.quantity)}</td><td class="right">${fmtQty(x.balance_after)}</td><td>${esc(x.note||'—')}</td></tr>`).join('')}</tbody></table></div>`,null,'Cerrar');}
    catch(e){toast(errorText(e),true)}
  }
  function stockAdjustModal(products,warehouses){openModal("Ajustar stock",`<div class="form-stack"><label>Producto<select name="product_id" required><option value="">Seleccionar…</option>${products.map(x=>`<option value="${x.id}">${esc(x.sku?`${x.sku} · `:'')}${esc(x.name)}</option>`).join('')}</select></label><label>Bodega<select name="warehouse_id" required>${warehouses.filter(x=>x.active).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><label>Ajuste<input name="delta" type="number" step="0.0001" required placeholder="Ej: 10 o -3"></label><label>Motivo<textarea name="note" required placeholder="Motivo del ajuste"></textarea></label><div class="section-note">Usa cantidades positivas para ingresar stock y negativas para descontar.</div></div>`,async fd=>erpCall("inventory.adjust",{product_id:fd.get('product_id'),warehouse_id:fd.get('warehouse_id'),delta:Number(fd.get('delta')),note:fd.get('note')}),"Aplicar ajuste");}
  function stockTransferModal(products,warehouses){openModal("Trasladar stock",`<div class="form-stack"><label>Producto<select name="product_id" required><option value="">Seleccionar…</option>${products.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><div class="form-grid"><label>Desde<select name="from_warehouse_id" required>${warehouses.filter(x=>x.active).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><label>Hacia<select name="to_warehouse_id" required>${warehouses.filter(x=>x.active).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label></div><label>Cantidad<input name="quantity" type="number" min="0.0001" step="0.0001" required></label><label>Nota<textarea name="note"></textarea></label></div>`,async fd=>erpCall("inventory.transfer",{product_id:fd.get('product_id'),from_warehouse_id:fd.get('from_warehouse_id'),to_warehouse_id:fd.get('to_warehouse_id'),quantity:Number(fd.get('quantity')),note:fd.get('note')}),"Trasladar");}
  function warehousesModal(rows){openModal("Bodegas",`<div class="form-stack"><div class="list">${rows.map(x=>`<div class="list-item"><div><strong>${esc(x.name)}</strong><div class="muted">${esc(x.code)} · ${x.active?'Activa':'Inactiva'}</div></div></div>`).join('')}</div><hr class="soft"><div class="form-grid"><label>Identificador interno del rol<input name="code" required maxlength="50"></label><label>Nombre<input name="name" required maxlength="180"></label><label class="full">Dirección<input name="address"></label><label>Comuna<input name="commune"></label><label>Ciudad<input name="city"></label></div></div>`,async fd=>erpCall("warehouses.save",Object.fromEntries(fd)),"Crear bodega");}

  async function renderCustomers(){
    const r=await erpCall("customers.list",{limit:500}),rows=r.rows||[];
    $("#content").innerHTML=`<div class="card"><div class="toolbar"><div><h2>Clientes</h2><div class="muted">Datos comerciales, crédito y condición mayorista</div></div><div class="toolbar-actions">${can('CUSTOMER_MANAGE')?'<button id="newCustomer" class="btn primary">Nuevo cliente</button>':''}</div></div><div class="table-wrap"><table><thead><tr><th>Cliente</th><th>RUT</th><th>Contacto</th><th>Ubicación</th><th class="right">Límite crédito</th><th>Tipo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${rows.map(x=>`<tr><td><strong>${esc(x.legal_name)}</strong><br><span class="muted">${esc(x.trade_name||'')}</span></td><td>${esc(x.rut||'—')}</td><td>${esc(x.email||'—')}<br><span class="muted">${esc(x.phone||'')}</span></td><td>${esc([x.commune,x.city].filter(Boolean).join(', ')||'—')}</td><td class="right">${money(x.credit_limit)}</td><td>${x.wholesale?'<span class="badge ok">Mayorista</span>':'<span class="badge off">Normal</span>'}</td><td>${x.active?'<span class="badge ok">Activo</span>':'<span class="badge off">Inactivo</span>'}</td><td><button class="btn secondary small editCustomer" data-id="${x.id}">Editar</button></td></tr>`).join('')||emptyRow(8)}</tbody></table></div></div>`;
    $("#newCustomer")?.addEventListener("click",()=>customerModal());$$('.editCustomer').forEach(b=>b.addEventListener('click',()=>customerModal(rows.find(x=>x.id===b.dataset.id))));
  }
  function customerModal(x={},options={}){const company=state.me.companyId;openModal(options.title||(x.id?"Editar cliente":"Nuevo cliente"),`<div class="form-grid"><label>RUT<input name="rut" value="${esc(x.rut||'')}"></label><label>Razón social<input name="legal_name" required value="${esc(x.legal_name||'')}"></label><label>Nombre de fantasía<input name="trade_name" value="${esc(x.trade_name||'')}"></label><label>Giro<input name="business_activity" value="${esc(x.business_activity||'')}"></label><label>Email<input name="email" type="email" value="${esc(x.email||'')}"></label><label>Teléfono<input name="phone" value="${esc(x.phone||(/\d/.test(x.contact_name||'')?x.contact_name:''))}" placeholder="Ej. +56 9 1234 5678"></label><label class="full">Dirección<input name="address" value="${esc(x.address||x.direccion||'')}" placeholder="Calle, número, oficina/local"></label><label>Comuna<input name="commune" value="${esc(x.commune||'')}"></label><label>Ciudad<input name="city" value="${esc(x.city||'')}"></label><label>Región<input name="region" value="${esc(x.region||'')}"></label><label>Contacto<input name="contact_name" value="${esc(x.contact_name||x.contacto||'')}" placeholder="Persona de contacto o teléfono histórico"></label><label>Transporte<input name="transport" value="${esc(x.transport||x.transporte||'')}" placeholder="Empresa / medio de transporte"></label><label>Límite de crédito<input name="credit_limit" type="number" min="0" value="${esc(x.credit_limit??0)}"></label><label class="full">Notas<textarea name="notes">${esc(x.notes||'')}</textarea></label><label class="toggle-card"><input name="wholesale" type="checkbox" ${x.wholesale?'checked':''}><span><strong>Cliente mayorista</strong><small>Habilita operación mayorista.</small></span></label><label class="toggle-card"><input name="active" type="checkbox" ${x.active!==false?'checked':''}><span><strong>Cliente activo</strong></span></label></div>`,async fd=>{if(state.me.companyId!==company)throw new Error('La empresa activa cambió. Abre el formulario nuevamente.');const r=await erpCall("customers.save",{id:x.id,...Object.fromEntries(fd),credit_limit:Number(fd.get('credit_limit')||0),wholesale:fd.get('wholesale')==='on',active:fd.get('active')==='on',company_id:company});if(typeof options.onSaved==='function')options.onSaved(r.row);return {toast:options.toast||'Cliente guardado'};},options.saveLabel||'Guardar');}

  async function renderSales(){return window.SiasOperations.documents("SALES");}
  async function renderPurchases(){return window.SiasOperations.documents("PURCHASE");}

  async function renderWholesale(){
    const [docs,clients,accounts]=await Promise.all([
      erpCall("documents.list",{document_type:"WHOLESALE",limit:500}),
      erpCall("customers.list",{wholesale:true,limit:500}),
      erpCall("wholesale.accounts.list")
    ]);
    const rows=docs.rows||[],crows=clients.rows||[],arows=accounts.rows||[];
    const activePortal=arows.filter(x=>x.portal_account_exists&&x.active&&x.portal_password_ready).length;
    const pendingPortal=arows.filter(x=>!x.portal_account_exists||!x.portal_password_ready).length;

    $("#content").innerHTML=`<div class="grid kpis wholesale-kpis">
      <div class="card kpi"><span>Clientes mayoristas</span><strong>${crows.length}</strong></div>
      <div class="card kpi"><span>Portal activo</span><strong>${activePortal}</strong></div>
      <div class="card kpi"><span>Accesos por completar</span><strong>${pendingPortal}</strong></div>
      <div class="card kpi"><span>Ventas mayoristas</span><strong>${money(rows.filter(x=>x.status==='POSTED').reduce((s,x)=>s+Number(x.total||0),0))}</strong></div>
    </div>
    <div class="card mt">
      <div class="toolbar"><div><h2>Mayoristas</h2><div class="muted">Ventas y línea de crédito mayorista</div></div>
      ${can('WHOLESALE_MANAGE')?'<button id="newWholesale" class="btn primary">Nueva venta mayorista</button>':''}</div>
      ${documentsTable(rows)}
    </div>
    <div class="two-col mt">
      <div class="card">
        <div class="toolbar"><h2>Clientes habilitados</h2></div>
        <div class="list">${crows.map(x=>`<div class="list-item"><div><strong>${esc(x.legal_name)}</strong><div class="muted">${esc(x.rut||'—')} · ${esc(x.email||'sin correo')}</div></div><div class="right"><strong>${money(x.credit_limit)}</strong><div class="muted">Límite crédito</div></div></div>`).join('')||'<div class="empty">No hay clientes mayoristas.</div>'}</div>
      </div>
      <div class="card">
        <div class="toolbar"><div><h2>Acceso Portal Mayorista</h2><div class="muted">Cuenta y clave independientes del ERP.</div></div>
        ${can('WHOLESALE_MANAGE')?'<button id="newPortalAccount" class="btn secondary">Crear acceso</button>':''}</div>
        <div class="list">${arows.map(x=>{
          const status=!x.portal_account_exists?'<span class="badge off">Sin cuenta</span>':!x.portal_password_ready?'<span class="badge warn">Falta clave</span>':x.active?'<span class="badge ok">Portal activo</span>':'<span class="badge off">Portal inactivo</span>';
          return `<div class="list-item portal-access-row">
            <div><strong>${esc(x.sias_customers?.legal_name||x.email||'Mayorista')}</strong>
            <div class="muted">${esc(x.email||x.sias_customers?.email||'sin correo')}${x.last_login_at?` · último acceso ${fmtDate(x.last_login_at)}`:''}</div></div>
            <div class="toolbar-actions">${status}
            ${x.same_email_internal_user?'<span class="badge" title="También existe como usuario ERP, pero la clave es independiente">Correo usado en ERP</span>':''}
            ${can('WHOLESALE_MANAGE')?`<button class="btn secondary small portalAccessEdit" data-customer="${x.customer_id}">${x.portal_password_ready?'Cambiar clave':'Crear clave'}</button>`:''}
            </div></div>`;
        }).join('')||'<div class="empty">No hay clientes mayoristas.</div>'}</div>
        <div class="section-note mt"><strong>Importante:</strong> el Portal Mayorista usa <strong>sias_customer_accounts</strong>. No depende de Administración → Usuarios. Aunque el correo coincida con un SUPERADMIN, la clave del portal es otra.</div>
      </div>
    </div>`;

    bindDocumentActions(rows);
    $("#newWholesale")?.addEventListener('click',()=>documentModal('WHOLESALE'));
    $("#newPortalAccount")?.addEventListener('click',()=>portalAccountModal(crows,arows));
    $$(".portalAccessEdit").forEach(b=>b.addEventListener("click",()=>portalAccountModal(crows,arows,b.dataset.customer)));
  }

  function portalAccountModal(customers,accounts,selectedCustomerId=""){
    const current=accounts.find(a=>a.customer_id===selectedCustomerId)||null;
    openModal(current?.portal_password_ready?'Cambiar clave Portal Mayorista':'Crear acceso Portal Mayorista',`
      <div class="form-stack">
        <label>Cliente<select name="customer_id" id="portalCustomer" required>
          <option value="">Seleccionar…</option>
          ${customers.map(x=>`<option value="${x.id}" data-email="${esc(x.email||'')}" ${x.id===selectedCustomerId?'selected':''}>${esc(x.legal_name)} · ${esc(x.rut||'')}</option>`).join('')}
        </select></label>
        <label>Correo de acceso<input name="email" id="portalEmail" type="email" required value="${esc(current?.email||current?.sias_customers?.email||'')}"></label>
        <label>${current?.portal_password_ready?'Nueva clave':'Crear clave'}<input name="password" type="password" autocomplete="new-password" ${current?.portal_password_ready?'':'required'} minlength="10" placeholder="Mín. 10 caracteres, mayúscula, minúscula y número"></label>
        <label class="toggle-card"><input name="active" type="checkbox" ${current?.portal_account_exists&&current?.active===false?'':'checked'}><span><strong>Acceso activo</strong><small>El cliente podrá iniciar sesión en portal.html.</small></span></label>
        <div class="section-note"><strong>Acceso independiente.</strong> Esta clave no es la del SUPERADMIN ni la de ningún usuario interno del ERP.</div>
      </div>`,
      async fd=>{
        await erpCall('wholesale.account.save',{
          customer_id:fd.get('customer_id'),
          email:fd.get('email'),
          password:fd.get('password'),
          active:fd.get('active')==='on'
        });
        return {toast:'Acceso mayorista actualizado'};
      },
      current?.portal_password_ready?'Cambiar clave':'Guardar acceso'
    );

    const select=$("#portalCustomer"),emailInput=$("#portalEmail");
    const sync=()=>{
      const id=select?.value||"",op=select?.selectedOptions?.[0],existing=accounts.find(a=>a.customer_id===id);
      if(emailInput)emailInput.value=existing?.email||existing?.sias_customers?.email||op?.dataset.email||"";
      const check=$('#modalBody input[name=active]');
      if(check)check.checked=existing?.portal_account_exists?existing?.active!==false:true;
    };
    select?.addEventListener('change',sync);
    if(selectedCustomerId)sync();
  }
  async function renderDocumentModule(types,title,sub){
    const all=(await Promise.all(types.map(t=>erpCall("documents.list",{document_type:t,limit:250})))).flatMap(x=>x.rows||[]).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
    $("#content").innerHTML=`<div class="card"><div class="toolbar"><div><h2>${esc(title)}</h2><div class="muted">${esc(sub)}</div></div><div class="toolbar-actions">${can('SALES_MANAGE')?'<button class="btn secondary newDoc" data-type="QUOTE">Cotización</button><button class="btn secondary newDoc" data-type="ORDER">Pedido</button><button class="btn primary newDoc" data-type="SALE">Venta directa</button>':''}</div></div>${documentsTable(all)}</div>`;bindDocumentActions(all);$$('.newDoc').forEach(b=>b.addEventListener('click',()=>documentModal(b.dataset.type)));
  }
  function documentsTable(rows){return window.SiasOperations.documentsTable(rows);}
  function bindDocumentActions(rows){return window.SiasOperations.bindDocuments(rows);}

  async function documentModal(type,existing=null){return window.SiasOperations.editDocument(type,existing);}

  async function documentPreview(id){return window.SiasOperations.preview(id);}
  function paymentModal(d){return window.SiasOperations.paymentModal(d);}

  function supplierModal(x={}){openModal(x.id?"Editar proveedor":"Nuevo proveedor",`<div class="form-grid"><label>RUT<input name="rut" value="${esc(x.rut||'')}"></label><label>Razón social<input name="legal_name" required value="${esc(x.legal_name||'')}"></label><label>Nombre de fantasía<input name="trade_name" value="${esc(x.trade_name||'')}"></label><label>Giro<input name="business_activity" value="${esc(x.business_activity||'')}"></label><label>Email<input name="email" type="email" value="${esc(x.email||'')}"></label><label>Teléfono<input name="phone" value="${esc(x.phone||'')}"></label><label class="full">Dirección<input name="address" value="${esc(x.address||'')}"></label><label>Comuna<input name="commune" value="${esc(x.commune||'')}"></label><label>Ciudad<input name="city" value="${esc(x.city||'')}"></label><label class="full">Notas<textarea name="notes">${esc(x.notes||'')}</textarea></label><label class="toggle-card"><input name="active" type="checkbox" ${x.active!==false?'checked':''}><span><strong>Proveedor activo</strong></span></label></div>`,async fd=>erpCall('suppliers.save',{id:x.id,...Object.fromEntries(fd),active:fd.get('active')==='on'}));}

  async function renderReports(){const r=await erpCall('reports.summary',{});state.cache.report=r;renderReportsFromData(r,true);}
  function renderReportsFromData(r){
    const limit=state.cache.reportRankLimit??10,cut=a=>limit==='ALL'?(a||[]):(a||[]).slice(0,Number(limit));
    const products=cut(r.top_products),customers=cut(r.top_customers);
    const pct=v=>Number.isFinite(Number(v))?`${Number(v).toFixed(1).replace('.',',')} %`:'Sin base comparable';
    const total=Number(r.sales||0),previous=Number(r.previous_sales||0),trend=r.trend||[];
    const peak=Math.max(1,...trend.map(x=>Number(x.sales||0)),...trend.map(x=>Number(x.purchases||0)));
    const statuses=r.status_counts||{},pending=Number(statuses.DRAFT||0),cancelled=Number(statuses.VOID||0),change=Number(r.change_pct);
    const notes=[];
    if(r.data_complete===false)notes.push('Alcanzaste el límite de consulta; las cifras pueden ser parciales. Reduce las fechas para un análisis completo.');
    if(pending)notes.push(`${fmtQty(pending)} documentos en borrador no están incluidos en las ventas confirmadas.`);
    if(cancelled)notes.push(`${fmtQty(cancelled)} documentos anulados permanecen registrados para auditoría.`);
    if(r.change_pct!==null&&Number.isFinite(change)&&change<0)notes.push(`Las ventas disminuyeron ${pct(Math.abs(change))} frente al período anterior de igual duración.`);
    if(Number(r.customer_concentration_pct)>35&&Number(r.sales_count)>1)notes.push(`El principal cliente representa el ${pct(r.customer_concentration_pct)} de las ventas; revisa la concentración comercial.`);
    if(Number(r.outstanding_marked_count))notes.push(`Hay ${fmtQty(r.outstanding_marked_count)} ventas marcadas como pendientes o parciales (${money(r.outstanding_marked_total)}). Revisa sus cobros.`);
    if(!notes.length)notes.push('Sin alertas automáticas con los documentos incluidos en el período consultado.');
    const kpi=(label,value,sub='')=>`<div class="card kpi"><span>${esc(label)}</span><strong>${value}</strong>${sub?`<small class="muted">${sub}</small>`:''}</div>`;
    const meter=(value)=>Math.max(0,Math.min(100,Math.round(Number(value||0)/peak*100)));
    const ranking=(items,mode)=>items.map((x,i)=>`<div class="ranking-item"><span class="ranking-pos">${i+1}</span><div><strong>${esc(x.name||'Sin identificar')}</strong><small>${mode==='product'?`${esc(x.sku||'Sin SKU')} · ${fmtQty(x.quantity)} unidades base`:`${fmtQty(x.count)} documentos`}</small></div><strong>${money(x.total)}</strong></div>`).join('')||'<div class="empty">Sin registros confirmados en el período.</div>';
    $('#content').innerHTML=`<div class="card analytics-top"><div class="toolbar"><div><h2>Inteligencia comercial</h2><p class="muted">Decisiones basadas en documentos registrados · ${esc(r.from)} al ${esc(r.to)}</p></div><div class="toolbar-actions analytics-filters"><label>Desde<input id="reportFrom" type="date" value="${esc(r.from)}"></label><label>Hasta<input id="reportTo" type="date" value="${esc(r.to)}"></label><button id="applyReport" class="btn primary">Analizar período</button><button id="exportReport" class="btn secondary">Exportar CSV</button></div></div></div>
      <div class="grid kpis analytics-kpis">
        ${kpi('Ventas confirmadas',money(total),`${fmtQty(r.sales_count||0)} ventas · documentos internos publicados`)}
        ${kpi('Variación ventas',r.change_pct===null?'Sin base':pct(change),`Período anterior: ${money(previous)}`)}
        ${kpi('Ticket promedio',money(r.average_ticket),`Total ÷ ${fmtQty(r.sales_count||0)} ventas`)}
        ${kpi('Compras confirmadas',money(r.purchases),`${fmtQty(r.purchases_count||0)} compras`)}
        ${kpi('IVA ventas',money(r.tax_output),'Documentos del ERP · no declaración tributaria')}
        ${kpi('IVA compras',money(r.tax_input),'Documentos del ERP · no crédito fiscal validado')}
      </div>
      <div class="two-col mt"><div class="card"><h2>Evolución comercial</h2><p class="muted">Ventas y compras confirmadas (${r.trend_granularity==='day'?'por día':'por mes'})</p><div class="analytics-trend">${trend.map(x=>`<div class="analytics-trend-row"><span>${esc(x.period)}</span><div class="analytics-trend-bars"><div class="analytics-trend-sale" style="width:${meter(x.sales)}%" title="Ventas ${esc(money(x.sales))}"></div><div class="analytics-trend-buy" style="width:${meter(x.purchases)}%" title="Compras ${esc(money(x.purchases))}"></div></div><strong>${money(x.sales)}</strong></div>`).join('')||'<div class="empty">Sin movimiento publicado.</div>'}</div><div class="analytics-legend"><span>● Ventas</span><span>● Compras</span></div></div>
      <div class="card"><h2>Indicadores para decidir</h2><div class="analytics-facts"><div><span>Ventas netas registradas</span><strong>${money(r.sales_net)}</strong></div><div><span>Compras netas registradas</span><strong>${money(r.purchases_net)}</strong></div><div><span>Diferencia comercial neta</span><strong>${money(r.commercial_difference)}</strong></div><div><span>Documentos publicados / registrados</span><strong>${fmtQty(r.posted_count)} / ${fmtQty(r.activity_count)}</strong></div><div><span>Principal cliente sobre ventas</span><strong>${pct(r.customer_concentration_pct)}</strong></div><div><span>Ventas con estado de pago pendiente</span><strong>${fmtQty(r.outstanding_marked_count||0)}</strong></div></div><p class="section-note">La diferencia entre ventas y compras <strong>no es utilidad</strong>: faltan costo de ventas, remuneraciones y otros gastos. Los montos son comerciales, no conciliación bancaria ni F29.</p></div></div>
      <div class="two-col mt"><div class="card"><h2>Alertas de gestión</h2><div class="analytics-insights">${notes.map(n=>`<div class="analytics-insight">${esc(n)}</div>`).join('')}</div></div><div class="card"><h2>Composición de la actividad</h2>${Object.entries(r.by_type||{}).sort((a,b)=>Number(b[1])-Number(a[1])).map(([k,v])=>`<div class="analytics-type"><span>${esc(docLabels[k]||k)}</span><strong>${money(v)}</strong></div>`).join('')||'<div class="empty">Sin documentos publicados.</div>'}</div></div>
      <div class="two-col mt"><div class="card"><div class="toolbar"><div><h2>Productos de mayor venta</h2><small class="muted">Montos de líneas comerciales</small></div><select id="reportRankLimit" class="rank-select" aria-label="Cantidad del ranking"><option value="1" ${limit==1?'selected':''}>Top 1</option><option value="10" ${limit==10?'selected':''}>Top 10</option><option value="20" ${limit==20?'selected':''}>Top 20</option><option value="50" ${limit==50?'selected':''}>Top 50</option><option value="ALL" ${limit==='ALL'?'selected':''}>Todos</option></select></div><div class="ranking-list">${ranking(products,'product')}</div></div><div class="card"><h2>Clientes que más compran</h2><div class="ranking-list">${ranking(customers,'customer')}</div></div></div>`;
    $('#applyReport')?.addEventListener('click',async e=>{const b=e.currentTarget;setBusy(b,true,'Analizando…');try{const from=$('#reportFrom').value,to=$('#reportTo').value;if(!from||!to||from>to)throw Error('Selecciona un período válido');const rr=await erpCall('reports.summary',{from,to});state.cache.report=rr;renderReportsFromData(rr)}catch(error){toast(errorText(error),true)}finally{if(b.isConnected)setBusy(b,false)}});
    $('#reportRankLimit')?.addEventListener('change',e=>{state.cache.reportRankLimit=e.target.value==='ALL'?'ALL':Number(e.target.value);renderReportsFromData(state.cache.report)});
    $('#exportReport')?.addEventListener('click',()=>{
      const lines=[['Indicador','Monto o valor'],['Período',`${r.from} a ${r.to}`],['Ventas confirmadas',r.sales],['Compras confirmadas',r.purchases],['Ventas netas',r.sales_net],['Compras netas',r.purchases_net],['Ticket promedio',r.average_ticket],['IVA ventas',r.tax_output],['IVA compras',r.tax_input],['Documentos',r.activity_count],['Datos completos',r.data_complete!==false?'SI':'NO'],[],['Período tendencia','Ventas','Compras','Cantidad ventas'],...trend.map(x=>[x.period,x.sales,x.purchases,x.sales_count]),[],['Producto','SKU','Cantidad','Total'],...(r.top_products||[]).map(x=>[x.name,x.sku,x.quantity,x.total]),[],['Cliente','Documentos','Total'],...(r.top_customers||[]).map(x=>[x.name,x.count,x.total])];
      const cell=v=>'"'+(/^[=+@\-\t\r]/.test(String(v??''))?"'":'')+String(v??'').replaceAll('"','""')+'"';
      const blob=new Blob(['\ufeff'+lines.map(line=>line.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`SiasCloud_Analisis_${r.from}_${r.to}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    });
  }

  async function renderBilling(){return window.SiasOperations.billing();}

  function billingConfigModal(c){
    openModal('Configuración de Facturacion.cl',`<div class="form-stack">
      <div class="section-note"><strong>Proveedor exclusivo: Facturacion.cl</strong><p>Configura los datos y credenciales de la empresa en su cuenta del proveedor. El servicio lo contrata y paga cada cliente.</p></div>
      <label>Ambiente<select name="environment"><option value="CERTIFICACION" ${c.environment!=='PRODUCCION'?'selected':''}>Certificación / Prueba</option><option value="PRODUCCION" ${c.environment==='PRODUCCION'?'selected':''}>Producción</option></select></label>
      <label>IVA general %<input name="general_tax_rate" type="number" min="0" max="100" step="0.01" value="${esc(c.general_tax_rate??19)}"></label>
      <div class="form-stack"><label>API Facturacion.cl<input name="facturacion_cl_api_url" value="${esc(c.facturacion_cl_api_url||'https://rest.facturacion.cl')}"></label><label class="toggle-card"><input name="facturacion_cl_include_link" type="checkbox" ${c.facturacion_cl_include_link!==false?'checked':''}><span><strong>Solicitar enlace al proveedor</strong></span></label></div>
      <div class="section-note">A4, 80 mm y 57/58 mm se ajustan en Formatos de impresión. Los ambientes conservan sus credenciales por separado.</div>
    </div>`,async fd=>{
      const config={environment:String(fd.get('environment')),general_tax_rate:Number(fd.get('general_tax_rate')||19),facturacion_cl_api_url:String(fd.get('facturacion_cl_api_url')||c.facturacion_cl_api_url||'https://rest.facturacion.cl'),facturacion_cl_include_link:fd.get('facturacion_cl_include_link')==='on'};
      return await erpCall('billing.config.save',config);
    });
  }

  function billingCredentialsModal(c){openModal('Credenciales Facturacion.cl',`<div class="form-stack"><label>Ambiente<select name="environment"><option value="PRUEBA">Prueba / Certificación</option><option value="PRODUCCION">Producción</option></select></label><label>Usuario<input name="usuario" autocomplete="off" required></label><label>RUT emisor<input name="rut" placeholder="76.123.456-7" required></label><label>Clave<input name="clave" type="password" autocomplete="new-password" required></label><div class="section-note">Las credenciales se cifran de forma segura en el backend; la clave no se vuelve a mostrar.</div></div>`,async fd=>erpCall('billing.credentials.save',Object.fromEntries(fd)),"Guardar credenciales");}
  function billingTestModal(c){openModal('Probar Facturacion.cl',`<div class="form-stack"><label>Ambiente<select name="environment"><option value="PRUEBA">Prueba / Certificación</option><option value="PRODUCCION">Producción</option></select></label><div class="section-note">Se validará el login contra Facturacion.cl y se consultará la versión remota.</div></div>`,async fd=>{const r=await erpCall('billing.facturacioncl.test',{environment:fd.get('environment')});toast(`Conexión correcta${r.remote_version?` · ${r.remote_version}`:''}`)},"Probar conexión");}
  function issueDteModal(documentId,number,availableRefs){openModal(`Emitir DTE · ${number}`,`<div class="form-stack"><label>Tipo DTE<select name="document_type" id="issueDteType"><option value="33">33 · Factura electrónica</option><option value="34">34 · Factura exenta</option><option value="39">39 · Boleta electrónica</option><option value="41">41 · Boleta exenta</option><option value="61">61 · Nota de crédito</option><option value="56">56 · Nota de débito</option></select></label><label>Fecha emisión<input name="issue_date" type="date" value="${new Date().toISOString().slice(0,10)}"></label><div id="noteReferenceFields" class="hidden form-stack"><label>Documento referenciado<select name="reference_id"><option value="">Seleccionar…</option>${availableRefs.map(x=>`<option value="${x.id}">DTE ${x.document_type} · folio ${x.folio} · ${esc(x.recipient_name||'')}</option>`).join('')}</select></label><label>Motivo<select name="reference_code"><option value="1">1 · Anula documento</option><option value="2">2 · Corrige texto</option><option value="3">3 · Corrige monto</option></select></label><label>Razón referencia<input name="reference_reason" value="Corrección documento"></label><label>Monto nota (solo código 3)<input name="note_amount" type="number" min="0"></label></div><div class="danger-note section-note">Antes de emitir en PRODUCCIÓN confirma RUT, razón social, giro y dirección del cliente. Para Notas 56/61, SiasCloud toma el RUT del DTE original y no permite cambiarlo manualmente.</div></div>`,async fd=>issueAndOpenPdf({document_id:documentId,document_type:Number(fd.get('document_type')),issue_date:fd.get('issue_date'),reference_id:fd.get('reference_id')||null,reference_code:Number(fd.get('reference_code')||1),reference_reason:fd.get('reference_reason'),note_amount:Number(fd.get('note_amount')||0)}),"Emitir documento");$('#issueDteType').addEventListener('change',e=>$('#noteReferenceFields').classList.toggle('hidden',![56,61].includes(Number(e.target.value))));}
  async function openExternalPdf(id,format,options){return window.SiasDtePdf.open(id,format,options);}
  function issueAndOpenPdf(payload,format,options){return window.SiasDtePdf.emit(payload,format,options);}
  window.SiasDtePdf.init({erpCall,state,toast,errorText,setBusy});

  window.addEventListener("hashchange",()=>{const r=location.hash.replace('#','');if(state.me?.user&&r!==state.route)navigate(r||"inicio")});
  window.SiasOperations.init({erpCall,call,can,state,navigate,render,openModal,closeModal,money,fmtQty,fmtDate,toast,errorText,setBusy,icon,fileToBase64,prepareCompanyLogo,inventoryMovementChart,stockAdjustModal,supplierModal,billingConfigModal,billingCredentialsModal,billingTestModal,openExternalPdf,issueAndOpenPdf,draftKey,saveDraft,loadDraft,clearDraft,attachModalDraft,serializeFormDraft,restoreFormDraft,initContentFormDraft,clearContentFormDraft});
  window.SiasImporters.init({erpCall,can,state,navigate,money,fmtDate,toast,errorText,setBusy});
  window.SiasRetail.init({erpCall,call,can,state,navigate,render,openModal,closeModal,customerModal,money,fmtQty,fmtDate,toast,errorText,setBusy,icon,draftKey,saveDraft,loadDraft,clearDraft,attachModalDraft,serializeFormDraft,restoreFormDraft});
  window.SiasHelp.init({state,can,toast,navigate});
  bindPasswordToggles();
  const identityHeader=document.querySelector('.topbar');
  if(identityHeader&&typeof ResizeObserver==='function'){
    let lastHeaderHeight=0;
    const measure=()=>{const h=Math.ceil(identityHeader.getBoundingClientRect().height);if(h>0&&h!==lastHeaderHeight){lastHeaderHeight=h;document.documentElement.style.setProperty('--topbar-h',h+'px')}};
    new ResizeObserver(()=>requestAnimationFrame(measure)).observe(identityHeader);
    requestAnimationFrame(measure);
  }
  boot();
})();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           