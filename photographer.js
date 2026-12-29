export function start(files){
if (!files.length) {document.querySelector(".studio").remove();return}
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let t=2.3,last=0,frame,visible=true,look=0,target=0;
const photos=files.map(file=>{
 const im=new Image();im.onload=draw;im.src=file;return im
});
const shades=['#ff7777','#ffab65','#ffd166','#55e1ad','#60c8ff','#b896ff'];
const gold='#ffb535',black='#0c1016',alloy='#484e58',white='#e1e4e6',blue='#6cf3ff';
function rect(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,x1,y1,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
function light(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#13131400');dot(x,y,r,g)}
function snapshot(i,x,y,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
 rect(-51,-56,102,119,4,'#0007');rect(-51,-60,102,119,4,'#edeae1');
 rect(-45,-54,90,90,1,'#10191f');
 const im=photos[i];
 if(im.naturalWidth){
 const dim=Math.min(im.width,im.height);
 c.drawImage(im,(im.width-dim)/2,(im.height-dim)/2,dim,dim,-45,-54,90,90)
 }
 for(let j=0;j<6;j++)rect(-17+j*6,45,5,3,1,shades[j]);
 c.restore()
}
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function draw(){
 const w=canvas.width,h=canvas.height,s=Math.min(w/746,h/225);
 c.setTransform(s,0,0,s,w/2-370*s,h/2-112*s);c.clearRect(-w/s,-h/s,2*w/s,2*h/s);
 const clock=reduce.matches?1.8:t,loop=clock/5.6,n=Math.floor(loop),f=loop-n;
 const ramp=(a,b)=>smooth((f-a)/(b-a)),x=132+85*(ramp(0,.26)-ramp(.82,1));
 const angle=.13*Math.sin(clock*2.7)+look*.22-.24*ramp(.28,.38)+.24*ramp(.49,.57);
 const flash=reduce.matches?0:ramp(.39,.415)-ramp(.415,.49);
 light(220,119,171,'#f1ae341a');light(548,109,188,'#a47aff17');
 line(30,194,365,194,1,'#474749');
 for(let i=0;i<15;i++)line(54+i*20,195,49+i*20,201,1,'#35363a');
 const pop=ramp(.53,.87);
 const slots=photos.length;
 const targetX=j=>510+(j-(slots-1)/2)*114;
 for(let i=0;i<slots;i++){
 const j=(n+i)%slots;
 c.globalAlpha=j===n%slots?1-pop:1;
 snapshot(j,targetX(j),100+12*Math.sin(j*2.4),[-.13,.07,.17][j],.92);
 }
 c.globalAlpha=1;
 c.save();c.translate(x,0);
 rect(-76,139,152,34,11,black);rect(-79,120,158,35,12,gold);
 rect(-71,112,142,12,6,alloy);
 for(let i of [-52,52]){
 dot(i,171,24,black);dot(i,171,17,alloy);dot(i,171,10,gold);dot(i,171,5,black);
 line(i+10*Math.cos(x/24),171+10*Math.sin(x/24),i+15*Math.cos(x/24),171+15*Math.sin(x/24),3,white)
 }
 rect(-36,125,72,43,12,white);rect(-30,130,60,31,9,black);
 const blink=Math.abs(Math.sin(clock*1.6))<.055?2:14;
 for(let i of [-13,13])rect(i+look*6-3,146-blink/2,7,blink,4,blue);
 for(let j=0;j<6;j++)rect(-68+j*5,134,4,5,1,shades[j]);
 rect(-14,83,28,30,4,alloy);rect(-26,103,52,10,5,gold);
 c.translate(0,73);c.rotate(angle);
 rect(-51,-31,102,59,12,white);rect(-31,-41,39,14,4,alloy);
 rect(-44,-22,88,43,8,'#242932');rect(-38,-17,17,10,2,flash>0?'white':gold);
 dot(10,0,28,black);dot(10,0,24,alloy);dot(10,0,21,'#111923');dot(10+look*5,0,15,'#225473');
 dot(10+look*6,0,11,'#081627');dot(5+look*6,-5,4,blue);dot(15+look*6,4,2,white);
 if(flash>0){c.globalAlpha=flash;light(-30,-12,85,'#fff6ca');dot(-30,-12,8,'white')}
 c.restore();
 if(pop>0&&pop<1){
 const j=n%slots;
 snapshot(j,x+49+(targetX(j)-x-49)*pop,97+pop*(3+12*Math.sin(j*2.4))-56*Math.sin(Math.PI*pop),.35*(1-pop)+[-.13,.07,.17][j]*pop,.12+.8*pop)
 }
}
function resize(){const d=Math.min(2,devicePixelRatio);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;draw()}
function tick(now){
 if(now-last>30){t+=Math.min(.075,(now-last)/1000);last=now;look+=(target-look)*.12;draw()}
 frame=requestAnimationFrame(tick)
}
function refresh(){cancelAnimationFrame(frame);draw();if(!document.hidden&&visible&&!reduce.matches){last=performance.now();frame=requestAnimationFrame(tick)}}
canvas.onpointermove=e=>target=Math.max(-1,Math.min(1,(e.offsetX/canvas.clientWidth-.35)*4));
canvas.onpointerleave=()=>target=0;
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas);
document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);
resize();refresh()
}
