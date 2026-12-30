/* SiasCloud ERP C8 | Dashboard RRHH: presentation layer only.
 * Existing hr.* contracts remain unchanged; no fabricated HR records or payroll calculations.
 * The original finance-hr.js renderer remains available for recovery.
 */
(() => {
  'use strict';
  if (!window.SiasFinanceHr || typeof window.SiasFinanceHr.renderHr !== 'function') return;
  const oldRenderer = window.SiasFinanceHr.renderHr;
  const view = {tab:'resumen', selected:'', scopeKey:null, filters:{}};
  const tabs = [['resumen','Resumen','layout-dashboard'],['personas','Colaboradores','users'],['asistencia','Asistencia','calendar-check'],['permisos','Vacaciones y permisos','plane'],['liquidaciones','Liquidaciones','receipt'],['contratos','Contratos','file-signature']];
  const icons = {
    'users':'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2"/><path d="M17 11a3 3 0 1 0 0-6M18 15a5 5 0 0 1 3 5"/>',
    'calendar-check':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m-13 6 2 2 4-4"/>',
    'plane':'<path d="m22 2-9 20-2.5-8.5L2 11zM22 2 10.5 13.5"/>',
    'receipt':'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
    'file-signature':'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM13 2v7h7M8 15h7m-7 4h4"/>',
    'layout-dashboard':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'chart':'<path d="M4 20V10m5 10V4m5 16v-8m5 8V7"/>',
    'bell':'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    'briefcase':'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 6h18"/>',
    'search':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    'plus':'<path d="M12 5v14M5 12h14"/>',
    'arrow':'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'refresh':'<path d="M20 6v5h-5M4 18v-5h5"/><path d="M5 9a8 8 0 0 1 14-3M19 15a8 8 0 0 1-14 3"/>',
    'check':'<path d="m4 12 5 5L20 6"/>',
    'shield':'<path d="M12 2 4 6v6c0 5 3.2 8.4 8 10 4.8-1.6 8-5 8-10V6z"/>',
    'building':'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 9h2m4 0h2m-8 4h2m4 0h2m-4 8v-4"/>',
    'user':'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'
  };
  const svg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.users}</svg>`;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const money = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(Number(v)||0);
  const date = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v||'')) ? new Intl.DateTimeFormat('es-CL',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(v+'T12:00:00Z')) : '—';
  const today = () => { const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const month = () => today().slice(0,7);
  const init = val => String(val||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toLocaleUpperCase('es-CL')||'SC';
  const fmt = n => Number(n||0).toLocaleString('es-CL');
  const badge = status => { const k=String(status||'SIN ESTADO').toUpperCase();const cls=({ACTIVO:'ok',PRESENTE:'ok',APROBADO:'ok',PAGADO:'ok',PENDIENTE:'wait',BORRADOR:'wait',SUSPENDIDO:'wait',AUSENTE:'bad',RECHAZADO:'bad',EGRESADO:'bad',LICENCIA:'neutral',PERMISO:'neutral',VACACIONES:'neutral'})[k]||'neutral';return `<span class="hr-badge ${cls}">${safe(statusLabel(k))}</span>`; };
  const avatar = name => `<span class="hr-avatar" aria-hidden="true">${safe(init(name))}</span>`;
  const empty = message => `<div class="hr-empty">${svg('shield')}<span>${safe(message)}</span></div>`;
  const table = (heads, rows, message='Sin registros para mostrar.') => `<div class="hr-table-scroll"><table class="hr-table"><thead><tr>${heads.map(h=>`<th scope="col">${safe(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${heads.length}">${empty(message)}</td></tr>`}</tbody></table></div>`;
  const section = (title,icon,body,actions='',extra='') => `<section class="hr-panel ${extra}"><div class="hr-panel-title"><div class="hr-title-text"><span class="hr-panel-icon">${svg(icon)}</span><h3>${safe(title)}</h3></div>${actions}</div>${body}</section>`;
  const button = (label,act,kind='outline',attrs='') => `<button type="button" class="hr-btn ${kind}" data-hr-new="${safe(act)}" ${attrs}>${safe(label)}</button>`;
  const go = (tab,label) => `<button type="button" class="hr-text-btn" data-hr-tab="${tab}">${safe(label)} ${svg('arrow')}</button>`;
  const selectOptions = (list,selected='') => list.map(([value,label])=>`<option value="${safe(value)}"${value===selected?' selected':''}>${safe(label)}</option>`).join('');
  const label = (caption,name,value='',type='text',attrs='')=>`<label>${safe(caption)}<input name="${safe(name)}" type="${type}" value="${safe(value)}" ${attrs}></label>`;
  const fieldSelect = (caption,name,values,current)=>`<label>${safe(caption)}<select name="${safe(name)}">${selectOptions(values.map(x=>[x,x.replaceAll('_',' ')]),current)}</select></label>`;
  const percent=(num,den)=>den?Math.round(num*100/den):null;
  const percentText=v=>v===null?'—':v+'%';
  const ring=(value,tone='green',caption='')=>`<div class="hr-donut ${tone}" role="img" aria-label="${safe(caption)}: ${percentText(value)}" style="--hr-progress:${Number(value)||0}%"><div><strong>${percentText(value)}</strong><small>${safe(caption)}</small></div></div>`;
  const statusLabel=(s)=>window.SiasIdioma?.estado(s)||String(s||'').replaceAll('_',' ');
  const rowName = x => `<span class="hr-name">${avatar(x.full_name)}<span><b>${safe(x.full_name)}</b><small>${safe(x.position||x.department||'Sin cargo definido')}</small></span></span>`;
  const toolActions = (canManage,employee) => canManage?`<button type="button" class="hr-row-btn" data-hr-edit="${safe(employee.id)}" aria-label="Editar a ${safe(employee.full_name)}">Editar</button>`:'';

  async function renderHr(ctx){
    const {call,can,modal,toast,refresh} = ctx;
    const F=window.SiasRecordFilters;
    const scopeKey=String(ctx.scopeKey||'standalone');
    if(view.scopeKey!==scopeKey){view.scopeKey=scopeKey;view.filters={};view.selected='';}
    const sidebarNavigation=typeof ctx.navigate==='function'&&tabs.some(t=>t[0]===ctx.section);
    if(sidebarNavigation)view.tab=ctx.section;
    const root=document.querySelector('#content');if(!root)return;
    const data=await call('hr.summary');
    const employees=Array.isArray(data.employees)?data.employees:[];
    const contracts=Array.isArray(data.contracts)?data.contracts:[];
    const attendance=Array.isArray(data.attendance)?data.attendance:[];
    const leaves=Array.isArray(data.leaves)?data.leaves:[];
    const payroll=Array.isArray(data.payroll)?data.payroll:[];
    const canManage=Boolean(can('HR_MANAGE'));
    const byId=new Map(employees.map(x=>[x.id,x]));
    const emp=id=>byId.get(id)||{full_name:'Colaborador no disponible',position:'',department:''};
    const contractStatus=x=>x.start_date>today()?'FUTURO':x.end_date&&x.end_date<today()?'VENCIDO':'ACTIVO';
    const currentContracts=new Map();
    for(const contract of contracts){if(contractStatus(contract)!=='ACTIVO')continue;const list=currentContracts.get(contract.employee_id)||[];list.push(contract);currentContracts.set(contract.employee_id,list);}
    let shownEmployees=employees,shownAttendance=attendance,shownLeaves=leaves,shownPayroll=payroll,shownContracts=contracts;
    let active=[],uniqueToday=new Map(),pct=null,pendingLeaves=[],ending=[],departmentRows=[],selected;
    const in30=new Date();in30.setDate(in30.getDate()+30);const horizon=`${in30.getFullYear()}-${String(in30.getMonth()+1).padStart(2,'0')}-${String(in30.getDate()).padStart(2,'0')}`;
    const depts=[...new Set(employees.map(x=>(x.department||'Sin departamento').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es-CL'));
    const valuesFor=tab=>view.filters[tab]||(view.filters[tab]={});
    const enumOptions=(defaults,actual)=>[['','Todos'],...[...new Set([...defaults,...actual.filter(Boolean)])].map(x=>[x,statusLabel(x)])];
    const contractTypes=enumOptions(['INDEFINIDO','PLAZO_FIJO','HONORARIOS','OTRO'],contracts.map(x=>x.contract_type));
    function filterFields(){
      const tab=view.tab,fields=[
        {key:'rut',label:'RUT del colaborador',placeholder:'Ej. 12.345.678-5'},
        {key:'q',id:tab==='personas'?'hrPeopleSearch':undefined,label:'Nombre, cargo o correo',placeholder:'Buscar colaborador…'},
        {key:'department',id:tab==='personas'?'hrDeptFilter':undefined,label:'Departamento',options:[['','Todos los departamentos'],...depts.map(x=>[x,x])]},
        {key:'contractType',label:tab==='contratos'?'Tipo de contrato':'Tipo de contrato vigente',options:contractTypes}
      ];
      if(tab==='resumen'||tab==='personas')fields.push({key:'status',label:'Estado del colaborador',options:enumOptions(['ACTIVO','SUSPENDIDO','EGRESADO'],employees.map(x=>x.status))});
      if(tab==='asistencia')fields.push({key:'status',label:'Estado de asistencia',options:enumOptions(['PRESENTE','AUSENTE','PERMISO','LICENCIA','VACACIONES'],attendance.map(x=>x.status))});
      if(tab==='permisos')fields.push({key:'type',label:'Tipo de solicitud',options:enumOptions(['VACACIONES','LICENCIA','PERMISO','OTRO'],leaves.map(x=>x.leave_type))},{key:'status',label:'Estado de solicitud',options:enumOptions(['PENDIENTE','APROBADO','RECHAZADO'],leaves.map(x=>x.status))});
      if(tab==='liquidaciones')fields.push({key:'status',label:'Estado de liquidación',options:enumOptions(['BORRADOR','PENDIENTE','PAGADO'],payroll.map(x=>x.status))});
      if(tab==='contratos')fields.push({key:'status',label:'Vigencia',options:[['','Todas'],['ACTIVO','Vigente hoy'],['FUTURO','Por iniciar'],['VENCIDO','Vencido']]},{key:'dateField',label:'Buscar fechas por',default:'period',options:[['period','Vigencia del contrato'],['start','Fecha de inicio'],['end','Fecha de término']]});
      const caption=({resumen:'Ingreso',personas:'Ingreso',asistencia:'Fecha',permisos:'Período',liquidaciones:'Período',contratos:'Fecha'})[tab];
      fields.push({key:'from',label:caption+' desde',type:tab==='liquidaciones'?'month':'date'},{key:'to',label:caption+' hasta',type:tab==='liquidaciones'?'month':'date'});
      return fields;
    }
    function employeeMatches(x,v){
      return F.rutMatch(v.rut,x.rut)&&F.textMatch(v.q,[x.full_name,x.position,x.email,x.department])&&(!v.department||(x.department||'Sin departamento').trim()===v.department)&&(!v.contractType||view.tab==='contratos'||(currentContracts.get(x.id)||[]).some(c=>c.contract_type===v.contractType));
    }
    function applyFilters(){
      const v=valuesFor(view.tab),statusMatches=x=>!v.status||x.status===v.status;
      const people=employees.filter(x=>employeeMatches(x,v));
      const forEmployee=x=>employeeMatches(emp(x.employee_id),v);
      shownEmployees=people.filter(x=>(!['resumen','personas'].includes(view.tab)||statusMatches(x)&&F.inRange(x.hire_date,v)));
      const ids=new Set(shownEmployees.map(x=>x.id));
      shownAttendance=attendance.filter(x=>view.tab==='resumen'?ids.has(x.employee_id):forEmployee(x)&&(view.tab!=='asistencia'||statusMatches(x)&&F.inRange(x.work_date,v)));
      shownLeaves=leaves.filter(x=>view.tab==='resumen'?ids.has(x.employee_id):forEmployee(x)&&(view.tab!=='permisos'||statusMatches(x)&&(!v.type||x.leave_type===v.type)&&F.overlaps(x.start_date,x.end_date,v)));
      shownPayroll=payroll.filter(x=>view.tab==='resumen'?ids.has(x.employee_id):forEmployee(x)&&(view.tab!=='liquidaciones'||statusMatches(x)&&F.inRange(x.period,v,true)));
      shownContracts=contracts.filter(x=>view.tab==='resumen'?ids.has(x.employee_id):forEmployee(x)&&(view.tab!=='contratos'||(!v.contractType||x.contract_type===v.contractType)&&(!v.status||contractStatus(x)===v.status)&&(v.dateField==='start'?F.inRange(x.start_date,v):v.dateField==='end'?F.inRange(x.end_date,v):F.overlaps(x.start_date,x.end_date,v))));
      active=shownEmployees.filter(x=>x.status==='ACTIVO');
      uniqueToday=new Map(shownAttendance.filter(x=>x.work_date===today()).map(x=>[x.employee_id,x]));
      pct=percent([...uniqueToday.values()].filter(x=>x.status==='PRESENTE').length,uniqueToday.size);
      pendingLeaves=shownLeaves.filter(x=>x.status==='PENDIENTE');
      ending=shownContracts.filter(x=>contractStatus(x)==='ACTIVO'&&x.end_date&&x.end_date<=horizon).sort((a,b)=>a.end_date.localeCompare(b.end_date));
      departmentRows=[...new Set(shownEmployees.map(x=>(x.department||'Sin departamento').trim()))].map(name=>({name,total:active.filter(x=>(x.department||'Sin departamento').trim()===name).length})).sort((a,b)=>b.total-a.total);
      selected=shownEmployees.find(x=>x.id===view.selected)||active[0]||shownEmployees[0];view.selected=selected?.id||'';
    }
    const noMatch='Sin coincidencias en los registros cargados. Limpia o ajusta los filtros.';
    const staffRows=()=>{
      const rows=shownEmployees.map(x=>`<tr><td>${rowName(x)}</td><td>${safe(x.rut||'—')}</td><td>${safe(x.department||'—')}</td><td>${safe((currentContracts.get(x.id)||[]).map(c=>statusLabel(c.contract_type)).filter((t,i,a)=>a.indexOf(t)===i).join(', ')||'Sin contrato vigente')}</td><td>${date(x.hire_date)}</td><td>${badge(x.status)}</td><td>${toolActions(canManage,x)}</td></tr>`);
      return {filtered:shownEmployees,markup:table(['Colaborador','RUT','Departamento','Contrato vigente','Ingreso','Estado','Acción'],rows,noMatch)};
    };
    const attendanceTable=()=>table(['Colaborador','RUT','Fecha','Entrada','Salida','Estado'],shownAttendance.slice().sort((a,b)=>String(b.work_date||'').localeCompare(String(a.work_date||''))).map(x=>`<tr><td>${rowName(emp(x.employee_id))}</td><td>${safe(emp(x.employee_id).rut||'—')}</td><td>${date(x.work_date)}</td><td>${safe(x.check_in||'—')}</td><td>${safe(x.check_out||'—')}</td><td>${badge(x.status)}</td></tr>`),noMatch);
    const leaveTable=(limit=Infinity)=>table(['Colaborador','RUT','Solicitud','Desde / Hasta','Estado'],shownLeaves.slice().sort((a,b)=>String(b.start_date||'').localeCompare(String(a.start_date||''))).slice(0,limit).map(x=>`<tr><td>${rowName(emp(x.employee_id))}</td><td>${safe(emp(x.employee_id).rut||'—')}</td><td>${safe(statusLabel(x.leave_type))}</td><td>${date(x.start_date)} <span class="hr-muted">→</span> ${date(x.end_date)}</td><td>${badge(x.status)}</td></tr>`),noMatch);
    const payrollTable=()=>table(['Colaborador','RUT','Período','Monto estimado','Estado'],shownPayroll.slice().sort((a,b)=>String(b.period||'').localeCompare(String(a.period||''))).map(x=>`<tr><td>${rowName(emp(x.employee_id))}</td><td>${safe(emp(x.employee_id).rut||'—')}</td><td>${safe(x.period||'—')}</td><td><strong>${money(x.net_pay??((Number(x.base_salary)||0)+(Number(x.bonuses)||0)+(Number(x.allowances)||0)-(Number(x.deductions)||0)))}</strong></td><td>${badge(x.status)}</td></tr>`),noMatch);
    const contractTable=()=>table(['Colaborador','RUT','Tipo','Inicio','Fin','Sueldo','Vigencia'],shownContracts.map(x=>`<tr><td>${rowName(emp(x.employee_id))}</td><td>${safe(emp(x.employee_id).rut||'—')}</td><td>${safe(statusLabel(x.contract_type))}</td><td>${date(x.start_date)}</td><td>${x.end_date?date(x.end_date):'Sin término'}</td><td>${money(x.salary)}</td><td>${badge(contractStatus(x))}</td></tr>`),noMatch);
    const metrics = ()=>{
      const kpis=[
        ['Colaboradores activos',fmt(active.length),'users','blue','Personas activas registradas','personas'],
        ['Asistencia registrada hoy',percentText(pct),'calendar-check','green',`${fmt(uniqueToday.size)} registros de hoy`,'asistencia'],
        ['Vacaciones y permisos pendientes',fmt(pendingLeaves.length),'plane','orange','Por revisar','permisos'],
        ['Liquidaciones preliminares',fmt(shownPayroll.length),'receipt','purple','No certificadas para pago','liquidaciones']
      ];
      return `<div class="hr-kpi-grid">${kpis.map(([title,val,icon,tone,note,tab])=>`<button type="button" class="hr-kpi ${tone}" data-hr-tab="${tab}" aria-label="${safe(title)}: ${safe(val)}"><span class="hr-kpi-icon">${svg(icon)}</span><span class="hr-kpi-content"><small>${safe(title)}</small><strong>${safe(val)}</strong><em>${safe(note)}</em></span><span class="hr-kpi-corner">${svg('arrow')}</span></button>`).join('')}</div>`;
    };
    const chart=()=>{
      const top=departmentRows.slice(0,7),high=Math.max(1,...top.map(x=>x.total));
      return `<div class="hr-chart">${top.length?top.map((x,i)=>`<button type="button" class="hr-chart-item" data-hr-filterdept="${safe(x.name)}" title="Filtrar ${safe(x.name)}"><strong>${fmt(x.total)}</strong><span class="hr-chart-track"><span style="height:${Math.max(3,Math.round(x.total/high*100))}%" class="hr-chart-bar tone-${i%6}"></span></span><small>${safe(x.name)}</small></button>`).join(''):empty('Registra colaboradores para ver la distribución por departamento.')}</div>`;
    };
    const attendWidget=()=>{
      const counts=[['PRESENTE','Presentes','green'],['AUSENTE','Ausentes','red'],['PERMISO','En permiso','orange'],['LICENCIA','Licencia','blue'],['VACACIONES','Vacaciones','purple']];
      return `<div class="hr-ring-detail">${ring(pct,'green','De registros hoy')}<div class="hr-ring-legend">${counts.map(([status,label,tone])=>`<div><i class="dot ${tone}"></i><span>${label}</span><b>${fmt([...uniqueToday.values()].filter(x=>x.status===status).length)}</b></div>`).join('')}</div></div><div class="hr-inline-tip">${svg('clock')} El indicador utiliza únicamente los registros de hoy; no reemplaza una medición oficial de jornada.</div>`;
    };
    const personWidget=()=>selected?`<div class="hr-feature-person"><div class="hr-person-mast">${avatar(selected.full_name)}<div><strong>${safe(selected.full_name)}</strong><small>${safe(selected.position||'Cargo sin definir')}</small>${badge(selected.status)}</div></div><div class="hr-person-facts"><div><span>Departamento</span><b>${safe(selected.department||'—')}</b></div><div><span>Ingreso</span><b>${date(selected.hire_date)}</b></div><div><span>Correo</span><b>${safe(selected.email||'—')}</b></div></div><div class="hr-person-control"><label for="hrFeaturedPerson">Seleccionar colaborador</label><select id="hrFeaturedPerson" aria-label="Colaborador para ficha rápida">${shownEmployees.map(x=>`<option value="${safe(x.id)}"${x.id===selected.id?' selected':''}>${safe(x.full_name)}</option>`).join('')}</select></div>${canManage?`<button type="button" class="hr-btn outline wide" data-hr-edit="${safe(selected.id)}">${svg('user')} Editar ficha</button>`:''}</div>`:empty(noMatch);
    const departmentWidget=()=>`<div class="hr-departments">${departmentRows.length?departmentRows.slice(0,5).map((x,i)=>`<button type="button" data-hr-filterdept="${safe(x.name)}" class="hr-department"><span class="hr-dept-icon tone-${i%6}">${svg('building')}</span><strong>${safe(x.name)}</strong><small>${fmt(x.total)} activos</small></button>`).join(''):empty('Aún no se han definido departamentos.')}</div>`;
    const alerts=()=>{
      const a=[...(ending.length?[{text:`${fmt(ending.length)} contrato(s) próximos a vencer`,sub:'Durante los próximos 30 días',tab:'contratos',tone:'red'}]:[]),...(pendingLeaves.length?[{text:`${fmt(pendingLeaves.length)} solicitud(es) pendientes`,sub:'Vacaciones y permisos',tab:'permisos',tone:'orange'}]:[]),...(!uniqueToday.size?[{text:'Sin registros de asistencia hoy',sub:'Comprueba si corresponde registrar asistencia',tab:'asistencia',tone:'blue'}]:[])];
      return a.length?`<div class="hr-alert-list">${a.map(x=>`<button type="button" class="hr-alert" data-hr-tab="${x.tab}"><span class="hr-alert-dot ${x.tone}">${svg('bell')}</span><span><b>${safe(x.text)}</b><small>${safe(x.sub)}</small></span>${svg('arrow')}</button>`).join('')}</div>`:empty('Sin alertas derivadas de los registros disponibles.');
    };
    const dashboard=()=>{
      const waiting=shownPayroll.filter(x=>x.status==='BORRADOR'||x.status==='PENDIENTE').length;
      return `${metrics()}<div class="hr-dashboard-grid">
        ${section('Resumen de personal','chart',chart(),go('personas','Ver colaboradores'),'span-5')}
        ${section('Asistencia y turnos','calendar-check',attendWidget(),go('asistencia','Ver registros'),'span-4')}
        ${section('Ficha rápida','user',personWidget(),'','span-3')}
        ${section('Vacaciones y permisos','plane',leaveTable(5),go('permisos','Ver todas'),'span-6')}
        ${section('Liquidaciones preliminares','receipt',`<div class="hr-payroll-ring">${ring(percent(shownPayroll.length-waiting,shownPayroll.length),'blue','Sin pendientes')}<div class="hr-ring-legend"><div><i class="dot orange"></i><span>Borradores / pendientes</span><b>${fmt(waiting)}</b></div><div><i class="dot green"></i><span>Otros estados</span><b>${fmt(shownPayroll.length-waiting)}</b></div><small class="hr-warning-small">Montos preliminares: no incluyen cálculo previsional ni tributario automático.</small></div></div>`,go('liquidaciones','Ver detalle'),'span-3')}
        ${section('Contratos por vencer','file-signature',ending.length?`<div class="hr-tiny-list">${ending.slice(0,4).map(x=>`<div><span>${avatar(emp(x.employee_id).full_name)}<b>${safe(emp(x.employee_id).full_name)}</b></span><small>${date(x.end_date)}</small></div>`).join('')}</div>`:empty('No hay contratos por vencer en los próximos 30 días.'),go('contratos','Ver contratos'),'span-3')}
        ${section('Organización por departamento','building',departmentWidget(),go('personas','Explorar equipo'),'span-7')}
        ${section('Alertas de gestión','bell',alerts(),'','span-5')}
      </div>`;
    };
    const filterBar=()=>F.render({id:'hrRecordFilters',fields:filterFields(),values:valuesFor(view.tab),note:view.tab==='resumen'?'Filtra colaboradores y sus indicadores. Fechas: ingreso del colaborador.':view.tab==='permisos'?'El período incluye solicitudes que coinciden total o parcialmente con las fechas.':view.tab==='contratos'?'Vigencia incluye contratos sin término y coincidencias parciales del período.':'Los filtros se combinan sobre los registros cargados.'});
    const overviewContent = ()=>({
      personas:()=>section('Directorio de colaboradores','users',`<div id="hrPeopleResults">${staffRows().markup}</div><p class="hr-footnote" id="hrPeopleCount">${fmt(staffRows().filtered.length)} personas en la lista · Hasta 500 colaboradores cargados por empresa.</p>`,canManage?button('+ Nuevo colaborador','employee','primary'):'','hr-wide'),
      asistencia:()=>`${metrics()}${section('Registro de asistencia','calendar-check',`<div class="hr-detail-intro">${attendWidget()}</div>${attendanceTable()}`,canManage?button('+ Marcar asistencia','attendance','primary'):'','hr-wide')}`,
      permisos:()=>section('Vacaciones, licencias y permisos','plane',`<p class="hr-panel-sub">Solicitudes existentes y su estado. Para cambios de estado se requiere un flujo de aprobación transaccional en backend.</p>${leaveTable()}`,canManage?button('+ Nueva solicitud','leave','primary'):'','hr-wide'),
      liquidaciones:()=>section('Liquidaciones preliminares','receipt',`<div class="hr-warning">${svg('shield')} Estos registros son borradores. No calculan automáticamente AFP, salud, impuesto único, LRE ni Previred. Revisión obligatoria antes de pagos.</div>${payrollTable()}`,canManage?button('+ Crear borrador','payroll','primary'):'','hr-wide'),
      contratos:()=>section('Contratos de trabajo','file-signature',`${ending.length?`<div class="hr-warning">${svg('bell')} ${fmt(ending.length)} contrato(s) vencen durante los próximos 30 días.</div>`:''}${contractTable()}`,canManage?button('+ Nuevo contrato','contract','primary'):'','hr-wide')
    });
    function updateResults(){
      applyFilters();
      const results=root.querySelector('#hrFilteredResults');if(!results)return;
      results.innerHTML=view.tab==='resumen'?dashboard():overviewContent()[view.tab]();
      const counts=({resumen:[shownEmployees.length,employees.length,'colaboradores'],personas:[shownEmployees.length,employees.length,'colaboradores'],asistencia:[shownAttendance.length,attendance.length,'registros'],permisos:[shownLeaves.length,leaves.length,'solicitudes'],liquidaciones:[shownPayroll.length,payroll.length,'liquidaciones'],contratos:[shownContracts.length,contracts.length,'contratos']})[view.tab];
      F.feedback(root.querySelector('#hrRecordFilters'),{shown:counts[0],total:counts[1],noun:counts[2],error:F.rangeError(valuesFor(view.tab),view.tab==='liquidaciones')});
    }
    function display(){
      const activeTab=tabs.some(t=>t[0]===view.tab)?view.tab:'resumen';
      view.tab=activeTab;
      root.innerHTML=`<div class="hr-shell" id="hrShell"><div class="hr-hero"><div class="hr-hero-icon">${svg('users')}</div><div class="hr-hero-copy"><span class="hr-eyebrow">GESTIÓN DE PERSONAS · SIASCLOUD</span><h2>Recursos Humanos</h2><p>Tu equipo, su asistencia y los procesos laborales en una sola vista.</p></div><div class="hr-header-actions"><span class="hr-date">${svg('calendar-check')} ${date(today())}</span>${canManage?`<button type="button" class="hr-btn primary" data-hr-new="employee">${svg('plus')} Nuevo colaborador</button>`:''}<button type="button" class="hr-btn outline refresh" id="hrRefresh" aria-label="Actualizar RRHH">${svg('refresh')}</button></div></div>
       ${sidebarNavigation?'':`<nav class="hr-tabs" aria-label="Secciones de Recursos Humanos">${tabs.map(([key,label,icon])=>`<button type="button" data-hr-tab="${key}" class="hr-tab ${activeTab===key?'selected':''}" aria-current="${activeTab===key?'page':'false'}">${svg(icon)} ${safe(label)}</button>`).join('')}</nav>`}
       ${filterBar()}<div id="hrFilteredResults"></div><div class="hr-bottom-note">Datos de la empresa activa · Consulta de registros cargados: hasta 500 colaboradores, 500 contratos, 300 asistencias, 300 solicitudes y 500 liquidaciones.</div></div>`;
      root.querySelector('#hrShell')?.addEventListener('click',handleClick);
      root.querySelector('#hrShell')?.addEventListener('change',ev=>{if(ev.target.id==='hrFeaturedPerson'){view.selected=ev.target.value;updateResults();}});
      F.bind(root.querySelector('#hrRecordFilters'),valuesFor(activeTab),updateResults,activeTab==='contratos'?{dateField:'period'}:{});
      root.querySelector('#hrRefresh')?.addEventListener('click',()=>refresh());
      updateResults();
    }
    function form(name,record={}){
      const selectEmployee = ()=>`<label>Colaborador<select name="employee_id" required>${employees.map(x=>`<option value="${safe(x.id)}"${x.id===view.selected?' selected':''}>${safe(x.full_name)}</option>`).join('')}</select></label>`;
      const f={
        employee:()=>`${label('Nombre completo','full_name',record.full_name,'text','required maxlength="180"')}${label('RUT','rut',record.rut,'text','required')}${label('Correo','email',record.email,'email')}${label('Teléfono','phone',record.phone)}<div class="form-grid">${label('Cargo','position',record.position)}${label('Departamento','department',record.department)}${label('Ingreso','hire_date',record.hire_date||today(),'date','required')}${label('Sueldo base CLP','base_salary',record.base_salary??0,'number','min="0" step="1" required')}</div>${fieldSelect('Estado','status',['ACTIVO','SUSPENDIDO','EGRESADO'],record.status||'ACTIVO')}${record.id?`<input type="hidden" name="id" value="${safe(record.id)}">`:''}`,
        contract:()=>`${selectEmployee()}<div class="form-grid">${fieldSelect('Tipo','contract_type',['INDEFINIDO','PLAZO_FIJO','HONORARIOS','OTRO'],'INDEFINIDO')}${label('Inicio','start_date',today(),'date','required')}${label('Fecha de término (opcional)','end_date','','date')}${label('Jornada semanal (horas)','weekly_hours',44,'number','min="0" max="168" step="0.5"')}${label('Sueldo pactado CLP','salary',0,'number','min="0" required')}</div>`,
        attendance:()=>`${selectEmployee()}<div class="form-grid">${label('Fecha','work_date',today(),'date','required')}${fieldSelect('Estado','status',['PRESENTE','AUSENTE','PERMISO','LICENCIA','VACACIONES'],'PRESENTE')}${label('Entrada','check_in','','time')}${label('Salida','check_out','','time')}</div><div class="section-note">Si ya existe asistencia de ese colaborador y día, se actualizará el registro.</div>`,
        leave:()=>`${selectEmployee()}<div class="form-grid">${fieldSelect('Tipo','leave_type',['VACACIONES','LICENCIA','PERMISO','OTRO'],'VACACIONES')}${fieldSelect('Estado','status',['PENDIENTE','APROBADO','RECHAZADO'],'PENDIENTE')}${label('Desde','start_date',today(),'date','required')}${label('Hasta','end_date',today(),'date','required')}</div>`,
        payroll:()=>`${selectEmployee()}<div class="form-grid">${label('Período','period',month(),'month','required')}${label('Sueldo base CLP','base_salary',byId.get(view.selected)?.base_salary||0,'number','min="0" required')}${label('Bonos','bonuses',0,'number','min="0"')}${label('Asignaciones','allowances',0,'number','min="0"')}${label('Descuentos','deductions',0,'number','min="0"')}</div><div class="section-note">Borrador manual. No equivale a liquidación legal ni certificación de cotizaciones.</div>`
      };
      return f[name]?.();
    }
    function showForm(name,record){
      if(!canManage)return;
      if(name!=='employee'&&!employees.length){toast('Primero debes registrar un colaborador.',true);return;}
      const title=({employee:record?.id?'Editar colaborador':'Nuevo colaborador',contract:'Nuevo contrato',attendance:'Registro de asistencia',leave:'Vacaciones y permisos',payroll:'Liquidación preliminar'})[name];
      if(!title)return;
      modal(title,form(name,record),async fd=>{
        const p=Object.fromEntries(fd.entries());
        if((name==='leave'||name==='contract')&&p.end_date&&p.start_date&&p.end_date<p.start_date)throw new Error('La fecha de término no puede ser anterior a la fecha de inicio.');
        if(name==='payroll'&&Number(p.deductions)>Number(p.base_salary)+Number(p.bonuses)+Number(p.allowances))throw new Error('Los descuentos superan los haberes del período.');
        await call('hr.'+name+'.save',p);
        // The host modal's own submit flow closes and invokes its refresh.
        return {toast:record?.id?'Colaborador actualizado correctamente':'Información registrada correctamente'};
      });
    }
    function selectSection(section){
      if(!tabs.some(tab=>tab[0]===section))return;
      if(sidebarNavigation){ctx.navigate(section);return;}
      view.tab=section;display();
    }
    function handleClick(ev){
      const btn=ev.target.closest('button');if(!btn||!root.contains(btn))return;
      if(btn.hasAttribute('data-hr-tab')){selectSection(btn.dataset.hrTab);return;}
      if(btn.hasAttribute('data-hr-filterdept')){valuesFor('personas').department=btn.dataset.hrFilterdept;selectSection('personas');return;}
      if(btn.hasAttribute('data-hr-new')){showForm(btn.dataset.hrNew);return;}
      if(btn.hasAttribute('data-hr-edit')){const x=byId.get(btn.dataset.hrEdit);if(x)showForm('employee',x);}
    }
    display();
  }
  window.SiasFinanceHr.renderHr=renderHr;
  window.SiasFinanceHr.restoreClassicHr=()=>{window.SiasFinanceHr.renderHr=oldRenderer;};
})();
