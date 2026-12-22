// The 2D world, drawn in isometric projection on a plain canvas. Buildings and stairs are painted once into small
// pictures and then only copied each frame, which keeps it light on phones.
// Axes: a runs up the stair (up and right on screen), b runs across it (down and right), z is height. One tread is 1 unit.
import {TAGS,GEAR,SLOTS,MOUNTS} from './data.mjs';
const {sin,cos,PI,floor,min,max,abs,hypot}=Math,TAU=PI*2,K=.866,R=.42,W2=1.3,SEC=10,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296},rng=s=>()=>hash(s=s*31+7|0);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mem=new Map(),mix=(a,b,k)=>{const key=a+b+k;let v=mem.get(key);if(!v){const x=hex(a),y=hex(b);v='#'+x.map((c,i)=>Math.round(lerp(c,y[i],k)).toString(16).padStart(2,'0')).join('');if(mem.size>4000)mem.clear();mem.set(key,v)}return v},rgba=(h,a)=>`rgba(${hex(h)},${a})`;
// tread, wall facing left, wall facing right, roof light, roof dark, sky above, sky below, window light, weather
const Z={dome:['#d2d0c1','#8b90a0','#586178','#93d1a3','#43857a','#1f4163','#e9f1cd','#fbf3a4','mote'],pine:['#b9c0a6','#738a86','#41586a','#5fb58c','#21605f','#173f52','#c9dfb0','#ffe79a','leaf'],ridge:['#d3bfc4','#9a86a4','#62557f','#f0a58f','#a34f73','#3d3a70','#f8cfae','#ffe6a0','wind'],crown:['#eef4f4','#9db7cf','#5d7ba6','#d9f1f5','#5f9fc4','#264a80','#dcf0ee','#fff3b8','snow'],
 cloud:['#fbf4e6','#cdc3da','#9791bd','#f7d98f','#c98f5f','#6f9fd0','#fdeed6','#fffbd0','mote'],pearl:['#fdeae6','#dcb3c6','#a581ad','#9fe0c8','#4f9a9a','#7a78bd','#fbdcdc','#fff6c0','leaf'],hall:['#dbe6ee','#9aa9cf','#5f69a3','#c8b8f0','#6f5fae','#27316b','#c4d6ee','#fff0a0','wind'],throne:['#fff0cc','#d9b48c','#9c7285','#ffd873','#c2773f','#5a4a86','#ffe7b8','#ffffff','mote'],
 ash:['#b9a7a8','#7b6779','#4a3e5c','#c96a6a','#6e2f55','#2c2444','#d9a793','#ffb765','ember'],coal:['#c49a8d','#7c4f66','#432c4d','#f08a4b','#9c3350','#2a1a3a','#e8895e','#ffd071','ember'],bone:['#e6d9c0','#a28d94','#5f4f70','#b8c98a','#5c6b62','#32294f','#d6b7a0','#ffd98a','mote'],red:['#d99a94','#94405f','#4f2148','#ffc05a','#b04a3a','#2b1038','#e0605a','#ffe08a','ember']};
const ZN={earth:['dome','pine','ridge','crown'],heaven:['cloud','pearl','hall','throne'],hell:['ash','coal','bone','red'],god:['dome','hall','red','throne']},zi=i=>clamp(floor(i/250),0,3),zname=(m,i)=>ZN[m][zi(i)];

// ---------- a brush that works in isometric units
class Iso{constructor(g,u,p){this.g=g;this.u=u;this.p=p;[this.top,this.left,this.right,this.rl,this.rd,this.s0,this.s1,this.win]=p;this.mist=mix(p[5],p[6],.62)}
 at(a,b,z){return[(a+b)*K*this.u,((b-a)*.5-z)*this.u]}
 poly(pts,c,edge=1){const g=this.g;g.beginPath();for(const p of pts)g.lineTo(...this.at(...p));g.closePath();g.fillStyle=c;g.fill();if(edge){g.strokeStyle=c;g.lineWidth=.6;g.stroke()}}
 line(pts,c,w=1.2){const g=this.g;g.beginPath();for(const p of pts)g.lineTo(...this.at(...p));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 // draw flat shapes on a wall: f(g) works in wall units, x along the wall, y up
 wall(side,a,b,z,f){const g=this.g,u=this.u,[x,y]=this.at(a,b,z);g.save();g.transform(K*u,side=='l'?.5*u:-.5*u,0,-u,x,y);f(g);g.restore()}
 floor(a,b,z,f){const g=this.g,u=this.u,[x,y]=this.at(a,b,z);g.save();g.transform(K*u,-.5*u,K*u,.5*u,x,y);f(g);g.restore()}
 fade(g,c,z1,z0,f0=.35){const q=g.createLinearGradient(0,z1,0,z0);q.addColorStop(0,c);q.addColorStop(f0,mix(c,this.mist,.18));q.addColorStop(lerp(f0,1,.55),rgba(mix(c,this.mist,.6),.8));q.addColorStop(1,rgba(this.mist,0));return q}
 box(a0,a1,b0,b1,z0,z1,o={}){const f=o.fade,L=o.l||this.left,Q=o.r||this.right;
  if(!o.noL)this.wall('l',a0,b0,0,g=>{g.fillStyle=f?this.fade(g,L,z1,z0):L;g.fillRect(0,z0,b1-b0+.01,z1-z0)});if(!o.noR)this.wall('r',a0,b1,0,g=>{g.fillStyle=f?this.fade(g,Q,z1,z0):Q;g.fillRect(-.01,z0,a1-a0+.01,z1-z0)});
  if(!o.noT){this.poly([[a0,b0,z1],[a1,b0,z1],[a1,b1,z1],[a0,b1,z1]],o.t||this.top);if(o.rim!==0)this.line([[a0,b0,z1],[a0,b1,z1],[a1,b1,z1]],mix(o.t||this.top,'#ffffff',.45))}}
 arch(g,x,y,w,h){g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y+h-w*.8);g.quadraticCurveTo(x-w/2,y+h-w*.2,x,y+h);g.quadraticCurveTo(x+w/2,y+h-w*.2,x+w/2,y+h-w*.8);g.lineTo(x+w/2,y);g.closePath()}
 window(side,a,b,z,w,h,lit){this.wall(side,a,b,z,g=>{this.arch(g,0,-.06,w+.2,h+.18);g.fillStyle=mix(side=='l'?this.left:this.right,'#ffffff',.2);g.fill();this.arch(g,0,0,w,h);const dk=mix(this.right,'#1c1c3c',.5);if(lit){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,mix(this.win,this.rl,.25));q.addColorStop(1,this.win);g.fillStyle=q}else g.fillStyle=dk;g.fill();g.clip();g.fillStyle=lit?rgba('#c98a4a',.35):rgba(this.left,.35);g.fillRect(side=='l'?w*.28:-w/2,0,w*.22,h)})}
 // turned shapes: domes, spires, round towers. prof = [radius, height] pairs
 lathe(a,b,z,prof,n,lo,hi,o={}){const t0=o.turn??PI/n;for(let k=0;k<prof.length-1;k++){const [r0,z0]=prof[k],[r1,z1]=prof[k+1];for(let i=0;i<n;i++){const t=t0+i/n*TAU,s=t+TAU/n,m=(t+s)/2,P=(r,q,y)=>[a+cos(q)*r,b+sin(q)*r,z+y],Q=[P(r0,t,z0),P(r0,s,z0),P(r1,s,z1),P(r1,t,z1)],q=Q.map(p=>this.at(...p));let A=0;for(let j=0;j<4;j++){const e=q[j],f=q[(j+1)%4];A+=e[0]*f[1]-f[0]*e[1]}if(A<=0)continue;
   const slope=(r0-r1)/(hypot(r0-r1,z1-z0)||1),v=clamp(.42-.42*cos(m)*(1-abs(slope)*.4)+.05*sin(m)*-1+slope*.38,0,1);if(o.fade){const c=mix(lo,hi,v),g=this.g,G=g.createLinearGradient(0,q[3][1],0,q[0][1]);G.addColorStop(0,c);G.addColorStop(.35,mix(c,this.mist,.18));G.addColorStop(.72,rgba(mix(c,this.mist,.6),.8));G.addColorStop(1,rgba(this.mist,0));g.beginPath();q.forEach(e=>g.lineTo(...e));g.closePath();g.fillStyle=G;g.fill()}else this.poly(Q,mix(lo,hi,Math.round(v*20)/20))}}}
 dome(a,b,z,r,h=1.15,n=8){const lt=mix(this.rl,'#ffffff',.25);this.lathe(a,b,z,[[r*1.1,0],[r*1.1,.14]],n,this.rd,lt);this.lathe(a,b,z+.14,[[r*1.1,0],[r*.98,.02],[r*1,.25*r*h],[r*.86,.62*r*h],[r*.5,.95*r*h],[r*.13,1.12*r*h]],n,this.rd,this.rl);this.lathe(a,b,z+.14+1.1*r*h,[[r*.1,0],[r*.16,r*.12],[r*.05,r*.24],[0,r*.62]],6,this.rd,lt)}
 cornice(a0,a1,b0,b1,z,c){this.box(a0-.16,a1+.16,b0-.16,b1+.16,z,z+.2,{t:c||this.top,l:mix(this.left,this.top,.5),r:mix(this.right,this.left,.5)})}
 barrel(a0,a1,b0,b1,z){const n=9,r=(b1-b0)/2,m=(b0+b1)/2,P=i=>{const t=i/n*PI;return[m-cos(t)*r,z+sin(t)*r*1.05]};for(let i=0;i<n;i++){const [y0,h0]=P(i),[y1,h1]=P(i+1),t=(i+.5)/n;if(t<.2)continue;this.poly([[a0,y0,h0],[a1,y0,h0],[a1,y1,h1],[a0,y1,h1]],mix(this.rl,this.rd,Math.round(clamp((t-.3)*1.5,0,1)*20)/20))}
  this.poly(Array.from({length:n+1},(_,i)=>[a0,...P(i)]),mix(this.rl,this.rd,.55));this.box(a0-.14,a1+.05,b1-.02,b1+.14,z-.18,z+.04,{t:mix(this.rl,'#ffffff',.3),l:this.rl,r:mix(this.rl,this.rd,.5)});this.line(Array.from({length:n+1},(_,i)=>[a0,...P(i)]),mix(this.rl,'#ffffff',.35),2)}
 cog(a,b,z,r,c0,c1){for(const [d,c] of [[.32,mix(c1,'#1c1c3c',.25)],[0,c0]])this.wall('l',a+d,b,z,g=>{g.beginPath();for(let i=0;i<32;i++){const t=(i+.5)/32*TAU,q=i%4<2?r:r*.74;g.lineTo(cos(t)*q,sin(t)*q)}g.closePath();g.fillStyle=c;g.fill()});this.wall('l',a,b,z,g=>{g.beginPath();g.arc(0,0,r*.42,0,TAU);g.fillStyle=c1;g.fill()})}
 rod(a0,a1,b,z,r=.16){const u=this.u,g=this.g,p=this.at(a0,b,z),q=this.at(a1,b,z);for(const [w,o,c] of [[2,0,mix(this.right,'#1c1c3c',.2)],[1.5,-.25,this.left],[.5,-.6,this.top]]){g.beginPath();g.moveTo(p[0],p[1]+o*r*u);g.lineTo(q[0],q[1]+o*r*u);g.lineWidth=w*r*u;g.strokeStyle=c;g.stroke()}}}

