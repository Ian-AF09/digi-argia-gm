// Lee el CSV de medidas y agrupa por hora para que los gráficos sean ligeros.
let lecturas = [];
let grafTemp = null;
let grafPot = null;
const formato = (n, dec=1) => Number(n).toLocaleString('es-ES',{minimumFractionDigits:dec,maximumFractionDigits:dec});
const fechaCorta = s => s.slice(8,10)+'/'+s.slice(5,7)+' '+s.slice(11,16);
function media(rows,key){return rows.length?rows.reduce((s,r)=>s+Number(r[key]),0)/rows.length:0;}
function agregarHora(rows){
  const grupos={};
  rows.forEach(r=>{const key=r.fecha_hora.slice(0,13);(grupos[key]??=[]).push(r);});
  return Object.entries(grupos).map(([key,items])=>({
    hora:key.replace(' ','T')+':00',
    temperatura:Math.max(...items.map(x=>x.temperatura_borne_c)),
    potencia:media(items,'potencia_kw')
  }));
}
function crearGrafico(id, existente, labels, data, nombre, color, lineas=[]){
  if(existente)existente.destroy();
  return new Chart(document.getElementById(id),{
    type:'line',
    data:{labels,datasets:[{label:nombre,data,borderColor:color,backgroundColor:color+'22',fill:true,tension:.25,pointRadius:0,borderWidth:2},...lineas.map(l=>({label:l.label,data:labels.map(()=>l.value),borderColor:l.color,borderDash:[6,5],pointRadius:0,borderWidth:1.5,fill:false}))]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{position:'bottom'}},scales:{x:{ticks:{maxTicksLimit:8,maxRotation:0}},y:{beginAtZero:false}}}
  });
}
function actualizarVista(){
  const cuadro=document.getElementById('cuadro').value;
  const desde=document.getElementById('desde').value;
  const hasta=document.getElementById('hasta').value;
  const rows=lecturas.filter(r=>r.cuadro===cuadro&&r.fecha_hora.slice(0,10)>=desde&&r.fecha_hora.slice(0,10)<=hasta);
  if(!rows.length){document.getElementById('estado-datos').textContent='No hay lecturas para ese filtro.';return;}
  const agrupadas=agregarHora(rows);
  const labels=agrupadas.map(x=>fechaCorta(x.hora));
  grafTemp=crearGrafico('graf-temp',grafTemp,labels,agrupadas.map(x=>x.temperatura),'Temperatura máxima horaria (°C)','#e07a28',[{label:'Aviso amarillo · 50 °C',value:50,color:'#d69a16'},{label:'Aviso rojo · 70 °C',value:70,color:'#c93434'}]);
  grafPot=crearGrafico('graf-pot',grafPot,labels,agrupadas.map(x=>x.potencia),'Potencia media horaria (kW)','#155eef',[{label:'Potencia contratada · 80 kW',value:80,color:'#c93434'}]);
  const energia=rows.reduce((s,r)=>s+r.energia_kwh,0);
  const maxPot=Math.max(...rows.map(r=>r.potencia_kw));
  const maxTemp=Math.max(...rows.map(r=>r.temperatura_borne_c));
  document.getElementById('kpi-energia').textContent=formato(energia,0);
  document.getElementById('kpi-potencia').textContent=formato(maxPot,1);
  document.getElementById('kpi-fp').textContent=formato(media(rows,'factor_potencia'),3);
  document.getElementById('kpi-temp').textContent=formato(maxTemp,1);
  const last=rows[rows.length-1], sem=document.getElementById('semaforo');
  const estado=last.temperatura_borne_c>70?'rojo':last.temperatura_borne_c>=50?'amarillo':'verde';
  sem.className='tag '+(estado==='rojo'?'red':estado==='amarillo'?'amber':'green');
  sem.textContent=(estado==='rojo'?'🔴 Alerta roja':estado==='amarillo'?'🟡 Atención':'🟢 Normal')+' · '+formato(last.temperatura_borne_c,1)+' °C';
  document.getElementById('estado-datos').textContent=rows.length.toLocaleString('es-ES')+' lecturas · '+cuadro+' · '+desde.split('-').reverse().join('/')+' a '+hasta.split('-').reverse().join('/');
}
Papa.parse('datos/lecturas_cuadros.csv',{download:true,header:true,dynamicTyping:true,skipEmptyLines:true,complete:r=>{
  lecturas=r.data.filter(x=>x.fecha_hora&&x.cuadro);
  document.getElementById('desde').value='2026-10-05';
  document.getElementById('hasta').value='2026-11-15';
  actualizarVista();
},error:()=>document.getElementById('estado-datos').textContent='No se pudo cargar el CSV de lecturas.'});
document.getElementById('filtrar')?.addEventListener('click',actualizarVista);
