// Everything drawn on the canvas: scenery, stairs, the man and what waits on the steps.
import {TAGS,MOUNTS,SLOTS,GEAR} from './data.mjs';
export const SW=14,SH=8; // one step, in game pixels
const hash=n=>{let x=Math.imul(n^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return((x^x>>>16)>>>0)/4294967296};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const noise=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i*7+s)*(1-u)+hash((i+1)*7+s)*u};
// sky top, sky low, far ridge, near ridge, step top, step face, step shade, weather
const Z={earth:[['#3f8fb5','#f6d9a4','#7fb0b4','#3f8a78','#e9dcc0','#b59d7c','#7c6a58','petal'],['#1f6d7a','#a9d8b8','#4c9484','#1f5d50','#c9d6b4','#80906c','#4d5c48','leaf'],['#2c4f86','#f0a886','#7a7fa8','#46507e','#dcd6d6','#938fa2','#5c5a74','wind'],['#16325c','#a8d8ea','#7fa6cc','#4d74a4','#ffffff','#a9c6dc','#5f84a8','snow']],
heaven:[['#69b7df','#fff1cf','#cfeaf2','#a5d2e4','#ffffff','#d9e6ee','#9fbccd','petal'],['#e79aa9','#fff0d8','#f6cfd0','#dba5b4','#fff8ee','#ecd2c8','#bd9aa0','petal'],['#4a6fb0','#d8f0f8','#9fbfe0','#7198c8','#f4fbff','#b8d0e8','#7594bc','wind'],['#e9b84c','#fffbe8','#f8dc94','#dfae52','#fffdf2','#f0d898','#b88e48','petal']],
hell:[['#4a1f28','#d8683c','#7d3034','#481c26','#b8a098','#74544f','#3c2a2e','ember'],['#3a1018','#f08a34','#8a2a24','#4a141a','#a88478','#69403a','#34181c','ember'],['#2c2434','#b05a60','#604454','#372a3a','#efe6d2','#b0a48e','#685e58','ember'],['#200810','#d02c24','#701820','#380c14','#d8a878','#84403a','#401418','ember']]};
Z.god=[Z.hell[0],Z.earth[2],Z.hell[3],Z.heaven[3]];
const pal=(m,p)=>{const z=Math.min(3,Math.max(0,Math.floor(p/250))),b=Z[m][Math.min(3,z+1)],a=Z[m][z],t=Math.max(0,(p%250-225)/25);return t&&z<3?a.map((c,i)=>i<7?mix(c,b[i],t):c):a};

