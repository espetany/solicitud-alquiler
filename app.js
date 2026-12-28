
{
const $=i=>document.getElementById(i);
// Dirección de la hoja de Google (Apps Script). Vacío = modo prueba: no envía nada.
const ENDPOINT='https://script.google.com/macros/s/AKfycbwWJp42S7iBmM6VyWB4KJscjQp4jX61rxkwom8K_GtKJh15E4k61g2oBeepFX01v9fj/exec';
const COMPROBAR_ACTIVA=true;
// Interruptor: «pedir la garantía directamente en Finaer». En false se ocultan la tarjeta de la portada, la Opción 1 del paso 4 y el aviso final con «Ir a Finaer». Para reactivarlo, poner true.
const FINAER_PEDIR=false;document.documentElement.classList.toggle('sin-pedir-finaer',!FINAER_PEDIR);
const MAX_MB_ARCHIVO=5;
const MAXT=6; // máximo de titulares / menores
// Viviendas de respaldo. Con ENDPOINT, la lista real se lee de la pestaña "Viviendas" de la hoja.
let VIVIENDAS=[
{id:'calle-nueva',nombre:'Calle Nueva',renta:1200},
{id:'conde-ferreria',nombre:'Conde de Ferrería',renta:1350}
];
const EN=window.__EN;
let lang='es';
const tr=t=>{if(lang!=='en'||t==null)return t;const k=t.trim();if(!k)return t;if(k in EN)return t.replace(k,EN[k]);
if(k.includes(' · '))return k.split(' · ').map(x=>tr(x)).join(' · ');
let m;
if(m=k.match(/^Paso (\d) de (\d) ·$/))return 'Step '+m[1]+' of '+m[2]+' ·';
if(m=k.match(/^Cambio aplicado: 1 € = ([\d,]+) ([A-Z]{3}) \((.*)\)$/))return 'Rate used: €1 = '+m[1].replace(',','.')+' '+m[2]+' ('+m[3]+')';
if(m=k.match(/^Titular (\d)$/))return 'Tenant '+m[1];
if(m=k.match(/^Ocupante (\d)$/))return 'Occupant '+m[1];
if(m=k.match(/^Edad del menor (\d)$/))return 'Age of child '+m[1];
if(m=k.match(/^([\d.]+) €\/mes$/))return '€'+m[1].replace(/\./g,',')+'/month';
if((m=k.match(/^(.*\S) \(([^()]*)\)$/))&&m[1] in EN)return EN[m[1]]+' ('+m[2]+')';
if(k.endsWith(' del avalista'))return tr(k.slice(0,-13))+EN[' del avalista'];
if(k.startsWith('Otros ingresos: '))return EN['Otros ingresos: ']+tr(k.slice(16));
if(k==='Falta completar:')return 'Still to complete: ';
if(m=k.match(/^Necesario: ([\d.]+) €\/mes \(([\d,]+) × renta\)$/))return 'Required: €'+m[1].replace(/\./g,',')+'/month ('+m[2].replace(',','.')+' × rent)';
if(m=k.match(/^Para esta vivienda: ([\d.]+) € \+ ([\d.]+) € = ([\d.]+) €$/))return 'For this property: €'+m[1].replace(/\./g,',')+' + €'+m[2].replace(/\./g,',')+' = €'+m[3].replace(/\./g,',');
if(m=k.match(/^No llega a ([\d,]+) veces la renta: haría falta avalista u otra garantía$/))return 'Below '+m[1].replace(',','.')+' times the rent: a guarantor or another guarantee would be needed';
if(m=k.match(/^Cumple: ingresos de ([\d,]+) veces la renta$/))return 'Meets it: income is '+m[1].replace(',','.')+' times the rent';
if(m=k.match(/^Ingresos titular (\d)$/))return 'Income tenant '+m[1];
return t};

const f=$('f');
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const val=n=>{const e=f.elements[n];if(!e)return '';return (e.value||'').trim()};
const num=n=>parseFloat(val(n))||0;
const on=id=>{const e=$(id);return !!e&&!e.closest('.hide')};
const vis=n=>on(n)?val(n):'';
const T=(i,h)=>{const e=$(i);if(e)e.classList.toggle('hide',h)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const opt=a=>a.map(x=>Array.isArray(x)?`<option value="${x[0]}">${x[1]}</option>`:`<option>${x}</option>`).join('');
const ELIGE='<option value="">Elige</option>';

const PERFILES=[['ind','Contrato indefinido'],['temp','Contrato temporal'],['fun','Funcionario/a'],['aut','Autónomo/a'],['pen','Pensionista / jubilado/a'],['des','Prestación o ayuda pública'],['est','Estudiante'],['ren','Ahorros, inversiones o rentas'],['sin','Sin ingresos']];
const NOMBRES={ind:'Contrato indefinido',temp:'Contrato temporal',fun:'Funcionario/a',aut:'Autónomo/a',pen:'Pensionista',des:'Prestación o ayuda pública',est:'Estudiante',ren:'Ahorros, inversiones o rentas',sin:'Sin ingresos'};
const SECTORES=['Hostelería y restauración','Comercio y retail','Sanidad','Educación','Tecnología e informática','Construcción y reformas','Industria','Transporte y logística','Administración pública','Banca, finanzas y seguros','Inmobiliario','Consultoría y servicios profesionales','Marketing, medios y comunicación','Limpieza, seguridad y servicios','Turismo y ocio','Agricultura','Otro'];
const MONEDAS=[['EUR','Euros (EUR)'],['USD','Dólar estadounidense (USD)'],['GBP','Libra esterlina (GBP)'],['CHF','Franco suizo (CHF)'],['CAD','Dólar canadiense (CAD)'],['AUD','Dólar australiano (AUD)'],['SEK','Corona sueca (SEK)'],['NOK','Corona noruega (NOK)'],['DKK','Corona danesa (DKK)'],['PLN','Esloti polaco (PLN)'],['RON','Leu rumano (RON)'],['UAH','Grivna ucraniana (UAH)'],['RUB','Rublo ruso (RUB)'],['MAD','Dírham marroquí (MAD)'],['MXN','Peso mexicano (MXN)'],['COP','Peso colombiano (COP)'],['ARS','Peso argentino (ARS)'],['CLP','Peso chileno (CLP)'],['PEN','Sol peruano (PEN)'],['UYU','Peso uruguayo (UYU)'],['BRL','Real brasileño (BRL)'],['CNY','Yuan chino (CNY)'],['JPY','Yen japonés (JPY)'],['INR','Rupia india (INR)'],['otra','Otra']];
// Unidades de cada moneda por 1 € (referencia del 17/12/2026). Con el formulario publicado se intenta actualizar en directo.
let RATES={USD:1.0714,GBP:0.8388,CHF:0.9305,CAD:1.5472,AUD:1.6653,SEK:11.3204,NOK:10.7554,DKK:7.4757,PLN:4.4523,RON:5.3488,UAH:48.4752,RUB:89.3759,MAD:11.0433,MXN:21.343,COP:3687.14,ARS:1733.16,CLP:1085.71,PEN:3.7155,UYU:44.6156,BRL:6.1324,CNY:7.1877,JPY:173.128,INR:98.863};
let TASAS_FECHA='17/12/2026';

// Documentación según el portal de Finaer
const DOCS={
ind:[['Última nómina','']],
temp:[['Última nómina',''],['Contrato de trabajo','']],
fun:[['Última nómina','']],
aut:[['Modelo 130 del último trimestre (IRPF)','Modelo 131 si tributas por módulos'],['Modelo 303 del último trimestre (IVA)','']],
pen:[['Certificado de pensión','Seguridad Social, INSS u organismo pagador'],['Certificado bancario de la prestación','Donde se vea el cobro de la pensión']],
des:[['Justificante de ingresos','Certificado del SEPE u organismo que paga la prestación o ayuda']],
est:[['Matrícula del curso',''],['Carnet de estudiante',''],['Justificante de ingresos','Tuyos o de quien pague el alquiler']],
ren:[['Justificante de ingresos','Certificado bancario, de tenencia o contratos de alquiler']],
sin:[]
};
const SINNOMINA=[['Contrato de trabajo indefinido donde figure el salario','Aún no tienes nómina: el contrato debe ser indefinido']];
const EXTERIOR=[['Justificante de ingresos','Contrato, nóminas o certificado de la empresa. Hasta 3 archivos'],['Extractos bancarios de los últimos 3 meses','Donde se vean los ingresos recibidos. Hasta 3 archivos']];
const EMPRESA=[['NIF de la empresa',''],['Estatutos o escritura de constitución',''],['Modelo 303 del último trimestre (IVA)',''],['DNI/NIE del administrador – parte delantera',''],['DNI/NIE del administrador – parte trasera','']];
const COMPL={
saldo:['Saldo en cuenta bancaria',[['Certificado bancario con movimientos de los últimos 3 meses','']]],
fondo:['Fondo de inversión o ahorro',[['Certificado de tenencia',''],['Justificante de saldo de los últimos 3 meses','']]],
pension:['Fondo de pensiones privado',[['Certificado del fondo de pensiones',''],['Justificante bancario del fondo','']]],
ayuda:['Ayudas',[['Certificado del organismo que concede la ayuda',''],['Último justificante de cobro de la ayuda','']]],
alq:['Rentas de alquiler',[['Contratos de arrendamiento de tus inmuebles',''],['Últimos justificantes de pago de esos alquileres','']]]
};
const COMPL_OPTS=[['saldo','Saldo en cuenta'],['fondo','Fondo de inversión o ahorro'],['pension','Plan de pensiones privado'],['ayuda','Ayudas públicas'],['alq','Rentas de alquiler']];

// ---------- Plantillas ----------
// Bloque laboral, igual para titulares (k = "1".."6") y avalistas (k = "a1".."a6")
function laboral(k,aval){
const perf=aval?PERFILES.filter(p=>!['est','sin','des'].includes(p[0])):PERFILES;
return `<div class="row" style="max-width:420px"><div><label for="perfil_${k}">Situación laboral</label><select id="perfil_${k}" name="perfil_${k}">${ELIGE}${perf.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div></div>
<div id="emp_${k}">
<div class="row">
<div><label for="puesto_${k}" id="lp_${k}">Profesión *</label><input id="puesto_${k}" name="puesto_${k}" placeholder="p. ej. jefe de cocina, camarera, enfermero de UCI"></div>
<div><label for="desde_${k}" id="ld_${k}">Desde cuándo trabaja ahí</label><input id="desde_${k}" name="desde_${k}" type="month"></div>
</div>
<div class="row">
<div><label for="empresa_${k}" id="le_${k}">Empresa (opcional)</label><input id="empresa_${k}" name="empresa_${k}"></div>
<div id="finw_${k}"><label for="fin_${k}">Fecha de fin del contrato</label><input id="fin_${k}" name="fin_${k}" type="date"></div>
<div id="pruw_${k}"><label for="prueba_${k}">¿Ha superado el periodo de prueba?</label><select id="prueba_${k}" name="prueba_${k}">${ELIGE}${opt(['Sí','No, aún no','No lo sé'])}</select></div>
<div id="sinw_${k}"><label class="check" style="margin-top:30px"><input type="checkbox" id="sinnom_${k}" name="sinnom_${k}"><span>Acaba de empezar y aún no tiene nómina</span></label></div>
</div>
<label id="lo_${k}">La empresa que le paga es…</label>
<div class="opts">
<label class="opt"><input type="radio" name="origen_${k}" id="origen_${k}_es" value="es"><span>Española</span></label>
<label class="opt"><input type="radio" name="origen_${k}" id="origen_${k}_ext" value="ext"><span>Extranjera</span></label>
</div>
</div>
<div class="row hide" id="pen_${k}">
<div><label for="tpen_${k}">Tipo de pensión</label><select id="tpen_${k}" name="tpen_${k}">${ELIGE}${opt(['Jubilación','Viudedad','Incapacidad permanente','Otra'])}</select></div>
<div><label for="opag_${k}">Quién la paga</label><select id="opag_${k}" name="opag_${k}">${ELIGE}${opt(['Seguridad Social (INSS)','Clases pasivas','Organismo de otro país','Otro'])}</select></div>
</div>
<div class="row hide" id="des_${k}">
<div><label for="tayuda_${k}">Prestación o ayuda que cobra</label><input id="tayuda_${k}" name="tayuda_${k}" placeholder="p. ej. paro, IMV, incapacidad temporal"></div>
<div><label for="fayuda_${k}">Hasta cuándo la cobra</label><input id="fayuda_${k}" name="fayuda_${k}" type="month"></div>
<div><label for="prof_${k}">Profesión habitual</label><input id="prof_${k}" name="prof_${k}"></div>
</div>
<div class="row hide" id="est_${k}">
<div><label for="estudios_${k}">Qué estudia</label><input id="estudios_${k}" name="estudios_${k}" placeholder="p. ej. Máster en Arquitectura"></div>
<div><label for="centro_${k}">Centro</label><input id="centro_${k}" name="centro_${k}"></div>
<div><label for="fest_${k}">Fin previsto de los estudios</label><input id="fest_${k}" name="fest_${k}" type="month"></div>
</div>
<p class="hint hide" id="sinh_${k}">Sin ingresos propios no se pide documentación de ingresos. La aprobación de Finaer será más fácil si esta persona aporta un avalista.</p>
<div id="ingb_${k}"><div id="ing_${k}">
<div class="opts" id="tipw_${k}">
<label class="opt"><input type="radio" name="tipo_${k}" id="tipo_${k}_neto" value="neto"><span>Neto mensual</span></label>
<label class="opt"><input type="radio" name="tipo_${k}" id="tipo_${k}_bruto" value="bruto"><span>Bruto anual</span></label>
</div>
<div class="row">
<div><label for="ingresos_${k}" id="li_${k}">Sueldo neto mensual *</label><input id="ingresos_${k}" name="ingresos_${k}" type="number" min="0" step="50" inputmode="decimal"></div>
<div><label for="moneda_${k}">Moneda en que cobra</label><select id="moneda_${k}" name="moneda_${k}">${ELIGE}${opt(MONEDAS)}</select></div>
<div class="hide" id="monw_${k}"><label for="monotra_${k}">¿Qué moneda?</label><input id="monotra_${k}" name="monotra_${k}"></div>
<div class="hide" id="camw_${k}"><label for="cambio_${k}" id="lcam_${k}">Equivalente aproximado en € netos al mes</label><input id="cambio_${k}" name="cambio_${k}" type="number" min="0" step="50" inputmode="decimal"></div>
<div class="hide" id="paisw_${k}"><label for="pais_${k}">País de origen de los ingresos</label><input id="pais_${k}" name="pais_${k}"></div>
</div>
<p class="hint hide" id="tasa_${k}"></p>
</div></div>`;}

function titular(i){
const rel=i>1?`<div><label for="rel_${i}">Relación con el titular 1</label><select id="rel_${i}" name="rel_${i}">${ELIGE}${opt([['Pareja','Pareja / matrimonio'],'Familiar','Amigo/a o compañero/a de piso','Compañero/a de trabajo','Otra'])}</select></div>`:'';
return `<section class="card${i>1?' hide':''}" id="tit_${i}">
<h2 id="tith_${i}">Titular ${i}</h2>
${i===1?'<p class="hint">La persona que rellena el cuestionario.</p>':''}
<div class="row">
<div><label for="nom_${i}">Nombre y apellidos *</label><input id="nom_${i}" name="nom_${i}"${i===1?' autocomplete="name"':''}></div>
${rel}
<div><label for="natg_${i}">Nacionalidad</label><select id="natg_${i}" name="natg_${i}">${ELIGE}${opt(['Española','De otro país de la UE','De fuera de la UE'])}</select></div>
<div class="hide" id="natpw_${i}"><label for="nac_${i}">¿De qué país?</label><input id="nac_${i}" name="nac_${i}"></div>
</div>
<label id="ldt_${i}">¿Qué documento de identidad tiene?</label>
<div class="opts">
<label class="opt"><input type="radio" name="doct_${i}" id="doct_${i}_dni" value="DNI"><span>DNI<em>preferente</em></span></label>
<label class="opt"><input type="radio" name="doct_${i}" id="doct_${i}_nie" value="NIE"><span>NIE / TIE<em>preferente</em></span></label>
<label class="opt"><input type="radio" name="doct_${i}" id="doct_${i}_pas" value="Pasaporte"><span>Pasaporte</span></label>
</div>
<div class="row">
<div id="docnw_${i}"><label for="docn_${i}">Número de documento *</label><input id="docn_${i}" name="docn_${i}"></div>
<div class="hide" id="nifw_${i}"><label for="nief_${i}">¿Cómo es su NIE?</label><select id="nief_${i}" name="nief_${i}">${ELIGE}${opt(['Tarjeta (TIE o NIE)','Documento provisional (una sola hoja)'])}</select></div>
<div class="hide" id="ntw_${i}"><label for="ntram_${i}">¿Tiene NIE en vigor?</label><select id="ntram_${i}" name="ntram_${i}">${ELIGE}${opt(['Sí, en vigor','Caducado o en renovación','En trámite (tiene cita)','No tiene'])}</select></div>
<div><label for="tel_${i}" id="ltel_${i}">${i===1?'Teléfono *':'Teléfono'}</label><input id="tel_${i}" name="tel_${i}" type="tel"${i===1?' autocomplete="tel"':''}></div>
<div><label for="mail_${i}" id="lmail_${i}">Email</label><input id="mail_${i}" name="mail_${i}" type="email"${i===1?' autocomplete="email"':''}></div>
</div>
<div class="row" style="max-width:520px">
<div><label for="fuma_${i}">¿Fuma?</label><select id="fuma_${i}" name="fuma_${i}">${ELIGE}${opt(['No','Sí'])}</select></div>
<div><label for="mascotas_${i}">Mascotas</label><select id="mascotas_${i}" name="mascotas_${i}">${ELIGE}${opt(['No','Perro','Gato','Otra'])}</select></div>
</div>
<p class="hint hide" id="niew_${i}" style="color:var(--acc);font-weight:600">Para personas de fuera de la UE el NIE en vigor es obligatorio. Sin él, solo podría optar aportando una garantía retornable de 3 meses de renta.</p>
<div class="row hide" id="extw_${i}">
<div><label for="mlg_${i}">¿Ha estado antes en Málaga?</label><select id="mlg_${i}" name="mlg_${i}">${ELIGE}${opt(['Ya vive en Málaga','Sí, ha vivido aquí antes','Sí, de vacaciones o de visita','No, nunca'])}</select></div>
</div>
<div id="lab_${i}">
<h3>Dónde vive ahora</h3>
<div class="row">
<div><label for="donde_${i}">¿Dónde vive actualmente?</label><select id="donde_${i}" name="donde_${i}">${ELIGE}${opt(['De alquiler','En una vivienda propia','Con su familia','En una habitación o piso compartido','Fuera de España','Otra'])}</select></div>
<div><label for="motivo_${i}">Motivo del cambio de vivienda</label><select id="motivo_${i}" name="motivo_${i}">${ELIGE}${opt(['Traslado por trabajo','Nuevo trabajo en la zona','Busca trabajo en la zona','Llega a España / a la ciudad','Busca más espacio','Independizarse','Fin de su contrato actual','Irse a vivir en pareja','Otro'])}</select></div>
</div>
<h3>Situación laboral e ingresos</h3>
${laboral(String(i),false)}
<h3>Avalista</h3>
<div class="row" style="max-width:320px"><div><label for="aval_${i}">¿Aporta avalista?</label><select id="aval_${i}" name="aval_${i}">${ELIGE}${opt(['No','Sí'])}</select></div></div>
<div class="hide sub" id="avb_${i}" style="border-left:3px solid var(--acc);padding-left:14px">
<div class="row">
<div><label for="avnom_${i}">Nombre y apellidos del avalista *</label><input id="avnom_${i}" name="avnom_${i}"></div>
<div><label for="avrel_${i}">Relación con el titular</label><select id="avrel_${i}" name="avrel_${i}">${ELIGE}${opt(['Padre / madre','Otro familiar','Pareja','Otra persona'])}</select></div>
<div><label for="avtel_${i}">Teléfono del avalista *</label><input id="avtel_${i}" name="avtel_${i}" type="tel"></div>
</div>
<p class="hint">Situación laboral e ingresos del avalista</p>
${laboral('a'+i,true)}
</div>
</div>
</section>`;}

$('titulares').innerHTML=Array.from({length:MAXT},(_,i)=>titular(i+1)).join('');
const EDADES=`${ELIGE}<option value="0">Menos de 1 año</option>`+Array.from({length:17},(_,i)=>`<option value="${i+1}">${i+1} ${i?'años':'año'}</option>`).join('');
$('edadWrap').innerHTML=Array.from({length:MAXT},(_,i)=>`<div class="hide" id="edw${i+1}"><label for="edad${i+1}">Edad del menor ${i+1}</label><select id="edad${i+1}" name="edad${i+1}">${EDADES}</select></div>`).join('');

// ---------- Estado ----------
const nAd=()=>Math.min(Math.max(parseInt(val('adultos'))||1,1),MAXT);
const nMe=()=>Math.min(Math.max(parseInt(val('menores'))||0,0),MAXT);
const empMode=()=>val('quien')==='emp';
const visita=()=>val('paso')==='visita';const conFin=()=>val('paso')==='finaer';
const perfil=k=>val('perfil_'+k);
const nombreT=i=>val('nom_'+i)||(empMode()?'Ocupante ':'Titular ')+i;
const compl=i=>[...document.querySelectorAll(`input[name=compl_${i}]:checked`)].map(x=>x.value);
const edades=()=>Array.from({length:nMe()},(_,i)=>val('edad'+(i+1))).filter(x=>x!=='');
const eur=k=>{const p=perfil(k);if(!p||p==='sin')return 0;const mon=val('moneda_'+k);if(mon&&mon!=='EUR')return num('cambio_'+k);return bruto(k)?Math.round(num('ingresos_'+k)*NETO_BRUTO/12):num('ingresos_'+k)};
const esExt=k=>{const p=perfil(k);return (['ind','temp','fun'].includes(p)&&val('origen_'+k)==='ext')||(!!val('moneda_'+k)&&val('moneda_'+k)!=='EUR'&&!!p&&p!=='sin')};
const ingresosHogar=()=>empMode()?0:Array.from({length:nAd()},(_,i)=>eur(String(i+1))).reduce((a,b)=>a+b,0);
const docLabel=d=>({DNI:'DNI',NIE:'NIE / TIE',Pasaporte:'Pasaporte'})[d];
// El seguro pide la parte delantera y la trasera por separado; un NIE provisional basta con uno
const idDocs=(tipo,prov,nota)=>tipo==='Pasaporte'?[['Pasaporte – página de datos',nota]]:tipo==='NIE'&&prov?[['NIE provisional',(nota?nota+'. ':'')+'Con un solo archivo es suficiente']]:[[tipo+' – parte delantera',nota],[tipo+' – parte trasera',nota]];
const DOCAV=[['DNI/NIE del avalista – parte delantera','Si es un NIE provisional, basta con este'],['DNI/NIE del avalista – parte trasera','']];

const LBL={
aut:['Actividad o profesión *','Nombre comercial (opcional)','Fecha de alta como autónomo','Sus clientes son principalmente…','Rendimiento neto mensual *'],
pen:[,,,,'Importe neto mensual de la pensión *'],des:[,,,,'Importe neto mensual que cobra *'],est:[,,,,'Ingresos netos mensuales'],ren:[,,,,'Ingresos netos mensuales *']};
const LBL0=['Profesión *','Empresa (opcional)','Desde cuándo trabaja ahí','La empresa que le paga es…','Sueldo neto mensual *'];
const bruto=k=>['ind','temp','fun','aut'].includes(perfil(k))&&val('tipo_'+k)==='bruto';
const RATIO=2.5; // ingresos netos de los titulares ≥ RATIO × renta
const RATIO_TXT='2,5';
const NETO_BRUTO=0.8; // estimación neto/bruto para comparar con la renta

function pintarLab(k){
const p=perfil(k),emp=['ind','temp','fun','aut'].includes(p);
T('emp_'+k,!emp);T('ingb_'+k,!p);T('pen_'+k,p!=='pen');T('des_'+k,p!=='des');T('est_'+k,p!=='est');T('sinh_'+k,p!=='sin');T('ing_'+k,p==='sin');
T('sinw_'+k,!['ind','fun'].includes(p));T('pruw_'+k,!['ind','temp'].includes(p));T('finw_'+k,p!=='temp');T('tipw_'+k,!['ind','temp','fun','aut'].includes(p));
const mon=val('moneda_'+k),auto=!!(mon&&mon!=='EUR'&&RATES[mon]);T('monw_'+k,mon!=='otra');T('camw_'+k,!mon||mon==='EUR');T('paisw_'+k,!(esExt(k)));
const cam=$('cambio_'+k);cam.readOnly=auto;
if(auto){const n=num('ingresos_'+k);cam.value=n?Math.round(n/RATES[mon]*(bruto(k)?NETO_BRUTO/12:1)):'';$('tasa_'+k).textContent='Cambio aplicado: 1 € = '+String(RATES[mon]).replace('.',',')+' '+mon+' ('+TASAS_FECHA+')';}
T('tasa_'+k,!auto||!on('camw_'+k));
$('lcam_'+k).textContent=auto?'Equivalente en € netos al mes (automático)':'Equivalente aproximado en € netos al mes *';
const L=LBL[p]||[];['lp_','le_','ld_','lo_'].forEach((id,j)=>{const e=$(id+k);if(e)e.textContent=L[j]||LBL0[j]});
$('li_'+k).textContent=bruto(k)?'Salario bruto anual *':(L[4]||LBL0[4]);
}

function docsLab(k){
const p=perfil(k);if(!p)return [];let lab=DOCS[p].slice();
if(['ind','fun'].includes(p)&&on('sinw_'+k)&&$('sinnom_'+k).checked)lab=SINNOMINA.slice();
// Contrato si lleva poco tiempo: sirve para comprobar el periodo de prueba
const reciente=()=>{const d=vis('desde_'+k);if(!d)return false;const [y,mo]=d.split('-').map(Number);const n=new Date();return (n.getFullYear()-y)*12+(n.getMonth()+1-mo)<12};
if(['ind','fun'].includes(p)&&!lab.some(x=>x[0]==='Contrato de trabajo')&&(reciente()||['No, aún no','No lo sé'].includes(vis('prueba_'+k))))lab.push(['Contrato de trabajo','Lleva poco tiempo: sirve para comprobar el periodo de prueba']);
if(/^\d+$/.test(k)&&['ind','temp','fun'].includes(p)&&['De otro país de la UE','De fuera de la UE'].includes(val('natg_'+k)))lab.push(['Justificante bancario del cobro de la nómina','Junto con la nómina']);
const ext=esExt(k);if(ext&&p!=='aut')lab=[];
if(ext)lab=lab.concat(EXTERIOR.map(([d,n])=>[d+(vis('pais_'+k)?' ('+vis('pais_'+k)+')':''),n]));
return lab;}

function grupos(){
const g=[];
if(empMode())g.push(['Empresa'+(val('eRazon')?' · '+val('eRazon'):''),EMPRESA.map(x=>x.slice())]);
for(let i=1;i<=(empMode()?0:nAd());i++){
const k=String(i),fue=val('natg_'+i)==='De fuera de la UE',items=idDocs(fue?'NIE':(val('doct_'+i)||'DNI'),on('nifw_'+i)&&val('nief_'+i).startsWith('Documento'),fue?'En vigor. Obligatorio para personas de fuera de la UE':'En vigor');
if(!empMode()){
items.push(...docsLab(k));
if(val('aval_'+i)==='Sí')items.push(...DOCAV,...docsLab('a'+i).map(([d,n])=>[d+' del avalista',n]));
if(val('doct_'+i)==='Pasaporte'&&!fue)items.push(['Recomendado: NIE o resguardo de la cita','Preferimos DNI o NIE para firmar el contrato']);
}
g.push([nombreT(i),items]);
}
return g;}

const EXTRAS={};
function medidor(){
const r=num('renta'),n=nAd();if(empMode())return '';
const need=Math.round(r*RATIO),dos=r*2,bars=[];let ing=0,av=0;
for(let i=1;i<=n;i++){const e=Math.round(eur(String(i)));ing+=e;bars.push({t:'Ingresos titular '+i,v:e,a:false});
if(val('aval_'+i)==='Sí'){const a=Math.round(eur('a'+i));if(a>0){av+=a;bars.push({t:'Avalista · '+(val('avnom_'+i)||'…'),v:a,a:true})}}}
if(!(r>0)||ing+av<=0)return '<p class="hint" style="margin:0">Indica renta e ingresos</p>';
let st;if(ing>=need)st='ok';else if(av>0&&ing+av>=need)st='viable';else if(ing>=dos)st='justo';else st='no';
const GOOD='#0F6E56',BAD='#a32d2d',MID='#b7791f';
const colSt=st==='ok'||st==='viable'?GOOD:st==='justo'?MID:BAD;
const row=(t,v,c,tot)=>`<div class="mrow"><div class="mhead"><span>${esc(t)}</span><b style="color:${c}">${fmt(v)} / ${fmt(need)} €</b></div><div class="mtrack"><i style="width:${Math.min(v/need*100,100)}%;background:${c}"></i></div></div>`;
let h='';
if(bars.length===1)h+=row(bars[0].t,bars[0].v,colSt);
else{h+=bars.map(b=>row(b.t,b.v,b.v>=need?GOOD:BAD)).join('');h+=`<div class="mtot">${row('Total',ing+av,colSt)}</div>`}
if(st==='ok')h+='<div class="mmsg good"><b>Cumple el requisito de ingresos.</b></div>';
else if(st==='viable')h+='<div class="mmsg good"><b>Económicamente podría ser viable.</b> Está pendiente de que revisemos la documentación y de que Finaer lo apruebe.</div>';
else if(st==='justo')h+='<div class="mmsg mid"><b>Se podrá estudiar.</b> Los ingresos están algo justos para esta vivienda.</div>';
else{h+=`<div class="mmsg bad">${n===1&&av===0?'Con estos ingresos no podemos continuar solo con este titular. Podéis sumar los ingresos de otra persona que vaya a vivir en la casa, o presentar un avalista.':'Con estos ingresos no podemos continuar. Podéis añadir otro adulto que vaya a vivir en la casa, o presentar un avalista.'}</div><div class="mbtns">${n<MAXT?'<button type="button" class="ghost sm" data-act="adulto">Añadir otro adulto</button>':''}<button type="button" class="ghost sm" data-act="aval">Presentar un avalista</button></div>`}
return h;}
function pendientes(){const out=[];grupos().forEach(([t,ds])=>{const m=[];ds.forEach(([d])=>{if(d.startsWith('Recomendado'))return;const x=fileInputs().find(e=>e.dataset.who===t&&e.dataset.doc===d);if(!x||!x.files.length)m.push(d)});if(m.length)out.push([t,m])});return out}
function pintar(){
const n=nAd(),vi=visita(),em=empMode();
for(let i=1;i<=MAXT;i++){
T('tit_'+i,i>n||em);if(i>n||em)continue;
$('tith_'+i).textContent=(em?'Ocupante ':'Titular ')+i+(val('nom_'+i)?' · '+val('nom_'+i):'');
T('lab_'+i,em);T('docnw_'+i,vi);const ng=val('natg_'+i),fue=ng==='De fuera de la UE';T('natpw_'+i,!ng||ng==='Española');T('ntw_'+i,!(fue||val('doct_'+i)==='Pasaporte'));T('nifw_'+i,!(fue||val('doct_'+i)==='NIE'));
T('niew_'+i,!(fue&&!['','Sí, en vigor'].includes(val('ntram_'+i))));T('extw_'+i,!ng||ng==='Española'||em);
$('ltel_'+i).textContent=i===1||!vi?'Teléfono *':'Teléfono (opcional)';$('lmail_'+i).textContent=vi&&i>1?'Email (opcional)':'Email *';
pintarLab(String(i));T('avb_'+i,val('aval_'+i)!=='Sí');pintarLab('a'+i);
}
for(let i=1;i<=MAXT;i++)T('edw'+i,i>nMe());T('edadWrap',nMe()<1);
T('sEmp',!em);T('cortaStop',val('duracion')!=='Menos de 1 año');T('p3side',em);T('topMeter',em);T('citaYa',val('citaTipo')!=='ya');T('citaNueva',val('citaTipo')==='ya');T('vcontW',!['Alguien en nuestro nombre','Prefiero videollamada'].includes(val('visitaQuien')));$('lMail').textContent=vi?'Email (opcional)':'Email *';T('titHint',em);T('sGar',em);T('visitaHint',!vi);

const g=grupos();
const anyPerfil=!em&&Array.from({length:n},(_,i)=>perfil(String(i+1))).some(Boolean);
T('docBox',!anyPerfil);
$('lista').innerHTML=g.map(([t,ds])=>(g.length>1?`<p class="grp">${esc(t)}</p>`:'')+`<ul>${ds.map(([d,nn])=>`<li><b>${esc(d)}</b>${nn?`<span>${esc(nn)}</span>`:''}</li>`).join('')}</ul>`).join('');

const prev={};fileInputs().forEach(x=>prev[x.id]=x.files);
const nmF=id=>{const fl=prev[id];return fl&&fl.length?[...fl].map(x=>x.name).join(', '):''};
T('docsHint',vi);T('op1',conFin());T('op2',conFin());T('opF',!conFin());T('docsElegir',conFin());
$('docsHint').textContent='Habéis elegido enviarla antes de la visita. Podéis subirla ahora o enviarla más tarde.';
if(vi){
$('uploads').innerHTML=`<div class="after"><p class="afterT">Después de la visita nos enviaréis:</p>`+g.map(([t,ds])=>{const docs=[...new Set(ds.map(d=>d[0]).filter(d=>!d.startsWith('Recomendado')))];return (g.length>1?`<p class="grp">${esc(t)}</p>`:'')+`<ul>${docs.map(d=>`<li>· <span>${esc(d)}</span></li>`).join('')}</ul>`}).join('')+`</div><p class="hint" style="margin-top:12px">Si queréis, también podréis añadir otros documentos que os parezcan importantes: contrato de trabajo, vida laboral, una carta…</p>`;
}else{
const slot=(id,t,d,label)=>{const nm=nmF(id);return `<div class="slot${nm?' ok':''}"><div><b>${esc(label||d)}</b><em class="st">${nm?'subido':'pendiente'}</em>${nm?`<small>${esc(nm)}</small>`:''}</div><label class="btnsub">${nm?'Cambiar':'Subir'}<input type="file" id="${id}" data-who="${esc(t)}" data-doc="${esc(d)}" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" multiple aria-label="${esc(label||d)}"></label></div>`};
$('uploads').innerHTML=g.map(([t,ds],gi)=>{const docs=[...new Set(ds.map(d=>d[0]).filter(d=>!d.startsWith('Recomendado')))];
const ex=EXTRAS[gi]||0;let h=`<p class="grpT">${esc(t)}</p>`+docs.map(d=>slot(`up-${gi}-${slug(d)}`,t,d)).join('');
for(let k=1;k<=ex;k++)h+=slot(`up-${gi}-extra-${k}`,t,'Otro documento '+k,'Otro documento'+(k>1?' '+k:''));
return h+`<button type="button" class="btnadd" data-addx="${gi}">+ Añadir otro documento <small>contrato de trabajo, vida laboral, una carta…</small></button>`}).join('');
Object.entries(prev).forEach(([id,fl])=>{const x=$(id);if(x&&fl&&fl.length){try{x.files=fl}catch(e){}}});
}
$('medidor').innerHTML=medidor();
$('firmaTxt').textContent=num('renta')>0?'Para esta vivienda: '+fmt(num('renta'))+' € + '+fmt(num('renta'))+' € = '+fmt(num('renta')*2)+' €':'';
applyLang();
}
const fileInputs=()=>[...document.querySelectorAll('#uploads input[type=file]')];

// ---------- Idioma ----------
const ORIG=new WeakMap(),ORIGA=new WeakMap();
function applyLang(root=document.body){
const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){if(n.parentElement.closest('script,style,pre'))continue;if(!ORIG.has(n))ORIG.set(n,n.nodeValue);const o=ORIG.get(n);const v=lang==='en'?tr(o):o;if(n.nodeValue!==v)n.nodeValue=v}
root.querySelectorAll('[placeholder],[aria-label]').forEach(e=>{if(!ORIGA.has(e))ORIGA.set(e,{p:e.getAttribute('placeholder'),a:e.getAttribute('aria-label')});const o=ORIGA.get(e);if(o.p)e.setAttribute('placeholder',lang==='en'?tr(o.p):o.p);if(o.a)e.setAttribute('aria-label',lang==='en'?tr(o.a):o.a)});
}
function setLang(l){lang=l;$('msg').textContent='';$('cmsg').textContent='';document.documentElement.lang=l;document.title=l==='en'?'Rental application':'Solicitud de alquiler';
$('lang_es').setAttribute('aria-pressed',l==='es');$('lang_en').setAttribute('aria-pressed',l==='en');
try{localStorage.setItem('espetany-lang',l)}catch(e){}
pintar();if(!$('resumen').classList.contains('hide'))$('out').textContent=resumen();}

// ---------- Resumen y datos para la hoja (siempre en español) ----------
const o=n=>vis(n)||'—';
function labTxt(k){
const p=perfil(k),parts=[NOMBRES[p]||'—'];
if(['ind','temp','fun','aut'].includes(p)){
parts.push(...[vis('puesto_'+k),vis('prueba_'+k)&&('Periodo de prueba superado: '+vis('prueba_'+k)),vis('empresa_'+k)&&('Empresa: '+vis('empresa_'+k)),vis('desde_'+k)&&('Desde '+vis('desde_'+k)),
val('origen_'+k)==='ext'&&p!=='aut'?'Pagador extranjero':'',on('sinw_'+k)&&$('sinnom_'+k).checked?'Aún sin nómina':'',vis('fin_'+k)&&('Fin contrato: '+vis('fin_'+k))]);}
if(p==='pen')parts.push(vis('tpen_'+k),vis('opag_'+k));
if(p==='des')parts.push(vis('tayuda_'+k),vis('fayuda_'+k)&&('Hasta '+vis('fayuda_'+k)),vis('prof_'+k)&&('Profesión: '+vis('prof_'+k)));
if(p==='est')parts.push(vis('estudios_'+k),vis('centro_'+k),vis('fest_'+k)&&('Fin '+vis('fest_'+k)));
return parts.filter(Boolean).join(' · ');}
function ingTxt(k){
if(perfil(k)==='sin')return 'Sin ingresos';
const m=val('moneda_'+k)==='otra'?(vis('monotra_'+k)||'otra'):val('moneda_'+k);
return [val('ingresos_'+k)?val('ingresos_'+k)+' '+m+(bruto(k)?' brutos/año'+(m==='EUR'?' (≈ '+eur(k)+' € netos/mes)':''):'/mes neto'):'',vis('cambio_'+k)&&('≈ '+vis('cambio_'+k)+' € netos/mes'),vis('pais_'+k)&&('País: '+vis('pais_'+k))].filter(Boolean).join(' · ');}
function avTxt(i){if(val('aval_'+i)!=='Sí')return 'No';const k='a'+i;return [val('avnom_'+i),val('avrel_'+i),val('avtel_'+i)&&('Tel: '+val('avtel_'+i)),labTxt(k),ingTxt(k)].filter(Boolean).join(' · ');}
const natTxt=i=>[val('natg_'+i),vis('nac_'+i)].filter(Boolean).join(' · ')||'—';
const vivNom=()=>$('ref').value==='otra'?'Otra / sin decidir':((VIVIENDAS.find(x=>x.id===$('ref').value)||{}).nombre||'');
const fmtDia=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?m[3]+'/'+m[2]+'/'+m[1]:(d||'')};
const yaCita=()=>val('citaTipo')==='ya';
const citaTxt=()=>yaCita()?[fmtDia(val('citaDia')),val('citaHora')].filter(Boolean).join(' · '):'';
const dispTxt=()=>yaCita()?'':[val('fvisita')&&('Desde '+val('fvisita')),[...document.querySelectorAll('input[name=dias]:checked')].map(x=>x.value).join(', '),val('franja'),val('visitaQuien'),vis('vcont')&&('Contacto: '+vis('vcont')+(vis('vtel')?' '+vis('vtel'):''))].filter(Boolean).join(' · ');
const edTxt=()=>edades().map(x=>x==='0'?'menos de 1 año':x+(x==='1'?' año':' años')).join(', ');

