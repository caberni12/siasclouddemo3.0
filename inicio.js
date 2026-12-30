/* Navegación por tareas. Las autorizaciones siguen en can() y en el servidor. */
window.SiasInicio=function({state,can,items,icon,esc,navigate,allowedAll,loadOverview,money,fmtQty}){
 const el=id=>document.getElementById(id);
 let selection=state.route;
 const groups=[
 ['Ventas',['pos','sales','orders','quotes','documents','billing','requests','wholesale']],
 ['Productos',['products','inventory','movements','prices','receipts','warehouses','supplies','purchases','suppliers','importer']],
 ['Clientes',['customers','credits']],['Caja',['cash']],['Reportes',['reports','dashboard','books']],
 ['Equipo',['staff','hr',...items.map(x=>x[0]).filter(k=>k.startsWith('hr-'))]],['Finanzas',['banks',...items.map(x=>x[0]).filter(k=>k.startsWith('banks-'))]],['Facturación',['billing-provider','print-formats']],['Integraciones',['aslabelpro']],
 ['Administración',['companies','sellers','users','security','modules','audit','settings','connections','store','notifications']]];
 const titles={pos:'Vender',sales:'Ventas',dashboard:'Resumen del negocio',cash:'Caja',products:'Mis productos',movements:'Movimientos de stock',importer:'Importar desde Excel',hr:'Recursos humanos',banks:'Bancos y tesorería'};
 const allowed=()=>items.filter(x=>can(x[3])&&(state.branchScope!=='ALL'||allowedAll.has(x[0])));
 const label=x=>titles[x[0]]||x[2];
 const key=()=>['sias.inicio.v1',state.me.user.id,state.me.companyId].join('.');
 function options(){try{const o=JSON.parse(localStorage.getItem(key()))||{};return {...o,stars:Array.isArray(o.stars)?o.stars:[],recent:Array.isArray(o.recent)?o.recent:[]}}catch{return {}}}
 function save(values){try{localStorage.setItem(key(),JSON.stringify({...options(),...values}));return true}catch{return false}}
 const norm=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const lookup=k=>allowed().find(x=>x[0]===k);
 const valid=()=>!!state.me?.user&&!state.me.user.must_change_password;
 const start=()=>options().sell&&lookup('pos')?'pos':options().pro&&lookup('dashboard')?'dashboard':'inicio';
 function drawer(open){
   const pinned=valid()&&selection!=='pos'&&options().pin!==false&&window.matchMedia('(min-width:1100px)').matches;
   el('app').classList.toggle('fixedMenu',!!pinned);
   el('app').classList.toggle('compactMenu',!!pinned&&options().compact===true);
   el('sidebar').classList.toggle('open',!!open&&!pinned);
   el('sidebar').inert=!(open||pinned);
   document.body.classList.toggle('menu-open',!!open&&!pinned);
   el('menuBtn').setAttribute('aria-expanded',String(!!(open||pinned&&!options().compact)));
   if(open&&!pinned)el('navSearch')?.focus();
 }
 function routeButton(x){const active=selection===x[0];return '<button type="button" class="sc-route'+(active?' sc-active':'')+'" data-sc="'+x[0]+'" title="'+esc(label(x))+'" aria-label="'+esc(label(x))+'"'+(active?' aria-current="page"':'')+'>'+icon(x[1])+'<span>'+esc(label(x))+'</span></button>'}
 const mainRoutes=['pos','sales','products','customers','cash','reports','sellers','settings'];
 function specialRoute(k,text,ico){return routeButton([k,ico,text])}
 function quickNav(){return '<div class="pro-nav-quick"><h4 class="pro-quick-title">ESPACIO DE TRABAJO</h4>'+specialRoute('inicio','Inicio','dashboard')+links(mainRoutes)+specialRoute('mas','Más módulos','modules')+'</div>'}
 function groupList(q='',wide=false){
   const list=allowed(),seen=new Set(),parts=[];
   const section=(title,ids)=>{
    const rows=ids.map(k=>list.find(x=>x[0]===k)).filter(Boolean).filter(x=>!seen.has(x[0])&&norm([title,label(x),x[2],x[0]].join(' ')).includes(norm(q)));
    if(!rows.length)return;
    rows.forEach(x=>seen.add(x[0]));
    parts.push('<details '+(q||wide||rows.some(x=>x[0]===selection)?'open':'')+'><summary>'+esc(title)+'</summary>'+rows.map(x=>'<div class="sc-row">'+routeButton(x)+'<button type="button" class="sc-star" aria-label="Favorito: '+esc(label(x))+'" aria-pressed="'+(options().stars||[]).includes(x[0])+'" data-star="'+x[0]+'">'+((options().stars||[]).includes(x[0])?'★':'☆')+'</button></div>').join('')+'</details>');
   };
   groups.forEach(([title,ids])=>section(title,ids));
   section('Más funciones',list.filter(x=>!seen.has(x[0])&&(q||wide||!/^hr-|^banks-/.test(x[0]))).map(x=>x[0]));
   return parts.join('')||'<p>Sin coincidencias</p>';
 }
 function links(ids){return (ids||[]).map(lookup).filter(Boolean).map(routeButton).join('')}
 function refreshMenu(){
  if(!valid())return;
  const q=el('navSearch')?.value||'';
  const o=options(),fav=links(o.stars),recent=links(o.recent);
  el('navResults').innerHTML=(!q&&fav?'<h4>Favoritos</h4>'+fav:'')+'<h4>Módulos</h4>'+groupList(q,o.pro)+(!q&&recent?'<h4>Recientes</h4>'+recent:'');
  if(el('navQuick'))el('navQuick').innerHTML=quickNav();
 }
 function init(){
  const n=el('nav');n.innerHTML='<div id="navQuick">'+quickNav()+'</div><div class="pro-nav-search"><input id="navSearch" type="search" placeholder="Buscar módulo…" aria-label="Buscar función"></div><div id="navResults"></div>';
  el('navSearch').oninput=refreshMenu;refreshMenu();drawer(false);
 }

 // Home preferences are presentation only: each render intersects the saved list with current permissions.
 const defaultHome=['pos','sales','products','customers','cash','reports','sellers','settings'];
 const homeScope=()=>state.branchScope==='ALL'?'consolidada':'operaciones';
 const panelDefaults={overview:true,integration:true,favorites:true,complementary:true};
 const descriptions={pos:'Nueva venta y cobro',sales:'Documentos y gestión de ventas',products:'Catálogo y precios',customers:'Fichas y contactos',cash:'Apertura y arqueos',reports:'Análisis del negocio',sellers:'Equipo y asignaciones',settings:'Preferencias y control',billing:'Boletas, facturas y notas',inventory:'Existencias y stock',orders:'Pedidos de clientes',quotes:'Propuestas comerciales',aslabelpro:'Diseño e impresión de etiquetas'};
 const colors={pos:'#1763da',sales:'#14728d',products:'#087c70',customers:'#7351ba',cash:'#ac5c0b',reports:'#3157ae',sellers:'#3157ae',settings:'#46576e',billing:'#177e72',inventory:'#0c8266',orders:'#6b55aa',quotes:'#925f19',aslabelpro:'#23589f'};
 const categoryColors={'Operación':'#1763da','Comercial':'#14728d','Análisis':'#7351ba','Documentos y web':'#177e72','Administración':'#46576e','Sistema':'#52647c','Integraciones':'#23589f'};
 function homeDefaultKeys(){
   const primary=defaultHome.filter(lookup);
   // Users with specialized roles (HR, banks, purchasing) get useful modules rather than an empty screen.
   const rest=allowed().map(x=>x[0]).filter(k=>!primary.includes(k));
   return [...primary,...rest.slice(0,Math.max(0,4-primary.length))];
 }
 function homeConfig(){
   const stored=options().homeViews?.[homeScope()];
   const validKeys=Array.isArray(stored?.keys)?[...new Set(stored.keys.filter(k=>typeof k==='string'&&lookup(k)))]:homeDefaultKeys();
   const panels={...panelDefaults};
   for(const k of Object.keys(panels))if(typeof stored?.panels?.[k]==='boolean')panels[k]=stored.panels[k];
   return {keys:validKeys,panels,custom:Array.isArray(stored?.keys)};
 }
 function homeTile(k){
   const x=lookup(k);
   if(!x)return null;
   const title=k==='products'?'Productos':label(x);
   return [k,title,x[1],colors[k]||categoryColors[x[4]]||'#52647c'];
 }
 function personalizeHome(){
   if(state.route!=='inicio'||!valid())return;
   const host=el('content'),config=homeConfig(),owner=key(),scope=homeScope();
   let chosen=[...config.keys],panels={...config.panels},query='';
   const existing=el('homeViewDialog');if(existing?.open)return;
   const dialog=document.createElement('dialog');dialog.id='homeViewDialog';dialog.className='home-view-dialog';dialog.setAttribute('aria-labelledby','homeViewTitle');
   dialog.innerHTML='<div class="home-view-head"><div><span class="pro-eyebrow">PREFERENCIAS PERSONALES</span><h2 id="homeViewTitle">Personalizar inicio</h2><p>Elige y ordena los módulos autorizados para tu cuenta y vista actual.</p></div><button class="btn secondary small" type="button" data-home-action="cancel" aria-label="Cerrar mantenedor">✕</button></div><div class="home-view-body"><div class="home-view-selected"><div class="home-view-section"><h3>Mis accesos</h3><span id="homeSelectedCount" class="badge"></span></div><p>Usa ↑ o ↓ para cambiar el orden. Quita los que no necesitas.</p><div id="homeSelectedRows" class="home-view-list"></div></div><div class="home-view-available"><div class="home-view-section"><h3>Módulos autorizados</h3><span id="homeAvailableCount" class="badge"></span></div><label class="home-view-search">Buscar módulo<input id="homeViewSearch" type="search" autocomplete="off" placeholder="Ej. ventas, inventario…"></label><div id="homeAvailableRows" class="home-view-list"></div></div><div class="home-view-panels"><h3>Secciones adicionales</h3><div id="homePanelOptions"></div><small>Ocultar un acceso no elimina permisos ni módulos. Los encontrarás en el menú lateral y en «Todos». Se guarda en este equipo para tu usuario y empresa.</small></div></div><p id="homeViewError" class="home-view-error" role="alert" hidden>No se pudo guardar la vista en este equipo. Revisa que el almacenamiento local esté habilitado.</p><footer class="home-view-footer"><button class="btn secondary" type="button" data-home-action="reset">Restaurar vista inicial</button><div><button class="btn secondary" type="button" data-home-action="cancel">Cancelar</button><button class="btn primary" type="button" data-home-action="save">Guardar vista</button></div></footer>';
   host.appendChild(dialog);
   const panelOpts=[['overview','Indicadores del negocio',!!lookup('dashboard')],['integration','Acceso destacado ASLabelPro',!!lookup('aslabelpro')],['favorites','Favoritos',true],['complementary','Accesos complementarios',true]];
   const selectedRows=el('homeSelectedRows'),availableRows=el('homeAvailableRows');
   function drawSelected(){
     chosen=chosen.filter(lookup);
     el('homeSelectedCount').textContent=chosen.length+' visibles';
     selectedRows.innerHTML=chosen.map((k,i)=>{
       const x=lookup(k);return '<div class="home-view-row home-view-order"><span class="home-view-no">'+(i+1)+'</span><span class="home-view-icon">'+icon(x[1])+'</span><span class="home-view-label"><strong>'+esc(label(x))+'</strong><small>'+esc(x[4])+'</small></span><div class="home-view-move"><button type="button" class="btn secondary small" data-home-action="up" data-home-key="'+k+'" aria-label="Subir '+esc(label(x))+'" '+(i===0?'disabled':'')+'>↑</button><button type="button" class="btn secondary small" data-home-action="down" data-home-key="'+k+'" aria-label="Bajar '+esc(label(x))+'" '+(i===chosen.length-1?'disabled':'')+'>↓</button><button type="button" class="btn secondary small home-view-remove" data-home-action="remove" data-home-key="'+k+'" aria-label="Quitar '+esc(label(x))+'">✕</button></div></div>';
     }).join('')||'<p class="home-view-empty">Marca los módulos que quieras mostrar. El menú completo seguirá disponible.</p>';
   }
   function drawAvailable(){
     const list=allowed(),filtered=list.filter(x=>norm([label(x),x[0],x[2],x[4]].join(' ')).includes(norm(query)));
     el('homeAvailableCount').textContent=list.length+' permitidos';
     const preferred=['Comercial','Operación','Documentos y web','Análisis','Recursos Humanos','Bancos y Tesorería','Integraciones','Administración','Sistema'];const sectionOrder=[...new Set(filtered.map(x=>x[4]))].sort((a,b)=>(preferred.indexOf(a)<0?99:preferred.indexOf(a))-(preferred.indexOf(b)<0?99:preferred.indexOf(b)));
     availableRows.innerHTML=sectionOrder.map(group=>'<h4 class="home-view-group">'+esc(group)+'</h4>'+filtered.filter(x=>x[4]===group).sort((a,b)=>(a[0]==='sales'?-1:b[0]==='sales'?1:0)).map(x=>'<label class="home-view-row home-view-check"><input type="checkbox" data-home-select="'+x[0]+'" '+(chosen.includes(x[0])?'checked':'')+'><span class="home-view-icon">'+icon(x[1])+'</span><span class="home-view-label"><strong>'+esc(label(x))+'</strong></span></label>').join('')).join('')||'<p class="home-view-empty">No hay módulos autorizados que coincidan.</p>';
   }
   function drawPanels(){el('homePanelOptions').innerHTML=panelOpts.filter(x=>x[2]).map(([k,label])=>'<label><input type="checkbox" data-home-panel="'+k+'" '+(panels[k]?'checked':'')+'> '+esc(label)+'</label>').join('')}
   function draw(){drawSelected();drawAvailable();drawPanels()}
   function close(){dialog.close();dialog.remove();el('homeViewButton')?.focus()}
   dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
   dialog.addEventListener('change',e=>{
     const k=e.target.dataset.homeSelect,flag=e.target.dataset.homePanel;
     if(k&&lookup(k)){chosen=e.target.checked?[...new Set([...chosen,k])]:chosen.filter(x=>x!==k);drawSelected();}
     else if(flag&&panelOpts.some(x=>x[0]===flag&&x[2]))panels[flag]=!!e.target.checked;
   });
   el('homeViewSearch').addEventListener('input',e=>{query=e.target.value;drawAvailable()});
   dialog.addEventListener('click',e=>{
     const b=e.target.closest('[data-home-action]');if(!b)return;
     const action=b.dataset.homeAction,k=b.dataset.homeKey,i=chosen.indexOf(k);
     if(action==='cancel'){close();return}
     if(action==='reset'){chosen=homeDefaultKeys();panels={...panelDefaults};draw();return}
     if(action==='save'){
       if(owner!==key()||scope!==homeScope()||!valid()){close();return}
       const old=options().homeViews,views=old&&typeof old==='object'&&!Array.isArray(old)?{...old}:{};
       views[scope]={keys:[...new Set(chosen.filter(lookup))],panels:{...panels}};
       if(!save({homeViews:views})){el('homeViewError').hidden=false;return}close();render();refreshMenu();el('homeViewButton')?.focus();return;
     }
     if(i<0||!lookup(k))return;
     if(action==='remove')chosen.splice(i,1);
     else if(action==='up'&&i>0)[chosen[i-1],chosen[i]]=[chosen[i],chosen[i-1]];
     else if(action==='down'&&i<chosen.length-1)[chosen[i+1],chosen[i]]=[chosen[i],chosen[i+1]];
     else return;
     drawSelected();drawAvailable();
     if(action!=='remove')selectedRows.querySelector('[data-home-action="'+action+'"][data-home-key="'+k+'"]')?.focus();
   });
   draw();dialog.showModal();el('homeViewSearch').focus();
 }
 function render(){
  const host=el('content'),o=options();
  if(state.route==='mas'){
   host.innerHTML='<div class="sc-home"><div class="sc-heading"><h2>Más funciones</h2><button data-sc="inicio">Volver al inicio</button></div><input type="search" id="scQuery" placeholder="Buscar por nombre" aria-label="Buscar funciones"><div class="sc-prefs"><label><input type="checkbox" id="scPro" '+(o.pro?'checked':'')+'> Modo profesional</label>'+(lookup('pos')?'<label><input type="checkbox" id="scSell" '+(o.sell?'checked':'')+'> Entrar directamente a Vender</label>':'')+'<label class="pinChoice"><input type="checkbox" id="scPin" '+(o.pin!==false?'checked':'')+'> Fijar menú lateral</label></div><div class="sc-groups" id="scGroups">'+groupList('',o.pro)+'</div></div>';
   el('scQuery').oninput=e=>el('scGroups').innerHTML=groupList(e.target.value,options().pro);
   for(const [id,k] of [['scPro','pro'],['scSell','sell'],['scPin','pin']])if(el(id))el(id).onchange=e=>{save({[k]:e.target.checked});el('scQuery').oninput({target:el('scQuery')});refreshMenu();drawer(false)};
   return;
  }
  const name=String(state.me.user.full_name||'').trim().split(/\s+/)[0];
  const layout=homeConfig(),tiles=layout.keys.map(homeTile).filter(Boolean);
  const fav=layout.panels.favorites?links((o.stars||[]).filter(k=>!layout.keys.includes(k))):'';
  const company=(state.me.companies||[]).find(c=>c.id===state.me.companyId);
  const branch=(state.me.branches||[]).find(b=>b.id===state.me.branchId);
  const context=[company?.trade_name||company?.legal_name,branch?.name].filter(Boolean).map(esc).join(' · ');
  const dateText=new Intl.DateTimeFormat('es-CL',{weekday:'long',day:'numeric',month:'long'}).format(new Date());const date=esc(dateText[0].toUpperCase()+dateText.slice(1));
  const extra=layout.panels.complementary?links(['inventory','orders','dashboard','print-formats','aslabelpro'].filter(k=>!layout.keys.includes(k)&&!(o.stars||[]).includes(k)&&!(k==='aslabelpro'&&layout.panels.integration))):'';
  const first=name?', '+esc(name[0].toUpperCase()+name.slice(1).toLowerCase()):'';
  const permitted=tiles.filter(([k])=>lookup(k));
  const selectedScope=state.branchScope==='ALL'?'Todas las sucursales':context;
  const hasOverview=!!(layout.panels.overview&&lookup('dashboard')&&typeof loadOverview==='function');
  const shell='<div class="pro-home color-home"><section class="pro-welcome pro-welcome-brand"><div><span class="pro-eyebrow">SIASCLOUD ERP · CENTRO DE OPERACIONES</span><h2>Bienvenido'+first+'</h2><p>'+(selectedScope||'Selecciona un módulo para comenzar')+'</p></div><div class="pro-welcome-end"><span>'+date+'</span>'+(lookup('pos')?'<button class="btn primary" type="button" data-sc="pos">'+icon('purchases')+' Nueva venta</button>':'')+'</div></section>';
  const tileMarkup=permitted.map(([k,t,i,c])=>'<button type="button" style="--tone:'+c+'" class="sc-tile pro-shortcut" data-sc="'+k+'"><span class="sc-tile-icon">'+icon(i)+'</span><div><strong>'+esc(t)+'</strong><small>'+esc(descriptions[k]||'Abrir módulo')+'</small></div><span class="pro-chevron" aria-hidden="true">›</span></button>').join('');
  host.innerHTML=shell+'<section class="pro-action-card quick-workspace"><div class="pro-section-head"><div><h3>Mis operaciones</h3><p>Elige una tarea o busca cualquier módulo</p></div><div class="pro-module-search"><input type="search" id="proModuleQuery" autocomplete="off" aria-label="Buscar un módulo autorizado" aria-controls="proModuleResults" placeholder="Buscar módulo…"><button class="btn secondary small" type="button" data-sc="mas">Todos</button><button class="btn primary small home-view-trigger" id="homeViewButton" type="button">Personalizar inicio</button></div></div><div id="proModuleResults" class="pro-module-results" aria-live="polite" hidden></div><div class="sc-tiles pro-actions">'+(tileMarkup||'<p class="home-view-empty">No hay módulos seleccionados. Pulsa Personalizar inicio para agregarlos.</p>')+'</div></section>'+(layout.panels.integration&&lookup('aslabelpro')?'<button type="button" class="aslabel-home-banner" data-sc="aslabelpro"><img src="aslabelpro-icon.png" alt=""><span><strong>ASLabelPro</strong><small>Diseña e imprime etiquetas · Abrir o descargar aplicación</small></span><b aria-hidden="true">›</b></button>':'')+(hasOverview?'<section class="pro-overview" id="proOverview" aria-live="polite"><div class="pro-section-head"><div><h3>Indicadores del negocio</h3><p>Datos de la empresa y sucursal seleccionadas</p></div><button class="btn secondary small" type="button" data-sc="dashboard">Ver análisis</button></div><div class="pro-loading"><span class="spinner"></span> Cargando indicadores…</div></section>':'')+(fav?'<section class="pro-action-card"><div class="pro-section-head"><h3>Favoritos</h3></div><div class="sc-links">'+fav+'</div></section>':'')+(extra?'<section class="pro-action-card"><div class="pro-section-head"><h3>Accesos complementarios</h3></div><div class="sc-links">'+extra+'</div></section>':'')+'</div>';
  if(el('homeViewButton'))el('homeViewButton').onclick=personalizeHome;
  const moduleQuery=el('proModuleQuery'),moduleResults=el('proModuleResults');
  if(moduleQuery&&moduleResults)moduleQuery.oninput=()=>{
    const q=norm(moduleQuery.value);moduleResults.hidden=!q;
    if(!q){moduleResults.innerHTML='';return}
    const found=allowed().filter(x=>norm([x[2],label(x),x[0],x[4]].join(' ')).includes(q));
    moduleResults.innerHTML=found.length?'<small>'+found.length+' módulo(s) autorizado(s)</small><div>'+found.slice(0,10).map(routeButton).join('')+'</div>':'<small>No hay módulos autorizados que coincidan con tu búsqueda.</small>';
  };
  if(hasOverview){
    const panel=el('proOverview'),ctx=state.me,scope=state.branchScope;
    const current=()=>panel?.isConnected&&state.route==='inicio'&&state.me===ctx&&state.branchScope===scope;
    const numeric=(value,formatter)=>value===null||value===undefined||value===''||!Number.isFinite(Number(value))?'—':esc(formatter(Number(value)));
    const amount=typeof money==='function'?money:value=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(value);
    const number=typeof fmtQty==='function'?fmtQty:value=>new Intl.NumberFormat('es-CL').format(value);
    const card=(title,value,ico,tone,period)=>'<div class="pro-kpi" style="--tone:'+tone+'"><span class="pro-kpi-icon">'+icon(ico)+'</span><div><small>'+title+'</small><strong>'+value+'</strong><span>'+period+'</span></div></div>';
    const head=panel.innerHTML.slice(0,panel.innerHTML.indexOf('<div class="pro-loading"'));
    Promise.resolve().then(loadOverview).then(r=>{
      if(!current())return;
      const cards=[card('Ventas',numeric(r.sales_month,amount),'sales','#1763da','Mes actual'),card('Compras',numeric(r.purchases_month,amount),'purchases','#7a54bb','Mes actual'),card('Productos',numeric(r.products,number),'products','#087c70','Activos'),card('Clientes',numeric(r.customers,number),'customers','#b27423','Registrados'),card('Existencias',numeric(r.stock_units,number),'inventory','#14728d','Unidades')].join('');
      const docs=(Array.isArray(r.recent)?r.recent:[]).slice(0,5);
      const stocks=(Array.isArray(r.low_stock)?r.low_stock:[]).slice(0,5);
      const types={SALE:'Venta',ORDER:'Pedido',QUOTE:'Cotización',PURCHASE:'Compra',DELIVERY:'Despacho',REQUEST:'Solicitud',RECEIPT:'Ingreso',WHOLESALE:'Venta mayorista'};const states={POSTED:'Confirmado',DRAFT:'Borrador',VOID:'Anulado'};
      const recent=docs.length?'<div class="table-wrap"><table><thead><tr><th>Documento</th><th>Fecha</th><th class="right">Total</th></tr></thead><tbody>'+docs.map(d=>'<tr><td><strong>'+esc(d.number||'—')+'</strong><small class="cell-sub">'+esc(types[d.document_type]||d.document_type||'Documento')+' · '+esc(states[d.status]||window.SiasIdioma?.estado(d.status)||d.status||'')+'</small></td><td>'+esc(/^\d{4}-\d{2}-\d{2}$/.test(d.issue_date||'')?d.issue_date.split('-').reverse().join('/'):d.issue_date||'—')+'</td><td class="right">'+numeric(d.total,amount)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="pro-empty">No hay documentos recientes.</p>';
      const stock=stocks.length?stocks.map(d=>'<div class="pro-stock-row"><span>'+esc(d.name||'Producto')+'<small>Mínimo: '+numeric(d.min_stock,number)+'</small></span><span class="badge warn">Reponer</span></div>').join(''):'<p class="pro-empty">Sin alertas de stock en el resumen.</p>';
      panel.innerHTML=head+'<div class="pro-kpis">'+cards+'</div><div class="pro-dashboard-grid"><section class="pro-panel"><div class="pro-section-head"><h3>Actividad reciente</h3>'+(lookup('documents')?'<button class="btn secondary small" data-sc="documents">Documentos</button>':'')+'</div>'+recent+'</section><section class="pro-panel"><div class="pro-section-head"><h3>Alertas de inventario</h3>'+(lookup('inventory')?'<button class="btn secondary small" data-sc="inventory">Inventario</button>':'')+'</div>'+stock+'</section></div>';
    }).catch(()=>{if(current())panel.innerHTML=head+'<p class="pro-empty">No se pudieron consultar los indicadores. Selecciona Actualizar para reintentar.</p>'});
  }

 }
 function changed(route){
  if(!valid())return;
  selection=route;
  if(lookup(route))save({recent:[route,...(options().recent||[]).filter(x=>x!==route)].slice(0,3)});
  if(el('navSearch')){el('navSearch').value='';refreshMenu()}
  drawer(false);el('goHome').hidden=route==='inicio';window.scrollTo(0,0);
 }
 function toggle(){
  if(!valid())return;
  if(el('app').classList.contains('fixedMenu')){save({compact:!options().compact});drawer(false);return}
  drawer(!el('sidebar').classList.contains('open'));
 }
 el('menuBtn').onclick=toggle;el('sidebarMenuBtn').onclick=toggle;
 el('sidebarBackdrop').onclick=()=>drawer(false);
 el('app').addEventListener('click',e=>{
  if(!valid())return;
  const b=e.target.closest('[data-sc],[data-star]');if(!b)return;
  if(b.dataset.sc){navigate(b.dataset.sc);return}
  const k=b.dataset.star;if(!lookup(k))return;
  const stars=options().stars||[];save({stars:stars.includes(k)?stars.filter(x=>x!==k):[...stars,k]});
  refreshMenu();if(state.route==='mas')el('scGroups').querySelectorAll('[data-star]').forEach(x=>{if(x.dataset.star===k){const on=options().stars.includes(k);x.textContent=on?'★':'☆';x.setAttribute('aria-pressed',String(on))}});
  if(state.route==='inicio')render();
 });
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('sidebar').classList.contains('open')){drawer(false);el('menuBtn').focus()}});
 window.matchMedia('(min-width:1100px)').addEventListener('change',()=>drawer(false));
 return {init,render,changed,start,drawer,label};
};