const HEAD=['.....hhhh.....','....hhhhhh....','....hhssss....','....hsssks....','....hssssss...','....bbbsb.....','.....bbbb.....'],
BODY=[['....ccccc.....','...cccrrcc....','...ccrrrccc...','...cccrrccss..','...sccccc.....','....wwwww.....'],['....ccccc.....','...cccrrcc....','..cccrrrcc....','..sccrrccc....','....ccccss....','....wwwww.....']],
LEGS=[['....ppppppp...','....pppppppp..','....ppp..ppp..','....pp...pp...','....pp...ooo..','...ppp........','...ooo........'],['....ppppp.....','....ppppp.....','....ppppp.....','.....pppp.....','.....ppp......','.....ppp......','.....oooo.....'],['....ppppp.....','...pppppppp...','..oopppp.oo...']];
const BASE={h:'#2b1d1a',s:'#dc9f78',k:'#14202a',b:'#4a2f26',c:'#efe9dc',r:'#e23a26',w:'#c79a3a',p:'#2f5f86',o:'#3a241c'};
const SP={rock:['...aaa...','..aabbb..','.aabbbbc.','aabbbbcc.','abbbbbccc','bbbbccccc'],wolf:['.........a.','a.......aaa','aa.aaaaaaea','.aaaaaaaaaa','..aaaaaaa..','..a.a..a.a.','..a.a..a.a.'],
swirl:['..aaaaa..','.a.....a.','a..bbb..a','a.b...b.a','...bb.b..','.a....a..','..aaaa...'],ice:['...a...a.','..aba.ab.','..abb.ab.','.aabbaabb','.abbbabbb','abbbbbbbb'],bolt:['....aaa','...aaa.','..aaa..','.aaaaaa','...aaa.','..aa...','.a.....'],
eye:['..aaaaa..','.abbbbba.','abbeeebba','abbekebba','abbeeebba','.abbbbba.','..aaaaa..'],fire:['....a....','...aa..a.','.a.aba.a.','.aabbaaa.','aabbbbaa.','aabccbba.','.abccba..'],hand:['.a.a.a...','.a.a.a.a.','.a.a.a.a.','.aaaaa.a.','.aaaaaaa.','..aaaaa..','...aaa...'],
cloud:['...aaa...','.aaaaaaa.','aaaaaaaaa','.bbbbbbb.'],water:['....a....','...aba...','..aabba..','.aabbbba.','.abbbbba.','..bbbbb..'],coin:['..aaaa..','.abbbba.','abbccbba','abbccbba','.abbbba.','..aaaa..'],gold:['....a....','...aba...','aaabbbaaa','.abbbbba.','..abbba..','.abbabba.','.aa...aa.']};
const HAZ={'Loose rock':['rock',['#c8b9a4','#94836e','#5c4f44']],Wolf:['wolf',['#3d4650','','','','#ffd34d']],Gale:['swirl',['#e8f2ff','#a9c4e8']],Icefall:['ice',['#ffffff','#8fd0f0']],'Cloud gap':['cloud',['#ffffff','#5a86ac']],'Storm light':['bolt',['#ffe45c']],Judgement:['eye',['#e8b13c','#fffbe8','','','#d8402a']],Fire:['fire',['#e8401f','#ff9a2e','#ffe58a']],'Bone hand':['hand',['#f4ecd8']],Hellhound:['wolf',['#8c1a1c','','','','#ffe45c']]};
const px=(g,rows,x,y,c)=>{x=Math.round(x);y=Math.round(y);for(let j=0;j<rows.length;j++)for(let i=0,r=rows[j];i<r.length;i++){let k=i;const q=c[r[i]];if(!q)continue;while(r[k+1]==r[i])k++;g.fillStyle=q;g.fillRect(x+i,y+j,k-i+1,1);i=k}};
const sprite=(g,n,x,y,cols)=>px(g,SP[n],x-SP[n][0].length/2,y-SP[n].length,{a:cols[0],b:cols[1],c:cols[2],k:cols[3]||'#14202a',e:cols[4]});

export function man(g,x,y,s,pose,ph,t){const c={...BASE},ga=i=>s.gear[i]>=0?TAGS[GEAR[SLOTS[i]][s.gear[i]][1]]:null;
 if(ga(1)){c.c=mix(ga(1),'#ffffff',.12);c.p=mix(ga(1),'#14202a',.6)}if(ga(0))c.o=mix(ga(0),'#14202a',.25);if(ga(3))c.w=ga(3);
 if(Math.sin(t*4)>0)c.r='#ff7a4a';
 const rows=pose=='walk'?[...HEAD,...BODY[ph<.5?0:1],...LEGS[ph<.55?0:1]]:pose=='kneel'?[...HEAD,...BODY[1],...LEGS[2]]:[...HEAD,...BODY[1],...LEGS[1]];
 if(pose=='lie'){const n=rows.length;for(let j=0;j<n;j++)for(let i=0;i<14;i++){const q=c[rows[j][i]];if(q){g.fillStyle=q;g.fillRect(Math.round(x+n/2-j),Math.round(y-12+i),1,1)}}return}
 const X=Math.round(x-7),Y=Math.round(y-rows.length);
 if(s.bag){const b=[0,4,5,6,7,9][s.bag];g.fillStyle='#5a3b22';g.fillRect(X+3-b,Y+7,b+1,b+2);g.fillStyle='#9a6a3a';g.fillRect(X+4-b,Y+8,b-1,b-1)}
 px(g,rows,X,Y,c);
 if(ga(2)){g.fillStyle='#6d4a2c';g.fillRect(X+12,Y+4,1,rows.length-5);g.fillStyle=ga(2);g.fillRect(X+11,Y+2,3,3)}}

