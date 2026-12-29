'use strict';
(()=>{
const timeline=document.querySelector('.timeline');
const rows=[...timeline.querySelectorAll('.career-row')];
const colors=['#ffd06a','#ff906f','#de95ff','#76bcff','#66dfbb'];
const pin='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg>';
rows.forEach((row,i)=>{
  row.style.setProperty('--tone',colors[i%colors.length]);
  row.classList.toggle('current',/present/i.test(row.querySelector('.meta').textContent));
  row.querySelector('.meta span').insertAdjacentHTML('afterbegin',pin);
  row.insertAdjacentHTML('beforeend','<i class="node" aria-hidden="true"></i>');
});
const rail=document.createElement('div');
rail.className='rail';
rail.setAttribute('aria-hidden','true');
rail.innerHTML='<i></i>';
timeline.append(rail);
const nodes=rows.map(row=>row.querySelector('.node'));
function position(){
  const y=el=>el.getBoundingClientRect().top+el.offsetHeight/2-timeline.getBoundingClientRect().top;
  rail.style.top=y(nodes[0])+'px';
  rail.style.height=y(nodes.at(-1))-y(nodes[0])+'px';
  update();
}
function update(){
  const box=rail.getBoundingClientRect();
  const travel=innerHeight*.47-box.top;
  rail.firstChild.style.transform='translateY('+Math.min(box.height,Math.max(0,travel))+'px)';
  rail.firstChild.style.opacity=travel>10&&travel<box.height-10?1:0;
}
if(nodes.length){
  new ResizeObserver(position).observe(timeline);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',position);
  position();
}
const cap=`
  <path d="M5 18 40 4 75 18 40 32Z" fill="currentColor" fill-opacity=".09"/>
  <path d="M19 24v11Q40 48 61 35V24"/>
  <path d="M40 18 69 20.4"/>
  <ellipse cx="40" cy="18" rx="2.6" ry="1.5" fill="currentColor"/>
  <g class="tassel">
    <path d="M69 20.4V33"/>
    <circle cx="69" cy="35" r="2"/>
    <path d="M68 37 66 44Q69 45 72 44L70 37Z" fill="currentColor" fill-opacity=".3"/>
  </g>`;
const diploma=`
  <g transform="rotate(-8 40 52)">
    <path d="M20 47H60C65 47 65 57 60 57H20"/>
    <ellipse cx="20" cy="52" rx="3.5" ry="5"/>
    <path d="M20 54Q17 50 21 50M37 47V57L35 62 40 60 45 62 43 57V47"/>
    <circle cx="40" cy="52" r="3" fill="currentColor"/>
  </g>`;
document.querySelectorAll('.education-grid article').forEach(el=>{
  const master=/master/i.test(el.querySelector('h3').textContent);
  el.querySelector('.meta').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 84 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><g transform="translate(0 ${master?0:7})">${cap}</g>${master?diploma:''}</svg>`);
  el.querySelector('p').insertAdjacentHTML('afterbegin',pin);
});
})();