// ---------- the buildings. Each stands on nothing but mist, with the top of its walls at height 0
const deep=-19,B=[
 (s,r)=>{s.box(-1.5,1.5,-1.5,1.5,deep,0,{fade:1});s.window('l',-1.5,0,-3,.62,1.7,1);s.window('r',0,1.5,-3,.62,1.7,r()<.5);s.window('r',0,1.5,-7,.62,1.7,0);s.box(-1.6,1.6,-1.6,1.6,-4,-3.82,{noT:1,l:mix(s.left,s.top,.5),r:mix(s.right,s.left,.5)});s.cornice(-1.5,1.5,-1.5,1.5,0,mix(s.rl,'#ffffff',.2));s.lathe(0,0,.2,[[2.2,0],[1.15,.75]],4,s.rd,s.rl,{turn:PI/4});s.box(-.8,.8,-.8,.8,.7,1.9);s.window('l',-.8,0,1,.34,.7,1);s.window('r',0,.8,1,.34,.7,1);s.dome(0,0,1.95,1)},
 (s,r)=>{s.box(-2.6,2.6,-1.7,1.7,deep,0,{fade:1});for(const x of [-1.3,1.3])s.window('r',x,1.7,-3.9,1,2.9,x>0&&r()<.6);s.window('l',-2.6,0,-3.9,1.1,2.9,1);s.barrel(-2.7,2.7,-1.75,1.75,0)},
 (s,r)=>{s.lathe(0,0,0,[[1.9,deep],[1.9,0]],8,s.right,s.left,{fade:1});s.lathe(0,0,-.1,[[2.05,0],[2.05,.25],[1.9,.25]],8,s.right,s.top);s.window('l',-1.76,0,-3,.6,1.7,1);s.window('r',0,1.76,-3,.6,1.7,1);s.window('r',0,1.76,-7,.6,1.7,0);s.dome(0,0,.15,1.95,.95);s.lathe(0,0,2.1,[[.62,0],[.62,.8]],8,s.right,s.top);s.dome(0,0,2.9,.62,1.2)},
 (s,r)=>{// a flight of stairs running down towards us between two landings
  s.box(-1,1,-4,-1.6,deep,0,{fade:1});s.window('l',-1,-2.8,-3.4,.9,2.2,1);for(let i=0;i<10;i++){const b=-1.6+i*.34,z=-(i+1)*.32;s.wall('l',-1,b,0,g=>{g.fillStyle=s.fade(g,s.left,z,deep+z);g.fillRect(0,deep+z,.36,-deep)});s.poly([[-1,b,z+.32],[1,b,z+.32],[1,b,z],[-1,b,z]],s.right);s.poly([[-1,b,z],[1,b,z],[1,b+.34,z],[-1,b+.34,z]],s.top)}s.line([[-1,-4,0],[-1,-1.6,0],[-1,1.8,-3.2]],mix(s.top,'#ffffff',.5),1.6);s.box(-1,1,1.8,3.8,deep-3,-3.2,{fade:1});s.window('r',0,3.8,-6.4,.9,2.1,r()<.5)},
 (s,r)=>{// a high wall with a walk on top, open arches and a turning axle
  s.wall('l',-3.6,-.7,0,g=>{g.fillStyle=s.fade(g,s.left,0,deep);g.fillRect(0,deep,1.4,-deep)});for(const x of [1.05,-2.35])s.wall('l',x+1.3,-.7,0,g=>{g.fillStyle=s.fade(g,s.left,-2,deep);g.fillRect(0,deep,1.4,-deep-2)});
  s.wall('r',-3.6,.7,0,g=>{g.beginPath();g.rect(0,deep,7.2,-deep);for(const x of [1.95,5.25]){g.moveTo(x-1.05,deep);g.lineTo(x-1.05,-3);g.quadraticCurveTo(x-1,-1.7,x,-1.1);g.quadraticCurveTo(x+1,-1.7,x+1.05,-3);g.lineTo(x+1.05,deep)}g.fillStyle=s.fade(g,s.right,0,deep);g.fill('evenodd')});
  s.poly([[-3.6,-.7,0],[3.6,-.7,0],[3.6,.7,0],[-3.6,.7,0]],s.top);for(let i=-3;i<4;i++)s.line([[i,-.7,0],[i,.7,0]],mix(s.top,s.left,.35),.8);s.line([[-3.6,-.7,0],[-3.6,.7,0],[3.6,.7,0]],mix(s.top,'#ffffff',.5),1.6);s.box(.6,2.6,-.7,.7,0,2.2);s.window('l',.6,0,0,.6,1.5,1);s.barrel(.5,2.7,-.75,.75,2.2);
  s.rod(-6.4,-3.6,.1,-2);s.cog(-4.4,.1,-2,.62,s.top,s.left);s.cog(-6.6,.1,-2,.3,'#f3cf62','#c98b3a');for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){s.line([[-6.6,.1,-2],[-6.6,.1+x*.8,-2+y*.8]],'#d9a23f',3.4);s.box(-6.8,-6.4,.1+x*.95-.2,.1+x*.95+.2,-2+y*.95-.2,-2+y*.95+.2,{t:'#fbe38c',l:'#eebb4c',r:'#c4873a'})}},
 (s,r)=>{// stacked terraces
  s.box(-2.4,2.4,-2.4,2.4,deep-2,-2.6,{fade:1});for(const x of [-1.2,1.2]){s.window('l',-2.4,x,-6.2,.95,2.6,x>0);s.window('r',x,2.4,-6.2,.95,2.6,0)}s.box(-1.1,2.4,-2.4,1.1,-2.6,0);s.window('l',-1.1,-.6,-2.6,.85,1.9,1);for(let i=0;i<6;i++)s.box(-1.1+i*.3,-.8+i*.3,1.1,1.8,-2.6,-2.3+i*.38,{rim:0});s.box(.7,2.4,1.1,1.8,-2.6,0,{});s.cornice(-1.1,2.4,-2.4,1.1,0);s.dome(.65,-.65,.2,1.5,1)},
 (s,r)=>{// a slim spire
  s.box(-.95,.95,-.95,.95,deep,0,{fade:1});s.window('l',-.95,0,-2.4,.45,1.4,1);s.window('r',0,.95,-2.4,.45,1.4,1);s.window('r',0,.95,-6,.45,1.4,0);s.cornice(-.95,.95,-.95,.95,0,mix(s.rl,'#ffffff',.2));s.lathe(0,0,.2,[[1.42,0],[.95,.5],[.35,2.3],[0,4]],4,s.rd,s.rl,{turn:PI/4})}];
