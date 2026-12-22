// The 3D world. The man and the canyon pieces are modelled in Blender (see blender/); this lays them out and lights them.
import * as THREE from './vendor/three.module.min.js';import {GLTFLoader} from './vendor/GLTFLoader.mjs';
import {TAGS,MOUNTS,SLOTS,GEAR} from './data.mjs';
const T=.42,R=.2,D=1.05,CH=4; // tread, rise, half depth of the stair, steps per chunk
const V=THREE.Vector3,C=h=>new THREE.Color(h),{sin,cos,PI,max,min,floor,abs,round}=Math,clamp=(x,a,b)=>max(a,min(b,x));
const hash=n=>{let x=Math.imul(n^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return((x^x>>>16)>>>0)/4294967296};
const rng=s=>()=>hash(s=Math.imul(s,31)+7|0),noise=(x,s)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return hash(i*7+s)*(1-u)+hash(i*7+7+s)*u};

// ---------- shape builder: flat triangles with a colour each
class Build{constructor(){this.p=[];this.c=[]}
 tri(a,b,c,k){this.p.push(...a,...b,...c);const q=k.isColor?k:C(k);for(let i=0;i<3;i++)this.c.push(q.r,q.g,q.b)}
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 // box standing on y, corners nudged by j so it looks hewn; top may taper
 box(x,y,z,w,h,d,side,top=side,{j=0,r=Math.random,tp=1,yaw=0,slope=0}={}){const n=()=>(r()-.5)*2*j,q=(sx,sy,sz)=>{const t=sy?tp:1,a=sx*w/2*t+n(),b=sz*d/2*t+n();return[x+a*cos(yaw)+b*sin(yaw),y+(sy?h+n()+sx*slope:0),z-a*sin(yaw)+b*cos(yaw)]};
  const a=q(-1,0,1),b=q(1,0,1),c=q(1,0,-1),e=q(-1,0,-1),A=q(-1,1,1),B=q(1,1,1),Cc=q(1,1,-1),E=q(-1,1,-1);
  this.quad(a,b,B,A,side);this.quad(b,c,Cc,B,side);this.quad(c,e,E,Cc,side);this.quad(e,a,A,E,side);this.quad(A,B,Cc,E,top)}
 // stacked rings: [y, radius x, radius z, offset x, offset z, colour]
 loft(rs,n=6,{a0=0,cap=1,o=[0,0,0]}={}){const P=rs.map(r=>Array.from({length:n},(_,i)=>{const a=a0+i/n*2*PI;return[o[0]+(r[3]||0)+cos(a)*r[1],o[1]+r[0],o[2]+(r[4]||0)+sin(a)*r[2]]}));
  for(let k=0;k<rs.length-1;k++){const up=rs[k+1][0]>rs[k][0];for(let i=0;i<n;i++){const j=(i+1)%n,a=P[k][i],b=P[k][j],c=P[k+1][j],d=P[k+1][i];up?this.quad(b,a,d,c,rs[k][5]):this.quad(a,b,c,d,rs[k][5])}}
  if(cap)for(const [k,f] of [[0,rs[1][0]>rs[0][0]],[rs.length-1,rs.at(-1)[0]<rs.at(-2)[0]]])for(let i=1;i<n-1;i++)f?this.tri(P[k][0],P[k][i],P[k][i+1],rs[k][5]):this.tri(P[k][0],P[k][i+1],P[k][i],rs[k][5])}
 // a Blender piece, moved into place and recoloured by the role of each material
 piece(name,m,col){const v=this.v??=new V(),q=C('#fff');for(const {role,pos} of KIT[name]){const c=col(role);for(let i=0;i<pos.length;i+=3){v.set(pos[i],pos[i+1],pos[i+2]);const k=v.y<-1?clamp((-v.y-1)/7,0,1)*.8:0;v.applyMatrix4(m);this.p.push(v.x,v.y,v.z);q.copy(c);if(k)q.lerp(col('Shade'),k);this.c.push(q.r,q.g,q.b)}}}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeVertexNormals();return g}}
const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),glow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
const mesh=(f,m=mat,sh=true)=>{const b=new Build();f(b);const x=new THREE.Mesh(b.geo(),m);x.castShadow=sh;x.receiveShadow=m==mat;return x};

