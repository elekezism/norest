// Draws the mountain. All pictures come from assets/worlds/<name>/, all sizes and positions from its sprites.json.
import {HAZARDS,MOUNTAINS,REGIONS,TOP,WORLD,ZONE} from '../../content/index.mjs';
import {get,json,load} from './pictures.mjs';
import {Hero} from './hero.mjs';
import {drawWeather} from './weather.mjs';
const {min,max,floor,ceil,sin,cos,PI,abs}=Math,TAU=PI*2,clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const hash=n=>{const s=sin(n*127.1)*43758.5453;return s-floor(s)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixRgb=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),css=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`;
const DIR=`worlds/${WORLD}/`,NIGHT=rgb('#1b1736');
const ROCKS=['ledges','peak','plateau','face','cave','waterfall','island','rift'];
// Rows of rocks beside the stair, far to near. gap: steps between rocks. move: how fast they pass, 1 is the stair itself.
// at: where the row lies from the stair, in stair pixels. size and see: scale and opacity
const BACK=[{gap:9,move:.16,at:[-330,-330],size:.62,see:.26,seed:11},{gap:9.5,move:.45,at:[-420,-250],size:.95,see:.55,seed:23},{gap:11,move:1,at:[-395,-60],size:1.35,see:1,seed:37,chance:.72}];
const FRONT=[{gap:10,move:1,at:[395,330],size:1.25,see:1,seed:53,chance:.8},{gap:12,move:1.25,at:[700,700],size:1.7,see:1,seed:71,chance:.8}];
const RELICS=['rune-stone','cairn','mossy-head','lost-sandal','lost-staff','glow-mushrooms','bent-pine','red-ropes','small-cave','stone-hand'];

export async function openWorld(canvas){
 const G=canvas.getContext('2d');if(!G)throw Error('no canvas');
 const S=await json(DIR+'sprites.json'),hero=new Hero;await hero.open();
 const [dx,dy]=S.stair.step,[fx,fy]=S.stair.first,SECTION=S.stair.section;
 let W=1,H=1,q=1,cap=2,s=1,cx=0,cy=0,sky='',slow=0,frames=0,solo=null,last='';const sparks=[],shows=[];
 const size=()=>{W=innerWidth;H=innerHeight;q=min(devicePixelRatio||1,cap,Math.sqrt(3.4e6/(W*H)));canvas.width=Math.round(W*q);canvas.height=Math.round(H*q);s=clamp(min(W/520,H/950),.52,1.15);sky=''};
 const zone=p=>clamp(floor(p/ZONE),0,3),regionAt=(m,p)=>MOUNTAINS[m].regions[zone(p)];
 const need=(m,p)=>{const r=MOUNTAINS[m].regions,z=zone(p);return[r[z],r[min(3,floor((p+45)/ZONE))]]};
 const files=r=>Object.keys(S.regions[r]).map(n=>`${DIR}regions/${r}/${n}.webp`);
 const ready=(m,p)=>load([...new Set(need(m,p))].flatMap(files));
 // screen place of the middle of a tread, for any (also fractional) step
 const X=p=>p*dx*s-cx,Y=p=>p*dy*s-cy;
 const look=p=>{cx=p*dx*s-W*.45;cy=p*dy*s-H*.6};look(0);
 const spot=i=>({x:X(i),y:Y(i)-26*s});
 const pic=(path,x,y,k,ax=.5,ay=1)=>{const im=get(path);if(!im)return;const w=im.width*k,h=im.height*k;x-=w*ax;y-=h*ay;if(x>W||y>H||x+w<0||y+h<0)return;G.drawImage(im,x,y,w,h)};
 // the shrine and the finds beside the stair, in the colours of the region
 const painted=new Map;
 const paint=(n,r)=>{const {moss,stone}=REGIONS[r],im=get(`${DIR}props/${n}.webp`);if(!im||!moss)return im;const id=n+r;if(painted.has(id))return painted.get(id);
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data,m=rgb(moss),k=stone&&rgb(stone);
  for(let i=0;i<d.length;i+=4){const R=d[i],G=d[i+1],B=d[i+2],l=R*.3+G*.59+B*.11,green=G-max(R,B),to=green>12&&G>R+18?m:k&&max(R,G,B)-min(R,G,B)<48&&R<=B+45?k:0;if(to)for(let j=0;j<3;j++)d[i+j]=min(255,to[j]*l/(to==m?178:150))}
  g.putImageData(D,0,0);if(painted.size>40)painted.clear();painted.set(id,c);return c};
 const prop=(n,x,y,k,t=0,ay=1,once,r)=>{const im=r?paint(n,r):get(`${DIR}props/${n}.webp`),P=S.props[n];if(!im||!P)return;const [w,h,c,fps=6]=P,f=once!=null?min(c-1,floor(once*c)):floor(t*fps)%c;G.drawImage(im,f*w,0,w,h,x-w*k/2,y-h*k*ay,w*k,h*k)};
 // a short effect. at: a step, or null to follow the man
 const show=(name,at=null,o={})=>{shows.push({n:'fx-'+name,at,age:0,time:.42,size:1,lift:60,...o});if(shows.length>14)shows.shift()};
 const burst=(i,c,n)=>{for(let k=0;k<n;k++)sparks.push({p:i,y:-60-Math.random()*50,x:0,vx:(Math.random()-.5)*300,vy:-80-Math.random()*240,l:.6+Math.random()*.5,c,r:Math.random()*6});while(sparks.length>90)sparks.shift()};
 // play one animation once, then go back to what he was doing
 const play=n=>{const A=hero.anims[n];if(A)solo={n,t:0,len:A.frames/A.fps}};

 function rocks(m,pos,row){const {gap,move,at,size:k,see,seed,chance=1}=row,c=pos*move,half=(W+H)/((abs(dx)+abs(dy))*s)+16;const list=[];
  for(let i=ceil((c+half)/gap);i>=(c-half)/gap;i--){const h=j=>hash(i*31+seed+j);if(h(0)>chance)continue;const p=i*gap+h(1)*gap*.35,real=p/move;if(real>TOP-12&&move>=1&&at[0]<0)continue;
   const x=(p-c)*dx*s+W*.45+(at[0]+(h(2)-.5)*150)*s,y=(p-c)*dy*s+H*.6+(at[1]+(h(3)-.5)*130)*s;if(x<-420*s*k||x>W+420*s*k||y<-60||y>H+520*s*k)continue;
   const r=regionAt(m,clamp(pos+(p-c),0,TOP-1)),n=ROCKS[floor(h(4)*ROCKS.length)];list.push([r,n,x,y,k*(.85+h(5)*.35),i])}
  G.globalAlpha=see;for(const [r,n,x,y,z,i] of list){const float=n=='island'?sin(T*.7+i)*7*s-60*s:0;pic(`${DIR}regions/${r}/${n}.webp`,x,y+float+(at[0]>0?S.regions[r][n][1]*z*s*.62:S.regions[r][n][1]*z*s*.4),z*s)}G.globalAlpha=1}

 let T=0;
 function draw(v,dt){T=v.t;const {pos,m,t}=v,z=zone(pos),R=REGIONS[MOUNTAINS[m].regions[z]],N=REGIONS[MOUNTAINS[m].regions[min(3,z+1)]],k=z<3?clamp((pos%ZONE-(ZONE-24))/22,0,1):0;
  const tint=m=='god'?.34:0,dim=max(tint,.4*v.trial,v.dark||0),top=mixRgb(mixRgb(rgb(R.top),rgb(N.top),k),NIGHT,dim),mist=mixRgb(mixRgb(rgb(R.mist),rgb(N.mist),k),NIGHT,dim*.8);
  const now=css(top)+css(mist);if(now!=sky){sky=now;canvas.style.background=`linear-gradient(${css(top)} 0%,${css(mixRgb(top,mist,.5))} 34%,${css(mist)} 78%)`}
  const nd=need(m,pos),nk=nd.join();if(nk!=last){last=nk;ready(m,pos)}
  look(pos);if(v.shake){cx+=(Math.random()-.5)*9;cy+=(Math.random()-.5)*9}
  G.setTransform(q,0,0,q,0,0);G.clearRect(0,0,W,H);G.imageSmoothingQuality='high';
  rocks(m,pos,BACK[0]);rocks(m,pos,BACK[1]);
  // the god watches before every guardian
  if(v.eyes>.02){const w=min(W*.62,430),n=sin(t*.8)>.965?'eyes-shut':sin(t*.8)>.93?'eyes-half':v.angry?'eyes-angry':'eyes-open',im=get(`${DIR}props/${n}.webp`);if(im){G.globalAlpha=v.eyes*.92;const e=w/im.width;G.drawImage(im,W*.5-w/2,H*.235-im.height*e/2,w,im.height*e);G.globalAlpha=1}}
  if(v.trial>.02&&v.guardian){const im=get(`${DIR}guardians/${v.guardian}.webp`);if(im){const e=min(W*.58/im.width,H*.33/im.height);G.globalAlpha=min(1,v.trial*1.2);G.drawImage(im,W*.3-im.width*e/2+sin(t*.7)*6,H*.315-im.height*e/2+sin(t*1.3)*7-(1-v.trial)*40,im.width*e,im.height*e);G.globalAlpha=1}}
  {const g=G.createLinearGradient(0,H*.2,0,H*.85);g.addColorStop(0,css(mist,0));g.addColorStop(1,css(mist,.55));G.fillStyle=g;G.fillRect(0,H*.2,W,H*.65)}
  rocks(m,pos,BACK[2]);
  // shrines stand beside the stair and light up when he reaches them
  const every=MOUNTAINS[m].shrine,span=ceil((H*.62)/(abs(dy)*s))+16;
  for(let c=ceil((pos+span)/every)*every;c>pos-span-20;c-=every)if(c>0&&c<TOP)prop(c<=(v.reached??pos)?'shrine-lit':'shrine',X(c)-205*s,Y(c)+62*s,.92*s,0,1,null,regionAt(m,c-1));
  if(TOP-pos<span+20){const x=X(TOP+3),y=Y(TOP+3),g=G.createLinearGradient(0,y-900*s,0,y);g.addColorStop(0,'rgba(255,246,190,0)');g.addColorStop(1,'rgba(255,246,190,.6)');G.fillStyle=g;G.fillRect(x-60*s,y-900*s,120*s,900*s);prop('shrine-lit',X(TOP)+30*s,Y(TOP)+90*s,1.5*s,0,1,null,regionAt(m,TOP-1))}
  // the stair, top section first so each lower one covers the joint
  const hi=min(floor((pos+span)/SECTION),floor((TOP-1)/SECTION)),lo=floor((pos-span)/SECTION)-1;
  for(let i=hi;i>=lo;i--){const r=regionAt(m,i*SECTION),n=hash(i*7+3)<.34?'stair-door':'stair',im=get(`${DIR}regions/${r}/${n}.webp`);if(im)G.drawImage(im,X(i*SECTION)-fx*s,Y(i*SECTION)-fy*s,im.width*s,im.height*s);
   // little finds on the ledge
   if(hash(i*13+5)<.42&&i>0)prop(RELICS[floor(hash(i*5+1)*RELICS.length)],X(i*SECTION+5)-128*s,Y(i*SECTION+5)-34*s,.4*s,0,1,null,r)}
  // everything on the steps, far to near
  const things=[],add=(p,f)=>things.push([p,f]),unit=.56*s;
  for(const j of v.marks||[])if(j.i>0&&abs(j.i-pos)<span)add(j.i+.4,()=>prop(j.n,X(j.i)-74*s,Y(j.i)-6*s,.62*s));
  for(const key in v.obj){const i=+key,o=v.obj[i];if(i<pos-9||i>pos+span)continue;add(i,()=>{const n=o.id||o.k,Z=HAZARDS[o.id],x=X(i),y=Y(i)+16*s,far=i-pos,k=unit*(Z?.size||(o.k=='gold'?.62:.6))*(o.hit?.82:1);
    if(!Z)G.globalAlpha=1;else{G.fillStyle='rgba(30,28,60,.2)';G.beginPath();G.ellipse(x,y-3*s,46*s,15*s,-.2,0,TAU);G.fill()}
    prop(n,x,y,k,t+i*.37);if(Z&&far<10){const h=S.props[n][1]*k;prop('warning',x,y-h-(6+sin(t*6)*4)*s,.3*s)}})}
  if(!v.hide)add(pos-.3,()=>man(v,dt,unit));
  things.sort((a,b)=>b[0]-a[0]);for(const [,f] of things)f();
  for(let i=shows.length;i--;){const e=shows[i];e.age+=dt;if(e.age>=e.time){shows.splice(i,1);continue}const p=e.at??pos;prop(e.n,X(p),Y(p)-e.lift*s,e.size*s*.95,0,.5,e.age/e.time)}
  for(const r of FRONT)rocks(m,pos,r);
  // mist from below, and a darker top so the numbers read well
  let g=G.createLinearGradient(0,H*.66,0,H);g.addColorStop(0,css(mist,0));g.addColorStop(1,css(mist,.85));G.fillStyle=g;G.fillRect(0,H*.66,W,H*.34);
  g=G.createLinearGradient(0,0,0,H*.2);g.addColorStop(0,css(top,.75));g.addColorStop(1,css(top,0));G.fillStyle=g;G.fillRect(0,0,W,H*.2);
  if(dim){G.fillStyle=css(NIGHT,dim*.4);G.fillRect(0,0,W,H)}
  drawWeather(G,DIR,R.weather,W,H,t,cx,cy,v.calm?.4:1);
  for(let i=sparks.length;i--;){const p=sparks[i];p.l-=dt;if(p.l<=0){sparks.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;const x=X(p.p)+p.x*s,y=Y(p.p)+p.y*s,e=min(1,p.l*2.4)*8*s,w=e*abs(cos(p.r+t*6));G.fillStyle=p.c;G.beginPath();G.moveTo(x,y-e);G.lineTo(x+w,y);G.lineTo(x,y+e);G.lineTo(x-w,y);G.fill()}
  // a slow device gets fewer pixels
  if(!document.hidden){slow+=dt;if(++frames>=40){const ms=slow/frames;slow=frames=0;if(ms>.026&&cap>1){cap=q>1.5?1.5:1;size()}}}}

 let pose='',since=0;
 function man(v,dt,unit){hero.dress(v.s);const {pos,t}=v;if(v.pose!=pose){pose=v.pose;since=0}since+=dt;
  if(solo){solo.t+=dt;if(solo.t>=solo.len||pose=='collapse'||pose=='lie')solo=null}
  let n=solo?.n||pose,f=0,up=0;const A=hero.anims[n]||hero.anims.stand;
  if(n=='climb')f=floor(((pos*4)%8+8)%8);else if(n=='leap'){f=1+floor(t*9)%4;up=30+10*sin(t*9)}else{const at=solo?solo.t:since;f=floor(at*A.fps);f=A.loop===false?min(A.frames-1,f):f%A.frames}
  const x=X(pos),y=Y(pos)+(n=='climb'?26:18)*s-up*s;
  if(v.fx.aura){const g=G.createRadialGradient(x,y-75*s,10*s,x,y-75*s,125*s),c=rgb(v.fx.aura);g.addColorStop(0,css(c,.55+.1*sin(t*8)));g.addColorStop(1,css(c,0));G.fillStyle=g;G.fillRect(x-130*s,y-200*s,260*s,250*s)}
  G.fillStyle='rgba(28,26,58,.22)';G.beginPath();G.ellipse(x,Y(pos)+14*s,48*s,15*s,-.25,0,TAU);G.fill();
  if(v.fx.trail)prop('fx-dash',x-70*s,y+10*s,.95*s,0,.5,.2+(t*2.4%1)*.55);
  hero.draw(G,n,f,x,y,unit);
  if(v.fx.guard){G.globalAlpha=.75;prop('fx-shield',x+4*s,y-78*s,1.35*s,0,.5,.3);G.globalAlpha=1}}
 size();addEventListener('resize',size);
 return{draw,spot,burst,show,play,ready,hero,props:()=>load(Object.keys(S.props).map(n=>`${DIR}props/${n}.webp`)),guardian:id=>load([`${DIR}guardians/${id}.webp`])}}
