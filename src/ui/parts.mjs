// Small pieces every screen uses.
import {AFFINITIES} from '../../content/index.mjs';
import {ROOT} from '../view/pictures.mjs';
export const $=i=>document.getElementById(i),fmt=n=>Math.floor(n).toLocaleString('en');
export const icon=(folder,id)=>`<img class="ic" src="${ROOT}icons/${folder}/${id}.webp" alt="" draggable="false">`;
export const glyph=n=>`<i class="gl" style="--g:url(${ROOT}icons/menu/${n}.webp)"></i>`;
export const tag=a=>`<span class="tag" style="--t:${AFFINITIES[a].color}">${AFFINITIES[a].name}</span>`;
export const starRow=n=>n?`<span class="stars" aria-label="${n} star${n>1?'s':''}">${'★'.repeat(n)}</span>`:'';
export const card=(act,img,title,text,extra='')=>`<button data-a="${act}">${img}<div><b>${title}</b> ${extra}</div>${text?`<span>${text}</span>`:''}</button>`;
export const plain=(act,title,text)=>`<button class="wide" data-a="${act}"><b>${title}</b>${text?`<span>${text}</span>`:''}</button>`;
let tt;export const toast=(x,ms=1900)=>{const e=$('toast');e.textContent=x;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)};