// ---------- the look of each zone
// rock, tread, sky high, sky low, shadow tint, sun, plants, weather
const Z={canyon:['#e8a08c','#fbd3a6','#8cc8d6','#fbe6c6','#a86a98','#fff0d6','cactus','dust'],pine:['#a99a80','#dccb9c','#5fa9b0','#dcebc4','#4f6a78','#fff4d2','pine','leaf'],ridge:['#8d86a8','#cfc4d6','#5a78b8','#f6b99c','#4c4a86','#ffd9bd','dead','wind'],crown:['#8fb4d6','#ffffff','#3f77b4','#cfeaf6','#4d6cae','#ffffff','ice','snow'],
 cloud:['#dfe4f0','#ffffff','#6fbce6','#fff2d8','#93a6d8','#fff6dc','cloud','dust'],pearl:['#eec4c0','#fff3e6','#e88fa4','#ffefd6','#a77cac','#fff0dc','cloud','leaf'],hall:['#a9c3e6','#f4fbff','#4672bc','#d9f0fa','#5f78bc','#ffffff','dead','wind'],throne:['#eccb7a','#fff6d2','#e7a63c','#fff4cc','#a8743c','#fff2c0','cloud','dust'],
 ash:['#7c6468','#b8a39a','#5a2a34','#e07a48','#43304c','#ffb98a','dead','ember'],coal:['#6e3b40','#a9685a','#3c121e','#f0843a','#3c1c3a','#ff9a62','fire','ember'],bone:['#b3a493','#efe4cc','#3a2c44','#c26a66','#4c3c60','#ffd0b0','dead','ember'],red:['#7a2a30','#d08a60','#260a16','#d6342a','#3a1236','#ff9470','fire','ember']};
const ZN={earth:['canyon','pine','ridge','crown'],heaven:['cloud','pearl','hall','throne'],hell:['ash','coal','bone','red'],god:['canyon','hall','red','throne']};
const zi=i=>clamp(floor(i/250),0,3),zone=(m,i)=>Z[ZN[m][zi(i)]];
const shade=(h,k)=>C(h).multiplyScalar(k);

const KIT={};
// ---------- one stretch of mountain
function chunk(m,n,cp){const b=new Build(),i0=n*CH,r=rng(n*977+m.length*31+5),bx=i0*T,by=i0*R,L=CH*T,z=zone(m,i0+1),kind=z[6];
 const rock=C(z[0]),top=C(z[1]),sh=rock.clone().multiplyScalar(.62).lerp(C(z[4]),.5),stone=rock.clone().lerp(top,.4),gt=C(m=='heaven'?'#e9b44a':'#cf5236'),pal={Rock:rock,Top:top,Shade:sh,Chip:top.clone().lerp(C('#fff'),.18),Stone:stone,StoneShade:stone.clone().lerp(sh,.6),StoneTop:top,Brick:rock.clone().lerp(top,.2),Gate:gt,GateTop:gt.clone().lerp(C('#fff'),.15),Paper:C('#ffe0a0'),Leather:C('#5a4138'),Plant:C('#8d9a55'),PlantTop:C('#b3bd76')};
 const mx=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new V(0,1,0),put=(name,x,y,zz,yaw=0,s=1)=>{const f=.94+r()*.12;b.piece(name,mx.compose(new V(x,y,zz),q.setFromAxisAngle(up,yaw),typeof s=='number'?new V(s,s,s):s),k=>k=='Rock'||k=='Top'?pal[k].clone().multiplyScalar(f):pal[k])};
 const grow=(x,y,zz,s)=>kind=='cactus'?put(r()<.3?'Curly':'Cactus'+floor(r()*3),x,y-.09,zz,(r()-.5)*.8,s*.62):plant(b,kind,x,y-.06,zz,s,r,z);
 for(let k=0;k<CH;k++){const i=i0+k;if(i>1000)continue;put('Step'+floor(hash(i*7+3)*6),i*T,i*R,0);if(r()<.09)put('Brick',i*T+.03,i*R,-D+.22+r()*.3,r()*2,.8);if(i>0&&i<1000&&i%cp==0)put('Gate',i*T,i*R,0)}
 // low blocks in front of the stair
 if(r()<.75)put('Ledge'+floor(r()*4),bx+r()*L,by-.75-r()*.9,D+.62+r()*.35,(r()-.5)*.4);if(r()<.5)put('Ledge'+floor(r()*4),bx+r()*L,by-1.5-r()*.8,D+1.7,(r()-.5)*.5,1.15);
 // three ranks of cliff behind, broken by open sky
 const open=noise(i0/24,m.length)>.56,rank=(zz,lo,hi,c,x)=>{const y=by+(x-bx)*R/T+lo+(hi-lo)*noise(x*.55+zz,11);put('Cliff'+floor(r()*7),x,y,zz-r()*.3,(r()-.5)*.3,new V(.62+r()*.3,1,.8));if(r()<c)grow(x+(r()-.5)*.3,y,zz+.3,.7+r()*.5)};
 for(let k=0;k<2;k++)rank(-D-.62,-.2,.95,.3,bx+(k+r()*.5)*L/2);
 for(let k=0;k<2;k++)rank(-D-1.55,open?-.2:.9,open?.5:2.5,.28,bx+(k+r()*.5)*L/2);
 if(!open||r()<.3)rank(-D-3,open?.4:2,open?1.2:3.7,.35,bx+r()*L);
 if(open&&r()<.5){const y=by+.35;put('Ledge3',bx+.8,y,-D-2.6,.1,1.3);put(r()<.65?'Pillar':'Ruin',bx+.8,y-.06,-D-2.6,r()*.4,.95)}
 if(open&&r()<.25)for(let k=0;k<9;k++)put('Step'+k%6,bx+1+k*.3,by+.5+k*.15,-D-3.2-k*.2,.5,.75);
 if(i0+CH>1000&&i0<=1000){const y=1000*R;b.box(1000*T+6,y-8,-1,12.2,8,7,rock,top,{j:.05,r});for(const x of [2.5,5,7.5])for(const zz of [-3,1.2])put('Pillar',1000*T+x,y,zz,0,1.1)}
 const x=new THREE.Mesh(b.geo(),mat);x.castShadow=x.receiveShadow=true;return x}