function resumen(){
const r=num('renta'),ing=ingresosHogar(),em=empMode();
const L=['SOLICITUD DE ALQUILER — GRUPO ESPETANY','',
`CÓMO CONTINÚA: ${visita()?'Visita primero, documentación después':'Documentación antes de la visita'}`];
L.push(`  Visita: ${yaCita()?('Ya concertada: '+(citaTxt()||'—')):(dispTxt()||'—')}`);
L.push('','VIVIENDA',`  ${vivNom()||'—'} · Renta: ${r?r+' €':'—'} · Entrada: ${val('entrada')||'—'} · Duración: ${val('duracion')||'—'}`,
`  ${nAd()} adultos, ${nMe()} menores${edades().length?' (edades: '+edades().map(x=>x==='0'?'menos de 1':x).join(', ')+')':''}`);
if(em)L.push('','EMPRESA',`  ${val('eRazon')||'—'} · CIF ${val('eCif')||'—'}`,`  Administrador: ${val('eAdm')||'—'} · ${val('eAdmDoc')} ${val('eAdmNum')||''}`,`  Contacto: ${val('eCont')||'—'} · ${val('eTel')||'—'} · ${val('eMail')||'—'}`);
for(let i=1;i<=(em?0:nAd());i++){const k=String(i);
L.push('',`${em?'OCUPANTE':'TITULAR'} ${i}: ${val('nom_'+i)||'—'}${i>1&&val('rel_'+i)?' ('+val('rel_'+i)+')':''}`,
`  ${val('doct_'+i)}${vis('docn_'+i)?' '+vis('docn_'+i):''}${vis('ntram_'+i)?' · NIE: '+vis('ntram_'+i):''} · Nacionalidad: ${natTxt(i)}${vis('nief_'+i)?' ('+vis('nief_'+i)+')':''}${val('tel_'+i)?' · Tel: '+val('tel_'+i):''}${val('mail_'+i)?' · '+val('mail_'+i):''}`);
L.push(`  Fuma: ${o('fuma_'+i)} · Mascotas: ${o('mascotas_'+i)}`);
if(on('extw_'+i))L.push(`  Ha estado en Málaga: ${o('mlg_'+i)}`);
if(on('niew_'+i))L.push('  ⚠ Fuera de la UE sin NIE en vigor: solo con garantía retornable de 3 meses');
if(!em){
L.push(`  Vive: ${o('donde_'+i)} · Motivo: ${o('motivo_'+i)}`,`  Situación: ${labTxt(k)}`,`  Ingresos: ${ingTxt(k)||'—'}`);
L.push(`  Avalista: ${avTxt(i)}`);}
}
const avI=em?0:Array.from({length:nAd()},(_,i)=>val('aval_'+(i+1))==='Sí'?eur('a'+(i+1)):0).reduce((x,y)=>x+y,0);
L.push('','SOLVENCIA',`  Ingresos netos: ${ing||'—'} €/mes · Necesario (${RATIO_TXT} × renta): ${r?Math.round(r*RATIO)+' €/mes':'—'}${r&&ing?' · '+(ing>=RATIO*r?'CUMPLE':(avI&&ing+avI>=RATIO*r?'CUMPLE CON AVALISTA (pendiente de revisar documentación y aprobación de Finaer)':'NO LLEGA'))+' ('+(ing/r).toFixed(1)+' veces la renta)':''}${avI?' · Ingresos de los avalistas: '+avI+' €/mes':''}`);
if(!em)L.push('','GARANTÍAS',`  Acepta otra garantía si Finaer la pide: ${val('garantia')||'—'}`);
L.push('','NOTA',`  ${val('nota')||'—'}`,'','DOCUMENTACIÓN');
grupos().forEach(([t,ds])=>{L.push('  '+t);ds.forEach(([d])=>{if(d.startsWith('Recomendado'))return;const x=fileInputs().find(e=>e.dataset.who===t&&e.dataset.doc===d);L.push(`    [${x&&x.files.length?'✓':' '}] ${d}`)})});
return L.join('\n');}