const paintStair=(s,k,seed,topped)=>{const r=rng(seed),a0=0,n=topped?0:SEC,H=(a)=>a*R;if(topped)return;
 const A0=3.7,A1=6.3,sh=mix(s.right,'#1c1c3c',.12);
 s.wall('l',A0,-W2,0,g=>{g.fillStyle=s.fade(g,s.left,H(A0),H(A0)+deep);g.fillRect(0,H(A0)+deep,W2*2,-deep)});s.window('l',A0,0,H(A0)-6.4,.8,2.1,k%2==0);
 // side wall: follows the steps above and an arch below
 s.wall('r',0,W2,0,g=>{const dep=x=>1.5+4.3*(1-Math.sqrt(max(0,1-x*x)));g.beginPath();g.moveTo(-.02,-1.5);for(let i=0;i<=n-1;i++){g.lineTo(i-(i?0:.02),H(i));g.lineTo(i+1+(i==n-1?.05:0),H(i))}g.lineTo(n+.05,H(n)-1.5);for(let i=0;i<=14;i++){const x=i/14;g.lineTo(lerp(n,A1,x),H(lerp(n,A1,x))-dep(x))}g.lineTo(A1,H(A1)+deep);g.lineTo(A0,H(A1)+deep);for(let i=14;i>=0;i--){const x=i/14;g.lineTo(lerp(0,A0,x),H(lerp(0,A0,x))-dep(x))}g.closePath();g.fillStyle=s.fade(g,s.right,H(A1),H(A1)+deep,.42);g.fill();
  g.beginPath();g.moveTo(-.02,H(0)-1);g.lineTo(n+.05,H(n)-1);g.lineTo(n+.05,H(n)-.8);g.lineTo(-.02,-.8);g.fillStyle=mix(s.right,s.left,.5);g.fill()});
 s.window('r',5,W2,H(5)-5.4,.8,2.2,k%3==0);
 for(let i=n-1;i>=0;i--){const z=H(i);s.poly([[i,-W2,z],[i,W2,z],[i,W2,z-R],[i,-W2,z-R]],mix(s.left,s.right,.25));s.poly([[i,-W2,z],[i+1.02,-W2,z],[i+1.02,W2,z],[i,W2,z]],s.top);const x=r();if(x<.3){const b=-W2+.3+r()*1.8;s.floor(i+.25,b,z,g=>{g.fillStyle=mix(s.top,s.left,.28);g.fillRect(0,0,.5,.36)})}
  s.poly([[i+.62,-W2,z],[i+1,-W2,z],[i+1,W2,z],[i+.62,W2,z]],mix(s.top,s.left,.2),0);s.line([[i,-W2,z],[i,W2,z],[i+1,W2,z]],mix(s.top,'#ffffff',.55),1.3)}};
const paintGate=(s)=>{const h=5.1,w=1.95,o=1.15;s.poly([[.2,-o,0],[.8,-o,0],[.8,-o,3.6],[.2,-o,3.6]],mix(s.right,s.left,.6));s.wall('r',.2,w,0,g=>{g.fillStyle=s.right;g.fillRect(0,-1.2,.6,h+1.2)});
 s.wall('l',.2,0,0,g=>{g.beginPath();g.rect(-w,-.02,w*2,h);g.moveTo(-o,-.1);g.lineTo(-o,2.9);g.quadraticCurveTo(-o,3.9,0,4.4);g.quadraticCurveTo(o,3.9,o,2.9);g.lineTo(o,-.1);g.closePath();g.fillStyle=mix(s.left,s.top,.35);g.fill('evenodd');g.beginPath();g.moveTo(-o,0);g.lineTo(-o,2.9);g.quadraticCurveTo(-o,3.9,0,4.4);g.quadraticCurveTo(o,3.9,o,2.9);g.lineTo(o,0);g.strokeStyle=s.win;g.lineWidth=.09;g.stroke()});
 s.box(.05,.95,-w-.15,w+.15,h,h+.22,{t:mix(s.rl,'#ffffff',.3),l:s.rl,r:mix(s.rl,s.rd,.6)});for(const b of [-1.55,1.55])s.dome(.5,b,h+.2,.38,1.3,6);s.dome(.5,0,h+.2,.85,1.15)};
