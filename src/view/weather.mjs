// What drifts through the air in each region: sprite, how many, size, wind x and y (pixels a second), spin, opacity
import {get} from './pictures.mjs';
export const WEATHER={mote:['mote',20,.1,6,-9,0,.8],leaf:['leaf',14,.2,-34,36,1.6,.95],wind:['wind',12,.5,-420,46,0,.6],snow:['snow',34,.15,-28,58,.8,.95],cloud:['cloud',7,.9,-16,0,0,.5],ember:['spark',26,.17,14,-62,1,.95],ash:['ash',26,.17,-16,30,.9,.75]};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
export function drawWeather(g,dir,kind,W,H,t,cx,cy,amount=1){const [pic,n,size,vx,vy,spin,alpha]=WEATHER[kind],im=get(`${dir}props/${pic}.webp`);if(!im)return;
 const M=90,wrap=(v,m)=>((v%m)+m)%m,count=Math.round(n*Math.min(1.6,W*H/330000)*amount);
 for(let i=0;i<count;i++){const s=.55+hash(i*3+2)*.8,x=wrap(hash(i*3)*(W+M*2)+t*vx*s-cx*.5*s,W+M*2)-M,y=wrap(hash(i*3+1)*(H+M*2)+t*vy*s-cy*.5*s+Math.sin(t*.9+i)*10,H+M*2)-M;
  g.globalAlpha=alpha*(.45+.55*hash(i+77));g.save();g.translate(x,y);if(spin)g.rotate(t*spin*s+i);g.scale(size*s,size*s);g.drawImage(im,-im.width/2,-im.height/2);g.restore()}
 g.globalAlpha=1}
