/* SiasCloud ERP 3.3.0 C9 | Presentación Bancos y Tesorería.
   Conserva el controlador bancario C7 y sus contratos de API; no crea saldos ficticios. */
(() => {
  'use strict';
  if (!window.SiasFinanceHr || typeof window.SiasFinanceHr.renderBanks !== 'function') return;
  const original = window.SiasFinanceHr.renderBanks;
  const state = { tab: 'resumen', account: '', search: '', scopeKey:null, filters:{} };
  const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const int = v => new Intl.NumberFormat('es-CL',{maximumFractionDigits:0}).format(Number(v)||0);
  const money = (v,cur='CLP') => new Intl.NumberFormat('es-CL',{style:'currency',currency:['CLP','USD','EUR'].includes(cur)?cur:'CLP',maximumFractionDigits:cur==='CLP'?0:2}).format(Number(v)||0);
  const number = v => Number.isFinite(Number(v))?Number(v):0;
  const curr = x => (x && ['CLP','USD','EUR'].includes(x.currency))?x.currency:'CLP';
  const date = x => /^\d{4}-\d{2}-\d{2}/.test(String(x||'')) ? `${String(x).slice(8,10)}-${String(x).slice(5,7)}-${String(x).slice(0,4)}` : '—';
  const rut = x => String(x??'').replace(/[.\s]/g,'').toUpperCase().replace(/^(\d{1,8})-?([0-9K])$/,(a,b,c)=>b.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+'-'+c);
  const status = x => {
    const s=String(x||'PENDIENTE').toUpperCase();
    const done=['CONCILIADO','CONCILIADA','PAGADO','PAGADA','VINCULADO','REGISTRADO'].includes(s);
    return `<span class="bank-tag ${done?'ok':s==='PENDIENTE'?'wait':'neutral'}">${safe(s.replaceAll('_',' '))}</span>`;
  };
  const icon = name => {
    const paths={
      bank:'<path d="m3 10 9-7 9 7M4 10h16M6 10v8m4-8v8m4-8v8m4-8v8M3 21h18"/>',
      plus:'<path d="M12 5v14M5 12h14"/>',wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18m-5 5h2"/>',
      arrows:'<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>',receipt:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6"/>',
      chart:'<path d="M3 3v18h18M7 17v-4M12 17V9M17 17V6"/>',alert:'<path d="M12 3 2 21h20L12 3ZM12 9v5m0 3v.01"/>',
      check:'<path d="M20 6 9 17l-5-5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
      arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',file:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M13 2v7h7"/>',
      refresh:'<path d="M20 11a8 8 0 0 0-14-5L4 8m0-5v5h5M4 13a8 8 0 0 0 14 5l2-2m0 5v-5h-5"/>'
    };
    return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.bank}</svg>`;
  };
  const labels=[['resumen','Resumen','chart'],['cuentas','Cuentas','bank'],['movimientos','Movimientos','arrows'],['cartolas','Cartolas y conciliación','check'],['obligaciones','Cuentas por pagar','receipt']];
  const panel=(title,ic,body,action='',cls='')=>`<section class="bank-panel ${cls}"><div class="bank-panel-head"><h3>${icon(ic)}${safe(title)}</h3>${action}</div>${body}</section>`;
  const link=(tab,label)=>`<button type="button" class="bank-link" data-bank-tab="${tab}">${safe(label)} ${icon('arrow')}</button>`;
  const empty = message => `<div class="bank-empty">${icon('file')}${safe(message)}</div>`;
  function overview(d,allStatements=d.statements||[]) {
    const accounts=d.accounts||[],movements=d.movements||[],payables=d.payables||[],statements=d.statements||[];
    const selected=state.account, accountById=new Map(accounts.map(a=>[String(a.id),a]));
    const displayAccounts=selected?accounts.filter(a=>String(a.id)===selected):accounts;
    const visibleMovements=movements.filter(x=>!selected || String(x.account_id)===selected);
    const scopedStatements=statements.filter(x=>!selected || String(x.account_id)===selected);
    const linked=new Set(allStatements.filter(x=>x.matched_movement_id).map(x=>String(x.matched_movement_id)));
    const balanceCurrency=selected?curr(accountById.get(selected)):'CLP';
    const balanceCLP=displayAccounts.filter(a=>curr(a)===balanceCurrency&&a.active!==false).reduce((s,a)=>s+number(a.ledger_balance),0);
    const pending= scopedStatements.filter(x=>String(x.status).toUpperCase()==='PENDIENTE');
    const reconciled=visibleMovements.filter(x=>x.reconciled||linked.has(String(x.id))).length;
    const pct=visibleMovements.length?Math.min(100,Math.round(reconciled/visibleMovements.length*100)):0;
    const pendingPayables=payables.filter(x=>String(x.status).toUpperCase()==='PENDIENTE');
    const payTotal=pendingPayables.reduce((s,x)=>s+number(x.amount),0);
    const now=new Date(),periods=Array.from({length:6},(_,i)=>{const dt=new Date(now.getFullYear(),now.getMonth()-5+i,1);return {key:`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`,label:dt.toLocaleDateString('es-CL',{month:'short',year:'2-digit'}),inc:0,exp:0};});
    const byPeriod=new Map(periods.map(x=>[x.key,x]));
    for(const m of visibleMovements){if(curr(accountById.get(String(m.account_id)))!=='CLP')continue;const p=byPeriod.get(String(m.movement_date||'').slice(0,7));if(p){const amt=number(m.amount);if(amt>=0)p.inc+=amt;else p.exp+=-amt;}}
    const max=Math.max(1,...periods.flatMap(x=>[x.inc,x.exp]));
    const sumInc=periods.reduce((s,x)=>s+x.inc,0),sumExp=periods.reduce((s,x)=>s+x.exp,0);
    const pctIn=sumInc+sumExp?Math.round(sumInc/(sumInc+sumExp)*100):0;
    const bankSearch=state.search.trim();
    const recent=visibleMovements.filter(x=>window.SiasRecordFilters.textMatch(bankSearch,[x.description,x.reference,accountById.get(String(x.account_id))?.account_name])).slice().sort((a,b)=>String(b.movement_date||'').localeCompare(String(a.movement_date||''))).slice(0,8);
    const totalAccounts=displayAccounts.filter(x=>x.active!==false).length;
    const metrics=[
      [`Saldo contable ${balanceCurrency}`,money(balanceCLP,balanceCurrency),'wallet','blue','No es saldo bancario confirmado','cuentas'],
      ['Cuentas activas',int(totalAccounts),'bank','teal','Cuentas que coinciden con los filtros','cuentas'],
      ['Cartolas por revisar',int(pending.length),'file','orange','Movimientos de cartolas pendientes','cartolas'],
      ['Conciliación contable',`${int(pct)}%`,'check','purple',`${int(reconciled)} de ${int(visibleMovements.length)} movimientos`,'movimientos']
    ];
    const accountCards=displayAccounts.length?`<div class="bank-account-grid">${displayAccounts.map(a=>`<article class="bank-account-card"><div class="bank-account-top"><span class="bank-avatar">${safe(String(a.bank_name||'B').slice(0,2).toUpperCase())}</span><span><b>${safe(a.bank_name||'Banco')}</b><small>${safe(a.account_name||'Cuenta')} · ${safe(a.account_type||'')}</small></span>${a.active!==false?'<span class="bank-dot"></span>':'<span class="bank-tag neutral">Inactiva</span>'}</div><div class="bank-account-amount">${money(a.ledger_balance,curr(a))}</div><small class="bank-account-notice">Saldo contable registrado · todas las fechas</small><div class="bank-account-details"><div><span>Número de cuenta</span><b>${safe(a.account_number||'—')}</b></div><div><span>RUT titular</span><b>${safe(rut(a.holder_rut)||'—')}</b></div></div>${state.canManage?`<button type="button" class="bank-edit" data-bank-edit="${safe(a.id)}">Editar cuenta ${icon('arrow')}</button>`:''}</article>`).join('')}</div>`:empty('Sin cuentas que coincidan con los filtros en los registros cargados.');
    const chart= (sumInc+sumExp)>0?`<div class="bank-bars">${periods.map(x=>`<div class="bank-bars-col" title="${safe(x.label)} · Entradas ${money(x.inc)} · Salidas ${money(x.exp)}"><div class="bank-bars-pair"><i class="bank-bar inc" style="height:${(x.inc/max*100).toFixed(2)}%"></i><i class="bank-bar exp" style="height:${(x.exp/max*100).toFixed(2)}%"></i></div><small>${safe(x.label)}</small></div>`).join('')}</div><div class="bank-legend"><span><i class="bank-dot inc"></i> Ingresos</span><span><i class="bank-dot exp"></i> Egresos</span><small>Solo movimientos CLP disponibles · últimos seis meses</small></div>`:empty('Aún no hay movimientos CLP en los últimos seis meses.');
    const table=`<div class="bank-table-wrap"><table class="bank-table"><thead><tr><th>Fecha</th><th>Descripción</th><th>Cuenta</th><th>Monto</th><th>Conciliación</th></tr></thead><tbody id="bankRecentRows">${recent.map(x=>`<tr><td>${date(x.movement_date)}</td><td><strong>${safe(x.description)}</strong><small>${safe(x.reference||'Sin referencia')}</small></td><td>${safe(accountById.get(String(x.account_id))?.account_name||'—')}</td><td class="bank-money ${number(x.amount)<0?'negative':'positive'}">${money(x.amount,curr(accountById.get(String(x.account_id))))}</td><td>${status((x.reconciled||linked.has(String(x.id)))?'CONCILIADO':'PENDIENTE')}</td></tr>`).join('')||`<tr><td colspan="5">${empty(bankSearch?'Sin coincidencias para esa búsqueda.':'No hay movimientos registrados.')}</td></tr>`}</tbody></table></div>`;
    const alertCards=[
      ...(pending.length?[{text:`${int(pending.length)} fila(s) de cartola por conciliar`,detail:'Vincula con el libro o registra una operación nueva',tab:'cartolas',tone:'warn'}]:[]),
      ...(pendingPayables.length?[{text:`${int(pendingPayables.length)} obligación(es) pendientes de la empresa`,detail:`Total registrado: ${money(payTotal)} · no depende de la cuenta seleccionada`,tab:'obligaciones',tone:'warn'}]:[]),
      ...displayAccounts.filter(x=>number(x.ledger_balance)<0).map(x=>({text:`Saldo contable negativo: ${x.account_name||x.bank_name}`,detail:money(x.ledger_balance,curr(x)),tab:'cuentas',tone:'bad'}))
    ];
    return `<div class="bank-metrics">${metrics.map(([label,value,ic,tone,note,tab])=>`<button type="button" class="bank-metric tone-${tone}" data-bank-tab="${tab}"><span class="bank-metric-icon">${icon(ic)}</span><span><small>${safe(label)}</small><strong>${safe(value)}</strong><em>${safe(note)}</em></span>${icon('arrow')}</button>`).join('')}</div>
    <div class="bank-main-grid">
      ${panel('Cuentas bancarias','bank',accountCards,link('cuentas','Administrar cuentas'),'bank-span-8')}
      ${panel('Acciones rápidas','arrows',`<div class="bank-quick">${state.canManage?`<button type="button" data-bank-action="account">${icon('plus')} Nueva cuenta</button><button type="button" data-bank-action="movement">${icon('arrows')} Registrar movimiento</button><button type="button" data-bank-action="import">${icon('file')} Cargar cartola CSV</button><button type="button" data-bank-action="payable">${icon('receipt')} Nueva obligación</button>`:''}<button type="button" data-bank-tab="cartolas">${icon('check')} Revisar conciliación</button></div><p class="bank-muted">Las cartolas se guardan separadas del libro; importar no altera saldos.</p>`,'','bank-span-4')}
      ${panel('Ingresos y egresos · CLP','chart',`<div class="bank-summary-chart"><div class="bank-donut" style="--bank-percent:${pctIn}%"><div><strong>${int(pctIn)}%</strong><small>Proporción de ingresos</small></div></div><div class="bank-summary-values"><div><span><i class="bank-dot inc"></i>Ingresos</span><b>${money(sumInc)}</b></div><div><span><i class="bank-dot exp"></i>Egresos</span><b>${money(sumExp)}</b></div><div><span>Resultado del período</span><b>${money(sumInc-sumExp)}</b></div></div></div><p class="bank-muted">Suma de movimientos contables de los últimos seis meses, limitada a los registros proporcionados por el servidor.</p>`,'','bank-span-5')}
      ${panel('Actividad contable · seis meses','chart',chart,'','bank-span-7')}
      ${panel('Movimientos recientes','arrows',`<label class="bank-search">${icon('search')} <input id="bankSearch" aria-label="Filtrar movimientos recientes" placeholder="Buscar movimientos o referencias…" value="${safe(state.search)}"></label>${table}`,link('movimientos','Ver movimientos'),'bank-span-8')}
      ${panel('Alertas y pendientes','alert',alertCards.length?`<div class="bank-alerts">${alertCards.map(x=>`<button type="button" data-bank-tab="${x.tab}"><span class="bank-alert-icon ${x.tone}">${icon('alert')}</span><span><b>${safe(x.text)}</b><small>${safe(x.detail)}</small></span>${icon('arrow')}</button>`).join('')}</div>`:empty('Sin pendientes identificados en los registros disponibles.'),link('cartolas','Conciliar'),'bank-span-4')}
    </div><p class="bank-bottom-note">Los saldos son contables, no bancarios confirmados. No se mezclan CLP con monedas extranjeras. El servidor limita el historial consultado a 1.000 movimientos y 1.000 filas de cartola.</p>`;
  }
  // C29: indicadores agregados EN EL SERVIDOR; no deducir totales de listas de 1000.
  function financeView(report,error){
    const moneySafe=(a,c)=>money(number(a),curr({currency:c}));
    if(!report)return `<section class="bank-panel" id="c29Report"><div class="bank-panel-head"><h3>Informe financiero consolidado · C29</h3></div><p class="bank-muted">${safe(error||'Informe no disponible. Instala SQL_MAESTRO_SIASCLOUD_3_3_0_C29.sql y despliega el TS ERP de C29.')}</p></section>`;
    const items=(key)=>Array.isArray(report[key])?report[key]:[];
    const balances=items('balances'),flows=items('flows'),receivables=items('receivables'),purchases=items('purchase_payables'),manual=items('manual_payables');
    const currencies=[...new Set([...balances,...flows,...receivables,...purchases,...manual].map(x=>x.currency))].sort();
    const pick=(arr,c,k)=>arr.filter(x=>x.currency===c).reduce((acc,x)=>acc+number(x[k]),0);
    const tableBody=currencies.map(c=>`<tr><td><strong>${safe(c)}</strong></td><td>${moneySafe(pick(balances,c,'ledger_balance'),c)}</td><td>${moneySafe(pick(receivables,c,'open_amount'),c)}</td><td>${moneySafe(pick(purchases,c,'open_amount'),c)}</td><td>${moneySafe(pick(manual,c,'open_amount'),c)}</td><td>${moneySafe(pick(flows,c,'income'),c)}</td><td>${moneySafe(pick(flows,c,'expense'),c)}</td></tr>`).join('')||'<tr><td colspan="7" class="bank-muted">Sin datos financieros para esta empresa.</td></tr>';
    const months=flows.map(x=>`<tr><td>${safe(String(x.period||'').slice(0,7))}</td><td>${safe(x.currency)}</td><td>${moneySafe(x.income,x.currency)}</td><td>${moneySafe(x.expense,x.currency)}</td><td>${moneySafe(number(x.income)-number(x.expense),x.currency)}</td></tr>`).join('')||'<tr><td colspan="5" class="bank-muted">Sin movimientos bancarios en el período.</td></tr>';
    const overdues=currencies.map(c=>({currency:c,ar:pick(receivables,c,'overdue_amount'),ap:pick(purchases,c,'overdue_amount'),manual:pick(manual,c,'overdue_amount')}));
    const overdueRows=overdues.filter(x=>x.ar||x.ap||x.manual).map(x=>`<div class="bank-bottom-note">${safe(x.currency)} · Cobros vencidos: ${moneySafe(x.ar,x.currency)} · Compras vencidas: ${moneySafe(x.ap,x.currency)} · Obligaciones manuales vencidas: ${moneySafe(x.manual,x.currency)}</div>`).join('');
    const a=report.accounting||{},difference=number(a.debit)-number(a.credit);
    const dateField=(n,v)=>`<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px">${n}<input type="date" data-c29-${n==='Desde'?'from':'to'} value="${safe(v||'')}" style="max-width:150px"></label>`;
    return `<section class="bank-panel" id="c29Report"><div class="bank-panel-head"><h3>Informe financiero consolidado · C29</h3><span class="bank-tag ok">Cálculo completo en el servidor</span></div>
    <div class="toolbar" style="flex-wrap:wrap;gap:10px;margin:12px 0">${dateField('Desde',report.from)}${dateField('Hasta',report.to)}<button type="button" class="btn secondary small" data-bank-action="c29-refresh">Actualizar informe</button></div>
    <p class="bank-muted">Los saldos usan todos los movimientos históricos. Las entradas y salidas corresponden al período elegido. Cada moneda se presenta por separado.</p>
    <div class="bank-table-wrap"><table class="bank-table"><thead><tr><th>Moneda</th><th>Saldo registrado</th><th>Por cobrar</th><th>Compras pendientes</th><th>Obligaciones manuales</th><th>Ingresos</th><th>Egresos</th></tr></thead><tbody>${tableBody}</tbody></table></div>
    ${overdueRows}
    <div class="bank-panel-head" style="margin-top:16px"><h3>Flujo mensual por moneda</h3></div><div class="bank-table-wrap"><table class="bank-table"><thead><tr><th>Mes</th><th>Moneda</th><th>Entradas</th><th>Salidas</th><th>Variación</th></tr></thead><tbody>${months}</tbody></table></div>
    <p class="bank-muted">Cartolas pendientes: ${int(report.statements_pending)} · Asientos del período: ${int(a.entries)} · Diferencia débito/crédito (libro): ${int(difference)}. Los asientos no se suman al saldo de bancos. Las compras y obligaciones manuales no se suman entre sí porque podrían representar la misma deuda.</p>
    <p class="bank-muted"><strong>Nota:</strong> ${safe(report.notice||'Saldos registrados, no confirmados por el banco.')}</p></section>`;
  }
  window.SiasFinanceHr.renderBanks = async function enhancedBanks(ctx) {
    const F=window.SiasRecordFilters,scopeKey=String(ctx.scopeKey||'standalone');
    if(state.scopeKey!==scopeKey){state.scopeKey=scopeKey;state.filters={};state.search='';state.account='';}
    const sidebarNavigation=typeof ctx.navigate==='function'&&labels.some(tab=>tab[0]===ctx.section);
    if(sidebarNavigation)state.tab=ctx.section;
    let bankData=null;
    const proxy={...ctx,call:async(action,payload)=>{const result=await ctx.call(action,payload);if(action==='bank.summary')bankData=result;return result;}};
    await original(proxy); // Mantiene las acciones reales, validaciones, permisos y formularios C7.
    let financialReport=null,financialError='';
    try { const fr=await ctx.call('bank.finance.summary',{});financialReport=fr.report; }
    catch(err){financialError=err?.message||'No se pudo consultar el motor financiero C29.';}
    const root=document.querySelector('#content');
    if(!root || !bankData)return;
    const oldNodes=[...root.children];
    const shell=document.createElement('div');shell.className='bank-shell';shell.id='bankShell';
    const legacy=document.createElement('section');legacy.id='bankLegacy';legacy.className='bank-legacy';
    root.appendChild(legacy);
    oldNodes.forEach(n=>legacy.appendChild(n));
    root.prepend(shell);
    const oldKpi=legacy.querySelector('.grid.kpis');if(oldKpi)oldKpi.style.display='none';
    const originalPanels=[...legacy.querySelectorAll(':scope > .card.mt')];
    // Keep the existing CSV handler, placing its control on the statement page.
    if(sidebarNavigation){
      const statementToolbar=originalPanels[2]?.querySelector('.toolbar');
      const importButton=legacy.querySelector('#bankImport');
      const importFile=legacy.querySelector('#bankImportFile');
      if(statementToolbar&&importButton){statementToolbar.appendChild(importButton);if(importFile)statementToolbar.appendChild(importFile);}
    }
    state.canManage=ctx.can('BANK_MANAGE');
    const currentAccounts=bankData.accounts||[];
    const valuesFor=tab=>state.filters[tab]||(state.filters[tab]={});
    const accountById=new Map(currentAccounts.map(a=>[String(a.id),a]));
    const linked=new Set((bankData.statements||[]).filter(x=>x.matched_movement_id).map(x=>String(x.matched_movement_id)));
    const enumOptions=(defaults,actual)=>[['','Todos'],...[...new Set([...defaults,...actual.filter(Boolean)])].map(x=>[x,String(x).replaceAll('_',' ')])];
    const panelTabs=['cuentas','movimientos','cartolas','obligaciones'];
    const sourceByTab={cuentas:currentAccounts,movimientos:bankData.movements||[],cartolas:bankData.statements||[],obligaciones:bankData.payables||[]};
    // Keep the actual row nodes: their original edit/conciliation handlers remain attached.
    const rowBindings=new Map(originalPanels.map((panel,i)=>{
      const body=panel.querySelector('tbody'),nodes=[...body.querySelectorAll(':scope > tr')];
      const rows=sourceByTab[panelTabs[i]],emptyRows=rows.length?[]:nodes;
      const emptyRow=document.createElement('tr');emptyRow.hidden=true;
      emptyRow.innerHTML=`<td colspan="${panel.querySelectorAll('thead th').length}"><div class="bank-empty">Sin coincidencias en los registros cargados. Limpia o ajusta los filtros.</div></td>`;
      body.appendChild(emptyRow);
      return [panelTabs[i],{rows:rows.map((record,index)=>({record,node:nodes[index]})),emptyRows,emptyRow}];
    }));
    function filterFields(){
      const tab=state.tab,fields=[];
      if(tab!=='obligaciones')fields.push({key:'rut',label:'RUT del titular',placeholder:'Ej. 12.345.678-5'});
      fields.push({key:'q',label:tab==='obligaciones'?'Nombre del beneficiario o referencia':tab==='cuentas'||tab==='resumen'?'Banco, nombre o número de cuenta':'Descripción, referencia o cuenta',placeholder:'Buscar…'});
      if(['resumen','movimientos','cartolas'].includes(tab))fields.push({key:'account',id:tab==='resumen'?'bankAccountFilter':undefined,label:'Cuenta bancaria',options:[['','Todas las cuentas'],...currentAccounts.map(x=>[String(x.id),`${x.bank_name} · ${x.account_name} (${curr(x)})`])]});
      if(tab==='cuentas')fields.push({key:'type',label:'Tipo de cuenta',options:enumOptions(['CORRIENTE','VISTA','AHORRO','OTRO'],currentAccounts.map(x=>x.account_type))},{key:'status',label:'Estado de cuenta',options:[['','Todas'],['active','Activa'],['inactive','Inactiva']]},{key:'currency',label:'Moneda',options:[['','Todas'],['CLP','CLP'],['USD','USD'],['EUR','EUR']]});
      if(tab==='movimientos')fields.push({key:'direction',label:'Tipo de movimiento',options:[['','Todos'],['income','Ingresos'],['expense','Egresos']]},{key:'status',label:'Conciliación',options:[['','Todos'],['done','Conciliados'],['pending','Pendientes']]});
      if(tab==='cartolas')fields.push({key:'status',label:'Estado de cartola',options:enumOptions(['PENDIENTE','CONCILIADO','REGISTRADO'],sourceByTab.cartolas.map(x=>x.status))});
      if(tab==='obligaciones')fields.push({key:'status',label:'Estado de obligación',options:enumOptions(['PENDIENTE','PAGADO','CANCELADO'],sourceByTab.obligaciones.map(x=>x.status))});
      const caption=tab==='cuentas'?'Creación':tab==='obligaciones'?'Vencimiento':'Movimiento';
      fields.push({key:'from',label:caption+' desde',type:'date'},{key:'to',label:caption+' hasta',type:'date'});return fields;
    }
    function matches(record,tab,v){
      if(F.rangeError(v))return false;
      if(tab==='obligaciones')return F.textMatch(v.q,[record.beneficiary,record.reference])&&(!v.status||record.status===v.status)&&F.inRange(record.due_date,v);
      const a=tab==='cuentas'||tab==='resumen'?record:accountById.get(String(record.account_id))||{};
      if(!F.rutMatch(v.rut,a.holder_rut)||!F.textMatch(v.q,[a.bank_name,a.account_name,a.account_number,record.description,record.reference]))return false;
      if(v.account&&String(a.id)!==v.account)return false;
      if(tab==='resumen')return true;
      if(tab==='cuentas')return (!v.type||a.account_type===v.type)&&(!v.currency||curr(a)===v.currency)&&(!v.status||(a.active!==false)===(v.status==='active'))&&F.inRange(a.created_at,v);
      if(!F.inRange(record.movement_date,v))return false;
      if(tab==='cartolas')return !v.status||record.status===v.status;
      const done=Boolean(record.reconciled)||linked.has(String(record.id));
      return (!v.direction||(v.direction==='income'?number(record.amount)>0:number(record.amount)<0))&&(!v.status||(v.status==='done'?done:!done));
    }
    function summaryData(){
      const v=valuesFor('resumen'),accounts=currentAccounts.filter(x=>matches(x,'resumen',v)),ids=new Set(accounts.map(a=>String(a.id)));
      state.account=v.account||'';
      return {...bankData,accounts,movements:sourceByTab.movimientos.filter(x=>ids.has(String(x.account_id))&&F.inRange(x.movement_date,v)),statements:sourceByTab.cartolas.filter(x=>ids.has(String(x.account_id))&&F.inRange(x.movement_date,v))};
    }
    const header=`<header class="bank-hero"><div class="bank-hero-icon">${icon('bank')}</div><div class="bank-hero-copy"><h2>Bancos y Tesorería</h2></div><div class="bank-hero-actions">${state.canManage?`<button type="button" class="bank-btn primary" data-bank-action="movement">${icon('plus')} Nuevo movimiento</button>`:''}<button type="button" class="bank-btn outline" data-bank-action="refresh" title="Actualizar">${icon('refresh')}</button></div></header>`;
    const tabs=()=>`<nav class="bank-tabs" aria-label="Secciones bancarias">${labels.map(([key,label,ic])=>`<button type="button" data-bank-tab="${key}" class="bank-tab ${state.tab===key?'selected':''}" aria-current="${state.tab===key?'page':'false'}">${icon(ic)}${safe(label)}</button>`).join('')}</nav>`;
    const filters=()=>F.render({id:'bankRecordFilters',fields:filterFields(),values:valuesFor(state.tab),note:state.tab==='resumen'?'Las fechas filtran movimientos y cartolas. Los saldos conservan todas las fechas; las obligaciones son de toda la empresa.':state.tab==='cuentas'?'Las fechas corresponden a la creación de la cuenta, según el calendario local.':'Los filtros se combinan sobre los registros cargados.'});
    function updateResults(){
      const v=valuesFor(state.tab);let shown=0,total=0,noun='registros';
      if(state.tab==='resumen'){
        const data=summaryData();shell.querySelector('#bankOverview').innerHTML=overview(data,sourceByTab.cartolas);
        shown=data.movements.length;total=sourceByTab.movimientos.length;noun='movimientos';
      }else{
        const binding=rowBindings.get(state.tab);total=binding.rows.length;
        for(const {record,node} of binding.rows){node.hidden=!matches(record,state.tab,v);if(!node.hidden)shown++;}
        for(const node of binding.emptyRows)node.hidden=true;binding.emptyRow.hidden=shown>0;
      }
      F.feedback(shell.querySelector('#bankRecordFilters'),{shown,total,noun,error:F.rangeError(v)});
    }
    function update(){
      shell.innerHTML=header+(sidebarNavigation?'':tabs())+filters()+ (state.tab==='resumen'?'<div id="c29FinancePanel"></div>':'')+ (state.tab==='resumen'?`<div id="bankOverview"></div>`:`<div class="bank-detail-intro"><h3>${safe(labels.find(x=>x[0]===state.tab)?.[1]||'Detalle bancario')}</h3><p>Hasta 200 cuentas, 1.000 movimientos, 1.000 filas de cartola y 500 obligaciones cargadas por empresa.</p></div>`);
      if(state.tab==='resumen')shell.querySelector('#c29FinancePanel').innerHTML=financeView(financialReport,financialError);
      legacy.style.display=state.tab==='resumen'?'none':'block';
      originalPanels.forEach((el,i)=>el.style.display=['cuentas','movimientos','cartolas','obligaciones'][i]===state.tab?'block':'none');
      F.bind(shell.querySelector('#bankRecordFilters'),valuesFor(state.tab),updateResults);updateResults();
    }
    shell.addEventListener('click', event=>{
      const btn=event.target.closest('[data-bank-tab],[data-bank-action],[data-bank-edit]');if(!btn||!shell.contains(btn))return;
      if(btn.hasAttribute('data-bank-tab')){const tab=btn.dataset.bankTab;if(!labels.some(item=>item[0]===tab))return;if(sidebarNavigation){ctx.navigate(tab);return;}state.tab=tab;update();return;}
      if(btn.hasAttribute('data-bank-edit')){if(!state.canManage)return;const match=[...legacy.querySelectorAll('[data-bank-account]')].find(el=>el.dataset.bankAccount===btn.dataset.bankEdit);match?.click();return;}
      if(btn.dataset.bankAction==='c29-refresh'){
        const from=shell.querySelector('[data-c29-from]')?.value;
        const to=shell.querySelector('[data-c29-to]')?.value;
        if(!from||!to||from>to){ctx.toast('Revisa el rango de fechas del informe.',true);return;}
        btn.disabled=true;btn.textContent='Consultando…';
        ctx.call('bank.finance.summary',{from,to}).then(r=>{financialReport=r.report;financialError='';shell.querySelector('#c29FinancePanel').innerHTML=financeView(financialReport,'');}).catch(err=>{ctx.toast(err.message||'No se pudo generar el informe',true);btn.disabled=false;btn.textContent='Actualizar informe';});
        return;
      }
      if(!state.canManage&&btn.dataset.bankAction!=='refresh')return;
      const actions={account:'[data-bank="account"]',movement:'[data-bank="movement"]',payable:'[data-bank="payable"]',import:'#bankImport'};
      if(btn.dataset.bankAction==='refresh'){ctx.refresh();return;}
      legacy.querySelector(actions[btn.dataset.bankAction]||'#not-present')?.click();
    });
    shell.addEventListener('input',event=>{
      if(event.target.id!=='bankSearch')return;
      const inp=event.target,begin=inp.selectionStart,end=inp.selectionEnd;
      state.search=inp.value;
      // Actualiza sólo la sección de resumen; los formularios C7 no son sustituidos.
      const area=shell.querySelector('#bankOverview');if(area)area.innerHTML=overview(summaryData(),sourceByTab.cartolas);
      const restored=shell.querySelector('#bankSearch');restored?.focus();if(restored&&begin!==null)restored.setSelectionRange(begin,end);
    });
    update();
  };
})();