const paintSummit=s=>{const S=[0,13,-5.5,4.5];s.box(...S,deep,0,{fade:1});for(let i=0;i<4;i++)s.window('r',1.6+i*3.2,4.5,-4.6,1.3,3.4,i%2==0);for(let i=0;i<13;i++)for(let j=0;j<10;j++)if((i+j)%2)s.floor(i,-5.5+j,0,g=>{g.fillStyle=mix(s.top,s.left,.14);g.fillRect(0,0,1,1)});
 s.box(7,12,-4.5,3.5,0,6);s.window('l',7,-.5,0,2.6,4.8,1);for(const b of [-3.4,2.4])s.window('l',7,b,1,.8,2.4,1);for(const a of [8.4,10.6])s.window('r',a,3.5,1,.9,2.6,1);s.cornice(7,12,-4.5,3.5,6,s.rl);s.lathe(9.5,-.5,6.2,[[2.6,0],[2.6,1.6]],10,s.right,s.top);s.dome(9.5,-.5,7.8,2.6,1.05,10);for(const b of [-3.9,2.9])for(const a of [7.6])s.dome(a,b,6.2,.55,1.4,6)};

// ---------- things on the steps, drawn around (0,0) = middle of the tread, one unit = 1, y down
const shape=(g,c,pts)=>{g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill()};
const cube=(g,x,y,s,t,l,r)=>{const w=K*s,h=s/2;shape(g,t,[x,y-s-h,x+w,y-s,x,y-s+h,x-w,y-s]);shape(g,l,[x-w,y-s,x,y-s+h,x,y+h,x-w,y]);shape(g,r,[x+w,y-s,x,y-s+h,x,y+h,x+w,y])};
const shade=(g,r=.5,a=.22)=>{g.fillStyle=`rgba(35,32,70,${a})`;g.beginPath();g.ellipse(0,0,r,r*.55,0,0,TAU);g.fill()};
const beast=(a,b,e)=>(g,t)=>{shade(g,.8);const y=sin(t*5)*.03;for(const [x,k] of [[-.55,.0],[-.38,.08],[.34,.0],[.5,.08]])shape(g,k?a:b,[x-.08,-.6,x+.09,-.6,x+.06,.1-k,x-.05,.1-k]);shape(g,a,[-.62,-.98+y,.0,-1.06+y,.56,-.92+y,.62,-.5,.1,-.42,-.6,-.52]);shape(g,b,[-.62,-.98+y,.0,-1.06+y,.56,-.92+y,.1,-.78+y]);shape(g,a,[.5,-.98,.95,-.72,.86,-.5,.55,-.55]);
 // the head looks down the stair at the man
 shape(g,b,[-.98,-1.0+y,-.62,-1.32+y,-.34,-1.1+y,-.42,-.72+y,-.68,-.7+y]);shape(g,a,[-1.12,-.86+y,-.98,-1.0+y,-.68,-.7+y,-.98,-.72+y]);shape(g,a,[-.72,-1.24+y,-.66,-1.58+y,-.5,-1.24+y]);shape(g,a,[-.52,-1.22+y,-.4,-1.5+y,-.34,-1.12+y]);shape(g,e,[-.82,-1.0+y,-.68,-1.06+y,-.7,-.95+y])};
const swirl=c=>(g,t)=>{shade(g,.5,.12);g.lineCap='round';for(let i=0;i<5;i++){const y=-.12-i*.34,r=.2+i*.13,q=t*7+i*1.3;g.strokeStyle=i%2?c:'#ffffff';g.lineWidth=.1;g.beginPath();g.ellipse(sin(t*3+i)*.07,y,r,r*.36,0,q,q+4.2);g.stroke()}};
const O={
 'Loose rock':g=>{shade(g,.85);cube(g,-.1,-.02,.62,'#d9b2b8','#a05a7c','#6c3a68');cube(g,.42,.16,.3,'#e6c4c4','#a96484','#6c3a68');cube(g,-.2,-.62,.34,'#e6c4c4','#a96484','#744070')},
 Wolf:beast('#2d3052','#4a4f7c','#ffe27a'),Hellhound:beast('#5e1738','#a32a48','#ffe27a'),Gale:swirl('#b9d3ee'),
 Icefall:g=>{shade(g,.8);for(const [x,h,w] of [[-.42,1,.2],[.44,.85,.2],[.02,1.7,.27],[-.2,.62,.17],[.26,.55,.16]]){shape(g,'#e9fbff',[x-w,0,x,-h,x,.12]);shape(g,'#79b9df',[x,-h,x+w,0,x,.12])}},
 'Cloud gap':(g,t,s)=>{shape(g,s.mist,[-1.55,-.35,-.7,-.85,1.55,.4,.7,.9]);shape(g,mix(s.right,'#1c1c3c',.15),[-1.55,-.35,-.7,-.85,-.7,-.6,-1.35,-.22]);g.fillStyle='#fffdf4';for(const [x,y,r] of [[-.7,-.2,.3],[-.2,.02,.4],[.35,.22,.34],[.75,.45,.24]]){g.beginPath();g.ellipse(x+sin(t*1.3+x*4)*.06,y,r,r*.62,0,0,TAU);g.fill()}},
 'Storm light':(g,t)=>{const k=.7+.3*sin(t*15);g.strokeStyle=`rgba(255,240,150,${k})`;g.lineWidth=.09;g.beginPath();g.ellipse(0,0,.72,.42,0,0,TAU);g.stroke();shape(g,'#ffe873',[.12,-2.5,-.46,-1.05,-.08,-1.12,-.22,.05,.46,-1.4,.08,-1.34,.4,-2.5]);shape(g,'#fffbe0',[.12,-2.5,-.2,-1.2,.05,-1.25,.28,-2.5])},
 Judgement:(g,t)=>{const y=-1.25+sin(t*2)*.1;shade(g,.5);for(let i=0;i<8;i++){const q=t*.6+i/8*TAU;shape(g,'#f0b94a',[cos(q-.12)*.72,y+sin(q-.12)*.72,cos(q)*1.02,y+sin(q)*1.02,cos(q+.12)*.72,y+sin(q+.12)*.72])}g.fillStyle='#ffe9a0';g.beginPath();g.arc(0,y,.62,0,TAU);g.fill();g.fillStyle='#fffdf0';g.beginPath();g.moveTo(-.46,y);g.quadraticCurveTo(0,y-.42,.46,y);g.quadraticCurveTo(0,y+.42,-.46,y);g.fill();g.fillStyle='#a32a5c';g.beginPath();g.arc(0,y,.18,0,TAU);g.fill()},
 Fire:(g,t)=>{shade(g,.7);for(const [x,w,h,c,p] of [[-.32,.3,1,'#c2335c',0],[.34,.3,.9,'#c2335c',2],[0,.46,1.55,'#e8553f',1],[-.1,.3,1.05,'#ff9b45',3],[.04,.18,.62,'#ffe27a',4]]){const H=h*(1+.14*sin(t*11+p)),q=sin(t*7+p)*.1;g.fillStyle=c;g.beginPath();g.moveTo(x-w,-.05);g.quadraticCurveTo(x-w*1.1,-H*.5,x+q,-H);g.quadraticCurveTo(x+w*1.1,-H*.45,x+w,-.05);g.quadraticCurveTo(x,.22,x-w,-.05);g.fill()}},
 'Bone hand':(g,t)=>{shade(g,.7);const q=sin(t*3)*.06;shape(g,'#f3ead2',[-.3,.1,-.36,-.62,.34,-.62,.28,.1]);shape(g,'#bda9a4',[.05,.1,.08,-.62,.34,-.62,.28,.1]);g.lineCap=g.lineJoin='round';g.lineWidth=.15;for(const [x,a,b,h] of [[-.3,-.42,-.3,1.25],[-.1,-.14,-.04,1.5],[.1,.14,.16,1.45],[.29,.4,.32,1.2],[-.36,-.7,-.72,.85]]){g.strokeStyle=x>0?'#d8c8b8':'#f3ead2';g.beginPath();g.moveTo(x,-.6);g.lineTo(a,-.6-(h-.6)*.55);g.lineTo(b+q,-h);g.stroke()}},
 gust:swirl('#cfe3f4'),
 water:(g,t)=>{shade(g,.3);const y=-.72+sin(t*3)*.08;g.fillStyle='#4fb3d9';g.beginPath();g.moveTo(0,y-.62);g.quadraticCurveTo(.44,y,.0+.38,y+.14);g.arc(0,y+.12,.38,0,PI);g.quadraticCurveTo(-.44,y,0,y-.62);g.fill();g.fillStyle='#c9f1fb';g.beginPath();g.ellipse(-.13,y+.12,.09,.18,.3,0,TAU);g.fill()},
 coin:(g,t)=>{shade(g,.3);cube(g,0,-.55+sin(t*3)*.08,.42,'#fff0a6','#f3bf4d','#c9853a');const y=-.97+sin(t*3)*.08;shape(g,'#e98f3e',[0,y-.12,.2,y,0,y+.12,-.2,y])},
 gold:(g,t)=>{const y=-1.05+sin(t*3)*.1;g.fillStyle='rgba(255,236,150,.35)';g.beginPath();g.arc(0,y,.85+.06*sin(t*4),0,TAU);g.fill();for(let i=0;i<8;i++){const q=-PI/2+i/8*TAU,n=i%2?.3:.7,m=i%2?.7:.3;shape(g,i%4<2?'#ffe685':'#f1b045',[0,y,cos(q)*n,y+sin(q)*n,cos(q+TAU/8)*m,y+sin(q+TAU/8)*m])}}};

