// The man. Plays the strips in assets/characters/<name>/ and dresses him in what the player wears.
// Each strip has a mask beside it: red is clothes, green is shoes, blue is the staff, yellow is a hand on the staff.
import {CHARACTER,GEAR,BAGS} from '../../content/index.mjs';
import {get,json,load} from './pictures.mjs';
const DIR=`characters/${CHARACTER}/`,STAFF=300,ROOM=60; // ROOM: empty space added round each frame, so a tall staff or a big bag fits
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),light=(r,g,b)=>r*.3+g*.59+b*.11;
const BASE={clothes:light(74,128,167),shoes:light(112,70,64)};
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

export class Hero{
 async open(){[this.info,this.worn]=await Promise.all([json(DIR+'character.json'),json('worn/worn.json')]);this.anims=this.info.anims;this.sheets={};this.look={};this.key='';
  await load(['climb','stand'].map(a=>DIR+a+'.webp'));load(Object.keys(this.anims).flatMap(a=>[DIR+a+'.webp',DIR+a+'.mask.webp']))}
 dress(save){const g=save.gear,l={clothes:GEAR[g.clothes]?.look,shoes:GEAR[g.shoes]?.look,staff:GEAR[g.staff]?.look,bag:save.bag?BAGS[save.bag-1].id:null},key=JSON.stringify(l);if(key==this.key)return;this.key=key;this.look=l;this.sheets={}}
 // the strip for an animation, with the gear painted in. Made once per outfit
 strip(name){if(this.sheets[name])return this.sheets[name];const l=this.look,img=get(DIR+name+'.webp');if(!img)return null;if(!l.clothes&&!l.shoes&&!l.staff&&!l.bag)return this.sheets[name]={im:img,room:0};
  const mask=get(DIR+name+'.mask.webp'),staff=l.staff&&get(`worn/${l.staff}.webp`),bag=l.bag&&get(`worn/${l.bag}.webp`);if(!mask||l.staff&&!staff||l.bag&&!bag)return {im:img,room:0};
  const A=this.anims[name],[w,h]=A.size,W=w*A.frames,body=sheet(W,h),b=body.getContext('2d',{willReadFrequently:true}),mc=sheet(W,h),m=mc.getContext('2d',{willReadFrequently:true});
  b.drawImage(img,0,0);m.drawImage(mask,0,0);const D=b.getImageData(0,0,W,h),d=D.data,M=m.getImageData(0,0,W,h).data,hands=sheet(W,h),hc=hands.getContext('2d'),HD=hc.createImageData(W,h),H=HD.data;
  const tint=(i,to,base,k)=>{const f=light(d[i],d[i+1],d[i+2])/base;for(let j=0;j<3;j++){const v=f<=1?to[j]*f:to[j]+(255-to[j])*Math.min(1,(f-1)*.8);d[i+j]+=(v-d[i+j])*k}};
  const clothes=l.clothes&&rgb(l.clothes),shoes=l.shoes&&rgb(l.shoes),wipe=[];
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=M[i],g=M[i+1],u=M[i+2],hand=Math.min(r,g);
   if(hand>90){H[i]=d[i];H[i+1]=d[i+1];H[i+2]=d[i+2];H[i+3]=d[i+3]}
   else if(clothes&&r>30)tint(i,clothes,BASE.clothes,r/255);else if(shoes&&g>30)tint(i,shoes,BASE.shoes,g/255);
   if(staff&&u>40)wipe.push(i)}
  // take the old staff out, with its soft edge
  for(const i of wipe){for(let k=-3;k<=3;k++){const j=i+k*4;if(j>=0&&j<d.length&&M[j+2]<=40&&M[j]<40&&M[j+1]<40&&(d[j+3]<250||light(d[j],d[j+1],d[j+2])>light(d[i],d[i+1],d[i+2])*.8&&Math.abs(k)<2))d[j+3]=0}d[i+3]=0}
  b.putImageData(D,0,0);hc.putImageData(HD,0,0);
  const cw=w+ROOM*2,out=sheet(cw*A.frames,h+ROOM*2),o=out.getContext('2d'),B=l.bag&&this.worn[l.bag],S=staff&&this.worn[l.staff];
  A.rig.forEach((r,i)=>{o.save();o.beginPath();o.rect(i*cw,0,cw,h+ROOM*2);o.clip();o.translate(i*cw+ROOM,ROOM);
   const putBag=()=>o.drawImage(bag,r.back[0]-B.back[0],r.back[1]-B.back[1]);
   if(B&&!B.front)putBag();o.drawImage(body,i*w,0,w,h,0,0,w,h);if(B?.front)putBag();
   if(S){const [x,y,X,Y]=r.staff,k=Math.max(.72,Math.min(1,Math.hypot(X-x,Y-y)/STAFF));o.save();o.translate(x,y);o.rotate(Math.atan2(X-x,y-Y));o.scale(k,k);o.drawImage(staff,-S.foot[0],-S.foot[1]);o.restore()}
   o.drawImage(hands,i*w,0,w,h,0,0,w,h);o.restore()});
  return this.sheets[name]={im:out,room:ROOM}}
 // x, y is the ground under him. k is the size
 draw(g,name,frame,x,y,k){const A=this.anims[name]||this.anims.stand,s=this.strip(name);if(!s)return;const [w,h]=A.size,f=Math.max(0,Math.min(A.frames-1,frame)),tilt=A.tilt?.[f]||0;
  g.save();g.translate(x,y);g.scale(k,k);if(tilt)g.rotate(tilt*Math.PI/180);const cw=w+s.room*2,ch=h+s.room*2;g.drawImage(s.im,f*cw,0,cw,ch,-A.foot[0]-s.room,-A.foot[1]-s.room,cw,ch);g.restore()}
 portrait(c,t){const A=this.anims.stand,g=c.getContext('2d');if(!g||!A)return;const k=c.height/(A.size[1]+70);g.clearRect(0,0,c.width,c.height);this.draw(g,'stand',Math.floor(t*A.fps)%A.frames,c.width*.46,c.height-6,k)}}