function datos(){
const r=num('renta'),ing=ingresosHogar(),em=empMode();
const pend=[];grupos().forEach(([t,ds])=>ds.forEach(([d])=>{if(d.startsWith('Recomendado'))return;const x=fileInputs().find(e=>e.dataset.who===t&&e.dataset.doc===d);if(visita()||!x||!x.files.length)pend.push(t+': '+d)}));
// Tipo de grupo para cruzarlo con las preferencias del propietario (uso interno, el inquilino no lo ve)
const perfilGrupo=()=>{if(empMode())return 'Empresa';const t=new Set(),n=nAd(),idx=Array.from({length:n},(_,i)=>i+1),rel=i=>val('rel_'+i);
if(n===1)t.add(nMe()>0?'Familia con hijos':'Persona sola');
if(idx.some(i=>i>1&&rel(i)==='Pareja'))t.add(nMe()>0?'Pareja con hijos':'Pareja');
else if(n>1&&nMe()>0)t.add('Familia con hijos');
if(idx.some(i=>i>1&&rel(i)==='Familiar'))t.add('Familia');
if(idx.some(i=>i>1&&['Amigo/a o compañero/a de piso','Compañero/a de trabajo'].includes(rel(i))))t.add('Amigos o compañeros');
if(idx.some(i=>perfil(String(i))==='est'))t.add('Estudiantes');
return [...t].join(', ');};
const D={'Perfil del grupo':perfilGrupo(),'Vivienda':vivNom(),'Renta (€/mes)':r||'','Personas que vivirán':em?val('eRazon'):Array.from({length:nAd()},(_,i)=>val('nom_'+(i+1))).filter(Boolean).join(', '),
'Teléfono de contacto':em?val('eTel'):val('tel_1'),'Email de contacto':em?val('eMail'):val('mail_1'),'Idioma':lang==='en'?'Inglés':'Español',
'Cómo continúa':visita()?'Visita primero, documentación después':'Documentación antes de la visita','Disponibilidad visita':dispTxt(),'Visita ya concertada':yaCita()?('Sí · '+citaTxt()):'No',
'Quién alquila':em?'Empresa':'Particulares','Adultos':nAd(),'Menores':nMe(),'Edades de los menores':edTxt(),'Mascotas':empMode()?'':Array.from({length:nAd()},(_,i)=>val('mascotas_'+(i+1))).map((x,i)=>x&&('T'+(i+1)+': '+x)).filter(Boolean).join(' · '),'Fumadores':empMode()?'':Array.from({length:nAd()},(_,i)=>val('fuma_'+(i+1))).map((x,i)=>x&&('T'+(i+1)+': '+x)).filter(Boolean).join(' · '),'Persona de contacto visita':vis('vcont')?(vis('vcont')+' · '+vis('vtel')):'',
'Entrada deseada':val('entrada'),'Duración prevista':val('duracion'),
'Ingresos netos titulares (€/mes)':ing||'','Ingresos necesarios (€/mes)':r?Math.round(r*RATIO):'','¿Cumple requisito de ingresos?':r&&ing?(ing>=RATIO*r?'Sí':((em?0:Array.from({length:nAd()},(_,i)=>val('aval_'+(i+1))==='Sí'?eur('a'+(i+1)):0).reduce((x,y)=>x+y,0))&&ing+(Array.from({length:nAd()},(_,i)=>val('aval_'+(i+1))==='Sí'?eur('a'+(i+1)):0).reduce((x,y)=>x+y,0))>=RATIO*r?'Sí, con avalista (pendiente de revisión)':'No')):''};
if(em)Object.assign(D,{'Empresa':val('eRazon'),'CIF empresa':val('eCif'),'Administrador':val('eAdm')+' · '+val('eAdmDoc')+' '+val('eAdmNum'),'Persona de contacto':val('eCont'),});
for(let i=1;i<=(em?0:nAd());i++){const k=String(i),P='T'+i+' ';
D[P+'Nombre']=val('nom_'+i);if(i>1)D[P+'Relación']=val('rel_'+i);
D[P+'Documento']=[val('doct_'+i),vis('docn_'+i),vis('ntram_'+i)&&('NIE: '+vis('ntram_'+i))].filter(Boolean).join(' ');
D[P+'Alerta NIE']=on('niew_'+i)?'Fuera UE sin NIE en vigor':'';
D[P+'Málaga']=on('extw_'+i)?vis('mlg_'+i):'';
D[P+'Datos personales']=['Nacionalidad: '+natTxt(i),vis('nief_'+i)&&('NIE: '+vis('nief_'+i)),val('tel_'+i)&&('Tel: '+val('tel_'+i)),val('mail_'+i)].filter(Boolean).join(' · ');
if(!em){D[P+'Vivienda actual']=[vis('donde_'+i),vis('motivo_'+i)&&('Motivo: '+vis('motivo_'+i))].filter(Boolean).join(' · ');
D[P+'Situación laboral']=labTxt(k);D[P+'Ingresos netos (€/mes)']=eur(k)||'';D[P+'Detalle ingresos']=ingTxt(k);
D[P+'Avalista']=avTxt(i);D[P+'Ingresos avalista (€/mes)']=val('aval_'+i)==='Sí'?(eur('a'+i)||''):'';}
}
Object.assign(D,{'Mascota (negociable): tipo y tamaño':val('mascdet'),'Mascota (negociable): seguro de responsabilidad civil':val('mascseg'),'Acepta otra garantía':em?'':val('garantia'),'Nota':val('nota'),'Cómo nos conoció':val('fuente'),'Documentación pendiente':pend.join(' | '),'Resumen completo':resumen()});
return D;}

