// Prototipo de partes. Los envíos se guardan solo en este navegador.
// Para sincronización real hay que conectar un Google Form y una hoja publicada.
const STORAGE_KEY = 'argia-partes-demo';
const form = document.getElementById('parte-form');
const tbody = document.getElementById('partes-body');
const status = document.getElementById('partes-status');
const csvUrl = 'datos/partes_ejemplo.csv';
const demoRows = [];

function leerLocales() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function guardarLocales(rows) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}
function escapar(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function pintar(rows) {
  const ordenados = [...rows].reverse().slice(0,20);
  tbody.innerHTML = ordenados.map(r => {
    const terminado = String(r['¿Trabajo terminado?'] || r.terminado || '').toLowerCase();
    const abierto = terminado === 'no' || terminado === 'false';
    return '<tr class="' + (abierto ? 'row-open' : '') + '">' +
      '<td>' + escapar(r['Marca temporal'] || r.fecha || '') + '</td>' +
      '<td>' + escapar(r['Código de técnico'] || r.tecnico || '') + '</td>' +
      '<td>' + escapar(r.Cliente || r.cliente || '') + '</td>' +
      '<td>' + escapar(r['Tipo de intervención'] || r.tipo || '') + '</td>' +
      '<td>' + escapar(r.Horas || r.horas || '') + '</td>' +
      '<td>' + (abierto ? '<span class="tag amber">Pendiente</span>' : '<span class="tag green">Terminado</span>') + '</td></tr>';
  }).join('');
  document.getElementById('stat-partes').textContent = rows.length;
  document.getElementById('stat-horas').textContent = rows.reduce((s,r)=>s+Number(r.Horas||r.horas||0),0).toLocaleString('es-ES',{maximumFractionDigits:1});
  document.getElementById('stat-abiertos').textContent = rows.filter(r=>String(r['¿Trabajo terminado?']||r.terminado||'').toLowerCase()==='no').length;
  document.getElementById('stat-tipos').textContent = new Set(rows.map(r=>r['Tipo de intervención']||r.tipo)).size;
}
async function actualizar() {
  status.textContent = 'Cargando partes de ejemplo…';
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) throw new Error('No se pudo leer el CSV');
    const csv = await response.text();
    Papa.parse(csv, {header:true,skipEmptyLines:true,complete: result => {
      const local = leerLocales();
      pintar([...result.data,...local]);
      status.textContent = 'Historial de ejemplo cargado. Los registros nuevos de esta demo solo se guardan en este dispositivo.';
    },error: () => { status.textContent = 'Error al interpretar el CSV.'; }});
  } catch (error) {
    status.textContent = 'No se pudo cargar el historial. Comprueba la conexión y pulsa Actualizar.';
    pintar(leerLocales());
  }
}
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data['Marca temporal'] = new Date().toLocaleString('es-ES');
    const local = leerLocales();
    local.push(data);
    guardarLocales(local);
    form.reset();
    actualizar();
    status.textContent = 'Parte guardado en este navegador. Aún no se ha enviado a una hoja compartida.';
  });
}
document.getElementById('btn-actualizar')?.addEventListener('click', actualizar);
const qrTarget = document.getElementById('qr-code');
if (qrTarget && typeof QRCode !== 'undefined') {
  new QRCode(qrTarget, {text: location.href.split('#')[0] + '#formulario', width:128, height:128});
}
actualizar();
