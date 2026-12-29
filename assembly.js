'use strict';
(()=>{
const canvas=document.querySelector('.assembly canvas'),c=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI}=Math,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>(x=clamp(x),x*x*(3-2*x));
let w,h,scale,W,H,t=1.5,handle,last,visible=false;
const palette=['#ff7369','#ff9d49','#ffcf54','#69e0ac','#56caff','#b08aff'];
const gold='#f5b545',metal='#727a86',ink='#101216',ivory='#ccd0d1';
function path(points,col,width=1,fill=''){
 c.beginPath();for(const p of points)c.lineTo(...p);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(col){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
}
function rect(x,y,a,b,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
}
function oval(x,y,r,b,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,b,0,0,PI*2);c.fill()}
function dot(x,y,r,col){oval(x,y,r,r,col)}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#13131400');rect(x-r,y-r,2*r,2*r,g)
}

function motor(x,y,r){
 dot(x,y,r+2,ink);dot(x,y,r,gold);dot(x,y,r*.79,'#30343b');dot(x,y,r*.54,ink);dot(x,y,r*.31,ivory);
 for(let i=0;i<6;i++)dot(x+cos(i*PI/3)*r*.67,y+sin(i*PI/3)*r*.67,r*.06,'#c7c7c7')
}
function part(x,y,id){
 const col=palette[id],a=x-17,b=y-34;
 oval(x,y+1,19,4,'#0006');
 if(id%3===0){
 rect(a,b,34,34,col,3);rect(a,b,34,5,'#ffffff3d',2);rect(x+7,b,10,34,'#0003',2);
 rect(x-12,b+10,14,12,'#0002',2);rect(x-9,b+13,8,6,'#ffffff47',1)
 }else if(id%3===1){
 oval(x,y-4,17,5,col);rect(a,b+4,34,26,col);
 rect(a+21,b+4,12,26,'#0003');rect(a+5,b+4,4,26,'#fff3');
 oval(x,b+4,17,5,col);oval(x,b+4,16,5,'#fff3');oval(x,b+4,8,2.7,'#131314ac')
 }else{
 const pts=Array.from({length:6},(_,i)=>[x+18*cos(i*PI/3),y-17+18*sin(i*PI/3)]);
 path(pts,null,0,col);path([pts[4],pts[5],pts[0]],null,0,'#fff4');
 dot(x,y-17,9,'#17191f');dot(x+2,y-15,6,'#08090b')
 }
}
function tracking(x,y,col,alpha){
 c.save();c.globalAlpha=clamp(alpha);
 for(let i of [-1,1])for(let j of [-1,1]){
 const a=x+i*24,b=y-17+j*24;
 path([[a-i*8,b],[a,b],[a,b-j*8]],col,1.6)
 }
 c.restore()
}
function belt(end,y,shift){
 const width=end+38;
 for(let x=45;x<end;x+=145){
 rect(x,y+20,11,45,'#35383f');rect(x-5,y+61,21,5,'#53575e',2);
 path([[x,y+53],[x+36,y+20]],'#30333a',6)
 }
 rect(-30,y,width+30,35,'#393e46',17);
 rect(-30,y+3,width+27,29,ink,14);
 for(let x=0;x<end+18;x+=26){
 dot(x,y+17,10,'#343842');dot(x,y+17,6,'#1c1e23');
 path([[x,y+17],[x+5*cos(shift/10),y+17+5*sin(shift/10)]],metal,2)
 }
 rect(-20,y-3,end+42,5,metal,2);
 for(let x=shift%23-23;x<end+20;x+=23)rect(x,y-3,17,4,'#30333a');
 rect(-20,y+31,end+40,2,'#8997a2');
 for(let i=50;i<end;i+=145)for(let k=0;k<3;k++){
 const x=i+k*10;path([[x,y+10],[x+6,y+17],[x,y+24]],gold,2)
 }
}
function sensor(x,y,col,f){
 const lens=y-114;
 rect(x-59,lens-25,12,139,'#383d47',3);rect(x-59,lens-25,3,135,'#818991');
 rect(x-59,lens-34,86,10,metal,3);rect(x-20,lens-29,40,25,ivory,4);
 rect(x-14,lens-25,28,16,ink,3);dot(x,lens-17,7,'#345367');dot(x,lens-17,4,'#7deaff');
 rect(x-12,lens-5,24,7,metal,2);rect(x-9,lens,18,3,col);
 const g=c.createLinearGradient(0,lens,0,y);g.addColorStop(0,col+'66');g.addColorStop(1,col+'08');
 path([[x-8,lens],[x+8,lens],[x+40,y],[x-40,y]],null,0,g);
 for(let i=-1;i<=1;i++)path([[x+i*7,lens],[x+i*40,y]],col+'75');
 const vy=lens+8+(y-lens-12)*(.5-.5*cos(f*PI*6));
 const dx=8+32*(vy-lens)/(y-lens);
 path([[x-dx,vy],[x+dx,vy]],col,1.7);glow(x,lens,24,col+'78');
 for(let i=0;i<6;i++)rect(x-28+i*10,lens-49,7,4,palette[i]+'cf',1)
}
function link(a,b,size){
 const p=f=>a.map((v,i)=>v+(b[i]-v)*f);
 path([a,b],ink,size+5);path([a,b],'#a26721',size);path([p(.03),p(.97)],gold,size*.83);
 path([p(.24),p(.77)],'#3c3631',size*.37);
 path([p(.27),p(.72)],ink,size*.18);
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const hose=f=>[p(f)[0]+sin(angle)*(size*.5+6),p(f)[1]-cos(angle)*(size*.5+6)];
 path([p(.06),hose(.19),hose(.8),p(.94)],'#7e8086',2)
}
function arm(x,y,tx,ty,grip){
 rect(x-45,y+47,90,16,'#484e5a',4);rect(x-39,y+40,78,9,gold,2);
 rect(x-27,y+17,54,24,'#333740',5);rect(x-21,y+12,42,10,metal,3);
 for(let i=0;i<6;i++)rect(x-19+i*7,y+24,3,10,ink);
 const a=[x,y+5],b=[tx,ty-48];
 // Two rigid links in a rotating vertical plane, projected onto the front elevation.
 const dx=tx-x,dy=b[1]-a[1],r=Math.hypot(dx,54),d=Math.hypot(r,dy);
 const offset=Math.sqrt(Math.max(0,116**2-d*d/4));
 const elbow=[x+dx*(.5+dy*offset/(r*d)),a[1]+dy*.5-r*offset/d];
 link(a,elbow,30);link(elbow,b,21);
 motor(...a,21);motor(...elbow,16);motor(...b,11);
 rect(tx-6,ty-42,12,6,metal);rect(tx-25,ty-40,50,6,ivory,2);
 for(let i of [-1,1]){const xx=tx+i*(26-7*grip);rect(xx-2.5,ty-38,5,24,ivory,2);rect(xx-2.5,ty-21,5,8,ink,1)}
 rect(tx-6,ty-39,12,3,grip>.5?'#5dfbcd':'#8297aa',1)
}
function cart(x,y,col){
 oval(x,y+64,68,6,'#0007');
 rect(x-54,y+9,108,33,'#444951',9);rect(x-56,y+8,112,19,gold,7);
 rect(x-49,y+4,98,8,metal,3);rect(x-40,y,80,5,'#c2c7cb',2);
 for(let i of [-1,1]){
 const a=x+i*32;
 dot(a,y+44,18,'#090b0e');dot(a,y+44,12,'#363a43');dot(a,y+44,7,metal);
 path([[a,y+44],[a+6*cos(x/18),y+44+6*sin(x/18)]],ink,3)
 }
 rect(x-19,y+13,38,19,ink,6);
 for(let i of [-1,1])rect(x+i*7-2,y+18,4,8,'#75edff',2);
 glow(x+51,y+16,16,col+'66');dot(x+51,y+16,3,col)
}

