const $=s=>document.querySelector(s),esc=escapeHTML;
const cats=['Events & Conferences','Career & Work','Milestones','Robotics','Technical Blogs','Life & Travel'];
const tones=['#ff8585','#ffaf66','#ffdc78','#73dfac','#74c1ff','#c4a4ff'];
const color=x=>tones[cats.indexOf(x)]||'#ffd06a';
const response=await fetch('field-notes.json',{cache:'no-cache'});
if(!response.ok)throw Error('Missing field notes');
const notes=await response.json();
let filter='All';
const active=[...new Set(notes.map(note=>note.category))];
$('#filters').hidden=active.length<2;
$('#filters').innerHTML=['All',...active].map(x=>`<button style="--tone:${color(x)}">${esc(x)}</button>`).join('');
$('#filters').onclick=e=>{if(e.target.tagName==='BUTTON'){filter=e.target.textContent;render()}};
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const monthFormat=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
function render(){
 notes.sort((a,b)=>b.date.localeCompare(a.date));
 let year='';
 for(const el of $('#filters').children)el.setAttribute('aria-pressed',el.textContent===filter);
 $('#feed').innerHTML=notes.map((n,i)=>{
 if(filter!=='All'&&n.category!==filter)return '';

 const y=n.date.slice(0,4),heading=y!==year?`<h2 class="year">${y}</h2>`:'';
 year=y;
 const photos=n.images||[],url=/^https?:\/\//i.test(n.link)?safeURL(n.link):'';
 return heading+`<article style="--tone:${color(n.category)}">
 <div class="when"><time datetime="${esc(n.date)}">${(n.date.length===7?monthFormat:dateFormat).format(new Date(n.date))}</time><span>${esc(n.location)}</span></div>
 <div class="entry"><div class="kind">${esc(n.category)}</div>
 <h3>${esc(n.title)}</h3>
 <div class="story">
 ${photos.length?`<div class="photos" data-total="${photos.length}">${photos.slice(0,2).map((src,j)=>`<button data-index="${i}" data-photo="${j}" aria-label="Open photo ${j+1} of ${photos.length}"><img src="${esc(src)}" alt="${esc(n.title)}" loading="lazy">${j===1&&photos.length>2?`<span>+${photos.length-2}</span>`:''}</button>`).join('')}</div>`:''}
 <div><p>${esc(n.description)}</p>
 ${n.article?`<details><summary>Read the article</summary><p>${esc(n.article)}</p></details>`:''}
 <div class="links">${photos.length>1?`<button data-index="${i}" data-photo="0">View gallery (${photos.length})</button>`:''}${external(url,n.linkText||'Learn more')} ${url?'↗':''}</div></div></div></div></article>`
 }).join('')||'<p class="empty">No notes in this category yet.</p>';
 document.querySelectorAll('.photos img').forEach(im=>{
 function check(){if(im.naturalWidth&&im.naturalWidth<=300&&im.closest('.photos').dataset.total==='1')im.closest('.story').classList.add('logo')}
 im.onload=check;check()
 });
}
const viewer=$('#gallery');
let current,slide;
function view(j){
 slide=(j+current.images.length)%current.images.length;
 $('#gallery img').src=current.images[slide];$('#gallery img').alt=current.title;
 $('#gallery span').textContent=current.title+' · '+(slide+1)+' / '+current.images.length;
 $('#prev').hidden=$('#next').hidden=current.images.length===1;
}
$('#feed').onclick=e=>{const el=e.target.closest('[data-photo]');if(!el)return;current=notes[+el.dataset.index];view(+el.dataset.photo);viewer.showModal()};
$('#prev').onclick=()=>view(slide-1);$('#next').onclick=()=>view(slide+1);
document.addEventListener('keydown',e=>{
 if(!viewer.open)return;
 if(e.key==='ArrowRight')view(slide+1);
 if(e.key==='ArrowLeft')view(slide-1);
});
viewer.querySelector('.close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
render();
import('./photographer.js').then(({start})=>start(notes.flatMap(n=>n.images).slice(0,3)))
  .catch(error=>{document.querySelector('.studio').remove();console.warn(error)});
