/* SiasCloud 3.3.0.27 - tres URLs administrables: ERP, SII y Facturacion.cl. */
(() => {
 'use strict';
 const cfg=window.SIASCLOUD_CONFIG||{};
 const base=String(cfg.functionsBaseUrl||'').replace(/\/+$/,'');
 const keys=Object.freeze(['erp','facturacion']);
 const names=Object.freeze({erp:'siascloud-erp',facturacion:'siascloud-facturacion'});
 const legacy=Object.freeze({system:'erp',portal:'erp',store:'erp'});
 const defaults=Object.freeze(Object.fromEntries(keys.map(k=>[k,`${base}/${names[k]}`])));
 const storeKey='siascloud.connections.v2:'+base;
 let overrides=Object.create(null),loaded=false,loading=null;
 function normal(k){return legacy[k]||k;}
 function valid(k,value){
   if(!keys.includes(k)||typeof value!=='string'||value.length>2048)return false;
   try{
     const u=new URL(value), p=u.pathname.toLowerCase();
     return u.protocol==='https:' && /^[a-z0-9-]+\.supabase\.co$/i.test(u.hostname)
       && p===`/functions/v1/${names[k]}` && !u.username&&!u.password&&!u.search&&!u.hash
       && (!u.port||u.port==='443')&&u.href===value;
   }catch{return false;}
 }
 function sanitize(data){const result=Object.create(null);if(!data||typeof data!=='object'||Array.isArray(data))return result;
   for(const k of keys)if(valid(k,data[k]))result[k]=data[k];return result;
 }
 function current(){return Object.fromEntries(keys.map(k=>[k,overrides[k]||defaults[k]]));}
 function get(key){const k=normal(key);if(!keys.includes(k))throw new Error('Conexión desconocida: '+key);return overrides[k]||defaults[k];}
 function apply(data){overrides=sanitize(data);try{localStorage.setItem(storeKey,JSON.stringify(current()));}catch{}
   window.dispatchEvent(new CustomEvent('siascloud:connections-changed',{detail:{endpoints:current()}}));return current();
 }
 // Punto de administración estable incluso después de cambiar la URL ERP.
 function anchor(){return `${base}/siascloud-erp`;}
 async function load(force=false){
   if(loaded&&!force)return current();if(loading)return loading;
   try{const cache=JSON.parse(localStorage.getItem(storeKey)||'null');if(cache)overrides=sanitize(cache);}catch{}
   loading=(async()=>{
     if(!base){loaded=true;return current();}
     const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),6000);
     try{
       const r=await fetch(anchor(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scope:'system',action:'connections.public',payload:{}}),signal:ctl.signal,cache:'no-store'});
       const data=await r.json();if(r.ok&&data?.ok===true&&data.endpoints)apply(data.endpoints);
     }catch{/* Mantener ruta previa si la lectura central está temporalmente sin red. */}
     finally{clearTimeout(timeout);loaded=true;}
     return current();
   })();try{return await loading;}finally{loading=null;}
 }
 async function manage(action,payload={},session=''){
   const headers={'Content-Type':'application/json'};if(session)headers['X-Sias-Session']=session;
   const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),12000);
   try{
     const r=await fetch(anchor(),{method:'POST',headers,body:JSON.stringify({scope:'system',action,payload}),signal:ctl.signal,cache:'no-store'});
     const data=await r.json();if(!r.ok||data?.ok!==true)throw new Error(data?.message||data?.code||`HTTP ${r.status}`);
     return data;
   }finally{clearTimeout(timeout);}
 }
 async function probe(k,url,session=''){
   if(!valid(k,url))throw new Error('Debe ser una URL HTTPS de la función correcta en el dominio supabase.co.');
   if(!session)throw new Error('Debes iniciar sesión como SUPERADMIN para probar las conexiones.');
   // La prueba ocurre en el servidor ERP: el navegador jamás recibe claves de servicio.
   // El proveedor Facturacion.cl puede estar disponible aunque no tenga credenciales DTE.
   const result=await manage('connections.probe',{name:k,url},session);
   // Los resultados no concluyentes no se convierten en excepciones genéricas.
   // El panel diferencia función protegida, URL inexistente y fallo de red.
   if(!result||typeof result!=='object'||result.name!==k)throw new Error('La comprobación no devolvió una respuesta válida.');
   return result;
 }
 try{const cache=JSON.parse(localStorage.getItem(storeKey)||'null');if(cache)overrides=sanitize(cache);}catch{}
 window.SiasConnections=Object.freeze({keys,names,defaults,valid,current,get,load,manage,probe,apply});
})();
