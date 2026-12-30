/* SiasCloud C30 R12 — Español visual (es-CL).
   SOLO etiquetas: jamás modifica códigos de permisos, estados, rutas, IDs ni datos enviados al servidor. */
(() => {
  'use strict';
  const MODULOS = Object.freeze({
    DASHBOARD:'Panel de control', COMPANIES:'Empresas',COMPANY:'Empresas',USERS:'Usuarios',USER:'Usuarios',
    SECURITY:'Seguridad y permisos',MODULES:'Módulos',SETTINGS:'Configuración',SECRETS:'Credenciales protegidas',
    AUDIT:'Auditoría',NOTIFICATIONS:'Notificaciones',SII:'Documentos tributarios',PRODUCTS:'Productos',
    INVENTORY:'Inventario',CUSTOMERS:'Clientes',SUPPLIERS:'Proveedores',SALES:'Ventas',PURCHASES:'Compras',
    PURCHASE:'Compras',WHOLESALE:'Ventas mayoristas',REPORTS:'Reportes y análisis',BILLING:'Facturación',
    POS:'Punto de venta',CREDIT:'Créditos',IMPORT:'Importaciones',IMPORTS:'Importaciones',
    HR:'Recursos Humanos',BANKS:'Bancos y tesorería',DOCUMENTS:'Documentos',
    STAFF:'Personal',SYSTEM:'Sistema',CASH:'Caja',STORE:'Tienda pública',CONNECTIONS:'Conexiones'
  });
  const PERMISOS=Object.freeze({
    DASHBOARD_VIEW:'Ver panel de control',COMPANY_VIEW:'Consultar empresas',COMPANY_MANAGE:'Administrar empresas',
    USER_VIEW:'Consultar usuarios',USER_MANAGE:'Administrar usuarios',ROLE_VIEW:'Consultar roles y permisos',
    ROLE_MANAGE:'Administrar roles y permisos',MODULE_MANAGE:'Administrar módulos del sistema',
    SETTINGS_VIEW:'Consultar configuración',SETTINGS_MANAGE:'Modificar configuración',
    SECRETS_MANAGE:'Administrar credenciales protegidas',AUDIT_VIEW:'Consultar auditoría',
    NOTIFICATION_VIEW:'Consultar notificaciones',SII_VIEW:'Consultar gestión tributaria',
    SII_MANAGE:'Administrar gestión tributaria',PRODUCT_VIEW:'Consultar productos',PRODUCT_MANAGE:'Administrar productos',
    INVENTORY_VIEW:'Consultar inventario',INVENTORY_MANAGE:'Administrar inventario',
    CUSTOMER_VIEW:'Consultar clientes',CUSTOMER_MANAGE:'Administrar clientes',
    SUPPLIER_VIEW:'Consultar proveedores',SUPPLIER_MANAGE:'Administrar proveedores',
    SALES_VIEW:'Consultar ventas',SALES_MANAGE:'Administrar ventas',PURCHASE_VIEW:'Consultar compras',
    PURCHASE_MANAGE:'Administrar compras',WHOLESALE_VIEW:'Consultar mayoristas',
    WHOLESALE_MANAGE:'Administrar mayoristas',REPORT_VIEW:'Consultar reportes y libros',
    BILLING_VIEW:'Consultar documentos tributarios',BILLING_MANAGE:'Administrar facturación y configuración tributaria',
    BILLING_ISSUE:'Emitir facturas y boletas',BILLING_CREDIT_NOTE:'Emitir notas de crédito de ventas POS',
    POS_VIEW:'Consultar punto de venta y cajas',POS_MANAGE:'Operar punto de venta y cajas',
    CREDIT_VIEW:'Consultar créditos de clientes',CREDIT_MANAGE:'Aplicar y administrar créditos',
    DOCUMENT_OVERRIDE:'Autorizar modificaciones excepcionales de documentos',
    RCV_MANAGE:'Importar registro de compras y ventas',
    IMPORT_VIEW:'Consultar importaciones',IMPORT_MANAGE:'Importar datos masivos',
    HR_VIEW:'Consultar recursos humanos',HR_MANAGE:'Administrar recursos humanos',
    BANK_VIEW:'Consultar bancos y tesorería',BANK_MANAGE:'Administrar bancos y tesorería'
  });
  const ROLES=Object.freeze({ADMIN:'Administrador',AUDITOR:'Auditor',SUPERADMIN:'Superadministrador',
    CASHIER:'Cajero',SELLER:'Vendedor',PACKER:'Embalador',PREPARER:'Preparador',
    WAREHOUSE_MANAGER:'Jefe de bodega',WAREHOUSE_SUPERVISOR:'Supervisor de bodega',
    INVENTORY_ANALYST:'Analista de inventario',ACCOUNTING_ANALYST:'Analista contable',ADMIN_MANAGER:'Jefe administrador'});
  const ESTADOS=Object.freeze({
    OPEN:'Abierta',CLOSED:'Cerrada',DRAFT:'Borrador',POSTED:'Confirmado',VOID:'Anulado',
    PENDING:'Pendiente',PARTIAL:'Parcial',PAID:'Pagado',UNPAID:'Sin pagar',
    ACTIVE:'Activo',INACTIVE:'Inactivo',ACTIVATED:'Activado',DISABLED:'Desactivado',
    APPROVED:'Aprobado',REJECTED:'Rechazado',CANCELED:'Cancelado',CANCELLED:'Cancelado',
    CONFIRMED:'Confirmado',COMPLETED:'Completado',COMPLETE:'Completado',
    PROCESSING:'En proceso',READY:'Listo',SHIPPED:'Enviado',DELIVERED:'Entregado',
    IN_PROGRESS:'En proceso',NEW:'Nuevo',CREATED:'Creado',SUCCESS:'Completado',
    ERROR:'Error',FAILED:'Fallido',WARNING:'Advertencia',WARN:'Advertencia',INFO:'Información',
    CRITICAL:'Crítico',CUSTOM:'Personalizado',ROLE:'Heredado del rol',
    PRODUCTION:'Producción',PRODUCCION:'Producción',TEST:'Pruebas',PRUEBA:'Pruebas',
    CERTIFICATION:'Certificación',CERTIFICACION:'Certificación',
    CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencia',CLIENT_CREDIT:'Crédito de cliente',
    SALE:'Venta',WHOLESALE:'Venta mayorista',PURCHASE:'Compra',DELIVERY:'Guía de despacho',
    RECEIPT:'Ingreso de mercadería',ISSUE:'Salida de inventario',QUOTE:'Cotización',ORDER:'Pedido',
    REQUEST:'Solicitud',TRANSFERENCIA:'Transferencia',POS:'Punto de venta'
  });
  const ACCIONES=Object.freeze({
    LOGIN:'Inicio de sesión',LOGOUT:'Cierre de sesión',CREATE:'Creación',UPDATE:'Modificación',
    DELETE:'Eliminación',SAVE:'Guardado',EDIT:'Edición',VIEW:'Consulta',READ:'Lectura',
    EXPORT:'Exportación',IMPORT:'Importación',PRINT:'Impresión',ISSUE:'Emisión',
    CANCEL:'Cancelación',VOID:'Anulación',OPEN:'Apertura',CLOSE:'Cierre',
    APPROVE:'Aprobación',REJECT:'Rechazo',RESTORE:'Restauración',BACKUP:'Respaldo',
    ROLE_PRESETS_INSTALL:'Instalación de perfiles operativos',USER_PERMISSIONS_UPDATE:'Cambio de permisos de usuario',
    CONFIG_SAVE:'Guardar configuración',ROLE_SAVE:'Guardar rol',CREATE_POST:'Creación y confirmación'
  });
  function modulo(v){const k=String(v??'').trim();return MODULOS[k.toUpperCase()]||k||'General';}
  function permiso(v){
    const code=typeof v==='string'?v:String(v?.code||'');
    if(PERMISOS[code])return PERMISOS[code];
    const name=String(v?.name||'').trim();
    if(name && !/^[A-Z_]+$/.test(name))return name.replace(/\bDashboard\b/gi,'panel de control').replace(/\bManage\b/gi,'Administrar').replace(/\bView\b/gi,'Consultar');
    const [module,action]=code.match(/^(.*)_(VIEW|MANAGE)$/)?.slice(1)||[];
    if(module)return (action==='VIEW'?'Consultar ':'Administrar ')+modulo(module).toLowerCase();
    return 'Permiso de '+modulo(code).toLowerCase();
  }
  function rol(v){const k=typeof v==='string'?v:String(v?.code||'');const n=typeof v==='string'?v:String(v?.name||'');return ROLES[k]||n||'Rol sin nombre';}
  function estado(v){const s=String(v??'').trim();return ESTADOS[s.toUpperCase()]||s.replaceAll('_',' ');}
  function accion(v){const s=String(v??'').trim();if(!s)return '—';return ACCIONES[s.toUpperCase()]||s.split('_').map((w,i)=>ACCIONES[w]||ESTADOS[w]|| (i===0?w.charAt(0).toUpperCase()+w.slice(1).toLowerCase():w.toLowerCase())).join(' ');}
  function mensaje(v){return String(v??'')
    .replace(/invalid input syntax for type uuid/gi,'Identificador de registro no válido')
    .replace(/duplicate key value violates unique constraint/gi,'El registro ya existe y no se puede duplicar')
    .replace(/permission denied/gi,'Acceso denegado')
    .replace(/not defined/gi,'no está definido');}
  window.SiasIdioma=Object.freeze({idioma:'es-CL',modulo,permiso,rol,estado,accion,mensaje,PERMISOS,MODULOS,ESTADOS});
})();
