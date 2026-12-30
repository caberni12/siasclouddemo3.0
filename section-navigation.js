/* SiasCloud C12: direct sidebar routes for the existing HR and banking views. */
(() => {
  'use strict';
  const families = [
    {key:'hr', label:'Recursos Humanos', permission:'HR_VIEW', tabs:[
      ['hr','resumen','Resumen de RRHH','users'],
      ['hr-personas','personas','Colaboradores','users'],
      ['hr-asistencia','asistencia','Asistencia','audit'],
      ['hr-permisos','permisos','Vacaciones y permisos','notifications'],
      ['hr-liquidaciones','liquidaciones','Liquidaciones','billing'],
      ['hr-contratos','contratos','Contratos','security']
    ]},
    {key:'banks', label:'Bancos y Tesorería', permission:'BANK_VIEW', tabs:[
      ['banks','resumen','Resumen de bancos','billing'],
      ['banks-cuentas','cuentas','Cuentas bancarias','companies'],
      ['banks-movimientos','movimientos','Movimientos bancarios','sales'],
      ['banks-cartolas','cartolas','Cartolas y conciliación','reports'],
      ['banks-obligaciones','obligaciones','Cuentas por pagar','billing']
    ]}
  ];
  const entries = families.flatMap(family => family.tabs.map(([route,section,label,icon]) =>
    Object.freeze({route,section,label,icon,family:family.key,group:family.label,permission:family.permission})
  ));
  window.SiasSectionNavigation = Object.freeze({
    navItems(family) {
      return entries.filter(item=>item.family===family).map(item=>
        [item.route,item.icon,item.label,item.permission,item.group]);
    },
    resolve(route) { return entries.find(item=>item.route===route)||null; },
    routeFor(family,section) {
      return entries.find(item=>item.family===family&&item.section===section)?.route||null;
    }
  });
})();