// ---------- Validación y envío ----------
f.addEventListener('input',e=>{const t=e.target;if(t.classList)t.classList.remove('err');pintar()});
f.addEventListener('change',e=>{if(e.target.type==='radio'){const o=e.target.closest('.opts');if(o)o.classList.remove('err')}else if(e.target.classList)e.target.classList.remove('err');const m=(e.target.id||'').match(/^natg_(\d)$/);if(m&&e.target.value!=='Española'&&$('doct_'+m[1]+'_dni').checked)$('doct_'+m[1]+'_nie').checked=true;if(m&&e.target.value==='Española'&&!$('doct_'+m[1]+'_dni').checked)$('doct_'+m[1]+'_dni').checked=true;pintar()});
// Todo lo visible es obligatorio, salvo: la visita, la nota, «(opcional)» y lo calculado automáticamente
function secName(el){const c=el.closest('section.card');if(!c)return '';
const m=c.id.match(/^tit_(\d)$/);if(m)return 'la ficha del titular '+m[1];
return ({sViv:'la vivienda',sVisita:'la visita',sPaso:'cómo queréis continuar',sEmp:'los datos de la empresa',sGar:'las garantías',sEnv:'las casillas de consentimiento'})[c.id]||'';}
function opcional(el){const n=el.name,vi=visita();
if(['web','nota','fuente','renta'].includes(n)||(el.closest('#sVisita')&&!['vcont','vtel','citaDia','citaHora'].includes(n)))return true;
if(vi&&((/^mail_\d$/.test(n)&&n!=='mail_1')||(/^tel_\d$/.test(n)&&n!=='tel_1')))return true;
const lab=el.id&&document.querySelector(`label[for="${el.id}"]`);return !!(lab&&/\((opcional|optional)\)/i.test(lab.textContent));}
function faltas(){
const bad=[],vistos=new Set();
for(const el of f.elements){
if(!el.name||!el.id||el.type==='file'||el.type==='hidden'||el.readOnly||el.disabled||!on(el.id))continue;
if(el.type==='checkbox'){if(['rgpd','veraz'].includes(el.id)&&!el.checked)bad.push([el.id,'las casillas de consentimiento']);continue;}
if(opcional(el))continue;
if(el.type==='radio'){if(vistos.has(el.name))continue;vistos.add(el.name);if(!f.querySelector(`input[name="${el.name}"]:checked`))bad.push([el.id,secName(el)]);continue;}
if(!String(el.value).trim())bad.push([el.id,secName(el)]);}
return bad;}
// ---------- Pantallas por pasos ----------
const PASOS=[['La vivienda',['sViv']],['Cómo seguir y visita',['sPaso','sVisita']],['Quién vivirá',['sEmp','p3','sGar','sAviso']],['Documentación y nota',['p4']],['Consentimiento y envío',['sEnv']]];
let paso=0;
const pasoDe=id=>{const el=$(id);return PASOS.findIndex(([,ss])=>ss.some(s=>$(s).contains(el)))};
function resumenFinal(){const o=$('ref').selectedOptions[0],viv=o&&o.value?o.text.split(' · ')[0]:'—',emp=empMode(),n=nAd();let ing=0,av=0,conAv=false;
if(!emp)for(let i=1;i<=n;i++){ing+=Math.round(eur(String(i)));if(val('aval_'+i)==='Sí'){conAv=true;av+=Math.round(eur('a'+i))}}
const pend=pendientes().reduce((x,[,m])=>x+m.length,0);
const docs=visita()?tr('Después de la visita'):(pend?tr('Pendiente de enviar'):tr('Adjunta'));
const rows=[[tr('Vivienda'),esc(viv)],[tr('Titulares'),emp?tr('Empresa'):n+(conAv?' · '+tr('con avalista'):'')]];
if(!emp&&ing>0)rows.push([tr('Ingresos de los titulares'),fmt(ing)+' €/'+tr('mes')+(av>0?' · '+tr('avalista')+' '+fmt(av)+' €/'+tr('mes'):'')]);
rows.push([tr('Documentación'),docs]);
$('sumFin').innerHTML=rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');}
function verPaso(n,scroll){paso=Math.max(0,Math.min(n,PASOS.length-1));
PASOS.forEach(([,ss],i)=>ss.forEach(s=>$(s).classList.toggle('off',i!==paso)));
$('stepNum').textContent='Paso '+(paso+1)+' de '+PASOS.length+' ·';$('stepName').textContent=PASOS[paso][0];$('stepper').innerHTML=PASOS.map((_,i)=>`<div class="c ${i<=paso?'on':'off'}">${i<paso?'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3" stroke="#fff" stroke-width="1.8" fill="none"/></svg>':i+1}</div>${i<PASOS.length-1?`<div class="ln${i<paso?' on':''}"></div>`:''}`).join('');
$('prev').classList.toggle('off',paso===0);$('next').classList.toggle('off',paso===PASOS.length-1);$('navMsg').textContent='';$('msg').textContent='';
if(paso===4)resumenFinal();applyLang();guardar();if(scroll)$('steps').scrollIntoView({block:'start'});}
function marcar(bad){f.querySelectorAll('.err').forEach(x=>x.classList.remove('err'));bad.forEach(([x])=>{const e=$(x);(e.type==='radio'?e.closest('.opts'):e).classList.add('err')});}
const textoFaltas=bad=>tr('Falta completar: ')+[...new Set(bad.map(([,s])=>s))].map(x=>tr(x)).join(', ')+'.';

// ---- Comprobación de perfil (paso 3) ----
let avisoOk=false;
const estIng=()=>{if(empMode())return 'ok';const r=num('renta'),n=nAd();if(!(r>0))return 'ok';let ing=0,av=0;for(let i=1;i<=n;i++){ing+=Math.round(eur(String(i)));if(val('aval_'+i)==='Sí')av+=Math.round(eur('a'+i))}if(ing+av<=0)return 'ok';const need=Math.round(r*RATIO);return ing>=need?'ok':(av>0&&ing+av>=need?'ok':(ing>=r*2?'ok':'no'))};
async function comprobar(){
const mas=Array.from({length:nAd()},(_,i)=>val('mascotas_'+(i+1))).filter(x=>x&&x!=='No');
const fum=Array.from({length:nAd()},(_,i)=>val('fuma_'+(i+1))).filter(x=>x==='Sí');
const q={accion:'comprobar',vivienda:$('ref').value,perfil:String(datos()['Perfil del grupo']||''),mascotas:mas.length?'Sí':'No',fumadores:fum.length?'Sí':'No'};
if(!ENDPOINT){const hijos=/hijos/.test(q.perfil);return {ok:true,resultado:hijos?'bloquea':((q.mascotas==='Sí'||q.fumadores==='Sí')?'avisa':'ok'),avisos:[q.mascotas==='Sí'?'mascotas':'',q.fumadores==='Sí'?'fumadores':''].filter(Boolean)}}
if(!COMPROBAR_ACTIVA)return {ok:true,resultado:'ok'};try{const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify(q)});return await r.json()}catch(e){return {ok:false}}}
async function pasoTres(){
if(estIng()==='no'){$('navMsg').textContent=tr('Con estos ingresos no podemos continuar. Añadid otro adulto que vaya a vivir en la casa o presentad un avalista.');return false}
const r=await comprobar();
if(r&&r.resultado==='bloquea'){$('bloqueo').classList.remove('hide');$('bloqOtra').focus();return false}
if(r&&r.resultado==='avisa'&&!avisoOk){const m=(r.avisos||[]).includes('mascotas');$('sAviso').classList.remove('hide');$('avisoMasc').classList.toggle('hide',!m);
$('avisoTxt').textContent=m?tr('El propietario de esta vivienda prefiere no tener animales. En algunos casos se valora según el tamaño y las condiciones. Contadnos cómo es vuestro animal y podéis seguir con la solicitud.'):tr('El propietario de esta vivienda prefiere no fumadores. Lo valoraremos al estudiar la solicitud. Podéis seguir.');
if(m){$('mascdet').focus();$('navMsg').textContent=tr('Falta completar: ')+tr('el animal')+'.';avisoOk=false;if(val('mascdet').trim()&&val('mascseg')){avisoOk=true;$('navMsg').textContent='';return true}return false}
avisoOk=true;$('navMsg').textContent=tr('Podéis seguir. Lo tendremos en cuenta al estudiar la solicitud.');return false}
return true}
$('bloqCerrar').addEventListener('click',()=>$('bloqueo').classList.add('hide'));
$('bloqOtra').addEventListener('click',()=>{$('bloqueo').classList.add('hide');verPaso(0,true);$('ref').focus()});
$('next').addEventListener('click',async()=>{if(val('duracion')==='Menos de 1 año'){$('navMsg').textContent=tr('Solo alquilamos con una duración mínima de 1 año.');$('duracion').focus();return;}const bad=faltas().filter(([id])=>pasoDe(id)===paso);marcar(bad);
if(bad.length){$('navMsg').textContent=textoFaltas(bad);$(bad[0][0]).focus();return;}
if(paso===2&&!(await pasoTres()))return;
if(paso===3&&!visita()&&!conFin()){const p=pendientes();if(p.length){abrirModal(p);return;}}
verPaso(paso+1,true);});
function abrirModal(p){$('mLista').innerHTML=p.map(([t,m])=>`<p class="grp">${esc(t)}</p><ul>${m.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`).join('');$('modal').classList.remove('hide');applyLang($('modal'));$('mNo').focus();}
const cerrarModal=()=>$('modal').classList.add('hide');
$('mNo').addEventListener('click',cerrarModal);
$('mSi').addEventListener('click',()=>{cerrarModal();verPaso(paso+1,true)});
$('mCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('alquiler@espetany.com');$('mCopy').textContent=tr('Copiado')}catch(e){$('mCopy').textContent=tr('No se pudo copiar; selecciona el texto')}setTimeout(()=>{$('mCopy').textContent=tr('Copiar')},2500)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').classList.contains('hide'))cerrarModal()});
$('uploads').addEventListener('click',e=>{const b=e.target.closest('[data-addx]');if(b){EXTRAS[b.dataset.addx]=(EXTRAS[b.dataset.addx]||0)+1;pintar()}});
$('topMeter').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
if(b.dataset.act==='adulto'){verPaso(0,true);$('adultos').focus();return}
let i=1;for(;i<=nAd();i++)if(val('aval_'+i)!=='Sí')break;if(i>nAd())i=1;
const s=$('aval_'+i);s.value='Sí';s.dispatchEvent(new Event('change',{bubbles:true}));s.scrollIntoView({block:'center'});s.focus();});
if($('empezarF'))$('empezarF').addEventListener('click',()=>{$('portada').classList.add('hide');document.body.classList.add('enform');$('formW').classList.remove('hide');verPaso(0,true);window.scrollTo(0,0);$('paso_finaer').checked=true;$('paso_finaer').dispatchEvent(new Event('change',{bubbles:true}))});
let irFin=false;$('finTerminar').addEventListener('click',()=>{irFin=true;verPaso(4,true)});
function empezarCon(id){$('portada').classList.add('hide');document.body.classList.add('enform');$('formW').classList.remove('hide');verPaso(0,true);window.scrollTo(0,0);if(id){$('ref').value=id;$('ref').dispatchEvent(new Event('change',{bubbles:true}));const w=$('ref').parentElement;if(w)w.classList.add('hide');let p=$('vivSel');if(!p){p=document.createElement('p');p.id='vivSel';p.style.fontWeight='700';$('ref').parentElement.parentElement.insertBefore(p,$('ref').parentElement)}const v=VIVIENDAS.find(x=>x.id===id);p.textContent=v?v.nombre:'';}}
function pintarCards(){const c=$('cards');if(!c)return;c.innerHTML=VIVIENDAS.map(v=>{const d=[v.m2?v.m2+' m²':'',v.hab?v.hab+(Number(v.hab)==1?' hab.':' hab.'):'',v.banos?v.banos+(Number(v.banos)==1?' baño':' baños'):''].filter(Boolean).join(' · ');return `<div class="vcard">${v.foto?`<img src="${esc(v.foto)}" alt="${esc(v.nombre)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div class="in"><div class="price">${fmt(v.renta)} €/mes</div><b>${esc(v.nombre)}</b><div class="st">${esc(d)}</div><div class="b"><button type="button" class="btn" data-viv="${esc(v.id)}">Empezar solicitud</button>${v.enlace?`<a class="btn o" href="${esc(v.enlace)}" target="_blank" rel="noopener">Ver más información</a>`:''}</div></div></div>`}).join('');pintarZonas()}
function zonasDisp(){const z=[...new Set(VIVIENDAS.map(v=>v.zona).filter(Boolean))];return z.length?z:['Huelin','La Trinidad']}
function pintarZonas(){const l=$('zl');if(!l)return;const sel=[...l.querySelectorAll('input:checked')].map(x=>x.value);l.innerHTML=zonasDisp().map(z=>`<label><input type="checkbox" value="${esc(z)}"${sel.includes(z)?' checked':''}>${esc(z)}</label>`).join('')+'<button type="button" class="btn" id="zok" style="margin-top:6px">Listo</button>'}
function zonasTxt(){const v=[...$('zl').querySelectorAll('input:checked')].map(x=>x.value);return v.length?v.join(', '):'Cualquier zona'}
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.viv){empezarCon(t.dataset.viv);return}
if(t.dataset&&t.dataset.m){$(t.dataset.m).classList.remove('hide');return}
if(t.dataset&&t.dataset.go){const s=$(t.dataset.go);if(s)s.scrollIntoView({behavior:'smooth'});return}
if(t.classList&&t.classList.contains('mcl')||(t.classList&&t.classList.contains('modal'))){document.querySelectorAll('.modal').forEach(m=>m.classList.add('hide'));return}
if(t.id==='zsel'){$('zl').classList.toggle('hide');return}
if(t.id==='zok'){$('zl').classList.add('hide');$('zsel').textContent=zonasTxt();return}
if(t.closest&&t.closest('#zl')&&t.type==='checkbox'){$('zsel').textContent=zonasTxt();}});
$('le_cuando').addEventListener('change',()=>$('le_mes').classList.toggle('hide',$('le_cuando').value!=='Mes concreto'));
$('le_tipo').addEventListener('change',()=>$('le_contw').classList.toggle('hide',$('le_tipo').value!=='Cuenta ajena'));
$('le_nac').addEventListener('input',()=>{const n=$('le_nac').value.trim().toLowerCase();$('le_niew').classList.toggle('hide',!n||/^(espa(ñ|n)ola?|espa(ñ|n)a|spanish|spain)$/.test(n))});
$('le_masc').addEventListener('change',()=>$('le_mascw').classList.toggle('hide',$('le_masc').value!=='Sí'));
$('le_sig').addEventListener('click',()=>{$('le1').classList.add('hide');$('le2').classList.remove('hide')});
$('le_env').addEventListener('click',async()=>{const er=$('le_err');er.classList.add('hide');if(!$('le_nom').value.trim()||!$('le_tel').value.trim()||!$('le_mail').value.trim()){er.textContent=tr('Indica tu nombre, un teléfono de contacto y tu correo electrónico.');er.classList.remove('hide');return}const vis=i=>!$(i).closest('.hide');const falt=[['le_ing'],['le_tipo'],['le_cont'],['le_pers'],['le_nac'],['le_nie'],['le_masc'],['le_mastipo'],['le_fuma']].filter(([i])=>{const w=$(i);const pw=w.parentElement;return !pw.classList.contains('hide')&&!w.value.trim()});if($('le_cuando').value==='Mes concreto'&&!$('le_mes').value){er.textContent=tr('Elige el mes en el que te gustaría mudarte.');er.classList.remove('hide');$('le1').classList.remove('hide');$('le2').classList.add('hide');return}if(falt.length){er.textContent=tr('Completa todos los campos marcados con * para poder apuntarte.');er.classList.remove('hide');$(falt[0][0]).focus();return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('le_mail').value.trim())){er.textContent=tr('El correo electrónico no parece válido. Revísalo, por favor.');er.classList.remove('hide');return}if(!$('le_ok').checked){er.textContent='Marca la casilla para poder contactarte.';er.classList.remove('hide');return}
const d={nombre:$('le_nom').value.trim(),telefono:$('le_tel').value.trim(),email:$('le_mail').value.trim(),mudanza:$('le_cuando').value,mes:$('le_mes').value,zonas:zonasTxt(),habitaciones:$('le_hab').value,parking:$('le_park').value,nota:$('le_nota').value.trim(),ingresos:$('le_ing').value.trim(),tipoIngresos:$('le_tipo').value,contrato:$('le_tipo').value==='Cuenta ajena'?$('le_cont').value:'',personas:$('le_pers').value,nacionalidad:$('le_nac').value.trim(),nie:$('le_niew').classList.contains('hide')?'':$('le_nie').value,mascota:$('le_masc').value,mascotaTipo:$('le_masc').value==='Sí'?$('le_mastipo').value.trim():'',fuma:$('le_fuma').value,acepta:'Sí',idioma:document.documentElement.lang||'es'};
$('le_env').disabled=true;try{if(ENDPOINT){const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({tipo:'espera',datos:d})});const j=await r.json();if(!j.ok)throw 0}$('le2').classList.add('hide');$('le_fin').classList.remove('hide')}catch(x){er.textContent='No hemos podido enviarlo. Inténtalo de nuevo en un momento.';er.classList.remove('hide');$('le_env').disabled=false}});
$('prev').addEventListener('click',()=>verPaso(paso-1,true));
f.addEventListener('submit',e=>{
e.preventDefault();
if(paso<PASOS.length-1||val('duracion')==='Menos de 1 año'){if(paso===PASOS.length-1)verPaso(0,true);$('next').click();return;}
const bad=faltas();marcar(bad);
if(bad.length){const p0=pasoDe(bad[0][0]),salto=p0!==paso;if(salto)verPaso(p0,true);(salto?$('navMsg'):$('msg')).textContent=textoFaltas(bad);$(bad[0][0]).focus();return;}
$('msg').textContent='';
if(!ENDPOINT){$('out').textContent=resumen();PASOS.forEach(([,ss])=>ss.forEach(s=>$(s).classList.add('off')));['nav','steps','topMeter'].forEach(x=>$(x).classList.add('off'));$('resumen').classList.remove('hide');applyLang();window.scrollTo(0,0);$('resumen').scrollIntoView({block:'start'});return;}
enviar();
});
// ---------- Borrador guardado en el dispositivo ----------
const KEY='espetany-borrador';let refGuardado='',enviado=false;
function guardar(){if(enviado)return;try{const o={_paso:paso};for(const el of f.elements){if(!el.name||el.type==='file'||el.name==='web')continue;
if(el.type==='radio'){if(el.checked)o[el.name]=el.value}else if(el.type==='checkbox')o[el.name]=el.checked;else if(el.value)o[el.name]=el.value}
localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function cargar(){let o;try{o=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(!o)return 0;
for(const el of f.elements){if(!el.name||el.type==='file'||!(el.name in o))continue;const v=o[el.name];
if(el.type==='radio')el.checked=el.value===v;else if(el.type==='checkbox')el.checked=!!v;else el.value=v}
refGuardado=o.ref||'';return o._paso||0}
let tGuardar;f.addEventListener('input',()=>{clearTimeout(tGuardar);tGuardar=setTimeout(guardar,300)});f.addEventListener('change',()=>guardar());
function borrar(){enviado=true;clearTimeout(tGuardar);try{localStorage.removeItem(KEY)}catch(e){}}
let resetArmado=false;
$('reset').addEventListener('click',()=>{if(!resetArmado){resetArmado=true;$('reset').textContent=tr('¿Seguro? Pulsa otra vez para borrarlo todo');setTimeout(()=>{resetArmado=false;$('reset').textContent=tr('Borrar y empezar de nuevo')},5000);return;}
borrar();location.reload();});
$('otra').addEventListener('click',()=>{borrar();location.reload();});
const b64=fl=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=ko;r.readAsDataURL(fl)});
async function enviar(){
const btn=$('enviar'),msg=$('msg');
const files=[];for(const x of fileInputs())for(const fl of x.files)files.push([x.dataset.who+' - '+x.dataset.doc,fl]);
if(files.find(([,fl])=>fl.size>MAX_MB_ARCHIVO*1048576)){msg.textContent=tr('Hay un archivo de más de 5 MB. Redúcelo o envíalo después.');return;}
if(files.find(([,fl])=>!/\.(pdf|png|jpe?g)$/i.test(fl.name))){msg.textContent=tr('Solo se admiten archivos PDF, JPG o PNG.');return;}
btn.disabled=true;msg.textContent=tr('Enviando…');
try{
const archivos=[];for(const [doc,fl] of files)archivos.push({doc,nombre:fl.name,tipo:fl.type,base64:await b64(fl)});
const res=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({web:$('web').value,datos:datos(),archivos})});
const j=await res.json();if(!j.ok)throw new Error(j.error||'error');
f.querySelectorAll('section.card').forEach(c=>c.classList.add('hide'));['p3','p4'].forEach(x=>$(x).classList.add('hide'));['nav','steps','topMeter'].forEach(x=>$(x).classList.add('hide'));borrar();
$('graciasVisita').classList.toggle('hide',!visita());$('graciasCita').classList.toggle('hide',!yaCita());$('graciasCitaCuando').textContent=citaTxt();$('graciasFin').classList.toggle('hide',!irFin);$('gracias').classList.remove('hide');applyLang();window.scrollTo(0,0);$('gracias').scrollIntoView({block:'start'});
}catch(e){msg.textContent=tr('No se ha podido enviar. Revisa tu conexión e inténtalo de nuevo.');}
finally{btn.disabled=false}
}
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('out').textContent);$('cmsg').textContent=tr('Copiado')}catch(e){$('cmsg').textContent=tr('No se pudo copiar; selecciona el texto')}});
$('editar').addEventListener('click',()=>{$('resumen').classList.add('hide');['nav','steps','topMeter'].forEach(x=>$(x).classList.remove('off'));verPaso(PASOS.length-1,true)});

