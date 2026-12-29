import './three.min.js';
const stage=document.querySelector('.robot-crew');
const T=window.THREE, canvas=stage.querySelector('canvas'), renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setSize(620,400,false);
const scene=new T.Scene(),camera=new T.OrthographicCamera(-6.65,6.65,4.29,-4.29,.1,100);
camera.position.set(3.2,9.2,26);camera.lookAt(0,2.4,0);
const sun=new T.DirectionalLight(0xfff1de,2.25),rim=new T.DirectionalLight(0xa6caff,2.1);
sun.position.set(-6,10,6);rim.position.set(2,5,-6);
scene.add(sun,rim,new T.HemisphereLight(0xfffcf4,0xb6b8dc,1.55));
const ink=0x20232b,steel=0x454954,white=0xe5e6e2,gold=0xffac20,rubber=0x10121a,cyan=0x54f7ff;
const pi=Math.PI,V=T.Vector3,up=new V(0,1,0),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const mats=new Map(),geos=new Map();
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,c===cyan?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.12}));
 const o=new T.Mesh(geo,mats.get(c));p.add(o);o.position.set(x,y,z);return o
}
function box(p,w,h,d,c,x=0,y=0,z=0,r=.04){
 r=Math.min(w/3,h/3,d/3,r);const key=[w,h,d,r].join();
 if(!geos.has(key)){
 const s=new T.Shape(),a=w/2-r,b=h/2-r,k=r*.54;
 s.moveTo(-a+k,-b);s.lineTo(a-k,-b);s.quadraticCurveTo(a,-b,a,-b+k);s.lineTo(a,b-k);s.quadraticCurveTo(a,b,a-k,b);s.lineTo(-a+k,b);s.quadraticCurveTo(-a,b,-a,b-k);s.lineTo(-a,-b+k);s.quadraticCurveTo(-a,-b,-a+k,-b);
 const geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSegments:3,bevelSize:r,bevelThickness:r,curveSegments:3});geo.center();geos.set(key,geo)}
 return mesh(p,geos.get(key),c,x,y,z)
}
function cyl(p,r,h,c,x,y,z,axis='y'){
 const key='c'+r+','+h;if(!geos.has(key))geos.set(key,new T.CylinderGeometry(r,r,h,32));
 const m=mesh(p,geos.get(key),c,x,y,z);if(axis==='z')m.rotation.x=pi/2;if(axis==='x')m.rotation.z=pi/2;return m
}
const tex=document.createElement('canvas');tex.width=tex.height=128;
const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#000c');grad.addColorStop(.58,'#0008');grad.addColorStop(1,'#0000');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false});
function shadow(p,w,d){let m=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);m.rotation.x=-pi/2;m.position.y=.018;p.add(m)}
// Narrow assembly bed, running lights and floor marks
const bed=group(scene,0,0,-1.55);shadow(bed,10,3);
box(bed,6.84,.26,1.28,steel,0,.13);box(bed,6.5,.07,.86,rubber,0,.27);
for(let s of [-1,1]){
 box(bed,.38,.28,1.3,gold,s*3.25,.16);
 for(let i=0;i<3;i++)box(bed,.18,.04,.03,cyan,s*(2.45+i*.22),.15,.648);
}
for(let i=-6;i<=6;i++)box(scene,.36,.016,.045,steel,i*.84,0,3.18);
function rover(big){
 const g=group(scene),body=group(g),wheels=[],eyes=[];
 shadow(g,3.9,3.1);box(body,1.98,.52,1.45,ink,0,.51,0,.14);
 box(body,2.04,.46,1.48,big?white:gold,0,.81,0,.13);
 box(body,1.75,.12,1.25,steel,0,1.04,0);
 for(const x of [-.76,.76])for(const s of [-1,1]){
 const wheel=group(g,x,.39,.74*s);wheels.push(wheel);
 cyl(wheel,.39,.28,rubber,0,0,0,'z');cyl(wheel,.27,.3,steel,0,0,0,'z');
 cyl(wheel,.165,.33,gold,0,0,0,'z');cyl(wheel,.072,.35,ink,0,0,0,'z');
 box(wheel,.056,.09,.02,white,0,.21,.157);
 }
 const head=group(body,0,.85,.85);
 box(head,1.07,.69,.52,white,0,0,0,.14);box(head,.92,.54,.16,rubber,0,0,.24,.075);
 for(let s of [-1,1]){eyes.push(box(head,.115,.225,.05,cyan,s*.21,0,.328));cyl(head,.14,.08,gold,s*.54,0,0,'x')}
 function drive(x,z){g.position.set(x,0,z);wheels.forEach(w=>w.rotation.z=-x/.39)}
 return {g,head,body,eyes,drive}
}
const carrier=rover(false),builder=rover(true);
box(carrier.body,2.86,.13,1.24,white,0,1.18,0);box(carrier.body,2.73,.055,.9,ink,0,1.265,0);
cyl(builder.body,.56,.27,gold,0,1.2,0);
const antenna=group(carrier.head,.34,.27,-.06);
cyl(antenna,.028,.38,ink,0,.19,0);cyl(antenna,.078,.12,cyan,0,.39,0);
// Greeting claw mounted at the front of the delivery rover
const wave=group(carrier.body,-.65,.69,1.07);
box(wave,.16,.66,.17,gold,0,.33);cyl(wave,.14,.2,steel,0,0,0,'z');
box(wave,.42,.18,.24,white,0,.71);
for(const s of [-1,1])box(wave,.1,.24,.18,white,s*.16,.865).rotation.z=-s*.18;
const links=[0,1].map(i=>{
 const g=group(scene);box(g,.32,1,.34,i?white:gold,0,0,0,.075);
 box(g,.105,.63,.03,ink,0,0,.18);return g
});
const joints=[0,1,2].map(i=>{
 const g=group(scene);cyl(g,.32,.49,ink,0,0,0,'z');cyl(g,.245,.52,gold,0,0,0,'z');cyl(g,.133,.55,steel,0,0,0,'z');cyl(g,.068,.565,cyan,0,0,0,'z');return g
});
const tool=group(scene);
cyl(tool,.115,.42,steel,0,.32,0);box(tool,.78,.2,.6,ink,0,.13);box(tool,.62,.06,.5,cyan,0,.035);
const fingers=[-1,1].map(s=>box(tool,.12,.32,.15,gold,0,0,s*.39));
function arm(tip,grip){
 const a=builder.g.position.clone();a.y=1.48;
 tool.position.copy(tip);fingers.forEach(f=>f.position.z=Math.sign(f.position.z)*(.5-.11*grip));
 const b=tip.clone();b.y+=.53;
 const delta=b.clone().sub(a),length=delta.length(),axis=delta.normalize();
 const bend=up.clone().addScaledVector(axis,-axis.y).normalize();
 const elbow=a.clone().lerp(b,.5).addScaledVector(bend,Math.sqrt(Math.max(0,2.52**2-length**2/4)));
 const pts=[a,elbow,b];
 joints.forEach((g,i)=>g.position.copy(pts[i]));
 links.forEach((g,i)=>{const dir=pts[i+1].clone().sub(pts[i]);g.position.copy(pts[i]).lerp(pts[i+1],.5);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(up,dir.normalize())})
}

