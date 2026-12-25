const $=id=>document.getElementById(id), cv=$('sky'), c=cv.getContext('2d');
const bg=document.createElement('canvas');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=(a,b)=>a+Math.random()*(b-a), wait=ms=>new Promise(r=>setTimeout(r,ms));
let W,H,D,stars=[],letters=[],mx=0,my=0;

function size(){
  W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,3);
  cv.width=bg.width=W*D;cv.height=bg.height=H*D;c.setTransform(D,0,0,D,0,0);
  $('scale').style.setProperty('--s',Math.min(.85,H/900,W/360));
  const b=bg.getContext('2d');b.scale(D,D);
  let g=b.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#000');g.addColorStop(.75,'#000');g.addColorStop(1,'#05070c');
  b.fillStyle=g;b.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){ // Milky Way dust
    const t=Math.random(),off=(R(-1,1)+R(-1,1)+R(-1,1))*H*.07;
    const x=t*W,y=H*.7-t*H*.65+off;
    b.fillStyle=`rgba(215,218,230,${R(.03,.28)})`;b.fillRect(x,y,R(.3,1.3),R(.3,1.3));
    if(i%40==0){g=b.createRadialGradient(x,y,0,x,y,70);g.addColorStop(0,'rgba(150,150,170,.035)');g.addColorStop(1,'transparent');b.fillStyle=g;b.fillRect(x-70,y-70,140,140)}
  }
  b.fillStyle='#000';b.beginPath();b.moveTo(0,H);
  for(let x=0;x<=W+10;x+=10)b.lineTo(x,H*.93+Math.sin(x/130)*H*.025+Math.sin(x/47)*4);
  b.lineTo(W,H);b.fill();
  stars=Array.from({length:Math.min(900,W*H/1200)},()=>({x:R(-.05,1.05),y:R(0,.88),z:R(.2,1),p:R(0,7),s:R(.8,3),col:['#fff','#cfe0ff','#ffe6c4'][R(0,3)|0]}));
}
addEventListener('resize',size);
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5});

function draw(ms){
  const t=ms/1000;
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(bg,0,0,W,H);
  for(const s of stars){
    const drift=calm?0:t*.0015*s.z;
    const x=((s.x+drift+.05)%1.1-.05)*W-mx*30*s.z, y=s.y*H-my*30*s.z, r=s.z*s.z*1.6;
    c.globalAlpha=calm?.8:.55+.45*Math.sin(t*s.s+s.p);c.fillStyle=s.col;
    c.beginPath();c.arc(x,y,r,0,7);c.fill();
    if(s.z>.95){c.fillRect(x-r*4,y-.3,r*8,.6);c.fillRect(x-.3,y-r*4,.6,r*8)}
  }
  letters=letters.filter(l=>drawLetter(l,ms));
  requestAnimationFrame(draw);
}

const HUES=[0,55,120,183,235,285,325];
const FONT=f=>`900 ${f}px Arial,Helvetica,sans-serif`;
function sprite(ch,f,hue){ // one letter filled with sparkling grain
  const s=Math.ceil(f*1.5),o=document.createElement('canvas');o.width=o.height=s*D;
  const g=o.getContext('2d');g.scale(D,D);g.font=FONT(f);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=hue<0?'#fff':`hsla(${hue},90%,45%,.3)`;
  if(hue<0){g.shadowColor='#fff';g.shadowBlur=18}
  g.fillText(ch,s/2,s/2);
  if(hue>=0){
    g.globalCompositeOperation='source-atop';g.lineWidth=Math.max(1,f/110);
    for(let i=0,n=f*f/14;i<n;i++){
      const x=R(0,s),y=R(0,s),a=Math.atan2(y-s/2,x-s/2)+R(-.3,.3),len=R(2,f/18+2);
      g.strokeStyle=`hsl(${hue+R(-12,12)} 100% ${R(45,88)}%)`;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke();
    }
  }
  return o;
}

function spell(lines,hold,gap){
  let f=Math.min(H*.6/lines.length,W*.34,230);
  c.font=FONT(f);
  f*=Math.min(1,...lines.map(t=>W*.88/c.measureText(t).width));
  c.font=FONT(f);
  const now=performance.now(),total=lines.join('').length,end=now+total*gap+900+hold;
  let n=0;
  lines.forEach((text,row)=>{
    let x=W/2-c.measureText(text).width/2;
    const y=H*.42+(row-(lines.length-1)/2)*f*1.15;
    [...text].forEach((ch,i)=>{
      const w=c.measureText(ch).width;
      if(ch!==' '){
        const h=HUES[n%HUES.length];
        letters.push({x:x+w/2,y:y+[-.08,.14,.02,-.12,.08][i%5]*f,s:f*1.5,t0:now+n*gap,end,white:sprite(ch,f,-1),a:sprite(ch,f,h),b:sprite(ch,f,h)});
        n++;
      }
      x+=w;
    });
  });
  return wait(end-now+900);
}