function eyes(g,W,H,t,k){const y=H*.24,w=Math.min(26,W*.17),blink=Math.sin(t*.9)>.995?.15:1;for(const d of [-1,1]){const x=W/2+d*w*1.5;g.globalAlpha=k*.35;g.fillStyle='#000';for(let i=-w-3;i<w+3;i++){const h=Math.round((1-(i/(w+3))**2)*11);g.fillRect(Math.round(x+i),Math.round(y-h),1,h*2+1)}g.globalAlpha=k;for(let i=-w;i<w;i++){const h=Math.round((1-(i/w)**2)*6*blink);g.fillStyle='#e8321e';g.fillRect(Math.round(x+i),Math.round(y-h),1,h*2+1)}g.fillStyle='#ffd98a';g.fillRect(Math.round(x-2+d*-2),Math.round(y-5*blink),4,Math.round(10*blink)+1)}g.globalAlpha=1}

// v: {m mount, pos, obj, marks, s save, pose, ph, lift, t, trial 0..1, fx{}, scene}
export function draw(g,W,H,v){const p=pal(v.m,v.pos),t=v.t,cx=Math.round(W/2),cy=Math.round(H*.56),pos=v.pos,base=Math.floor(pos);
 const sky=Math.ceil(H/14);for(let i=0;i<14;i++){g.fillStyle=mix(p[0],p[1],i/13);g.fillRect(0,i*sky,W,sky)}
 if(v.trial>0){g.globalAlpha=v.trial*.5;g.fillStyle='#160a18';g.fillRect(0,0,W,H);g.globalAlpha=1}
 const sx=W*.78,sy=H*.26+pos*.02,sr=15;g.fillStyle=v.m=='hell'?'#ff5a34':'#fff3cc';for(let i=-sr;i<=sr;i++){const w=Math.round(Math.sqrt(sr*sr-i*i));g.fillRect(Math.round(sx-w),Math.round(sy+i),w*2,1)}
 if(v.trial>0)eyes(g,W,H,t,v.trial);
 for(const [c,sp,amp,y0,s,fr] of [[p[2],.6,64,.5,3,.028],[p[3],1.7,46,.66,11,.045]]){g.fillStyle=c;for(let x=0;x<W;x+=1){const u=(x+pos*sp)*fr,n=noise(u,s)*.7+noise(u*3,s+5)*.3,y=Math.round(H*y0+pos%250*.05-n*amp);g.fillRect(x,y,1,H-y)}
  if(s==3&&(v.m!='hell')){g.fillStyle=mix(c,'#ffffff',.5);for(let x=0;x<W;x++){const u=(x+pos*sp)*fr,n=noise(u,s)*.7+noise(u*3,s+5)*.3;if(n>.6)g.fillRect(x,Math.round(H*y0+pos%250*.05-n*amp),1,Math.round((n-.6)*40))}}}
 // clouds
 g.globalAlpha=.55;g.fillStyle=mix(p[1],'#ffffff',.5);for(let i=0;i<5;i++){const x=((hash(i+3)*W*2-pos*2-t*2*(1+hash(i)))%(W+60)+W+60)%(W+60)-40,y=H*(.14+hash(i+9)*.32);g.fillRect(Math.round(x),Math.round(y),34,3);g.fillRect(Math.round(x+6),Math.round(y-2),18,2)}g.globalAlpha=1;
 const n=Math.ceil(W/2/SW)+2,X=i=>Math.round(cx+(i-pos)*SW-SW/2),Y=i=>Math.round(cy-(i-pos)*SH),zone=i=>Math.min(3,Math.max(0,Math.floor(i/250)));
 // things growing beside the stair, drawn behind it
 for(let i=base-n;i<=base+n;i++){const h=hash(i*13+7),z=zone(i),x=X(i)+7,y=Y(i);if(h>.3||i%50<2)continue;
  if(v.m=='earth'&&z==1||v.m=='earth'&&z==0&&h<.12){const c=mix(p[3],'#0c2a26',.35);for(let j=0;j<4;j++){g.fillStyle=j%2?c:mix(c,p[4],.12);const w=5+j*3;g.fillRect(x-w,y-34+j*8,w*2,8)}g.fillStyle='#4a3428';g.fillRect(x-1,y-3,3,5)}
  else if(v.m=='earth'&&z==0){g.fillStyle='#d9c6a2';g.fillRect(x-10,y-16,20,18);g.fillStyle='#8c3a2c';for(let j=0;j<7;j++)g.fillRect(x-14+j,y-23+j*1,28-j*2-0,1);g.fillRect(x-14,y-17,28,2);g.fillStyle='#ffd98a';g.fillRect(x-3,y-11,5,5)}
  else{const c=mix(p[3],p[6],.5);g.fillStyle=c;const w=4+Math.round(h*20);g.fillRect(x-w,y-w*2,w*2,w*2+4);g.fillRect(x-w+2,y-w*2-4,w*2-5,4);g.fillStyle=mix(c,p[4],.3);g.fillRect(x-w,y-w*2,2,w*2)}}
 // the stair
 for(let i=base-n;i<=base+n;i++){const x=X(i),y=Y(i);if(i>1000){continue}const o=v.obj[i],gold=o&&o.k=='gold';
  g.fillStyle=p[6];g.fillRect(x,y,SW,H-y+2);g.fillStyle=p[5];g.fillRect(x,y,SW,SH+1);g.fillStyle=gold?'#ffd23c':p[4];g.fillRect(x,y,SW,3);g.fillStyle=mix(p[5],p[6],.5);g.fillRect(x+SW-1,y+3,1,SH-2);
  for(let r=0;r<Math.min(16,(H-y)/8);r++){const q=hash(i*31+r*17);if(q<.35){g.fillStyle=mix(p[6],q<.17?p[5]:'#101820',.22);g.fillRect(x+Math.floor(q*20),y+SH+4+r*8,6,3)}}
  if(hash(i*5)<.2&&(p[7]=='snow'||v.m=='earth')){g.fillStyle=p[7]=='snow'?'#fff':'#4f9b52';g.fillRect(x+2,y-1,4,2)}}
 for(let i=base-n;i<=base+n;i++){const x=X(i)+7,y=Y(i);
  if(i>0&&i<1000&&i%v.cp==0){const c=v.m=='heaven'?'#e8b13c':'#d23b28',d=mix(c,'#14202a',.35);g.fillStyle=d;g.fillRect(x-14,y-34,3,36);g.fillRect(x+12,y-34,3,34);g.fillStyle=c;g.fillRect(x-19,y-38,39,4);g.fillRect(x-15,y-30,31,2);g.fillStyle='#ffd98a';g.fillRect(x-1,y-33,3,5)}
  if(i==1000){g.fillStyle='#fff3cc';for(let k=0;k<5;k++){g.globalAlpha=.12+.1*k;g.fillRect(x-20+k*4,0,40-k*8,y)}g.globalAlpha=1;g.fillStyle=p[4];g.fillRect(x-7,y,W,3);g.fillStyle=p[6];g.fillRect(x-7,y+3,W,H);g.fillStyle='#d23b28';g.fillRect(x-1,y-26,2,26);g.fillRect(x+1,y-26,12,7)}
  for(const m of v.marks)if(m.i==i&&i>0){g.fillStyle='#e8f3f5';g.fillRect(x-5,y-15,1,15);g.fillStyle=m.c;g.fillRect(x-4,y-15,8,5)}
  const o=v.obj[i];if(!o)continue;const bob=Math.round(Math.sin(t*4+i)*1.5);
  if(o.k=='haz'){const [sp,c]=HAZ[MOUNTS[v.m].haz[o.z]];sprite(g,sp,x,y+(o.hit?-1:0),c);if(i-pos<9&&i>pos&&Math.sin(t*9)>0){g.fillStyle='#ffffff';g.fillRect(x,y-17,2,4);g.fillRect(x,y-12,2,2)}}
  else if(o.k=='gust')sprite(g,'swirl',x,y-3+bob,['#ffffff','#bfe4ff']);
  else sprite(g,o.k,x,y-5+bob,o.k=='water'?['#ffffff','#4ab8e8']:o.k=='coin'?['#a85a18','#f4b93a','#fff0a8']:['#fff6c8','#ffc928'])}
 const my=cy+SH*(pos-base)-SH*v.lift-SH*0,mx=cx;
 g.globalAlpha=.3;g.fillStyle='#000';g.fillRect(mx-7,Math.round(my),14,2);g.globalAlpha=1;
 if(v.fx.aura){g.globalAlpha=.35+.15*Math.sin(t*10);g.fillStyle=v.fx.aura;g.fillRect(mx-9,Math.round(my)-23,18,23);g.fillRect(mx-7,Math.round(my)-25,14,2);g.globalAlpha=1}
 if(v.fx.trail){g.fillStyle='#ffffff';g.globalAlpha=.6;for(let i=0;i<5;i++)g.fillRect(mx-18-i*7,Math.round(my)-18+i*5+Math.round(Math.sin(t*30+i)*2),10,1);g.globalAlpha=1}
 if(!v.hide)man(g,mx,my,v.s,v.pose,v.ph,t);
 if(v.fx.guard){g.strokeStyle='#dfe9ee';g.strokeRect(mx-10.5,Math.round(my)-25.5,21,26)}
 // weather
 const W2=p[7],cnt=W2=='snow'?46:W2=='wind'?14:24;for(let i=0;i<cnt;i++){const a=hash(i*3),b=hash(i*3+1),s=.5+hash(i*3+2);let x,y;if(W2=='ember'){x=a*W+Math.sin(t+i)*6-pos*4;y=b*H-t*14*s}else if(W2=='wind'){x=a*W-t*120*s;y=b*H+pos*3}else{x=a*W-t*9*s-pos*7;y=b*H+t*(W2=='snow'?22:11)*s+pos*4}x=((x%W)+W)%W;y=((y%H)+H)%H;g.fillStyle=W2=='snow'?'#fff':W2=='ember'?(i%2?'#ffb14a':'#ff5a34'):W2=='wind'?'#ffffff':W2=='leaf'?'#cfe39a':'#ffb8b0';g.globalAlpha=W2=='wind'?.35:.8;g.fillRect(Math.round(x),Math.round(y),W2=='wind'?16:W2=='snow'&&s<1?1:2,W2=='wind'?1:s<1?1:2)}g.globalAlpha=1;
 if(v.scene=='eyes'){g.globalAlpha=.55;g.fillStyle='#160a18';g.fillRect(0,0,W,H);g.globalAlpha=1;eyes(g,W,H,t,1);man(g,mx,my,v.s,'kneel',0,t)}
 for(const q of v.parts){g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s)}
 if(v.fx.low){const a=.16+.12*Math.sin(t*7);g.fillStyle='#d8201a';for(let i=0;i<5;i++){g.globalAlpha=a*(1-i/5);g.fillRect(0,i*3,W,3);g.fillRect(0,H-i*3-3,W,3);g.fillRect(i*3,0,3,H);g.fillRect(W-i*3-3,0,3,H)}g.globalAlpha=1}
}
export const spot=(W,H,pos,i)=>({x:W/2+(i-pos)*SW,y:H*.56-(i-pos)*SH-7});

