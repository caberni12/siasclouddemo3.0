
(()=>{'use strict';
 let A,data,selected;const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalized=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 async function open(){
  if(!A?.state?.me)return;
  if(!data){const response=await fetch('manual-siascloud.json?v=C30-R15');if(!response.ok)throw new Error('Manual no disponible');data=await response.json();}
  const allowed=data.articles.filter(x=>A.can(x.permission)),context=allowed.find(x=>x.route===A.state.route);selected=context?.route||allowed[0]?.route;
  let d=document.querySelector('#siasHelpDialog');
  if(!d){d=document.createElement('dialog');d.id='siasHelpDialog';d.innerHTML='<div class="modal-card help-card"><div class="modal-head"><h3>Centro de Ayuda · SiasCloud</h3><button type="button" class="icon-btn" data-help-close aria-label="Cerrar ayuda">×</button></div><div class="help-toolbar"><input type="search" id="siasHelpSearch" placeholder="Buscar módulo, función o procedimiento" aria-label="Buscar ayuda"><button type="button" class="btn secondary small" data-help-print>Imprimir guía</button></div><div class="help-layout"><nav id="siasHelpList" aria-label="Capítulos del manual"></nav><article id="siasHelpArticle"></article></div></div>';document.body.appendChild(d);}
  const search=d.querySelector('#siasHelpSearch');search.value='';
  function articleHtml(x){return '<small class="eyebrow">'+E(x.group)+'</small><h2>'+E(x.title)+'</h2><p>'+E(x.summary)+'</p><h3>Procedimiento</h3><ol>'+x.steps.map(s=>'<li>'+E(s)+'</li>').join('')+'</ol>'+(x.notes?.length?'<h3>Controles y recomendaciones</h3>'+x.notes.map(s=>'<p class="section-note">'+E(s)+'</p>').join(''):'');}
  function paint(){const term=normalized(search.value),visible=allowed.filter(x=>normalized(x.title+' '+x.summary+' '+x.steps.join(' ')).includes(term));d.querySelector('#siasHelpList').innerHTML=visible.map(x=>'<button type="button" class="btn '+(x.route===selected?'primary':'secondary')+' small" data-help-route="'+E(x.route)+'">'+E(x.title)+'</button>').join('')||'<p>Sin resultados.</p>';const a=allowed.find(x=>x.route===selected);d.querySelector('#siasHelpArticle').innerHTML=a?articleHtml(a):'<p>Selecciona un capítulo disponible.</p>';}
  search.oninput=paint;d.querySelector('#siasHelpList').onclick=e=>{const b=e.target.closest('[data-help-route]');if(b){selected=b.dataset.helpRoute;paint();}};
  d.querySelector('[data-help-close]').onclick=()=>d.close();
  d.querySelector('[data-help-print]').onclick=()=>{const articles=allowed.map(articleHtml).join('<hr>'),html='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Manual SiasCloud C30 R15</title><style>@page{size:A4;margin:16mm}body{font:12px Arial;line-height:1.6;color:#17324d}h1,h2{color:#1759cc}h2{break-after:avoid}hr{border:0;border-top:1px solid #ddd;margin:24px 0}.section-note{padding:8px;background:#f2f6fc}li{margin:7px 0}</style></head><body><h1>Manual de Uso SiasCloud</h1><p>C30 R15 · Guías para tus módulos autorizados.</p>'+articles+'</body></html>';d.close();window.SiasDtePdf.showHtml(html,window.SiasDtePdf.prepare({title:'Manual SiasCloud',autoPrint:true}),'Manual SiasCloud C30 R15');};
  paint();if(!d.open)d.showModal();
 }
 window.SiasManual={close:()=>document.querySelector('#siasHelpDialog')?.close(),setContext:()=>{}};
 window.SiasHelp={init:ctx=>{A=ctx;const b=document.querySelector('#siasHelpButton');b?.addEventListener('click',()=>open().catch(e=>A.toast(e.message,true)));window.addEventListener('keydown',e=>{if((e.key==='F1'||(e.key.toLowerCase()==='h'&&e.altKey&&e.shiftKey&&!e.ctrlKey))&&A.state.me){e.preventDefault();open().catch(x=>A.toast(x.message,true));}});},open};
})();