// ---------- the man: joints in a 100-high space, y up, blended from pose to pose
const SX=K/.036,SY=(.5+R)/.036;
function joints(kind,pos,t){const b=sin(t*2.4);
 // hip, neck, head tilt, near foot + toe lift, far foot + toe lift, near hand, far hand, staff foot, staff head, cape reach
 if(kind=='walk'){const n=floor(pos),f=pos-n,e=f*f*(3-2*f),up=min(1,f*1.5),u=up*up*(3-2*up),st=[-f*SX,-f*SY,max(0,f-.6)*1.1],sw=[(2*e-1-f)*SX,(2*u-1-f)*SY+sin(f*PI)*7,sin(f*PI)*.5-.1*f],even=((n%2)+2)%2==0,N=even?st:sw,F=even?sw:st,bob=sin(f*PI)*2.4,s=even?f:1-e,hx=25-9*s;
  return[-7+bob*.3,38+bob,6,69+bob,.06,N[0]-3,N[1]-3,N[2],F[0]+4,F[1]+3,F[2],hx,55+bob*.6,-17+cos(pos*PI)*7,47,even?14-f*SX:14-SX+2*SX*e-f*SX,even?-3-f*SY:-3-SY+2*SY*u-f*SY+sin(f*PI)*5,hx+7,102+bob*.5,1]}
 if(kind=='kneel')return[-9,20+b*.6,7,45+b,.75,9,-1,0,-24,-22,-.5,24,40,16,24,24,-2,27,82,.12];
 if(kind=='lie')return[-14,2,10,22+b*.5,1.05,-38,-30,-.9,-30,-29,-.7,34,36,30,30,20,16,70,66,.05];
 return[0,43+b*.4,3,74+b*.6,0,-6,-1,0,7,1,0,19,53+b*.4,-9,45,21,-3,22,100,.22]}
