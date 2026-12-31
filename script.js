const $=s=>document.querySelector(s),ids=['a','b','d','g1','g2','g3'],cols=['#ffc23c','#ff5d8f','#5ef2c8','#fff8ef','#9d8bff'];
const cv=$('#c'),x=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W,H,sparks=[],words=[],timers=[];
const pick=()=>cols[Math.random()*cols.length|0];
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight}
size();addEventListener('resize',size);

ids.forEach(i=>{const el=$('#'+i);try{el.value=localStorage.getItem('ny-'+i)||''}catch(e){}
  el.oninput=()=>{try{localStorage.setItem('ny-'+i,el.value)}catch(e){}}});

function go(id){document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{go(b.dataset.go);burst(W/2,H*.25,50)});

function tick(){const s=Math.floor((new Date(2027,0,1)-new Date())/1000);
  $('#clock').textContent=s>0?`${Math.floor(s/3600)}h ${Math.floor(s/60)%60}m ${s%60}s until 2027`:'2027 is here. Happy New Year!'}
tick();setInterval(tick,1000);

function burst(px,py,n=90){if(calm)return;const c=pick();
  for(let i=0;i<n;i++){const a=Math.random()*7,v=Math.random()*6+1;
    sparks.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:Math.random()<.8?c:pick()})}}

/* Turns a word into dots that fly into place */
function spell(text){
  const o=document.createElement('canvas'),g=o.getContext('2d');o.width=W;o.height=H;
  const f=s=>g.font=`800 ${s}px "Bricolage Grotesque",sans-serif`;
  let s=Math.min(200,H*.22);f(s);const w=g.measureText(text).width;if(w>W*.9)f(s*W*.9/w);
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H*.22);
  const d=g.getImageData(0,0,W,H).data,step=W<600?5:7,old=words;words=[];
  for(let y=0;y<H;y+=step)for(let i=0;i<W;i+=step)if(d[(y*W+i)*4+3]>128){
    const p=old.pop()||{x:Math.random()*W,y:H};
    words.push({x:calm?i:p.x,y:calm?y:p.y,tx:i,ty:y,c:pick()})}
}

function frame(){
  x.clearRect(0,0,W,H);
  sparks=sparks.filter(p=>p.l>0);
  for(const p of sparks){p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.07;p.l-=.013;
    x.globalAlpha=Math.max(p.l,0);x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)}
  x.globalAlpha=1;
  if(!$('#show').hidden&&scrollY<H*.3)for(const p of words){p.x+=(p.tx-p.x)*.08;p.y+=(p.ty-p.y)*.08;
    x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,2.6,0,7);x.fill()}
  requestAnimationFrame(frame)}
frame();

let ac,quiet=false;
function tone(from,to,len,vol=.08){if(quiet)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';
  o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start();o.stop(t+len)}catch(e){}}
/* A rocket climbs, then bursts */
function fire(){const px=W*(.1+Math.random()*.8),py=H*(.1+Math.random()*.45);if(calm)return;tone(250,900,.6,.04);
  for(let i=0;i<12;i++)later(()=>sparks.push({x:px,y:H-(H-py)*i/12,vx:0,vy:0,l:.3,c:'#ffc23c'}),i*50);
  later(()=>{burst(px,py,110);tone(160,40,.5,.15)},600)}
const later=(fn,t)=>timers.push(setTimeout(fn,t));
function stop(){timers.forEach(clearTimeout);timers=[];words=[];sparks=[]}

function letter(){
  const L=$('#letter');L.textContent='';
  const add=(t,tag='p')=>{const e=document.createElement(tag);e.textContent=t;L.append(e)};
  const v=i=>$('#'+i).value.trim();
  add('A letter from you, December 31, 2027','h2');
  add('Dear past me, I remember tonight. You looked back before you rushed ahead.');
  [['a','You were already proud of this:'],['b','You had already survived this:'],['d','Go and thank these people tonight:'],['g1','You dared to aim for this:'],['g2','You wanted to learn or make this:'],['g3','And it all started with this January step:']]
    .forEach(([i,h])=>{if(v(i)){add(h,'b');add(v(i))}});
  add('Keep going. I’m rooting for you.');
}

$('#boom').onclick=()=>{
  if(!['g1','g2','g3'].some(i=>$('#'+i).value.trim())){$('#note').textContent='Write at least one goal to light the fuse.';return}
  $('#note').textContent='';stop();letter();go('show');$('#letter').style.visibility='hidden';
  const t=calm?600:2200;
  $('#prize').textContent='';
  ['3','2','1','2027','YOU GOT THIS'].forEach((w,i)=>later(()=>{spell(w);tone(i>2?880:440,i>2?1320:440,.35,.15);if(i>2)for(let k=0;k<8;k++)later(fire,k*200)},i*t*(i>3?1.3:1)));
  later(()=>$('#letter').style.visibility='visible',t*7);
};
const prizes=['Your word for 2027 is BRAVE. Say yes to one thing that makes you nervous.','Your word for 2027 is CURIOUS. Try something you know nothing about in January.','Your word for 2027 is KIND. Send a thank-you message before you sleep.','Your word for 2027 is STEADY. Give your biggest goal ten minutes a day this week.','Your word for 2027 is JOY. Plan one day purely for fun and put it on the calendar.'];
$('#gift').onclick=()=>{$('#prize').textContent=prizes[Math.random()*prizes.length|0];tone(520,1560,.5,.15);for(let k=0;k<5;k++)later(fire,k*150)};
$('#save').onclick=()=>{const t=[...$('#letter').children].map(e=>e.textContent).join('\n\n')+'\n\n'+$('#prize').textContent;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='letter-from-2027.txt';a.click()};
$('#mute').onclick=e=>{quiet=!quiet;e.target.textContent=quiet?'Sound off':'Sound on';e.target.setAttribute('aria-pressed',quiet)};
$('#again').onclick=()=>{scrollTo(0,0);for(let k=0;k<12;k++)later(fire,k*150)};
$('#redo').onclick=()=>{stop();ids.forEach(i=>{$('#'+i).value='';try{localStorage.removeItem('ny-'+i)}catch(e){}});go('start')};
addEventListener('pointerdown',e=>{if(!e.target.closest('button,textarea,label,#letter'))burst(e.clientX,e.clientY,60)});
