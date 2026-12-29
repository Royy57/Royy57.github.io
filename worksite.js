'use strict';
const canvas=document.querySelector('.worksite canvas'), c=canvas.getContext('2d');
const pi=Math.PI, tau=2*pi, {sin,cos}=Math, clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
let w,h,dpr,time=2.8;
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio,2);
 canvas.width=w*dpr;canvas.height=h*dpr;paint();
}
function path(pts,stroke,width=1,fill=null){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function line(a,b,col,l=1){path([a,b],col,l)}
function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)
}
const alloy=['#434854','#262a34','#707680'],amber=['#b97421','#6f4219','#ffcb63'],dark=['#23252b','#16191f','#393c43'];
// Axonometric solids. Coordinates specify the bottom centre of the front face.
function slab(x,y,width,height,depth,palette,edge='#a9bace38'){
 const a=x-width/2,b=x+width/2,z=depth*.55;
 path([[a,y],[b,y],[b,y-height],[a,y-height]],edge,.75,palette[0]);
 path([[b,y],[b+depth,y-z],[b+depth,y-z-height],[b,y-height]],edge,.75,palette[1]);
 path([[a,y-height],[b,y-height],[b+depth,y-z-height],[a+depth,y-z-height]],edge,.75,palette[2])
}
function frame(x,y,width,depth,levels,pitch,lit){
 const a=x-width/2,b=x+width/2,z=depth*.55;
 for(let j=0;j<=levels;j++){
 const v=y-j*pitch;
 path([[a,v],[a+depth,v-z],[b+depth,v-z],[b,v],[a,v]],lit,.95);
 if(!j)continue;
 for(let i=0;i<4;i++){const u=a+width*i/3;line([u,v],[u,v+pitch],lit,1.3)}
 line([b+depth,v-z],[b+depth,v-z+pitch],lit,1);
 for(let i=0;i<3;i+=2)line([a+i*width/3,v+(j%2)*pitch],[a+(i+1)*width/3,v+((j+1)%2)*pitch],lit,.65);
 line([b,v],[b+depth,v-z+pitch],lit,.7)
 }
}
function crane(x,y,t){
 const color='#b49b6a',v=y-205;
 for(let i=0;i<10;i++){
 const a=y-i*20;
 path([[x-8,a],[x-8,a-20],[x+8,a-20],[x+8,a],[x-8,a-20]],color,1);
 }
 for(let i=-3;i<10;i++){
 const a=x+i*19;
 path([[a,v],[a+19,v],[a+19,v+11],[a,v+11],[a+19,v]],color,1)
 }
 path([[x-57,v],[x,v-33],[x+14,v],[x,v-33],[x+155,v]],color,1);
 rect(x-54,v+12,32,14,color);rect(x+9,v+12,17,14,color);
 const u=x+99+44*sin(t*.36),drop=65+26*cos(t*.58);
 rect(u-6,v+11,12,4,color);
 for(let s of [-1,1])line([u+4*s,v+13],[u,v+drop],color,.9);
 path([[u-22,v+drop+13],[u,v+drop],[u+22,v+drop+13]],color);
 slab(u,v+drop+18,59,5,4,amber);
 glow(x,v-33,11,'#ff9944');disc(x,v-33,2,'#ffaf5e')
}
function skyline(t,side){
 c.save();c.globalAlpha=.25;
 for(let i=0;i<7;i++){
 const x=i*66-28,y=287+20*sin(i*1.5);
 const n=2+Math.floor(6*(.5+.5*cos(i*3.67+side)));
 slab(x,y,52,n*18,16,['#242831','#1a1b22','#474950']);
 frame(x,y,52,16,n,18,'#8e98ac80');
 for(let j=0;j<n;j++)if((i+j)%3===0)rect(x-19,y-j*18-12,9,3,'#ecb563')
 }
 c.restore();
 c.save();c.globalAlpha=.45;
 if(!side)crane(91,285,t);
 else{
 frame(186,285,94,44,6,32,'#92acca');
 frame(274,286,56,25,4,32,'#808fa2');
 const yy=285-32*(3+3*cos(t*.44));
 path([[139,yy],[233,yy],[277,yy-24],[183,yy-24]],'#80ddff',1,'#68d2ff30');
 glow(233,yy,17,'#73deff')
 }
 c.restore()
}
const rainbow=['#ff5757','#ff964a','#ffda65','#51e4a0','#49baff','#ab78ff'];
function foreground(t){
 // Dashed lanes and illuminated navigation paths
 for(let i=-6;i<14;i++)line([i*56,271],[i*56+540,568],'#626a792e');
 for(let i=-3;i<21;i++)line([i*56,271],[i*56-540,568],'#626a792e');
 for(let i=0;i<6;i++){
 const offset=i*3.1;
 path([[-8,364+offset],[102,424+offset],[247,424+offset],[452,537+offset]],rainbow[i]+'64',1.45)
 }
 for(let i=0;i<4;i++){
 const x=41+i*60;path([[x-5,434],[x,437],[x-5,440]],'#dbbd7b88',1.4)
 }
}
function cart(t,side){
 const p=((t+side*6.4)%12)/12;
 const x=-76+smooth(p)*604,y=468+Math.max(0,x-210)*.28;
 c.save();c.translate(x,y);
 glow(8,3,65,'#000000da');
 rect(-88,1,86,1,'#ffca6966');
 slab(0,-6,72,16,19,dark);slab(0,-19,76,8,19,amber);
 for(let i of [-24,0,24]){
 disc(i,-7,8,'#0e1014');disc(i,-7,5,'#505158');
 line([i,-7],[i+4*cos(x/8),-7+4*sin(x/8)],'#d6c7a6',1.5)
 }
 for(let i=0;i<3;i++)slab(7,-32-i*5,54,4,10,alloy);
 rect(-32,-22,13,2,'#ffce5c');rect(29,-21,6,2,'#ceffff');
 glow(34,-20,13,'#74faff99');
 const beam=26+sin(t*3)*11;
 path([[51,-19],[112,-beam],[124,7]],null,0,'#83deff12');
 c.restore()
}

