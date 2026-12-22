// Loads pictures once and hands them out. get() gives null until a picture is ready, so nothing has to wait.
const all=new Map();
export const ROOT=new URL('../../assets/',import.meta.url).href;
function start(path){let p=all.get(path);if(p)return p;const img=new Image;p={img,ok:false};all.set(path,p);
 p.done=new Promise(r=>{img.onload=async()=>{try{await img.decode()}catch{}p.ok=true;r(true)};img.onerror=()=>{console.warn('Missing picture:',path);r(false)}});img.src=ROOT+path;return p}
export const get=path=>{const p=start(path);return p.ok?p.img:null};
export const load=paths=>Promise.all(paths.map(p=>start(p).done));
export const forget=test=>{for(const k of all.keys())if(test(k))all.delete(k)};
export const json=async path=>{const r=await fetch(ROOT+path);if(!r.ok)throw Error('Missing '+path);return r.json()};