function render(){
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
 const y=H-78,base=W-205,drop=W-86,pick=base-128,cam=Math.min(W*.135,181);
 const count=Math.max(2,Math.round((pick-cam)/155)),spacing=(pick-cam)/count;
 const cycle=t/5.6,n=Math.floor(cycle),f=cycle-n;
 const phase=(a,b)=>ease((f-a)/(b-a)),id=j=>((n+j)%6+6)%6;
 const advance=phase(.06,.46),carry=phase(.595,.745),returning=phase(.91,1);
 const tx=pick+(drop-pick)*(carry-returning);
 const ty=y-80+80*(phase(.43,.5)-phase(.51,.6)+phase(.75,.82)-phase(.84,.91));
 const grip=phase(.477,.5)-phase(.817,.836);
 const cx=drop+232*(1-phase(.13,.46)+phase(.86,1));
 const col=palette[id(0)],scanCol=palette[id(count+(advance<.5?-1:0))];
 
 glow(cam,y-80,193,'#264e684f');glow(base,y-90,228,'#94522147');
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(W,0);c.scale(-1,1)}
  const grid=c.createLinearGradient(0,0,300,0);grid.addColorStop(0,'#828b9c25');grid.addColorStop(1,'#828b9c00');
  for(let j=0;j<=300;j+=23)path([[j,Math.max(0,top-110)],[j,y+55]],grid);
  for(let j=y+55;j>Math.max(0,top-110);j-=23)path([[0,j],[300,j]],grid);
  c.restore()
 }
 path([[0,y+65],[W,y+65]],'#44454b');
 belt(pick,y,(n+advance)*spacing);
 sensor(cam,y,scanCol,f);
 // Each completed index leaves a part at the gripper and another below the lens.
 for(let i=0;i<=count+3;i++){
  if(i===0&&f>=.5)continue;
  const x=pick-(i+1-advance)*spacing;
  if(x < -40)continue;
  part(x,y,id(i));
  const a=clamp(1-Math.abs(x-cam)/66);
  if(a>0)tracking(x,y,palette[id(i)],a)
 }
 cart(cx,y,col);
 if(f>=.5&&f<.83)part(tx,ty,id(0));
 if(f>=.83)part(cx,y,id(0));
 arm(base,y,tx,ty,grip);
 const fade=c.createLinearGradient(0,y-185,0,y+72);
 fade.addColorStop(0,'#13131415');fade.addColorStop(.85,'#13131429');fade.addColorStop(1,'#131314e0');
 rect(0,y-185,W,260,fade);
}
function size(){
 w=canvas.clientWidth;h=canvas.clientHeight;
 const d=Math.min(2,devicePixelRatio);canvas.width=w*d;canvas.height=h*d;
 const ratio=Math.min(1.34,w/(w<=800?650:1330),(h-22)/315,(h-document.querySelector(".page-heading").offsetHeight-18)/252);
 W=w/ratio;H=h/ratio;scale=ratio*d;
 render()
}
function tick(now){
 if(now-last>=30){t+=Math.min(.075,(now-last)/1000);last=now;render()}
 handle=requestAnimationFrame(tick)
}
function refresh(){
 cancelAnimationFrame(handle);
 if(document.hidden||reduced.matches||!visible)return;
 last=performance.now();handle=requestAnimationFrame(tick)
}
new ResizeObserver(size).observe(canvas.parentElement);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
document.addEventListener('visibilitychange',refresh);reduced.addEventListener('change',refresh);
size();refresh();
})();
