(() => {
const el = document.getElementById('square-footage-calculator');
if (!el) return;
const es = document.documentElement.lang === 'es';
const track = event => window.Analytics?.track(event, {placement:'guide_tool'});
const rooms = el.querySelector('[data-rooms]'), units = el.querySelector('select'), plus = el.querySelector('[data-add]');
const example = rooms.firstElementChild.cloneNode(true);
let used = false;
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
function changed(){update();if(!used && [...rooms.querySelectorAll('input')].every(i=>i.validity.valid)){track('area_calculated');used=true;}}
rooms.addEventListener('input',changed);
rooms.addEventListener('click',e=>{if(e.target.closest('button')&&rooms.childElementCount>1){e.target.closest('[data-room]').remove();changed();plus.focus();}});
units.addEventListener('change',update);
plus.addEventListener('click',()=>{
  if(rooms.childElementCount>=24)return;
  const row=example.cloneNode(true);row.querySelectorAll('input').forEach(i=>i.value='');rooms.append(row);update();row.querySelector('input').focus();
});
el.querySelector('[data-reset]').addEventListener('click',()=>{rooms.replaceChildren(example.cloneNode(true));units.selectedIndex=0;update()});
update();
})();