function drawLetter(l,ms){
  const t=ms-l.t0,out=(ms-l.end)/900;
  if(t<0)return true;
  if(out>=1)return false;
  const put=(img,x,y,k,a)=>{c.globalAlpha=Math.max(0,Math.min(1,a));c.drawImage(img,x-l.s*k/2,y-l.s*k/2,l.s*k,l.s*k)};
  if(t<600){ // white letter shoots up from below
    const e=1-Math.pow(1-t/600,3),y=H+40+(l.y-H-40)*e;
    c.globalAlpha=.6;c.fillStyle='#fff';
    for(let i=1;i<9;i++)c.fillRect(l.x+R(-2,2),y+i*11,1.8,1.8);
    put(l.white,l.x,y,.25+.75*e,1);
  }else{
    const q=(t-600)/350,k=1+Math.min(.12,(t-600)/20000),y=l.y+Math.max(0,out)*25;
    put(Math.floor(ms/110)%2?l.a:l.b,l.x,y,k,1-Math.max(0,out));
    if(q<1)put(l.white,l.x,y,k,1-q);
  }
  return true;
}

async function intro(){
  if(!calm){for(const word of ['Happy','New','Year','2027'])await spell([word],400,120);}
  await spell(W>H?['Happy New','Year 2027']:['Happy','New','Year','2027'],3200,0);
  ready=true;$('hint').classList.add('on');
}

let ready=false,last=0,lx=0,ly=0;
addEventListener('pointerup',e=>{
  if(!e.isPrimary)return;
  const n=performance.now();
  if(n-last<400&&Math.hypot(e.clientX-lx,e.clientY-ly)<50){last=0;launch()}
  else{last=n;lx=e.clientX;ly=e.clientY}
});
addEventListener('keydown',e=>{if(e.key==='Enter')launch()});
async function launch(){
  if(!ready)return;ready=false;
  const b=$('hint'),r=$('rise'),w=$('wish');
  b.classList.remove('on');w.classList.remove('on');
  r.classList.remove('up');void r.offsetWidth;r.classList.add('up');
  await wait(calm?300:5200);
  w.innerHTML='<h2>Happy New Year 2027</h2><p>May your year be full of light, good health and new beginnings, shared with the people you love.</p>';
  w.classList.add('on');
  setTimeout(stopSong,15000);
}

const NEW_YEAR=new Date(2027,0,1).getTime();
let from=new Date(2026,11,25).getTime(),to=NEW_YEAR,hold;
if(window.PREVIEW){to=Date.now()+20000;from=to-7*864e5} // preview.html only
// press and hold for 2 seconds to preview the last 10 seconds
addEventListener('pointerdown',()=>{hold=setTimeout(()=>{if(!$('count').hidden&&to-Date.now()>10000){from=Date.now();to=from+10000}},2000)});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,()=>clearTimeout(hold));
addEventListener('contextmenu',e=>e.preventDefault());

// all sound is generated here; browsers only allow it after one tap
let ac,timer,music,step=0,next=0,beeped=0;
function unlock(){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=ac||new A();ac.resume().then(()=>{$('sound').hidden=true});
}
for(const ev of ['pointerup','click','keydown'])addEventListener(ev,unlock);
function tone(f,t,dur,type,vol,out){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(out||ac.destination);o.start(t);o.stop(t+dur+.05);
}
function alarm(){
  if(!ac||ac.state!=='running')return;
  for(const d of [0,.18,.36])tone(1046,ac.currentTime+d,.12,'square',.08);
}
function startSong(){ // soft, original music-box loop
  const chords=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],order=[0,1,2,3,2,1,2,1];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  timer=setInterval(()=>{
    if(!ac||ac.state!=='running')return;
    if(!music){music=ac.createGain();music.gain.setValueAtTime(0,ac.currentTime);music.gain.linearRampToValueAtTime(.5,ac.currentTime+3);music.connect(ac.destination);next=ac.currentTime+.1}
    while(next<ac.currentTime+.6){
      const ch=chords[(step/8|0)%4],i=step%8;
      tone(hz(ch[order[i]]+12),next,1.6,'sine',.12,music);
      if(i===0){tone(hz(ch[0]-12),next,3.4,'sine',.14,music);for(const n of ch.slice(0,3))tone(hz(n),next,3.4,'triangle',.035,music)}
      step++;next+=.42;
    }
  },200);
}
function stopSong(){
  clearInterval(timer);
  if(music){music.gain.setValueAtTime(.5,ac.currentTime);music.gain.linearRampToValueAtTime(0,ac.currentTime+4)}
}

async function countdown(){
  if(Date.now()>=to)return;
  const box=$('count'),two=n=>String(n).padStart(2,'0');
  box.hidden=false;
  await new Promise(done=>{(function tick(){
    const now=Date.now(),left=Math.max(0,Math.ceil((to-now)/1000));
    $('clock').textContent=`${two(left/3600|0)}:${two((left/60|0)%60)}:${two(left%60)}`;
    $('clock').classList.toggle('alarm',left>0&&left<=10);
    if(left>0&&left<=10&&left!==beeped){beeped=left;alarm()}
    const p=Math.min(1,Math.max(0,(now-from)/(to-from)));
    $('cube').style.transform=`translateZ(-.55em) rotateX(${p*90}deg)`;
    if(now<to)requestAnimationFrame(tick);else done();
  })()});
  await wait(1500);box.classList.add('gone');await wait(1600);box.hidden=true;
}

size();requestAnimationFrame(draw);countdown().then(()=>{startSong();intro()});