// ---------- Viviendas ----------
function pintarViviendas(){const sel=$('ref').value||refGuardado;$('ref').innerHTML=ELIGE+VIVIENDAS.map(v=>`<option value="${esc(v.id)}">${esc(v.nombre)} · ${fmt(v.renta)} €/mes</option>`).join('');$('ref').value=sel;applyLang($('ref'));}
pintarViviendas();pintarCards();
if(ENDPOINT){fetch('https://open.er-api.com/v6/latest/EUR').then(r=>r.json()).then(j=>{if(j&&j.rates){Object.keys(RATES).forEach(c=>{if(j.rates[c])RATES[c]=j.rates[c]});const d=new Date(j.time_last_update_unix*1000);TASAS_FECHA=d.toLocaleDateString('es-ES');pintar()}}).catch(()=>{});}
if(ENDPOINT){$('demo').classList.add('hide');fetch(ENDPOINT+'?viviendas=1').then(r=>r.json()).then(j=>{if(j.ok&&j.viviendas.length){VIVIENDAS=j.viviendas;pintarViviendas();pintarCards()}}).catch(()=>{})}
document.querySelectorAll('option').forEach(x=>{if(!x.hasAttribute('value'))x.value=x.text});
$('ref').addEventListener('change',()=>{const v=VIVIENDAS.find(x=>x.id===$('ref').value);$('renta').value=v?v.renta:'';pintar()});
$('lang_es').addEventListener('click',()=>{setLang('es');if(location.hash==='#en')history.replaceState(null,'',location.pathname+location.search)});
$('lang_en').addEventListener('click',()=>setLang('en'));
addEventListener('hashchange',()=>{if(location.hash==='#en')setLang('en')});
let ini='es';try{ini=localStorage.getItem('espetany-lang')||'es'}catch(e){}
if(location.hash==='#en')ini='en';
setLang(ini);
let hay=false;try{hay=!!localStorage.getItem(KEY)}catch(e){}
const pasoIni=cargar();if($('ref').value!==refGuardado)pintarViviendas();pintar();
if(hay){$('portada').classList.add('hide');document.body.classList.add('enform');$('formW').classList.remove('hide');verPaso(pasoIni,false);}
else{applyLang();}
}