class Man{constructor(){this.j=null;this.k='';this.age=9}
 dress(s){const key=s.gear.join()+s.bag;if(key==this.key)return;this.key=key;const ga=i=>s.gear[i]>=0?TAGS[GEAR[SLOTS[i]][s.gear[i]][1]]:null,c=(b,g,k)=>g?mix(b,g,k):b;this.c={tunic:c('#4a78a0',ga(1),.55),boot:c('#6d4a5a',ga(0),.6),gem:ga(2),buckle:ga(3)||'#e2b155',bag:s.bag}}
 draw(g,x,y,u,kind,pos,t,dt,wind,m0){if(kind!=this.k){this.k=kind;this.age=0}this.age+=dt;const J=joints(kind,pos,t),q=!this.j||this.age>.4&&kind=='walk'?1:min(1,dt*(kind=='walk'?16:8));this.j=this.j?this.j.map((v,i)=>lerp(v,J[i],q)):J;
  const [hx,hy,nx,ny,ht,ax,ay,at,bx,by,bt,px,py,qx,qy,sx0,sy0,sx1,sy1,cw]=this.j,s=u*.036,c=this.c,dk=(h,k=.32)=>mix(h,'#2a2350',k),P=(col,pts)=>shape(g,col,pts);
  g.save();g.translate(x,y);g.scale(s,-s);g.lineCap=g.lineJoin='round';
  const leg=(fx,fy,ft,col,boot)=>{const ox=hx+1,oy=hy-2,kx=fx,ky=fy+7,dx=kx-ox,dy=ky-oy,d=hypot(dx,dy)||1,L=max(20,d*.507),h=Math.sqrt(max(0,L*L-d*d/4)),mx=ox+dx/2-dy/d*h,my=oy+dy/2+dx/d*h,X=mx>ox+dx/2?mx:ox+dx/2+dy/d*h,Y=mx>ox+dx/2?my:oy+dy/2-dx/d*h;g.strokeStyle=col;g.lineWidth=10.5;g.beginPath();g.moveTo(ox,oy);g.lineTo(X,Y);g.lineWidth=9;g.lineTo(kx,ky);g.stroke();
   g.strokeStyle=boot;g.lineWidth=9.4;g.beginPath();g.moveTo(lerp(kx,X,.5),lerp(ky,Y,.5));g.lineTo(kx,ky);g.stroke();g.strokeStyle=mix(boot,'#ffffff',.18);g.lineWidth=3;const vx=X-kx,vy=Y-ky,v=hypot(vx,vy)||1,mxx=lerp(kx,X,.52),myy=lerp(ky,Y,.52);g.beginPath();g.moveTo(mxx-vy/v*5,myy+vx/v*5);g.lineTo(mxx+vy/v*5,myy-vx/v*5);g.stroke();
   g.save();g.translate(kx,ky);g.rotate(-ft);P(boot,[-5,3,4,3,8,-2,12.5,-4,12.5,-7,-5.4,-7]);P(dk(boot,.5),[-5.6,-6,12.8,-6,12.8,-8,-5.6,-8]);g.restore()};
  const arm=(ox,oy,wx,wy,col,cuff)=>{const dx=wx-ox,dy=wy-oy,d=hypot(dx,dy)||1,L=max(15.5,d*.506),h=Math.sqrt(max(0,L*L-d*d/4)),X=ox+dx/2+dy/d*h*(dy<0?1:.4)*-1*(dx<0?-1:1)*-1,Y=oy+dy/2-dx/d*h*(dx<0?-1:1),EX=ox+dx/2-(dx<0?-1:1)*abs(dy)/d*h*.6;g.strokeStyle=col;g.lineWidth=8.6;g.beginPath();g.moveTo(ox,oy);g.lineTo(EX,Y);g.stroke();g.strokeStyle=cuff;g.lineWidth=6.6;g.beginPath();g.moveTo(EX,Y);g.lineTo(wx,wy);g.stroke();g.fillStyle='#efb893';g.beginPath();g.arc(wx+dx/d*1.6,wy+1,3.7,0,TAU);g.fill()};
  // cape: a long sheet from the shoulders, caught by the wind
  const ux=nx-hx,uy=ny-hy,ul=hypot(ux,uy)||1,r=clamp(cw+wind*.35,0,1.3),w=k=>sin(t*5.2-k*1.5)*(1.4+3*r)*k*.5,back=lerp(8,49,r),fall=lerp(58,38,r),floorY=kind=='lie'?-22:-99,cp=k=>[nx-7-back*k,max(floorY,ny-3-fall*k+w(k*3))];
  const [m1x,m1y]=cp(.5),[e1x,e1y]=cp(1),sp=lerp(10,17,r),cape='#b0305f',cape2='#7f2356';
  if(c.bag&&kind!='x'){const z=8+c.bag*2.2,ox=lerp(hx,nx,.55)-9,oy=lerp(hy,ny,.55);this.bagDraw=()=>{g.save();g.translate(ox,oy);g.rotate(Math.atan2(-ux,uy)*-1*-1);P('#8a5f58',[-z,-z*1.1,2,-z*1.1,2,z,-z*.9,z]);P('#b98670',[-z*1.05,z*.2,2,z*.2,2,z*1.1,-z*.85,z*1.1]);g.fillStyle='#d9c79a';g.beginPath();g.ellipse(-z*.42,z*1.35,z*.62,z*.32,0,0,TAU);g.fill();g.restore()}}else this.bagDraw=null;
  arm(nx-1,ny-7,qx,qy,dk(c.tunic),dk('#74505a'));leg(bx,by,bt,'#24264a',dk(c.boot));
  const sheet=(col,k0,k1)=>{g.fillStyle=col;g.beginPath();g.moveTo(nx+5,ny-1);g.quadraticCurveTo(nx-8,ny+4,m1x+sp*.25,m1y+sp*.5*k0);g.quadraticCurveTo(lerp(m1x,e1x,.6),lerp(m1y,e1y,.6)+sp*.7*k0,e1x-2,e1y+sp*.55*k0);g.lineTo(e1x+4,e1y-sp*.2);g.lineTo(e1x+sp*.25,e1y-sp*k1);g.quadraticCurveTo(m1x+sp*.7,m1y-sp*k1,nx+1,ny-15);g.closePath();g.fill()};sheet(cape2,1,1);g.save();sheet(cape,1,.35);g.restore();
  leg(ax,ay,at,'#34376a',c.boot);
  // tunic with a flared skirt, belt and pouch
  const ox=-uy/ul,oy=ux/ul,T=(k,o)=>[lerp(hx,nx,k)+ox*o,lerp(hy,ny,k)+oy*o],kn=max(ax,bx)-hx,sk=kind=='lie'?-10:clamp(kn*.42,2,14);
  P(c.tunic,[...T(1,7),...T(.55,9.5),...T(.1,8.5),hx-13+ux*-.1,hy-15,hx+2,hy-17+sk*.2,hx+8+sk*.55,hy-13+sk*.45,...T(.1,-8),...T(.6,-9.5),...T(1,-6)]);P(mix(c.tunic,'#ffffff',.17),[...T(1,1),...T(.1,-1),hx+4,hy-16+sk*.2,hx+8+sk*.55,hy-13+sk*.45,...T(.1,-8),...T(.6,-9.5),...T(1,-6)]);
  P('#4a2f4c',[...T(.2,9),...T(.06,9),...T(.06,-8.7),...T(.2,-8.7)]);P(c.buckle,[...T(.22,-5),...T(.04,-5),...T(.04,-8.8),...T(.22,-8.8)]);g.save();g.translate(...T(-.08,2));P('#7a5260',[-4.5,5,4.5,5,4,-5.5,-4,-5.5]);P('#94677040'.slice(0,7),[-5,5.6,5,5.6,3.6,-.6,-3.6,-.6]);g.restore();
  this.bagDraw?.();
  // staff behind the hand, then the arm
  const dx=sx1-sx0,dy=sy1-sy0,dl=hypot(dx,dy),vx=dx/dl,vy=dy/dl;g.strokeStyle='#5b3b55';g.lineWidth=3.8;g.beginPath();g.moveTo(sx0,sy0);g.lineTo(sx1,sy1);g.quadraticCurveTo(sx1+vx*7-vy*0,sy1+vy*7,sx1+vx*8+vy*7,sy1+vy*8-vx*7);g.stroke();g.strokeStyle='#8a627a';g.lineWidth=1.3;g.beginPath();g.moveTo(sx0-.8,sy0);g.lineTo(sx1-.8,sy1);g.stroke();
  if(c.gem){const X=sx1+vx*3+vy*7,Y=sy1+vy*3-vx*7-3;g.fillStyle=rgba(c.gem,.3);g.beginPath();g.arc(X,Y,8+sin(t*4),0,TAU);g.fill();P(mix(c.gem,'#ffffff',.45),[X-3.6,Y,X,Y+6,X,Y-6]);P(c.gem,[X,Y+6,X+3.6,Y,X,Y-6])}
  arm(nx+1,ny-7,px,py,mix(c.tunic,'#ffffff',.06),'#74505a');
  // head and cowl
  g.save();g.translate(nx+2,ny+1);g.rotate(-ht);P('#d99a7c',[-3,-3,5,-3,5,8,-3,8]);P('#efb893',[-4,6,8.6,5,9.4,12,11.6,12.4,9.4,17,9,22,-4,22]);P('#43304a',[-6.6,7,-3.4,3.6,-1,9,.6,13,2.8,13.6,3,20,9.2,20.4,11.4,24,7,27.6,-2,27.4,-7.4,23.4,-8.4,15]);P('#5f4660',[3,20,9.2,20.4,11.4,24,7,27.6,-2,27.4,.4,23]);P('#efb893',[-1.4,11,1.6,11.5,1.8,15.6,-.8,16]);P('#43304a',[.4,11,3.2,9.6,9,10.4,10,8.8,9.4,2.6,5,-3.4,.2,1.6]);P('#5f4660',[5.6,10,9.6,10.6,10.4,9,6.4,8]);P('#2a2350',[6.4,14.4,8,14.4,8,16.4,6.4,16.4]);P('#43304a',[5,17.2,9.4,17,9.2,18.2,5,18.4]);g.restore();
  P(cape2,[nx-13,ny-4,nx-9,ny+5,nx+1,ny+3,nx+10,ny+3,nx+12,ny-5,nx+3,ny-12,nx-7,ny-11]);P(cape,[nx-13,ny-4,nx-9,ny+5,nx+1,ny+1,nx+10,ny+3,nx+4,ny-4,nx-5,ny-7]);P('#cf4a72',[nx-9,ny+5,nx+1,ny+1,nx+10,ny+3,nx+2,ny-1.5]);
  g.restore()}}