function plant(b,k,x,y,z,s,r,c){if(k=='cactus'){const g=()=>C('#93ab63').multiplyScalar(.85+r()*.3);for(let i=0,n=2+floor(r()*3);i<n;i++){const h=(.25+r()*.75)*s;b.box(x+(i-n/2)*.2*s,y,z+(r()-.5)*.25,.17*s,h,.17*s,g(),'#bccd82',{j:.012,r,yaw:r()})}}
 else if(k=='pine'){const h=1.7*s;b.loft([[y,.07,.07,x,z,'#6b4a38'],[y+h*.3,.06,.06,x,z,'#6b4a38']],5);for(let i=0;i<3;i++){const y0=y+h*(.22+i*.24),q=(.5-i*.12)*s;b.loft([[y0,q,q,x,z,C(i%2?'#4f8f63':'#3f7d5c')],[y0+h*.36,.01,.01,x,z,'#5fa070']],6,{a0:r()})}}
 else if(k=='ice'){for(let i=0;i<3;i++){const h=(.3+r()*.8)*s,q=x+(i-1)*.2*s;b.loft([[y,.12*s,.12*s,q,z,'#a8dcf4'],[y+h,.01,.01,q+(r()-.5)*.15,z,'#d8f4ff']],5,{a0:r()*3})}}
 else if(k=='cloud'){for(let i=0;i<3;i++){const q=(.2+r()*.2)*s;b.loft([[y,q*.7,q*.7,x+(i-1)*.28*s,z,'#fff'],[y+q*.7,q,q,x+(i-1)*.28*s,z,'#fff'],[y+q*1.4,q*.5,q*.5,x+(i-1)*.28*s,z,'#fff']],6,{a0:r()})}}
 else if(k=='fire'){for(let i=0;i<3;i++){const h=(.2+r()*.5)*s,q=x+(i-1)*.15*s;b.loft([[y,.1*s,.1*s,q,z,'#ff6a2a'],[y+h,.01,.01,q,z,'#ffc24a']],4,{a0:r()*3})}}
 else{const h=(.6+r()*.7)*s,q='#5c4550';b.loft([[y,.05,.05,x,z,q],[y+h,.02,.02,x+.12,z,q]],5);b.loft([[y+h*.5,.025,.025,x+.05,z,q],[y+h*.85,.01,.01,x-.22*s,z+.1,q]],4);b.loft([[y+h*.65,.02,.02,x+.08,z,q],[y+h*1.05,.01,.01,x+.34*s,z,q]],4)}}

