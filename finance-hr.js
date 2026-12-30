/* SiasCloud 3.3.0 | Recursos Humanos y Bancos; usa sesión del ERP. */
(() => {
  'use strict';
  const fmtMoney = (v,currency='CLP') => new Intl.NumberFormat('es-CL',{style:'currency',currency:['CLP','USD','EUR'].includes(currency)?currency:'CLP',maximumFractionDigits:currency==='CLP'?0:2}).format(Number(v)||0);
  const day = () => new Date().toISOString().slice(0,10);
  const month = () => day().slice(0,7);
  const params = fd => Object.fromEntries(fd.entries());
  const str = (e,v) => e(v ?? '');
  const field = (e,label,key,value='',kind='text',attrs='')=>`<label>${e(label)}<input name="${key}" type="${kind}" value="${str(e,value)}" ${attrs}></label>`;
  const sel = (e,label,key,values,current='')=>`<label>${e(label)}<select name="${key}">${values.map(v=>`<option value="${e(v)}" ${v===current?'selected':''}>${e(v.replaceAll('_',' '))}</option>`).join('')}</select></label>`;
  const option = (e,rows,current='')=>rows.map(r=>`<option value="${e(r.id)}" ${r.id===current?'selected':''}>${e(r.full_name||r.account_name||r.bank_name||r.id)}</option>`).join('');
  const table=(heads,rows)=>`<div class="table-wrap"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${heads.length}" class="muted">Sin registros</td></tr>`}</tbody></table></div>`;
  const blank=(e,html)=>`<div class="card"><div class="section-note">${e(html)}</div></div>`;

  function bankRutValue(value){
    const raw=String(value??'').trim();
    if(!raw)throw new Error('Ingresa el RUT del titular de la cuenta bancaria.');
    const m=raw.toUpperCase().replace(/[.\s]/g,'').match(/^(\d{1,8})-?([0-9K])$/);
    if(!m||Number(m[1])<=0)throw new Error('El RUT del titular no es válido.');
    let sum=0,factor=2;
    for(const digit of [...m[1]].reverse()){sum+=Number(digit)*factor;factor=factor===7?2:factor+1;}
    const check=11-sum%11,expected=check===11?'0':check===10?'K':String(check);
    if(m[2]!==expected)throw new Error('El dígito verificador del RUT del titular no es válido.');
    return `${m[1]}-${m[2]}`;
  }
  function bankRutLabel(value){
    const raw=String(value??'').trim(),m=raw.toUpperCase().replace(/[.\s]/g,'').match(/^(\d{1,8})-?([0-9K])$/);
    return m?`${m[1].replace(/\B(?=(\d{3})+(?!\d))/g,'.')}-${m[2]}`:raw;
  }

  async function hr(ctx){
    const {call,esc:e,can,modal,toast,setBusy,refresh}=ctx;
    const d=await call('hr.summary');const employees=d.employees||[],contracts=d.contracts||[],attendance=d.attendance||[],leaves=d.leaves||[],payroll=d.payroll||[];
    const byEmployee=id=>employees.find(x=>x.id===id)?.full_name||'Trabajador no disponible';
    const canManage=can('HR_MANAGE');
    const action=(id,label)=>canManage?`<button class="btn secondary small" data-hr="${id}">${label}</button>`:'';
    document.querySelector('#content').innerHTML=`
    <div class="grid kpis"><div class="card kpi"><span>Trabajadores activos</span><strong>${employees.filter(x=>x.status==='ACTIVO').length}</strong></div><div class="card kpi"><span>Contratos</span><strong>${contracts.length}</strong></div><div class="card kpi"><span>Permisos pendientes</span><strong>${leaves.filter(x=>x.status==='PENDIENTE').length}</strong></div><div class="card kpi"><span>Liquidaciones preliminares</span><strong>${payroll.length}</strong></div></div>
    <div class="card mt"><div class="toolbar"><h2>Trabajadores</h2>${action('employee','+ Trabajador')}</div>${table(['Trabajador','RUT','Cargo','Ingreso','Sueldo base','Estado',''],employees.map(x=>`<tr><td><strong>${e(x.full_name)}</strong></td><td>${e(x.rut)}</td><td>${e(x.position||'—')}</td><td>${e(x.hire_date)}</td><td>${fmtMoney(x.base_salary)}</td><td>${e(x.status)}</td><td>${canManage?`<button class="btn secondary small" data-hr-edit="${e(x.id)}">Editar</button>`:''}</td></tr>`))}</div>
    <div class="two-col mt"><div class="card"><div class="toolbar"><h2>Contratos</h2>${action('contract','+ Contrato')}</div>${table(['Trabajador','Tipo','Desde','Remuneración'],contracts.map(x=>`<tr><td>${e(byEmployee(x.employee_id))}</td><td>${e(x.contract_type)}</td><td>${e(x.start_date)}</td><td>${fmtMoney(x.salary)}</td></tr>`))}</div>
    <div class="card"><div class="toolbar"><h2>Asistencia</h2>${action('attendance','+ Registro')}</div>${table(['Trabajador','Fecha','Entrada / Salida','Estado'],attendance.slice(0,80).map(x=>`<tr><td>${e(byEmployee(x.employee_id))}</td><td>${e(x.work_date)}</td><td>${e(x.check_in||'—')} / ${e(x.check_out||'—')}</td><td>${e(x.status)}</td></tr>`))}</div></div>
    <div class="two-col mt"><div class="card"><div class="toolbar"><h2>Vacaciones y permisos</h2>${action('leave','+ Solicitud')}</div>${table(['Trabajador','Tipo','Fechas','Estado'],leaves.map(x=>`<tr><td>${e(byEmployee(x.employee_id))}</td><td>${e(x.leave_type)}</td><td>${e(x.start_date)} / ${e(x.end_date)}</td><td>${e(x.status)}</td></tr>`))}</div>
    <div class="card"><div class="toolbar"><h2>Remuneraciones</h2>${action('payroll','+ Liquidación')}</div><div class="section-note">Borradores de haberes y descuentos manuales. Aún no calcula AFP, salud, impuesto único, LRE ni Previred.</div>${table(['Trabajador','Período','Líquido estimado','Estado'],payroll.map(x=>`<tr><td>${e(byEmployee(x.employee_id))}</td><td>${e(x.period)}</td><td>${fmtMoney(x.net_pay)}</td><td>${e(x.status)}</td></tr>`))}</div></div>`;
    if(!canManage)return;
    const employeeSelect=()=>`<label>Trabajador<select name="employee_id" required>${option(e,employees)}</select></label>`;
    const forms={
      employee:x=>`${field(e,'Nombre completo','full_name',x?.full_name,'text','required')}${field(e,'RUT','rut',x?.rut,'text','required')}${field(e,'Correo','email',x?.email,'email')}${field(e,'Teléfono','phone',x?.phone)}<div class="form-grid">${field(e,'Cargo','position',x?.position)}${field(e,'Departamento','department',x?.department)}${field(e,'Ingreso','hire_date',x?.hire_date||day(),'date','required')}${field(e,'Sueldo base CLP','base_salary',x?.base_salary||0,'number','min="0" step="1" required')}</div>${sel(e,'Estado','status',['ACTIVO','SUSPENDIDO','EGRESADO'],x?.status||'ACTIVO')}${x?.id?`<input name="id" type="hidden" value="${e(x.id)}">`:''}`,
      contract:()=>`${employeeSelect()}<div class="form-grid">${sel(e,'Tipo','contract_type',['INDEFINIDO','PLAZO_FIJO','HONORARIOS','OTRO'])}${field(e,'Fecha de inicio','start_date',day(),'date','required')}${field(e,'Fecha fin','end_date','','date')}${field(e,'Horas semanales','weekly_hours',44,'number','min="0" max="168" step="0.5"')}${field(e,'Sueldo','salary',0,'number','min="0" required')}</div>`,
      attendance:()=>`${employeeSelect()}<div class="form-grid">${field(e,'Fecha','work_date',day(),'date','required')}${sel(e,'Estado','status',['PRESENTE','AUSENTE','PERMISO','LICENCIA','VACACIONES'])}${field(e,'Entrada','check_in','','time')}${field(e,'Salida','check_out','','time')}</div>`,
      leave:()=>`${employeeSelect()}<div class="form-grid">${sel(e,'Tipo','leave_type',['VACACIONES','LICENCIA','PERMISO','OTRO'])}${sel(e,'Estado','status',['PENDIENTE','APROBADO','RECHAZADO'])}${field(e,'Desde','start_date',day(),'date','required')}${field(e,'Hasta','end_date',day(),'date','required')}</div>`,
      payroll:()=>`${employeeSelect()}<div class="form-grid">${field(e,'Período','period',month(),'month','required')}${field(e,'Sueldo base','base_salary',0,'number','min="0" required')}${field(e,'Bonos','bonuses',0,'number','min="0"')}${field(e,'Asignaciones','allowances',0,'number','min="0"')}${field(e,'Descuentos','deductions',0,'number','min="0"')}</div><div class="section-note">Liquidación preliminar. Requiere revisión legal y previsional antes de entregar al trabajador.</div>`
    };
    const show=(key,x)=>{if(key!=='employee'&&!employees.length){toast('Primero registra un trabajador.',true);return;}
      modal(({employee:'Trabajador',contract:'Contrato',attendance:'Asistencia',leave:'Vacaciones y permisos',payroll:'Liquidación preliminar'})[key],forms[key](x),async fd=>{await call('hr.'+key+'.save',params(fd));return {toast:'Información registrada'};});
    };
    document.querySelectorAll('[data-hr]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.hr)));
    document.querySelectorAll('[data-hr-edit]').forEach(b=>b.addEventListener('click',()=>show('employee',employees.find(x=>x.id===b.dataset.hrEdit))));
  }

  // Parser de cartolas: importes CLP con miles, decimales, signo y paréntesis.
  function parseBankAmount(value){
    let raw=String(value??'').trim().replace(/\s|\$|CLP|USD|EUR/gi,'');
    const neg=raw.startsWith('(')&&raw.endsWith(')');if(neg)raw=raw.slice(1,-1);
    if(!/^[+-]?[0-9.,]+$/.test(raw))throw new Error(`Monto inválido: ${value}`);
    let sign='';if(/^[+-]/.test(raw)){sign=raw[0];raw=raw.slice(1);}
    const comma=raw.lastIndexOf(','),dot=raw.lastIndexOf('.'),last=Math.max(comma,dot);
    if(last>=0){
      const mark=raw[last],dec=raw.length-last-1,group=raw.slice(0,last);
      const decimal=dec===1||dec===2||(dec!==3&&last!==0);
      if(decimal){raw=group.replace(/[.,]/g,'')+'.'+raw.slice(last+1);}
      else raw=raw.replace(/[.,]/g,'');
    }
    const amount=Number(sign+raw)*(neg?-1:1);
    if(!Number.isFinite(amount)||amount===0||Math.abs(amount)>999999999999)throw new Error(`Monto inválido: ${value}`);
    return Math.round(amount*100)/100;
  }
  async function stableStatementKey(value){
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return 'C7-'+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,48);
  }
  async function parseCSV(content){
    const sample=content.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0],delim=sample.includes(';')?';':',';
    const out=[],row=[];let cell='',quoted=false;
    for(let i=0;i<content.length;i++){
      const c=content[i];if(c==='"'){if(quoted&&content[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
      else if(c===delim&&!quoted){row.push(cell.trim());cell='';}
      else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&content[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))out.push(row.splice(0));cell='';}
      else cell+=c;
    }
    if(quoted)throw new Error('Cartola CSV con comillas sin cerrar.');
    row.push(cell.trim());if(row.some(Boolean))out.push(row);
    if(out.length<2)throw new Error('Cartola sin filas');
    const normal=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^\uFEFF/,'').trim();
    const heads=out.shift().map(normal),lookup=names=>heads.findIndex(h=>names.includes(h));
    const dateAt=lookup(['fecha','date','movement_date']),amountAt=lookup(['monto','importe','amount']),descAt=lookup(['descripcion','description','detalle','glosa']),refAt=lookup(['referencia','reference','numero','nro']);
    if([dateAt,amountAt,descAt].some(x=>x<0))throw new Error('Encabezados requeridos: fecha, monto, descripcion (referencia opcional).');
    const repeated=new Map(),rows=[];
    for(const r of out){
      const rawDate=String(r[dateAt]||'').trim();let fecha=rawDate;
      if(/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(fecha)){const [d,m,y]=fecha.split(/[-/]/);fecha=`${y}-${m}-${d}`;}
      const amount=parseBankAmount(r[amountAt]),description=String(r[descAt]||'').trim(),reference=refAt>=0?String(r[refAt]||'').trim():'';
      if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!description)throw new Error('Fecha o descripción inválida en cartola.');
      const identity=`${fecha}|${amount.toFixed(2)}|${normal(description)}|${normal(reference)}`;
      const occurrence=(repeated.get(identity)||0)+1;repeated.set(identity,occurrence);
      rows.push({movement_date:fecha,amount,description,reference,external_key:await stableStatementKey(`${identity}|${occurrence}`)});
    }
    return rows;
  }

  async function banks(ctx){
    const {call,esc:e,can,modal,toast,setBusy,refresh}=ctx;
    const d=await call('bank.summary'),accounts=d.accounts||[],movements=d.movements||[],payables=d.payables||[],statements=d.statements||[],canManage=can('BANK_MANAGE');
    const accountName=id=>accounts.find(x=>x.id===id)?.account_name||'Cuenta no encontrada';
    const accountCurrency=id=>accounts.find(x=>x.id===id)?.currency||'CLP';
    const linkedMovements=new Set(statements.filter(x=>x.matched_movement_id).map(x=>x.matched_movement_id));
    const action=(id,label)=>canManage?`<button class="btn secondary small" data-bank="${id}">${label}</button>`:'';
    document.querySelector('#content').innerHTML=`
    <div class="grid kpis"><div class="card kpi"><span>Cuentas</span><strong>${accounts.length}</strong></div><div class="card kpi"><span>Movimientos registrados</span><strong>${movements.length}</strong></div><div class="card kpi"><span>Movimientos conciliados</span><strong>${movements.filter(x=>x.reconciled).length}</strong></div><div class="card kpi"><span>Cartolas pendientes</span><strong>${statements.filter(x=>x.status==='PENDIENTE').length}</strong></div><div class="card kpi"><span>Obligaciones pendientes</span><strong>${payables.filter(x=>x.status==='PENDIENTE').length}</strong></div></div>
    <div class="card mt"><div class="toolbar"><h2>Cuentas bancarias</h2>${action('account','+ Cuenta')}</div>${table(['Banco','Cuenta','Número','RUT del titular','Saldo registrado','Estado',''],accounts.map(x=>`<tr><td>${e(x.bank_name)}</td><td><strong>${e(x.account_name)}</strong></td><td>${e(x.account_number)}</td><td>${e(bankRutLabel(x.holder_rut)||'—')}</td><td>${fmtMoney(x.ledger_balance,x.currency)}</td><td>${x.active?'ACTIVA':'INACTIVA'}</td><td>${canManage?`<button class="btn secondary small" data-bank-account="${e(x.id)}">Editar</button>`:''}</td></tr>`))}<div class="section-note">El saldo mostrado es contable y debe contrastarse con el banco. La vista inicial se limita a 1.000 movimientos.</div></div>
    <div class="card mt"><div class="toolbar"><h2>Movimientos y conciliación</h2><div class="toolbar">${action('movement','+ Movimiento')}${canManage?'<button class="btn secondary small" id="bankImport">Importar cartola CSV</button><input id="bankImportFile" type="file" accept=".csv,text/csv" hidden>':''}</div></div>
    ${table(['Fecha','Cuenta','Descripción','Referencia','Monto','Conciliación'],movements.map(x=>`<tr><td>${e(x.movement_date)}</td><td>${e(accountName(x.account_id))}</td><td>${e(x.description)}</td><td>${e(x.reference||'—')}</td><td>${fmtMoney(x.amount)}</td><td>${linkedMovements.has(x.id)?'Conciliado con cartola':canManage?`<button class="btn ${x.reconciled?'secondary':'primary'} small" data-reconcile="${e(x.id)}" data-value="${x.reconciled?'0':'1'}">${x.reconciled?'Conciliado':'Conciliar'}</button>`:x.reconciled?'Sí':'No'}</td></tr>`))}</div>
    <div class="card mt"><div class="toolbar"><h2>Cartola bancaria · conciliación controlada</h2><span class="muted">Una importación no duplica movimientos ni modifica el saldo contable.</span></div>
    ${table(['Fecha','Cuenta','Descripción','Referencia','Importe','Estado','Acciones'],statements.map(x=>`<tr><td>${e(x.movement_date)}</td><td>${e(accountName(x.account_id))}</td><td>${e(x.description)}</td><td>${e(x.reference||'—')}</td><td>${fmtMoney(x.amount,accountCurrency(x.account_id))}</td><td>${e(x.status)}</td><td>${x.status==='PENDIENTE'&&canManage?`<button class="btn secondary small" data-statement-match="${e(x.id)}">Vincular</button> <button class="btn primary small" data-statement-post="${e(x.id)}">Registrar</button>`:e(x.matched_movement_id||'—')}</td></tr>`))}</div>
    <div class="card mt"><div class="toolbar"><h2>Cuentas por pagar</h2>${action('payable','+ Obligación')}</div>${table(['Beneficiario','Referencia','Vencimiento','Monto','Estado'],payables.map(x=>`<tr><td>${e(x.beneficiary)}</td><td>${e(x.reference||'—')}</td><td>${e(x.due_date)}</td><td>${fmtMoney(x.amount,x.currency||'CLP')}</td><td>${e(x.status)}</td></tr>`))}</div>`;
    if(!canManage)return;
    const accountSelect=()=>`<label>Cuenta<select name="account_id" required>${option(e,accounts)}</select></label>`;
    const forms={account:(x={})=>`${field(e,'Banco','bank_name',x.bank_name,'text','required')}${field(e,'Nombre de cuenta','account_name',x.account_name,'text','required')}${field(e,'RUT del titular','holder_rut',bankRutLabel(x.holder_rut),'text','required maxlength="20" placeholder="12.345.678-5" autocomplete="off"')}${field(e,'Número de cuenta','account_number',x.account_number,'text','required')}<div class="form-grid">${sel(e,'Tipo','account_type',['CORRIENTE','VISTA','AHORRO','OTRO'],x.account_type||'CORRIENTE')}${sel(e,'Moneda','currency',['CLP','USD','EUR'],x.currency||'CLP')}${field(e,'Saldo inicial','opening_balance',x.opening_balance??0,'number','step="0.01" required')}</div>${x.id?`<input name="id" type="hidden" value="${e(x.id)}">`:''}`,
      movement:()=>`${accountSelect()}${field(e,'Fecha','movement_date',day(),'date','required')}${field(e,'Monto (+ ingreso, - egreso)','amount',0,'number','step="0.01" required')}${field(e,'Descripción','description','','text','required')}${field(e,'Referencia','reference')}`,
      payable:()=>`${field(e,'Beneficiario','beneficiary','','text','required')}${field(e,'Referencia','reference')}${field(e,'Vencimiento','due_date',day(),'date','required')}${field(e,'Monto','amount',0,'number','min="0.01" step="0.01" required')}${sel(e,'Moneda','currency',['CLP','USD','EUR'])}${sel(e,'Estado','status',['PENDIENTE','PAGADO','CANCELADO'])}`};
    const show=(key,x={})=>{
      if(key==='movement'&&!accounts.length){toast('Primero registra una cuenta bancaria.',true);return;}
      const title=key==='account'&&x.id?'Editar cuenta bancaria':({account:'Cuenta bancaria',movement:'Movimiento bancario',payable:'Cuenta por pagar'})[key];
      modal(title,forms[key](x),async fd=>{
        const payload=params(fd);
        if(key==='account'){payload.holder_rut=bankRutValue(payload.holder_rut);if(x.id)payload.active=x.active!==false;}
        await call('bank.'+key+'.save',payload);return {toast:x.id?'Cuenta actualizada':'Información registrada'};
      });
    };
    document.querySelectorAll('[data-bank]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.bank)));
    document.querySelectorAll('[data-bank-account]').forEach(b=>b.addEventListener('click',()=>show('account',accounts.find(x=>x.id===b.dataset.bankAccount))));
    document.querySelectorAll('[data-reconcile]').forEach(b=>b.addEventListener('click',async()=>{
      setBusy(b,true,'Actualizando');try{await call('bank.movement.reconcile',{id:b.dataset.reconcile,reconciled:b.dataset.value==='1'});await refresh();}catch(err){toast(err.message||'No fue posible conciliar',true);}finally{if(b.isConnected)setBusy(b,false);}
    }));
    document.querySelectorAll('[data-statement-match]').forEach(b=>b.addEventListener('click',()=>{
      const row=statements.find(x=>x.id===b.dataset.statementMatch);
      const eligible=movements.filter(x=>x.account_id===row.account_id&&!x.reconciled&&Number(x.amount)===Number(row.amount));
      if(!eligible.length){toast('No hay movimientos contables disponibles por el mismo monto. Puedes registrar este movimiento desde la cartola.',true);return;}
      const choose=`<div class="section-note">Vincula la operación bancaria a un asiento existente sin crear otro movimiento.</div><label>Movimiento contable<select name="movement_id" required>${eligible.map(x=>`<option value="${e(x.id)}">${e(x.movement_date)} · ${e(x.description)} · ${fmtMoney(x.amount,accountCurrency(x.account_id))}</option>`).join('')}</select></label>`;
      modal('Vincular cartola con libro',choose,async fd=>{await call('bank.statement.match',{id:row.id,movement_id:fd.get('movement_id')});return {toast:'Movimiento vinculado y conciliado'};},'Vincular');
    }));
    document.querySelectorAll('[data-statement-post]').forEach(b=>b.addEventListener('click',()=>{
      const row=statements.find(x=>x.id===b.dataset.statementPost);
      const html=`<div class="section-note warn">Esta acción creará un solo movimiento contable con origen CARTOLA por ${fmtMoney(row.amount,accountCurrency(row.account_id))}. Verifica que no exista ya en el libro antes de confirmar.</div><p>${e(row.movement_date)} · ${e(row.description)}</p>`;
      modal('Registrar movimiento de cartola',html,async()=>{await call('bank.statement.post',{id:row.id});return {toast:'Movimiento registrado y conciliado sin duplicados'};},'Registrar');
    }));
    document.querySelector('#bankImport')?.addEventListener('click',()=>{
      if(!accounts.length){toast('Primero registra una cuenta bancaria.',true);return;}const select=`<label>Cuenta destino<select name="account_id">${option(e,accounts)}</select></label><label>Cartola CSV<input name="file" type="file" accept=".csv,text/csv" required></label><div class="section-note">Columnas: fecha, monto, descripción y referencia opcional. La cartola se guarda por separado: utiliza Vincular o Registrar para conciliar sin duplicar saldos.</div>`;
      modal('Importar cartola',select,async fd=>{const file=fd.get('file');if(!(file instanceof File)||file.size>2*1024*1024)throw new Error('La cartola debe pesar menos de 2 MB.');const rows=await parseCSV(await file.text());if(rows.length>500)throw new Error('Máximo 500 movimientos por carga.');const r=await call('bank.statement.import',{account_id:fd.get('account_id'),rows});return {toast:`Filas nuevas: ${r.inserted}; existentes: ${r.duplicates}. Revisa su conciliación.`};},'Importar');
    });
  }
  window.SiasFinanceHr={renderHr:hr,renderBanks:banks};
})();