// ---------- the stage
export function stage(canvas){const G=canvas.getContext('2d');if(!G)throw Error('no canvas');let W=1,H=1,q=1,u=27,cap=2,cx=0,cy=0,slow=0,frames=0,sky='',warm=0,fresh=0;const pics=new Map(),sparks=[],man=new Man();
 const pic=(key,w,h,ox,oy,zn,f)=>{let p=pics.get(key);if(!p){const c=document.createElement('canvas');c.width=Math.ceil(w*u*q);c.height=Math.ceil(h*u*q);const g=c.getContext('2d');g.scale(q,q);g.translate(ox*u,oy*u);const z=Z[zn.replace('~','')];f(new Iso(g,u,zn.endsWith('~')?z.map((c,i)=>i<5?mix(c,mix(z[5],z[6],.5),i>2?.42:.5):i==7?mix(c,mix(z[5],z[6],.5),.3):c):z));p={c,x:ox*u,y:oy*u,w:c.width/q,h:c.height/q}}else pics.delete(key);pics.set(key,p);if(pics.size>64)pics.delete(pics.keys().next().value);return p};
 const size=()=>{W=innerWidth;H=innerHeight;q=min(devicePixelRatio||1,cap,Math.sqrt(3.2e6/(W*H)));canvas.width=Math.round(W*q);canvas.height=Math.round(H*q);u=clamp(min(W/14.2,H/28),19,38);pics.clear()};
 const X=(a,b)=>(a+b)*K*u-cx,Y=(a,b,z)=>((b-a)*.5-z)*u-cy,look=pos=>{cx=(pos+.5)*K*u-W*.47;cy=-((pos+.5)*.5+pos*R)*u-H*.585};look(0);
 const put=(p,x,y)=>{x-=p.x;y-=p.y;if(x>W||y>H||x+p.w<0||y+p.h<0)return;G.drawImage(p.c,x,y,p.w,p.h)},seen=(x,y,l,t,r,b)=>x+r*u>0&&x-l*u<W&&y+b*u>0&&y-t*u<H;
 const spot=i=>({x:X(i+.5,0),y:Y(i+.5,0,i*R)-.75*u});
 const burst=(i,c,n)=>{for(let k=0;k<n;k++)sparks.push({a:i+.5,h:i*R+.8+Math.random(),x:0,y:0,vx:(Math.random()-.5)*8,vy:-2-Math.random()*7,l:.6+Math.random()*.5,c,r:Math.random()*6});while(sparks.length>110)sparks.shift()};
 // buildings behind (b<0) and in front (b>0) of the stair
 const town=(m,pos,front)=>{const L=[],ranks=front?[[5.8,6.4,-3.6,-.8,.65],[11.5,7,-4,.5,.6],[18,8,-3,3,.6]]:[[-5.6,6,-4.8,-.4,.7],[-11.5,7.5,-3.5,2,.55],[-18,9,-3,4,.45]];
  ranks.forEach(([b0,gap,lo,hi,den],j)=>{const c=pos-b0*(K*u*0+1)*.0,span=(W/K+H*1.2)/u*.62+6;for(let i=floor((c-span)/gap);i<=(c+span)/gap;i++){const s=i*131+j*17+(front?5000:0)+m.length*977;if(hash(s)>den)continue;const a=i*gap+hash(s+1)*1.6,b=b0+(hash(s+2)-.5)*1.4;if(a>992&&abs(b)<8||front&&a+b>1000&&b<12)continue;const h=lerp(lo,hi,hash(s+3)),x=X(a,b),y=Y(a,b,a*R+h);if(!seen(x,y,6,6,6,22))continue;let v=floor(hash(s+4)*B.length);if(front&&j==0&&(v==1||v==5))v=6;L.push([b-a,x,y,v,zname(m,a)+(!front&&j?'~':'')])}});
  L.sort((p,r)=>p[0]-r[0]);for(const [,x,y,v,z] of L){const key='t'+z+v;/* paint at most one new building a frame once under way */if(!pics.has(key)){if(warm>3&&fresh)continue;fresh=1}put(pic('t'+z+v,13,31,6.6,7,z,s=>B[v](s,rng(v+3))),x,y)}};
 function draw(v,dt){warm++;fresh=0;const {pos,t,m}=v,z0=Z[zname(m,pos)],z1=Z[ZN[m][min(3,zi(pos)+1)]],k=zi(pos)<3?Math.round(clamp((pos%250-228)/22,0,1)*20)/20:0,dim=Math.round((.55*v.trial+(v.scene=='eyes'?.6:0))*20)/20,sk=j=>mix(mix(z0[j],z1[j],k),'#1a1236',dim),s0=sk(5),s1=sk(6);
  const now=s0+s1;if(now!=sky){sky=now;canvas.style.background=`linear-gradient(${s0},${mix(s0,s1,.45)} 45%,${s1} 96%)`}
  look(pos);if(v.shake){cx+=(Math.random()-.5)*9;cy+=(Math.random()-.5)*9}
  G.setTransform(q,0,0,q,0,0);G.clearRect(0,0,W,H);G.globalAlpha=1;
  // long wisps of mist and pale towers, far away
  G.strokeStyle=rgba(s1,.2);G.lineWidth=1.4;for(let i=0;i<7;i++){const y=((i*137-cy*.05)%(H+80)+H+80)%(H+80)-40,x=sin(t*.05+i*2)*40;G.beginPath();G.moveTo(-60+x,y);G.bezierCurveTo(W*.3+x,y-46,W*.5+x,y+52,W+70,y-22+i*4);G.stroke()}
  G.fillStyle=rgba(mix(s0,s1,.55),.42);const gp=74,off=cx*.14;for(let i=floor(off/gp)-1;i<=(off+W)/gp+1;i++){const x=i*gp-off+hash(i)*24,w=20+hash(i+9)*22,y=H*(.16+.4*hash(i+5));G.beginPath();G.moveTo(x-w/2,H);G.lineTo(x-w/2,y);G.quadraticCurveTo(x-w/2,y-w*.6,x,y-w*.95);G.quadraticCurveTo(x+w/2,y-w*.6,x+w/2,y);G.lineTo(x+w/2,H);G.fill()}
  town(m,pos,false);
  const ek=v.scene=='eyes'?1:v.trial;if(ek>.02){const w=min(W*.2,130),y=H*(v.scene?.3:.24),bl=sin(t*.9)>.995?.1:.62+.03*sin(t*1.7);G.globalAlpha=ek;for(const s of [-1,1]){const x=W/2+s*w*1.12,lid=(c,k)=>{G.fillStyle=c;G.beginPath();G.moveTo(x-w*k,y+s*-w*.1*k);G.quadraticCurveTo(x,y-w*bl*k*1.3,x+w*k,y+s*w*.1*k);G.quadraticCurveTo(x,y+w*bl*k*1.1,x-w*k,y+s*-w*.1*k);G.fill()};lid('#1a1236',1.12);lid('#c2335c',.96);shape(G,'#ffe27a',[x,y-w*bl*.5,x+w*.13,y,x,y+w*bl*.44,x-w*.13,y])}G.globalAlpha=1}
  // the stair, far end first
  const span=(H*.7/((.5+R)*u))+14,lo=floor((pos-span)/SEC),hi=floor((pos+min(span,W*.55/(K*u)+6))/SEC);
  if(hi>=100){const p=pic('summit',22,34,6,17,ZN[m][3],paintSummit);put(p,X(1000,0),Y(1000,0,1000*R));const x=X(1007,-.5),y=Y(1007,-.5,1000*R),g=G.createLinearGradient(0,y-24*u,0,y);g.addColorStop(0,'rgba(255,246,190,0)');g.addColorStop(1,'rgba(255,246,190,.5)');G.fillStyle=g;G.fillRect(x-1.1*u,y-24*u,2.2*u,24*u)}
  for(let i=min(hi,99);i>=lo;i--){const z=zname(m,i*SEC),o=((i%6)+6)%6;put(pic('s'+z+o,13,31,2.6,11,z,s=>paintStair(s,o,o*7+3)),X(i*SEC,0),Y(i*SEC,0,i*SEC*R))}
  // everything standing on it, far to near
  const items=[],add=(a,f)=>items.push([a,f]),vis=20;for(let g0=Math.ceil((pos-12)/v.cp)*v.cp;g0<pos+vis;g0+=v.cp)if(g0>0&&g0<1000){const g=g0;add(g+.35,()=>put(pic('g'+zname(m,g),7,11,3.2,9.2,zname(m,g),paintGate),X(g,0),Y(g,0,g*R)))}
  for(const j of v.marks)if(j.i>0&&abs(j.i-pos)<vis)add(j.i+.3,()=>{const x=X(j.i+.5,-1.05),y=Y(j.i+.5,-1.05,j.i*R),w=sin(t*3)*.1;G.fillStyle='#3a3358';G.fillRect(x-1.2,y-2.7*u,2.4,2.7*u);shape(G,j.c,[x,y-2.7*u,x+1.1*u,y-(2.35+w)*u,x,y-1.95*u])});
  for(const key in v.obj){const i=+key,o=v.obj[i];if(i<pos-8||i>pos+vis)continue;add(i,()=>{const x=X(i+.5,0),y=Y(i+.5,0,i*R),haz=o.k=='haz'||o.k=='gust',nm=o.k=='haz'?MOUNTS[m].haz[o.z]:o.k;
   if(o.k=='gold'){const e=1/K;shape(G,'#f6cb58',[X(i,-W2),Y(i,-W2,i*R),X(i+1,-W2),Y(i+1,-W2,i*R),X(i+1,W2),Y(i+1,W2,i*R),X(i,W2),Y(i,W2,i*R)]);shape(G,'#e98f3e',[X(i+.25,-.8),Y(i+.25,-.8,i*R),X(i+.75,-.8),Y(i+.75,-.8,i*R),X(i+.75,.8),Y(i+.75,.8,i*R),X(i+.25,.8),Y(i+.25,.8,i*R)])}
   G.save();G.translate(x,y);const c=u*(haz?1.02:1.05)*(o.hit?.8:1);G.scale(c,c);O[nm](G,t+i,{mist:mix(s0,s1,.6),right:z0[2]});if(haz&&i-pos<10){const b=-2.35+sin(t*6)*.08-(nm=='Storm light'?.6:0);G.fillStyle='#b0305f';G.beginPath();G.arc(0,b,.36,0,TAU);G.fill();G.fillStyle='#fffbe6';G.fillRect(-.055,b-.22,.11,.26);G.fillRect(-.055,b+.1,.11,.11)}G.restore()})}
  if(!v.hide)add(v.pose=='walk'?pos+.1:floor(pos)+.1,()=>{const p=v.pose=='walk'?pos:floor(pos),x=X(p+.5,0),y=Y(p+.5,0,p*R);man.dress(v.s);G.save();G.translate(x,y);G.fillStyle='rgba(35,32,70,.2)';G.beginPath();G.ellipse(-.1*u,-.05*u,.95*u,.42*u,-.3,0,TAU);G.fill();G.restore();
   if(v.fx.aura){const g=G.createRadialGradient(x,y-1.7*u,.4*u,x,y-1.7*u,2.8*u);g.addColorStop(0,rgba(v.fx.aura,.6+.12*sin(t*8)));g.addColorStop(1,rgba(v.fx.aura,0));G.fillStyle=g;G.fillRect(x-3*u,y-4.6*u,6*u,6*u)}
   if(v.fx.trail){G.strokeStyle='rgba(255,255,255,.75)';G.lineWidth=2;for(let i=0;i<6;i++){const e=((t*3+i*.37)%1),X0=x-(.6+e*1.6+(i%3)*.3)*u,Y0=y-(.5+i*.5)*u+e*1.7*u;G.beginPath();G.moveTo(X0,Y0);G.lineTo(X0-1.1*u,Y0+1.15*u);G.stroke()}}
   man.draw(G,x,y,u,v.pose,p,t,dt,v.fx.trail?1:0);
   if(v.fx.guard){G.strokeStyle='rgba(255,255,255,.85)';G.lineWidth=2;G.beginPath();for(let i=0;i<7;i++){const e=i/6*TAU+PI/6;G.lineTo(x+cos(e)*1.75*u,y-1.8*u+sin(e)*2.15*u)}G.stroke();G.fillStyle='rgba(255,255,255,.12)';G.fill()}});
  items.sort((a,b)=>b[0]-a[0]);for(const [,f] of items)f();
  town(m,pos,true);
  // mist rising from below
  const g=G.createLinearGradient(0,H*.62,0,H);g.addColorStop(0,rgba(s1,0));g.addColorStop(1,rgba(s1,.72));G.fillStyle=g;G.fillRect(0,H*.62,W,H*.38);{const g=G.createLinearGradient(0,0,0,H*.24);g.addColorStop(0,rgba(s0,.8));g.addColorStop(1,rgba(s0,0));G.fillStyle=g;G.fillRect(0,0,W,H*.24)}if(dim){G.fillStyle=`rgba(26,18,54,${dim*.42})`;G.fillRect(0,0,W,H)}
  // weather
  const wt=z0[8],[wc,wx,wy,wn]={mote:['#fffbd6',5,-7,26],leaf:['#a9e0a0',-26,34,24],wind:['#ffffff',-330,60,16],snow:['#ffffff',-24,52,46],ember:['#ffb35c',9,-46,34]}[wt];G.fillStyle=G.strokeStyle=wc;G.lineWidth=1.2;for(let i=0;i<wn;i++){const s=.5+hash(i*3+2),x=((hash(i*3)*(W+80)+t*wx*s-cx*.6)%(W+80)+W+80)%(W+80)-40,y=((hash(i*3+1)*(H+80)+t*wy*s-cy*.6+sin(t+i)*8)%(H+80)+H+80)%(H+80)-40;G.globalAlpha=.35+.4*hash(i+77);if(wt=='wind'){G.beginPath();G.moveTo(x,y);G.lineTo(x+44*s,y-8*s);G.stroke()}else if(wt=='leaf'){const e=t*s*2+i;shape(G,wc,[x+cos(e)*5,y+sin(e)*3,x-sin(e)*2.4,y+cos(e)*2.4,x-cos(e)*5,y-sin(e)*3,x+sin(e)*2.4,y-cos(e)*2.4])}else{const e=(wt=='snow'?2.2:1.5)*s;G.fillRect(x-e,y-e,e*2,e*2)}}G.globalAlpha=1;
  for(let i=sparks.length;i--;){const p=sparks[i];p.l-=dt;if(p.l<=0){sparks.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=15*dt;const x=X(p.a,0)+p.x*u,y=Y(p.a,0,p.h)+p.y*u,e=min(1,p.l*2.4)*.17*u,w=e*abs(cos(p.r+t*6));shape(G,p.c,[x,y-e,x+w,y,x,y+e,x-w,y])}
  // a slow device gets fewer pixels
  if(!document.hidden){slow+=dt;if(++frames>=40){const ms=slow/frames;slow=frames=0;if(ms>.024&&cap>1){cap=q>1.5?1.5:1;size()}}}}
 size();addEventListener('resize',size);return{ready:Promise.resolve(),draw,spot,burst,size}}