// ---------- things on the steps
const O={
 water:()=>mesh(b=>b.loft([[0,.05,.05,0,0,'#2f9fd4'],[.12,.17,.17,0,0,'#3fb4e6'],[.25,.13,.13,0,0,'#7fd6f6'],[.46,.005,.005,0,0,'#c8f2ff']],6)),
 coin:()=>{const g=mesh(b=>{b.loft([[-.045,.2,.2,0,0,'#e09a2a'],[.045,.2,.2,0,0,'#ffc94a']],8);b.loft([[-.06,.11,.11,0,0,'#ffe08a'],[.06,.11,.11,0,0,'#ffe08a']],4)});g.rotation.x=PI/2;const q=new THREE.Group();g.position.y=.24;q.add(g);return q},
 gold:()=>mesh(b=>{for(let i=0;i<5;i++){const a=i/5*2*PI+PI/2,p=(r,q)=>[cos(q)*r,.3+sin(q)*r,0],e=p(.33,a),l=p(.14,a+PI/5),k=p(.14,a-PI/5);for(const z of [.09,-.09]){b.tri([0,.3,z],k,e,'#ffd23c');b.tri([0,.3,z],e,l,'#ffb01f')}}},glow),
 gust:()=>swirl('#ffffff','#bfe4ff'),
 'Loose rock':()=>mesh(b=>{const r=rng(5);b.box(0,0,0,.44,.36,.5,'#a8604f','#eeb48c',{j:.07,r,tp:.75});b.box(.2,0,.3,.2,.14,.2,'#a8604f','#eeb48c',{j:.03,r})}),
 Wolf:()=>wolf('#4a5262','#6d778a','#ffd34d'),Hellhound:()=>wolf('#7a1d22','#b8382c','#ffe45c'),Gale:()=>swirl('#eaf4ff','#a9c4e8'),
 Icefall:()=>mesh(b=>{for(const [x,z,h,k] of [[0,0,.75,.03],[-.12,.24,.5,-.08],[.12,-.24,.58,.1],[.05,.42,.32,.1]])b.loft([[0,.12,.12,x,z,'#7cc4ec'],[h,.01,.01,x+k,z,'#e2f7ff']],5)}),
 'Cloud gap':()=>mesh(b=>{b.box(0,-.02,0,T+.02,.05,D*2+.1,'#4a78b4','#5a8cc8');for(const [x,z,s] of [[-.05,-.5,.17],[.05,.55,.2],[0,0,.15]])b.loft([[0,s*.8,s*.8,x,z,'#fff'],[s*.8,s,s,x,z,'#fff'],[s*1.5,s*.4,s*.4,x,z,'#fff']],6)}),
 'Storm light':()=>mesh(b=>{const p=[[.05,1.5],[-.2,.8],[0,.8],[-.12,0],[.24,.98],[.04,.98],[.2,1.5]];for(const z of [.05,-.05]){b.tri([...p[0],z],[...p[1],z],[...p[5],z],'#ffe45c');b.tri([...p[0],z],[...p[5],z],[...p[6],z],'#ffe45c');b.tri([...p[2],z],[...p[3],z],[...p[4],z],'#fff3a8');b.tri([...p[1],z],[...p[2],z],[...p[5],z],'#ffe45c')}},glow),
 Judgement:()=>mesh(b=>{b.loft([[.1,.1,.1,0,0,'#e8b13c'],[.4,.34,.34,0,0,'#ffe9a8'],[.7,.1,.1,0,0,'#e8b13c']],8);for(const s of [-1,1])b.box(s*.0-.3,.32,0,.1,.18,.18,'#d8402a')}),
 Fire:()=>mesh(b=>{for(const [x,z,h,c] of [[0,0,.8,'#ff7a2a'],[-.1,.26,.5,'#ff5320'],[.08,-.26,.6,'#ff5320'],[-.13,.05,.45,'#ffd04a'],[.05,.5,.35,'#ff7a2a']])b.loft([[0,.11,.11,x,z,c],[h*.35,.15,.15,x,z,c],[h,.01,.01,x+.05,z,'#ffe08a']],5)},glow),
 'Bone hand':()=>mesh(b=>{b.box(0,0,0,.16,.35,.2,'#e6d9bf','#fff6e2',{tp:1.4});for(let i=0;i<4;i++){const z=-.15+i*.1;b.loft([[.33,.035,.035,0,z,'#f2e8d2'],[.6-abs(i-1.5)*.05,.03,.03,.04,z,'#f2e8d2'],[.74-abs(i-1.5)*.08,.015,.015,-.07,z,'#fff']],4)}b.loft([[.2,.035,.035,0,.15,'#f2e8d2'],[.42,.02,.02,-.05,.32,'#fff']],4)})};