const pitch=.50,swatches=[0xff5756,0xff842e,0xffc42c,0x68d992,0x3fc9ff,0x6588ff,0xb877fa];
const letters=[['11111','10000','10000','11111','00001','00001','11111'],['11111','10001','10001','11111','10110','10011','10001']];
const pieces=[];
for(let side=0;side<2;side++)for(let row=0;row<3;row++){
 const part=group(scene),rows=row===2?3:2;
 for(let j=0;j<rows;j++){
 const y=row*2+j;
 for(let i=0;i<5;i++)if(letters[side][6-y][i]==='1'){
 const c=swatches[6-y],x=(i-2)*pitch;
 box(part,.497,.496,.62,c,x,(j+.5)*pitch,0,.032);
 }
 }
 // Rear lifting rail connects the separate legs of the R.
 const anchor=side?(row===0?-.22:0):(row===2?0:1);
 if(side&&row===0)box(part,2.18,.15,.13,steel,0,.90,-.16);
 box(part,.6,.07,.5,steel,anchor,rows*pitch,0);
 pieces.push({part,h:rows*pitch,anchor,dest:new V(side?1.54:-1.54,.31+row,-1.55)})
}
const span=3.45,total=span*6+4.4;
let time=0,salute=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const park=new V(3.92,4.27,1.4);
function animate(t,clock){
 const step=Math.min(5,Math.floor(t/span)),f=t/span-step,done=t-span*6;
 const ramp=(a,b)=>ease((f-a)/(b-a)),end=(a,b)=>ease((done-a)/(b-a));
 const hello=Math.sin(pi*clamp(salute/2.2))**.65;
 const item=pieces[step],reach=ramp(.36,.71),grip=ramp(.24,.3)-ramp(.75,.80);
 const x=-3.48-1.04*(1-ramp(0,.19)+ramp(.46,.81))+end(0,.85)*.54*(1-end(3,4.4));
 carrier.drive(x,1.48);
 const pickup=new V(-3.48+item.anchor,1.30+item.h+.04,1.48);
 const target=item.dest.clone().add(new V(item.anchor,item.h+.04,0));
 const prev=step?pieces[step-1]:null;
 const start=prev?prev.dest.clone().add(new V(prev.anchor,prev.h+.77,0)):park.clone();
 const tip=start.lerp(pickup,ramp(0,.24));
 tip.y+=.75*Math.sin(pi*ramp(0,.24));
 if(step)tip.z=-1.55+3.03*ramp(0,.105);
 tip.lerp(target,reach);
 if(step>=3)tip.z=1.48-3.03*ramp(.54,.71);
 tip.y+=1.02*Math.sin(pi*ramp(.30,.75))+.32*ramp(.3,.37)*(1-ramp(.65,.75));
 tip.y+=.73*ramp(.8,1);
 tip.lerp(park,end(0,.75));
 const reset=end(3,4.15);
 // Reduce the horizontal reach on high placements to keep both links rigid.
 const reachX=Math.sqrt(Math.max(.16,4.99**2-(tip.y-.95)**2-(tip.z-1.48)**2));
 const baseX=Math.max(x+2.68,Math.min(4.75,tip.x+2.72,tip.x+reachX));
 builder.drive(baseX,1.48);
 arm(tip,grip);
 pieces.forEach(({part,dest,anchor,h},i)=>{
 part.visible=i<=step;
 part.scale.setScalar(1);
 if(i<step||i===step&&f>.75){
 part.position.copy(dest);
 part.scale.y=1-reset;part.position.y=.31+(dest.y-.31)*(1-reset);
 part.visible=reset<.999;
 }else if(i===step){
 if(f<.30){part.position.set(x,1.30,1.48);part.scale.y=ramp(0,.14)}
 else part.position.copy(tip).sub(new V(anchor,h+.04,0))
 }
 });
 const cheer=end(.65,1.05)*(1-end(2.35,2.8));
 const bob=cheer*Math.abs(Math.sin(done*6));
 for(const bot of [carrier,builder]){
 const side=bot===carrier?1:-1;
 bot.head.rotation.y=side*(.35+.14*Math.sin(t*2))*(1-hello);
 bot.head.rotation.x=-.19*(1-hello)+.14*hello;
 bot.head.rotation.z=side*(hello*.26+cheer*.16*Math.sin(done*6));
 bot.body.position.y=.055*bob;
 const blink=Math.pow(Math.max(0,Math.cos(clock*2.7+side)),160);
 bot.eyes.forEach(e=>e.scale.y=1-.93*blink);
 }
 antenna.rotation.z=.17*Math.sin(6*clock);
 wave.rotation.z=1.82+Math.max(hello,cheer)*(-1.16+.48*Math.sin(clock*12));
}

const pause=stage.querySelector('button');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let last=0, clock=0, frameId=0, visible=false;
function refresh() {
  cancelAnimationFrame(frameId);
  last=0;
  pause.hidden=false;
  pause.textContent=paused?'▶':'Ⅱ';
  pause.setAttribute('aria-label',paused?'Play robot animation':'Pause robot animation');
  if (!visible || document.hidden) return;
  draw(performance.now());
}
function draw(now) {
  const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;
  last=now;
  if (!paused) {
    clock+=dt;
    if (salute>0) salute=Math.max(0,salute-dt);
    else time=(time+dt)%total;
    frameId=requestAnimationFrame(draw);
  }
  animate(time,clock);
  renderer.render(scene,camera);
}
function greet(){if(!paused&&!salute)salute=2.2}
canvas.onpointerenter=e=>{if(e.pointerType==='mouse')greet()};
canvas.onpointerdown=greet;
pause.onclick=()=>{paused=!paused;refresh()};
function preference(){
  paused=motion.matches;
  if(paused){time=span*6+1.6;salute=0}
  refresh();
}
preference();
motion.addEventListener('change',preference);
document.addEventListener('visibilitychange',refresh);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  refresh();
}).observe(stage);