function joint(x,y,r){
 disc(x,y,r+2,'#191a1f');disc(x,y,r,'#ba842f');disc(x,y,r*.79,'#393c44');
 disc(x,y,r*.54,'#11141b');disc(x,y,r*.33,'#f1bd61');
 for(let i=0;i<6;i++)disc(x+cos(i*pi/3)*r*.68,y+sin(i*pi/3)*r*.68,1,'#b3b1a7')
}
function link(a,b,size){
 const blend=f=>a.map((v,i)=>v+(b[i]-v)*f);
 line(a,b,'#191c23',size+5);line(a,b,'#8a551d',size);
 line(blend(.08),blend(.92),'#e7a536',size*.84);
 line(blend(.26),blend(.73),'#383539',size*.29);
 line(blend(.31),blend(.6),'#15161b',size*.12);
 const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const hose=f=>[blend(f)[0]+sin(theta)*(size/2+6),blend(f)[1]-cos(theta)*(size/2+6)];
 path([blend(.07),hose(.18),hose(.8),blend(.96)],'#888781',2)
}
function assembly(t,side){
 const phase=(t+side*9.5)%25,job=Math.min(3,Math.floor(phase/5)),f=clamp(phase/5-job);
 const fade=1-smooth((phase-22)/2.8);
 const height=26,deck=367,ax=68,ay=327,bx=244;
 const surface=deck-height*(job+1);
 const pick=134,feed=325;
 const travel=smooth((f-.25)/.37)-smooth((f-.75)/.25);
 const gx=pick+(bx-pick)*travel;
 const lift=smooth((f-.17)/.12)-smooth((f-.55)/.10)+smooth((f-.70)/.10)-smooth((f-.90)/.10);
 const gy=(feed+(surface-feed)*travel)*(1-lift)+(Math.min(feed,surface)-42)*lift-7*(1-smooth(f/.12))-7*smooth((f-.90)/.10);
 // A projected assembly envelope remains visible as courses are printed.
 slab(bx,deck+12,110,12,30,dark);
 frame(bx,deck,94,23,4,height,'#9ccde380');
 for(let i=0;i<4;i++){
 const y=deck-i*height;
 if(i<job||i===job&&f>=.65){
 c.save();c.globalAlpha=fade;
 slab(bx,y,94,height-2,23,alloy);
 for(let j=-1;j<2;j++){
 rect(bx+j*29-11,y-20,22,14,'#131d29');
 rect(bx+j*29-10,y-19,19,2,j===0?'#ffcd70':'#7491ad');
 rect(bx+j*29,y-19,1,13,'#576373')
 }
 c.restore()
 }
 }
 slab(124,381,74,16,19,dark);
 for(let i=-1;i<=1;i++)slab(124+i*22,365,8,14,9,alloy);
 slab(124,355,76,6,20,amber);
 if(f<.65){
 const held=f>.17;
 const x=held?gx:pick, y=held?gy:feed+22*(1-smooth(f/.1));
 slab(x,y+24,94,24,23,alloy);
 for(let j=-1;j<2;j++){rect(x+j*29-11,y+4,22,14,'#18212c');rect(x+j*29-10,y+5,19,2,'#79b0ca')}
 }
 slab(ax-9,388,80,22,27,dark);slab(ax-9,366,68,10,26,amber);
 slab(ax-5,356,42,25,17,alloy);
 for(let i=0;i<5;i++)rect(ax-33+i*7,372,4,8,'#676b70');
 const wrist=[gx+7,gy-19],dx=wrist[0]-ax,dy=wrist[1]-ay;
 const length=Math.hypot(dx,dy),off=Math.sqrt(Math.max(0,121*121-length*length/4));
 const elbow=[ax+dx/2+dy*off/length,ay+dy/2-dx*off/length];
 link([ax,ay],elbow,28);link(elbow,wrist,19);
 joint(ax,ay,20);joint(...elbow,17);joint(...wrist,11);
 rect(gx+3,gy-14,8,9,'#9299a1');
 slab(gx+4,gy-3,46,6,6,dark);
 rect(gx-8,gy-7,24,2,'#76ffe6');
 if(f>.61&&f<.75){
 const q=(f-.61)/.14;glow(gx,gy,38*sin(q*pi),'#ffbc47');
 for(let i=0;i<10;i++)disc(gx+cos(i*13)*q*42,gy-q*(i*6)+q*q*43,1.3*(1-q),'#ffdf95')
 }
}
function drawSide(side,scale){
 c.save();c.translate(side?w:0,h);c.scale(side?-scale:scale,scale);c.translate(0,-540);

 glow(142,258,257,side?'#35476875':'#7a4c226b');
 skyline(time,side);foreground(time);c.translate(18,0);
 assembly(time,side);c.translate(-18,0);cart(time,side);
 const fade=c.createLinearGradient(0,0,490,0);
 fade.addColorStop(0,'#13131424');fade.addColorStop(.31,'#13131412');fade.addColorStop(.65,'#13131470');fade.addColorStop(1,'#131314');
 rect(0,-300,495,860,fade);
 c.restore()
}
function paint(){
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';

 const scale=Math.min(h/540,w<=900?Math.min(w/1040,.64):w/1450);
 drawSide(0,scale);drawSide(1,scale);
 if(w<=900){
 const veil=c.createLinearGradient(0,h-405*scale,0,h-275*scale);
 veil.addColorStop(0,'#131314');veil.addColorStop(1,'#13131400');rect(0,0,w,h,veil)
 }
 const vignette=c.createLinearGradient(0,h-65,0,h);
 vignette.addColorStop(0,'#13131400');vignette.addColorStop(1,'#131314');rect(0,h-65,w,65,vignette);

 const mask=c.createLinearGradient(0,0,w,0);
 const edge=w<=900?.18:clamp((w-650)/2/w);
 mask.addColorStop(0,'#13131411');mask.addColorStop(Math.max(.04,edge-.10),'#13131425');
 mask.addColorStop(edge+.09,'#131314ef');mask.addColorStop(.5,'#131314f9');
 mask.addColorStop(.91-edge,'#131314ef');mask.addColorStop(1-Math.max(.04,edge-.10),'#13131425');mask.addColorStop(1,'#13131411');
 if(w<=900)c.globalAlpha=.22;
 rect(0,0,w,h,mask);c.globalAlpha=1
 }

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let last=0, frameId=0, visible=false;
function tick(now){
  if(now-last>=30){
    time+=Math.min(.1,(now-last)/1000);
    last=now;
    paint();
  }
  frameId=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frameId);
  if(!visible || document.hidden || reducedMotion.matches) return;
  last=performance.now();
  frameId=requestAnimationFrame(tick);
}
new ResizeObserver(resize).observe(canvas.parentElement);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  refresh();
}).observe(canvas);
document.addEventListener('visibilitychange',refresh);
reducedMotion.addEventListener('change',refresh);
resize();
