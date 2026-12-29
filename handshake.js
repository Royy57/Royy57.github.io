// Two mirrored planar manipulators. Positions are in an 800 x 220 scene.
const canvas = document.querySelector('.handshake');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const spectrum = ['#ff6868','#ffa44d','#ffdc65','#6ef5af','#68c9ff','#ba94ff'];
let time=0, last=0, frame, visible=false;
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function line(points,color,width=1){
  ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function box(x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
}
function disk(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function joint([x,y],r,tone){
  disk(x,y,r+2,'#0e1014');disk(x,y,r,tone);disk(x,y,r*.79,'#30353f');
  disk(x,y,r*.5,'#121417');disk(x,y,r*.26,'#dcdfe6');
  for(let i=0;i<6;i++)disk(x+Math.cos(i*1.047)*r*.66,y+Math.sin(i*1.047)*r*.66,1.3,'#9b9faa');
}
function beam(a,b,size,tone){
  const point=f=>a.map((v,i)=>v+(b[i]-v)*f);
  line([a,b],'#0e0e10',size+6);
  line([a,b],tone,size);
  line([point(.22),point(.78)],'#30343d',size*.37);
  line([point(.29),point(.71)],'#121416',size*.15);
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const cable=f=>[point(f)[0]+Math.sin(ang)*(size/2+6),point(f)[1]-Math.cos(ang)*(size/2+6)];
  line([point(.05),cable(.18),cable(.82),point(.95)],'#777d86',2);
}
function draw(){
  const w=canvas.width,h=canvas.height,s=Math.min(w/710,h/220);
  ctx.setTransform(s,0,0,s,w/2-400*s,(h-220*s)/2);
  ctx.clearRect(-w/s,-h/s,w/s*3,h/s*3);
  ctx.lineCap=ctx.lineJoin='round';
  const t=reduced.matches?3.7:time%11;
  const phase=(a,b)=>smooth((t-a)/(b-a));
  const meet=phase(.7,2.9)-phase(5.4,7.3);
  const hold=phase(2.8,3.15)-phase(5.05,5.4);
  const shake=hold*Math.sin((t-3.15)*6.6)*11;
  const wave=phase(7.5,8.35)-phase(9.9,10.9);
  const base=[108,170];
  const lines=[];
  for(const right of [false,true]){
    ctx.save();
    if(right){ctx.translate(800,0);ctx.scale(-1,1)}
    const tone=right?'#ccd2da':'#f1ae38';
    const wrist=[280+69*meet,138-25*meet+shake-(right?0:35*wave)];
    const dx=wrist[0]-base[0],dy=wrist[1]-base[1],d=Math.hypot(dx,dy);
    const bend=Math.sqrt(141**2-d*d/4);
    const elbow=[base[0]+dx/2+dy*bend/d,base[1]+dy/2-dx*bend/d];
    lines.push([base,elbow,wrist].map(([x,y])=>[right?800-x:x,y]));
    line([[-60,206],[222,206]],'#38393c',1);
    box(60,194,96,12,4,'#424650');box(68,187,80,8,2,tone);box(79,170,58,18,3,'#414650');
    for(let i=0;i<6;i++)box(83+i*9,198,6,3,1,spectrum[right?5-i:i]);
    beam(base,elbow,30,tone);beam(elbow,wrist,23,tone);
    joint(base,22,tone);joint(elbow,18,tone);
    ctx.save();ctx.translate(...wrist);
    if(!right)ctx.rotate(wave*(-.86+.39*Math.sin(8*t)));
    box(6,-8,24,16,3,'#696e79');box(22,-18,10,36,3,tone);
    for(const sign of [-1,1]){
      const y=sign*(17-7*hold)+(right?4:-4);
      line([[28,sign*12],[38,y],[58,y]],'#a3aab3',7);
      line([[48,y],[58,y]],tone,5);
    }
    ctx.restore();joint(wrist,13,tone);
    ctx.restore();
  }
  if(hold>0){
    const glow=ctx.createRadialGradient(400,113+shake,0,400,113+shake,62);
    glow.addColorStop(0,'#ffde8380');glow.addColorStop(1,'#ffde8300');
    ctx.globalAlpha=hold;disk(400,113+shake,62,glow);
    const route=[...lines[0],...lines[1].reverse()];
    ctx.setLineDash([94,920]);ctx.lineDashOffset=reduced.matches?-290:94-(t-3)*405;
    spectrum.forEach((col,i)=>line(route.map(([x,y])=>[x,y+(i-2.5)*2]),col,2.5));
    ctx.setLineDash([]);ctx.lineDashOffset=0;ctx.globalAlpha=1;
  }
}
function resize(){
  const density=Math.min(2,devicePixelRatio);
  canvas.width=canvas.clientWidth*density;canvas.height=canvas.clientHeight*density;
  draw();
}
function tick(now){
  if(now-last>=30){time+=Math.min(.08,(now-last)/1000);last=now;draw()}
  frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);draw();
  if(!visible||document.hidden||reduced.matches)return;
  last=performance.now();frame=requestAnimationFrame(tick);
}
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
document.addEventListener('visibilitychange',refresh);
reduced.addEventListener('change',refresh);
resize();
