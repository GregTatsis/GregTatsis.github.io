const root=document.documentElement;
root.classList.add('dark');try{if(localStorage.gtTheme==='light')root.classList.remove('dark')}catch(e){}
addEventListener('DOMContentLoaded',()=>{
 const toggle=document.querySelector('#theme'), canvas=document.querySelector('#net');
 function sync(){
  const dark=root.classList.contains('dark');
  toggle.setAttribute('aria-pressed',dark);
  toggle.title=dark?'Use light mode':'Use dark mode';
 }
 sync();
 toggle.onclick=()=>{
  const dark=root.classList.toggle('dark');
  try{localStorage.gtTheme=dark?'dark':'light'}catch(e){}
  sync();if(canvas)draw(0)
 };
 if(!canvas)return;
 const topics=document.querySelector('#topics'),detail=document.querySelector('#detail');
 const interests={
 'Mathematical Optimization':'How can we choose the best process design given limits on materials, energy and capacity?',
 'MILP':'Mixed-integer linear programming combines discrete choices, such as opening a facility, with continuous decisions, such as how much to produce.',
 'Supply Chains':'Where should facilities be located, and how should materials move between them?',
 'Bilevel Optimization':'One decision-maker anticipates how another will respond, as when a policymaker designs an incentive for producers.',
 'Policy Design':'How do incentives and regulations change decisions across a supply chain?',
 'Machine Learning':'I’m interested in how reinforcement learning can guide the search for better solutions.',
 'Quantum Computing':'I’m interested in hybrid methods that divide an optimization problem between classical and quantum algorithms.',
 'Sustainability':'Life cycle assessment helps compare the environmental impacts of different process designs.'};
 for(const [name,description] of Object.entries(interests)){
  const button=document.createElement('button');
  button.textContent=name;button.setAttribute('aria-controls','detail');button.setAttribute('aria-pressed',false);
  button.onclick=()=>{
   const close=button.getAttribute('aria-pressed')==='true';
   for(const b of topics.children)b.setAttribute('aria-pressed',false);
   button.setAttribute('aria-pressed',!close);detail.hidden=close;detail.textContent=close?'':description
  };topics.append(button)
 }
 const photo=document.querySelector('.portrait'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const ctx=canvas.getContext('2d'),css=getComputedStyle(root);
 const control=document.createElement('button');
 control.id='motion';
 toggle.before(control);
 let enabled=!motion.matches;
 try{const value=localStorage.gtMotion;if(value)enabled=value==='on'}catch(e){}
 let raf,ready=false;
 function sweep(){
  if(!ready||!enabled||document.hidden)return;
  photo.classList.remove('sweep');void photo.offsetWidth;
  photo.classList.add('sweep');
 }
 function syncMotion(){
  control.textContent=enabled?'Ⅱ':'▶';
  control.title=enabled?'Pause animations':'Play animations';
  control.setAttribute('aria-label',control.title);
  cancelAnimationFrame(raf);
  photo.classList.remove('sweep');
  if(enabled){sweep();raf=requestAnimationFrame(frame)}
  else{photo.style.transform='';draw(0)}
 }
 control.onclick=()=>{enabled=!enabled;try{localStorage.gtMotion=enabled?'on':'off'}catch(e){}syncMotion()};
 photo.tabIndex=0;photo.setAttribute('role','button');photo.setAttribute('aria-label','Replay portrait glow');
 photo.onclick=()=>{if(!enabled)control.click();else sweep()};
 photo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();photo.click()}};
 const img=photo.querySelector('img');
 function start(){ready=true;sweep()}
 if(img.complete)start();else img.addEventListener('load',start,{once:true});
 document.addEventListener('visibilitychange',sweep);
 let mx=-500,my=-500,w,h,last=-100;
 const points=[[0,.15],[.23,.05],[.44,.23],[.75,.1],[1,.18],[.88,.33],[.53,.43],[.24,.34],[.07,.55],[.38,.61],[.69,.56],[.95,.68],[.55,.78],[.16,.83],[.35,.99],[.86,.94],[1,.82]];
 const edges=[[0,1],[0,7],[1,2],[2,3],[2,7],[2,6],[3,4],[3,5],[4,5],[5,6],[5,10],[6,7],[6,9],[6,10],[7,8],[7,9],[8,9],[8,13],[9,10],[9,12],[9,13],[10,11],[10,12],[11,16],[11,12],[12,13],[12,14],[12,15],[13,14],[15,16]];
 function draw(t){
  ctx.clearRect(0,0,w,h);
  const node=css.getPropertyValue('--node').trim(),gold=css.getPropertyValue('--glint').trim();
  const coords=points.map(([u,v],i)=>{
   let x=w+(u-1)*Math.min(560,w*.43)+8*Math.sin(t+i),y=v*h+9*Math.cos(i-t);
   const k=.43*Math.max(0,1-Math.hypot(mx-x,my-y)/190);
   return [x+k*(mx-x),y+k*(my-y)]
  });
  ctx.strokeStyle=node;ctx.globalAlpha=.17;ctx.beginPath();
  for(const [a,b] of edges){ctx.moveTo(...coords[a]);ctx.lineTo(...coords[b])}ctx.stroke();
  function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
  ctx.fillStyle=node;ctx.globalAlpha=.52;coords.forEach(([x,y])=>dot(x,y,2.6));
  ctx.save();
  ctx.strokeStyle=ctx.fillStyle=ctx.shadowColor=gold;ctx.shadowBlur=9;
  for(const [x,y] of coords){
   const f=1-Math.hypot(mx-x,my-y)/155;
   if(f<=0)continue;
   ctx.globalAlpha=f*.8;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(x,y);ctx.stroke();
   dot(x,y,3+4*f)
  }
  ctx.restore();
  const path=[14,12,10,6,5,3,4],phase=(t*.85+1.4)%8;
  ctx.strokeStyle=ctx.fillStyle=ctx.shadowColor=gold;ctx.shadowBlur=7;
  for(let i=0;i<6;i++){
   let f=phase-i;if(f<0||f>2)continue;
   const [x,y]=coords[path[i]],[a,b]=coords[path[i+1]],r=Math.min(f,1);
   ctx.globalAlpha=.85*Math.min(1,2-f);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r*(a-x),y+r*(b-y));ctx.stroke();
   if(f<1)dot(x+r*(a-x),y+r*(b-y),3)
  }ctx.shadowBlur=0
 }
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);draw(0)}
 resize();addEventListener('resize',resize);
 function interact(e){
  if(!enabled)return;
  mx=e.clientX;my=e.clientY;if(e.pointerType==='touch')return;
  const box=photo.getBoundingClientRect(),x=(mx-box.left)/box.width-.5,y=(my-box.top)/box.height-.5;
  photo.style.transform=Math.hypot(x,y)<.52?'perspective(600px) rotateX('+(-14*y)+'deg) rotateY('+14*x+'deg) scale(1.03)':''
 }
 addEventListener('pointermove',interact);
 addEventListener('pointerdown',interact);
 document.documentElement.addEventListener('pointerleave',()=>{mx=my=-500;photo.style.transform=''});
 function frame(ms){if(!enabled)return;if(ms-last>30){draw(ms/1000);last=ms}raf=requestAnimationFrame(frame)}
 motion.onchange=()=>{enabled=!motion.matches;syncMotion()};
 syncMotion()
});