const swirl=(a,c)=>mesh(b=>{for(let k=0;k<4;k++){const y=.12+k*.22,q=.12+k*.085;for(let i=0;i<7;i++){const s=i/9*2*PI+k,e=s+.6,p=(t,r,h)=>[cos(t)*r,y+h,sin(t)*r];b.quad(p(s,q,0),p(e,q,.02),p(e,q*1.12,.13),p(s,q*1.12,.1),k%2?a:c)}}});
const wolf=(a,c,e)=>mesh(b=>{for(const [x,z] of [[-.2,.1],[-.2,-.1],[.22,.1],[.22,-.1]])b.box(x,0,z,.08,.3,.08,a);b.box(.02,.26,0,.62,.24,.27,a,c,{tp:.8});b.box(-.34,.4,0,.26,.24,.23,a,c,{tp:.8});b.box(-.52,.41,0,.2,.12,.13,c);for(const z of [.07,-.07]){b.loft([[.6,.05,.04,-.3,z,a],[.76,.005,.005,-.3,z,a]],4);b.box(-.475,.53,z*1.25,.03,.045,.04,e)}b.loft([[.4,.06,.06,.32,0,a],[.62,.01,.01,.56,0,c]],5)});

// ---------- the man: skinned model and animations from Blender
class Man{constructor(gl){this.g=gl.scene;this.mix=new THREE.AnimationMixer(this.g);this.mats={};this.act={};this.bones=[1,2,3,4].map(i=>this.g.getObjectByName('cape'+i)||this.g.getObjectByName('cape.'+i));
  this.g.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;o.material=this.mats[n]??=new THREE.MeshLambertMaterial({color:o.material.color,side:THREE.DoubleSide,name:n});o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false});
  for(const [n,m] of Object.entries(this.mats))m.userData.base=m.color.clone();
  for(const c of gl.animations){const a=this.act[c.name]=this.mix.clipAction(c);a.play();a.paused=true;a.weight=c.name=='Climb'?1:0}}
 dress(s){const key=s.gear.join()+s.bag;if(key==this.key)return;this.key=key;const ga=i=>s.gear[i]>=0?TAGS[GEAR[SLOTS[i]][s.gear[i]][1]]:null,tint=(n,c,k)=>{const m=this.mats[n];m.color.copy(m.userData.base);if(c)m.color.lerp(C(c),k)};
  tint('Tunic',ga(1),.6);tint('Boots',ga(0),.5);tint('Cuff',ga(0),.6);tint('Buckle',ga(3),.9);tint('Pouch',ga(3),.35);tint('Gem',ga(2),1);const at=n=>this.g.getObjectByName(n);at('Gem').visible=!!ga(2);const b=at('Bag');b.visible=s.bag>0}
 pose(kind,pos,t,dt,wind){const want={walk:'Climb',stand:'Idle',kneel:'Kneel',lie:'Fallen'}[kind],q=min(1,dt*(want=='Climb'?14:7));let sum=0;for(const [n,a] of Object.entries(this.act)){a.weight+=((n==want?1:0)-a.weight)*q;sum+=a.weight}
  for(const [n,a] of Object.entries(this.act)){a.setEffectiveWeight(a.weight/sum);const d=a.getClip().duration;a.time=n=='Climb'?((pos%2)+2)%2/2*d*.9999:(t/(n=='Kneel'?1.2:3))%1*d}
  this.mix.update(0);this.bones.forEach((b,i)=>b.rotateZ(sin(t*5.2-i*1.1)*.05*(1+wind)*(kind=='lie'?.2:1)))}}

