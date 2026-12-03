const form=document.getElementById('roi-form');
form?.addEventListener('submit',event=>{
  event.preventDefault();
  const inversion=Number(document.getElementById('inversion').value);
  const ahorro=Number(document.getElementById('ahorro').value);
  const out=document.getElementById('roi-resultado');
  if(inversion<=0||ahorro<=0){out.textContent='Introduce cantidades mayores que cero.';return;}
  const meses=inversion/ahorro;
  out.textContent='Recuperación estimada: '+meses.toLocaleString('es-ES',{maximumFractionDigits:1})+' meses. Es una simulación: el ahorro real debe comprobarse con facturas.';
});
document.getElementById('ejemplo-roi')?.addEventListener('click',()=>{
 document.getElementById('inversion').value=1200;
 document.getElementById('ahorro').value=150;
 form.requestSubmit();
});
