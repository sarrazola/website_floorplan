(() => {
const el = document.getElementById('square-footage-calculator');
if (!el) return;
const es = document.documentElement.lang === 'es';
const embedded = document.querySelector('script[data-events-only]') !== null;
const placement = embedded ? 'calculator_embed' : 'guide_tool';
const rooms = el.querySelector('[data-rooms]'), units = el.querySelector('select'), plus = el.querySelector('[data-add]');
const example = rooms.firstElementChild.cloneNode(true);
let measured = false;
const numbers = new Intl.NumberFormat(es?'es-ES':'en-US',{maximumFractionDigits:2});
function update(){
  let sum=0, valid=true;
  [...rooms.children].forEach((row,i)=>{
    let fields=row.querySelectorAll('input');
    row.querySelector('b').textContent=(es?'Espacio ':'Space ')+(i+1);
    let remove=row.querySelector('button');
    remove.hidden=rooms.childElementCount===1;
    remove.setAttribute('aria-label',(es?'Quitar espacio ':'Remove space ')+(i+1));
    let values=[...fields].map(f=>f.valueAsNumber);
    if([...fields].some(f=>!f.validity.valid || !Number.isFinite(f.valueAsNumber) || f.valueAsNumber<=0))valid=false;
    sum+=values[0]*values[1];
  });
  plus.disabled = rooms.childElementCount>=24;
  let metric=units.value==='m';
  const area=(val,suffix)=>numbers.format(val)+' '+suffix;
  const feet=area(metric?sum/0.09290304:sum,'ft²'),meters=area(metric?sum:sum*0.09290304,'m²');
  el.querySelector('output').textContent=!valid?(es?'Revisa las medidas':'Check measurements'):(metric?meters:feet);
  el.querySelector('[data-total]').textContent=valid?(metric?feet:meters):(es?'Usa valores positivos de hasta 100.000.':'Use positive numbers up to 100,000.');
}
// Recalculate as the user types. Count one confirmed valid result per page,
// never the prefilled example, a reset, an intermediate digit or an empty row.
function confirmed(){
  if (measured || ![...rooms.querySelectorAll('input')].every(input=>input.validity.valid)) return;
  const edited = [...rooms.querySelectorAll('input')].some(input=>input.value !== input.defaultValue);
  if (!edited && units.selectedIndex === 0 && rooms.childElementCount === 1) return;
  measured = true;
  el.dataset.areaCalculated = 'true';
  window.Analytics?.track('area_calculated', {placement});
}
rooms.addEventListener('input',update);
rooms.addEventListener('change',confirmed);
rooms.addEventListener('keydown',event=>{if(event.key==='Enter' && event.target.matches('input')) confirmed();});
rooms.addEventListener('click',e=>{if(e.target.closest('button')&&rooms.childElementCount>1){e.target.closest('[data-room]').remove();update();plus.focus();}});
units.addEventListener('change',()=>{update();confirmed();});
plus.addEventListener('click',()=>{
  if(rooms.childElementCount>=24)return;
  const row=example.cloneNode(true);row.querySelectorAll('input').forEach(i=>i.value='');rooms.append(row);update();row.querySelector('input').focus();
});
el.querySelector('[data-reset]').addEventListener('click',()=>{rooms.replaceChildren(example.cloneNode(true));units.selectedIndex=0;update()});
update();
})();
