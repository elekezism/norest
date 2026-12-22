// Small synth: no audio files. Plucks for music, short tones for everything else.
let ac,master,mus,on=true,timer,mood='earth',beat=0;
const SC={earth:[0,2,4,7,9],heaven:[0,4,7,11,14],hell:[0,1,5,7,8],god:[0,1,4,7,8]};
export const setMood=m=>mood=m;
export const setSound=v=>{on=v;if(master)master.gain.value=v?.5:0};
export function wake(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=on?.5:0;master.connect(ac.destination);mus=ac.createGain();mus.gain.value=.35;mus.connect(master);timer=setInterval(music,430)}if(ac.state=='suspended')ac.resume().catch(()=>{})}
function tone(f,d=.12,type='square',v=.12,at=0,to,out){if(!ac||!on||ac.state!='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out||master);o.start(t);o.stop(t+d+.02)}
const note=n=>220*2**(n/12);
function music(){if(document.hidden)return;beat++;const s=SC[mood],r=Math.random();if(beat%8==1)tone(note(s[0]-24+(beat%32>16?5:0)),2.6,'triangle',.3,0,0,mus);if(r<.5)tone(note(s[Math.floor(Math.random()*5)]+(r<.15?12:0)),1.1,'triangle',.2,0,0,mus)}
let run=0,last=0;
export const sfx={step:l=>tone(l?320:150+Math.random()*25,.04,'triangle',l?.1:.16),
 get(k){const n=performance.now();run=n-last<2500?Math.min(run+1,14):0;last=n;const f=note(12+SC.earth[run%5]+12*Math.floor(run/5));tone(f,.12,'square',.08);tone(f*1.5,.16,'square',.07,.06);if(k=='gold')[0,4,7,12,16].forEach((x,i)=>tone(note(24+x),.25,'square',.08,i*.06))},
 smash:()=>{tone(180,.12,'sawtooth',.14,0,60);tone(620,.05,'square',.06)},hurt:()=>tone(200,.3,'sawtooth',.2,0,50),block:()=>{tone(700,.1,'triangle',.2);tone(1050,.2,'triangle',.12,.04)},
 shrine:()=>[0,7,12,19].forEach((x,i)=>tone(note(x),1.2,'triangle',.2,i*.12)),level:()=>[0,4,7,12].forEach((x,i)=>tone(note(12+x),.22,'square',.09,i*.08)),cast:()=>{tone(300,.35,'triangle',.22,0,900);tone(note(19),.5,'sine',.15,.1)},
 push:()=>tone(440,.2,'square',.12,0,660),perfect:()=>[0,7,12,16,19,24].forEach((x,i)=>tone(note(12+x),.3,'square',.09,i*.05)),miss:()=>tone(160,.2,'square',.1),fall:()=>{tone(260,1.1,'sawtooth',.2,0,40);tone(90,.5,'triangle',.4,.5,35)},rise:()=>tone(120,.8,'triangle',.3,0,960),
 buy:()=>{tone(880,.07,'square',.09);tone(1320,.18,'square',.09,.07)},no:()=>tone(130,.14,'square',.1),roll:()=>[0,1,2,3].forEach(i=>tone(400+i*70,.04,'square',.07,i*.05)),rare:()=>[0,5,9,12,17].forEach((x,i)=>tone(note(12+x),.4,'triangle',.2,i*.09)),tap:()=>tone(520,.04,'square',.05),god:()=>{tone(55,1.8,'sawtooth',.3,0,38);tone(58,1.8,'square',.12,0,40)}};
