/* C30 R19: proveedor efectivo de emisión, consultado en ERP; SII propio separado. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const knownProvider=new Set(['FACTURACION_CL']);
 const knownEnvironment=new Set(['PRODUCCION','CERTIFICACION']);
 const providerText=p=>p==='FACTURACION_CL'?'Facturacion.cl':'Sin verificar';
 const environmentText=e=>e==='PRODUCCION'?'Producción':e==='CERTIFICACION'?'Certificación / prueba':'Sin verificar';
 function compute(input){
   const provider=input?.provider;
   if(input?.providerError||!provider)return {tone:'pending',short:'PROVEEDOR SIN VERIFICAR',detail:'No se pudo confirmar el proveedor desde el ERP'};
   if(provider.configured===false)return {tone:'pending',short:'PROVEEDOR SIN CONFIGURAR',detail:'La empresa no tiene una configuración de emisión registrada'};
   if(provider.active_provider!=='FACTURACION_CL')return {tone:'blocked',short:'ACTUALIZA A FACTURACION.CL',detail:'Aplica la actualización B28.16 en Supabase para habilitar el proveedor exclusivo.'};
   if(!knownEnvironment.has(provider.environment))return {tone:'blocked',short:'AMBIENTE INDEFINIDO',detail:'Revisa el ambiente de Facturacion.cl.'};
   const environment=environmentText(provider.environment);
   return {tone:provider.environment==='PRODUCCION'?'production':'certification',short:'FACTURACION.CL · '+(provider.environment==='PRODUCCION'?'PRODUCCIÓN':'PRUEBA'),detail:'Proveedor seleccionado en ERP. Ambiente: '+environment+'. No implica conexión externa comprobada.'};
 }
 function row(key,value){const el=document.createElement('div');el.className='sias-env-row';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=key;b.textContent=value;el.append(a,b);return el;}
 function render(input){
   const b=$('siasEnvButton'),label=$('siasEnvLabel'),details=$('siasEnvDetails');if(!b||!label||!details)return;
   const result=compute(input),p=input?.provider,s=input?.siiStatus;
   b.className='sias-env-badge '+result.tone+(p?.configured===true&&!input?.providerError&&result.tone!=='blocked'&&result.tone!=='pending'?' erp-confirmed':'');b.title=result.detail;label.textContent=result.short;
   const rows=[row('Proveedor activo',p?.configured===false?'Sin configurar':providerText(p?.active_provider)),row('Ambiente de emisión',environmentText(p?.environment)),row('Origen de la selección','Configuración ERP · empresa activa')];
   if(p?.active_provider==='FACTURACION_CL'){
      rows.push(row('Integración Facturacion.cl','Independiente · sin modificar'));
      rows.push(row('Conexión ERP','Verificada al consultar configuración'));
      rows.push(row('Facturacion.cl remoto','No probado · utiliza Probar conexión en el módulo Proveedor')); 
   }
   if(result.tone==='blocked'||input?.providerError||input?.siiError)rows.push(row('Advertencia',result.detail));
   details.replaceChildren(...rows);
 }
 function pending(message='Consultando proveedor activo…'){
   const b=$('siasEnvButton'),label=$('siasEnvLabel'),details=$('siasEnvDetails');if(!b||!label||!details)return;
   b.className='sias-env-badge pending';b.title=message;label.textContent='PROVEEDOR VERIFICANDO…';details.replaceChildren(row('Estado',message));
 }
 function unavailable(message='No fue posible comprobar el proveedor activo'){
   const b=$('siasEnvButton'),label=$('siasEnvLabel'),details=$('siasEnvDetails');if(!b||!label||!details)return;
   b.className='sias-env-badge pending';b.title=message;label.textContent='PROVEEDOR SIN VERIFICAR';details.replaceChildren(row('Estado','Sin verificar'),row('Detalle',message));
 }
 function init(reload){const b=$('siasEnvButton'),panel=$('siasEnvPanel');if(!b||!panel||b.dataset.bound)return;b.dataset.bound='1';const close=()=>{panel.classList.add('hidden');b.setAttribute('aria-expanded','false');};b.addEventListener('click',()=>{const hidden=panel.classList.toggle('hidden');b.setAttribute('aria-expanded',String(!hidden));});$('siasEnvClose')?.addEventListener('click',close);$('siasEnvReload')?.addEventListener('click',()=>reload());document.addEventListener('pointerdown',e=>{if(!panel.classList.contains('hidden')&&!$('siasEnvWrap')?.contains(e.target))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});}
 window.SiasEnvironment={init,compute,render,pending,unavailable};
})();
