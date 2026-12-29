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
const drawings=[
  `<path d="M8 57H60 M13 56V51H37V56 M18 51L22 44H30L33 51 M21 39L29 16M30 41L38 19 M37 9L63 19M35 17L59 26"/>
   <circle cx="26" cy="41" r="6"/><circle cx="26" cy="41" r="2"/>
   <circle cx="34" cy="13" r="6"/><circle cx="34" cy="13" r="2"/>
   <circle cx="63" cy="23" r="4"/><path d="M63 27V33M55 39V33H71V39 M59 37H67V45H59Z"/>
   <path opacity=".6" stroke-dasharray="2 4" d="M40 43Q57 54 78 46"/>`,
  `<path d="M18 57H64M24 57L37 10H45L58 57 M29 40H53 M34 22H48 M28 56L53 40 34 22 45 10 M54 56L29 40 48 22 37 10 M34 8L41 3 48 8H34Z"/>
   <path d="M35 15L19 19V22H63V19L47 15 M31 28L12 32V35H70V32L51 28 M19 22V27 M63 22V27 M12 35V41 M70 35V41"/>
   <path opacity=".6" d="M1 22Q9 28 19 27 M63 27Q72 31 82 24 M1 39L12 41 M70 41L82 39"/>`
];
document.querySelectorAll('.education-grid article').forEach((el,i)=>{
  el.querySelector('.meta').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 84 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${drawings[i]}</svg>`);
  el.querySelector('p').insertAdjacentHTML('afterbegin',pin);
});
})();