// ---------- the stage
export function stage(canvas){const re=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene();sc.fog=new THREE.Fog('#f6dcb8',14,34);const cam=new THREE.PerspectiveCamera(24,1,.5,90),hemi=new THREE.HemisphereLight('#fff','#8a5c86',1.55),sun=new THREE.DirectionalLight('#fff0d6',2.5);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:7,top:7,bottom:-6,near:1,far:30});sun.shadow.bias=-.002;sun.shadow.normalBias=.05;sc.add(hemi,sun,sun.target);
 let man=null;const chunks=new Map(),objs=new Map(),flags=[],world=new THREE.Group();sc.add(world);
 // faraway peaks and the god's eyes ride with the camera
 const far=[];for(let i=0;i<9;i++){const m=mesh(b=>{const r=rng(i+40),h=5+r()*6;b.loft([[-9,5,4,0,0,'#fff'],[h*.55,1.9,1.6,(r()-.5),0,'#fff'],[h,.05,.05,(r()-.5),0,'#fff']],6,{a0:r()*3})},new THREE.MeshLambertMaterial({color:'#fff',side:THREE.DoubleSide,fog:false}),false);m.receiveShadow=false;sc.add(m);far.push(m)}
 const eye=new THREE.Group();for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true,depthTest:false,side:THREE.DoubleSide})),b=new Build(),lid=(k,w,h,z,c)=>{for(let i=0;i<6;i++){const p=q=>[(-1+q/3)*w,(1-(-1+q/3)**2)*h,z],n=q=>{const a=p(q);return[a[0],-a[1]*.8,z]};b.tri(p(i),p(i+1),n(i),C(c).multiplyScalar(.9+(i%2)*.18));b.tri(p(i+1),n(i+1),n(i),C(c).multiplyScalar(1-(i%3)*.08))}};lid(0,1.15,.58,-.02,'#1a0a18');lid(0,1,.42,0,'#e2351f');b.tri([-.13,0,.01],[0,.42,.01],[.13,0,.01],'#ffd98a');b.tri([-.13,0,.01],[.13,0,.01],[0,-.34,.01],'#ffc04a');e.geometry=b.geo();e.position.x=s*1.3;e.rotation.z=s*.16;e.renderOrder=-1;eye.add(e)}sc.add(eye);
 // weather, sparks, shells
 const N=70,wx=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.045),new THREE.MeshBasicMaterial({transparent:true,opacity:.85}),N);wx.frustumCulled=false;sc.add(wx);
 const SN=110,sp=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.075),new THREE.MeshBasicMaterial(),SN),sparks=[];sp.frustumCulled=false;for(let i=0;i<SN;i++)sp.setColorAt(i,C('#fff'));sc.add(sp);
 const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.4,depthWrite:false,side:THREE.BackSide}));shell.scale.set(.72,1.08,.72);sc.add(shell);
 const cage=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.12,1)),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.8}));cage.scale.set(.75,1.08,.75);sc.add(cage);
 const trail=mesh(b=>{for(let i=0;i<7;i++){const y=.3+i*.21,z=((i*37)%7-3)*.09,x=-.5-(i%3)*.25;b.quad([x,y,z],[x,y+.025,z],[x-1.3,y-.62,z],[x-1.3,y-.64,z],'#fff')}},new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.65,side:THREE.DoubleSide}),false);sc.add(trail);
 const beam=mesh(b=>b.loft([[0,1,1,0,0,'#fff3cc'],[30,1.8,1.8,0,0,'#fff3cc']],8,{cap:0}),new THREE.MeshBasicMaterial({color:'#fff3cc',transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}),false);sc.add(beam);
 const warn=()=>mesh(b=>{b.loft([[1.16,.035,.035,0,0,'#fff'],[1.42,.075,.075,0,0,'#fff']],4);b.loft([[1,.06,.06,0,0,'#fff'],[1.1,.06,.06,0,0,'#fff']],4)},glow,false);
 const flag=c=>mesh(b=>{b.loft([[0,.025,.025,0,0,'#6a4c3d'],[1.25,.02,.02,0,0,'#6a4c3d']],5);b.tri([0,1.25,0],[0,.88,0],[-.5,1.05,.1],c)});
 const bytes=n=>window.MODELS?Promise.resolve(Uint8Array.from(atob(window.MODELS[n]),c=>c.charCodeAt(0)).buffer):fetch(`models/${n}.glb`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}),load=n=>bytes(n).then(b=>new GLTFLoader().parseAsync(b,''));
 const ready=Promise.all([load('canyon'),load('hero')]).then(([k,h])=>{for(const o of k.scene.children){const L=KIT[o.name]=[];o.traverse(x=>{if(x.isMesh)L.push({role:x.material.name,pos:(x.geometry.index?x.geometry.toNonIndexed():x.geometry).attributes.position.array})})}man=new Man(h);sc.add(man.g)});
 let low=0,slow=0,frames=0;let W=1,H=1,dist=20,mount='',lk='';const at=new V(),M4=new THREE.Matrix4(),q4=new THREE.Quaternion(),eu=new THREE.Euler(),v1=new V(),sc1=new V();
 const size=()=>{W=innerWidth;H=innerHeight;re.setPixelRatio(min(devicePixelRatio||1,[2,1.4,1,.7][low]));re.setSize(W,H,false);cam.aspect=W/H;const hh=max(3.7,3.75/cam.aspect);dist=hh/2/Math.tan(cam.fov*PI/360);cam.updateProjectionMatrix();sc.fog.near=dist+3;sc.fog.far=dist+24};
 const place=(i,z=0)=>[i*T,i*R,z];
 const spot=i=>{v1.set(i*T,i*R+.35,0).project(cam);return{x:(v1.x+1)/2*W,y:(1-v1.y)/2*H}};
 const burst=(i,c,n)=>{const [x,y]=place(i);for(let k=0;k<n;k++)sparks.push({x,y:y+.4+Math.random()*.5,z:.1,vx:(Math.random()-.5)*4,vy:1+Math.random()*3.4,vz:(Math.random()-.2)*2.5,l:.6+Math.random()*.5,c:C(c),r:Math.random()*6});while(sparks.length>SN)sparks.shift()};
 const drop=x=>{x.removeFromParent();x.traverse(o=>o.geometry?.dispose())};
 const c1=C('#fff'),c2=C('#fff');
 function draw(v,dt){if(!man)return;const pos=v.pos,n=floor(pos),f=pos-n,t=v.t;
  if(v.m!=mount){mount=v.m;for(const c of chunks.values())drop(c);chunks.clear();for(const o of objs.values())drop(o.g);objs.clear()}
  // light and sky follow the zone
  const z=zone(v.m,pos),nx=Z[ZN[v.m][min(3,zi(pos)+1)]],k=clamp((pos%250-228)/22,0,1)*(zi(pos)<3?1:0),mix=j=>c1.set(z[j]).lerp(c2.set(nx[j]),k),dk=1-.5*v.trial-(v.scene=='eyes'?.5:0);
  const lo=mix(3).multiplyScalar(dk);sc.fog.color.copy(lo);const ls=lo.getStyle(),hs=mix(2).multiplyScalar(dk).getStyle();if(ls+hs!=lk){lk=ls+hs;canvas.style.background=`linear-gradient(${hs},${ls} 68%)`}
  hemi.groundColor.copy(mix(4));hemi.color.set('#fff').lerp(mix(4),.22);hemi.intensity=2.15*(1-.25*v.trial);sun.color.copy(mix(5));sun.intensity=2.0*dk;
  // camera
  const my=(n+f)*R;at.set(pos*T+.06,my+.78,0);const yaw=.32,el=.17;cam.position.set(at.x-sin(yaw)*cos(el)*dist,at.y+sin(el)*dist,at.z+cos(yaw)*cos(el)*dist);if(v.shake){cam.position.x+=(Math.random()-.5)*.16;cam.position.y+=(Math.random()-.5)*.16}cam.lookAt(at);if(v.shake)cam.rotation.z+=(Math.random()-.5)*.015;cam.updateMatrixWorld();
  sun.position.set(at.x+5,at.y+9,at.z+7);sun.target.position.copy(at);
  // build ahead, forget what is behind
  const a=floor((pos-18)/CH),b=floor((pos+(W>H?46:32))/CH);let made=0;for(let i=a;i<=b;i++)if(!chunks.has(i)&&(made<3||chunks.size<4)){const c=chunk(v.m,i,v.cp);world.add(c);chunks.set(i,c);made++}for(const [i,c] of chunks)if(i<a-1||i>b+1){drop(c);chunks.delete(i)}
  // things on the steps
  for(const [i,o] of objs)if(v.obj[i]!==o.o||i<pos-9){drop(o.g);objs.delete(i)}
  for(const key in v.obj){const i=+key,o=v.obj[i];if(i<pos-9||i>pos+22)continue;let e=objs.get(i);if(!e){const nm=o.k=='haz'?MOUNTS[v.m].haz[o.z]:o.k,g=new THREE.Group(),m=O[nm]();g.add(m);g.position.set(...place(i));if(o.k=='gold')g.add(mesh(b=>b.box(0,0,0,T-.02,.03,D*2,'#ffc22e','#ffd95a')));e={g,m,o,nm};if(o.k=='haz'||o.k=='gust'){e.w=warn();g.add(e.w)}sc.add(g);objs.set(i,e)}
   const bob=sin(t*3.4+i);if(o.k=='water'||o.k=='coin'||o.k=='gold'){e.m.position.y=.28+bob*.06;e.m.rotation.y=o.k=='gold'?-.5+sin(t*2+i)*.7:t*2.2+i}else if(/Gale|gust|Judgement/.test(e.nm)){e.m.rotation.y=-t*(e.nm=='Judgement'?1:6);e.m.position.y=e.nm=='Judgement'?.2+bob*.06:0}else if(e.nm=='Fire')e.m.scale.y=1+.16*sin(t*11+i);
   if(e.w){e.w.visible=i-pos<9;e.w.position.y=bob*.05;const s=1+.15*sin(t*9);e.w.scale.set(s,1,s)}if(o.hit)e.m.scale.setScalar(.8)}
  // markers
  v.marks.forEach((m,j)=>{const g=flags[j]??=(()=>{const x=flag(m.c);sc.add(x);return x})();g.visible=m.i>0;g.position.set(m.i*T,m.i*R,-D+.12);g.rotation.y=sin(t*2)*.2});for(let j=v.marks.length;j<flags.length;j++)flags[j].visible=false;
  beam.position.set(1000*T+4,1000*R,-1);beam.visible=pos>940;
  // the man
  man.dress(v.s);man.g.visible=!v.hide;man.g.position.set(...place(pos));if(v.pose!='walk')man.g.position.set(n*T,n*R,0);man.pose(v.pose,pos,t,dt,v.fx.trail?1:0);
  const mp=man.g.position;shell.visible=!!v.fx.aura;if(v.fx.aura){shell.position.set(mp.x,mp.y+.95,0);shell.material.color.set(v.fx.aura);shell.material.opacity=.42+.1*sin(t*8);shell.rotation.y=t}cage.visible=!!v.fx.guard;cage.position.set(mp.x,mp.y+.95,0);cage.rotation.y=-t*.6;trail.visible=!!v.fx.trail;trail.position.set(mp.x+sin(t*40)*.08,mp.y,0);
  // far peaks
  far.forEach((m,i)=>{const sp=6.2,span=9*sp,x=((i*sp-pos*T*.12)%span+span)%span-span*.35;v1.set(x,-6+(i%3)*1.2,-24-(i%2)*7);m.position.set(at.x+v1.x,at.y+v1.y,at.z+v1.z);m.material.color.copy(mix(3)).multiplyScalar(dk).lerp(mix(4).multiplyScalar(dk),.3+.14*(i%2?0:1))});
  // eyes
  const ek=v.scene=='eyes'?1:v.trial;eye.visible=ek>.02;if(eye.visible){const hh=Math.tan(cam.fov*PI/360)*30,ww=hh*cam.aspect,s=min(ww*.36,hh*.34);v1.set(0,hh*.5,-30).applyMatrix4(cam.matrixWorld);eye.position.copy(v1);eye.quaternion.copy(cam.quaternion);const bl=sin(t*.9)>.995?.1:1;eye.scale.set(s,s*bl*(.9+.05*sin(t*1.7)),s);eye.children.forEach(e=>e.material.opacity=ek)}
  // weather around the camera target
  const kind=z[7],wc={dust:'#ffe3bd',leaf:'#cfe08a',wind:'#ffffff',snow:'#ffffff',ember:'#ff8a3a'}[kind];wx.material.color.set(wc);for(let i=0;i<N;i++){const a=hash(i*3),b=hash(i*3+1),c=hash(i*3+2),s=.5+c,sx=kind=='wind'?-7:kind=='snow'?-.5:-.35,sy=kind=='snow'?-1.1:kind=='ember'?.8:kind=='leaf'?-.45:.06,w=11,wr=(x,o)=>((x-o)%w+w)%w-w/2+o;v1.set(wr(a*w+t*sx*s,at.x),wr(b*w+t*sy*s+sin(t+i)*.2,at.y),-3+c*6);q4.setFromEuler(eu.set(t*s+i,t+i,0));const l=(kind=='dust'?.45:kind=='wind'?.6:kind=='leaf'?1.2:.9)*s*(c>.86&&kind!='snow'?1.4:1);sc1.set(kind=='wind'?l*9:l,l*(kind=='wind'?.3:1),l);if(kind=='wind')q4.identity();wx.setMatrixAt(i,M4.compose(v1,q4,sc1))}wx.instanceMatrix.needsUpdate=true;
  // sparks
  for(let i=sparks.length;i--;){const p=sparks[i];p.l-=dt;if(p.l<=0){sparks.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=8*dt}sp.count=sparks.length;sparks.forEach((p,i)=>{q4.setFromEuler(eu.set(p.r+t*6,p.r+t*5,0));sp.setMatrixAt(i,M4.compose(v1.set(p.x,p.y,p.z),q4,sc1.setScalar(min(1.3,p.l*2.5))));sp.setColorAt(i,p.c)});sp.instanceMatrix.needsUpdate=true;sp.instanceColor.needsUpdate=true;
  re.render(sc,cam);
  // on slow devices, step the quality down until it runs smoothly
  if(!document.hidden){slow+=dt;if(++frames>=45){const ms=slow/frames;slow=frames=0;if(ms>.027&&low<3){low++;if(low>1){sun.castShadow=false}size()}}}}
 size();addEventListener('resize',size);return{ready,draw,spot,burst,size,re}}