// 8x8 icons, one byte per row
const BI='10103838 7C7C7C38,00103838 6C7EFEFF,7E7E7E7E 7E3C3C18,3C428180 8F86423C,183C66C3 183C66C3,0C0202FC 00FE0106,10183C3C 6E66663C,81C3E7FF 7E3C1824,995A3CFF FF3C5A99,003C4299 99423C00,183C3C3C 7E7E0018,7E422418 18247E7E'.split(','),
II='183C7E7E FFC3C37E,24183C3C 3C5A9981,3C425A5A 423C0603,14281400 FF7E7E3C,183C3C3C 7EDB1824,18183C7E 66426E7E,06081C3C 387060C0,183C183C 7E7E7E3C,24183C7E FFE7FF7E,E7BDA5A5 A5A5BDE7,10081008 0808083E,3C42423C 00181818'.split(','),
GI='30303038 3E7F7F00,66FFFFBD 3C3C3C3C,060E0C18 303060C0,3C424224 183C3C18'.split(',');
export function icon(kind,i,tag){const s={b:BI,i:II,g:GI}[kind][i].replace(' ','');let d='';for(let y=0;y<8;y++){const b=parseInt(s.substr(y*2,2),16);for(let x=0;x<8;x++)if(b>>7-x&1)d+=`M${x+2} ${y+2}h1v1h-1z`}return`<svg class="ic" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="${TAGS[tag]}" d="M1 0h10v1h1v10h-1v1h-10v-1h-1v-10h1z"/><path fill="#10202b" d="${d}"/></svg>`}
