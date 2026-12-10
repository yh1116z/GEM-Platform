/* SVG drawing for the museum hall, the guide and the visitors. Everything returns SVG markup strings. */
import { AGES, EVENTS, Q, REQ, Z, ZI, ZW, zx } from '../data/survey';
import { TICKET } from '../data/ticket';
import type { Answers, EventInfo, Lang, Opt, Txt, ZoneId } from '../types';
import type { UiKey } from '../data/ui';

export const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]!));

/** what the drawing needs to know about the current game */
export interface Ctx {
  lang: Lang; a: Answers; ev: string|null; built: boolean;
  t:(x:Txt)=>string; ui:(k:UiKey)=>string; lab:(o:Opt)=>string; short:(o:Opt)=>string;
  isDone:(id:ZoneId)=>boolean; evClash:(e:EventInfo)=>boolean;
}

/** a visitor's look */
export interface Look {
  h:number; kid?:number|boolean; skin?:number; hair?:'short'|'long'|'ponytail'|'bun'|'curly'|'bald'|'hijab'|'cap'|'sunhat'|'grey';
  hairC?:string; top?:string; sleeve?:string; bottom?:string; bottomD?:string; dress?:string; shoe?:string;
  apron?:string; print?:string; printC?:string; stripe?:string; beard?:string; hijab?:string; capC?:string; hatC?:string; bandC?:string;
  packC?:string; toteC?:string; lanC?:string;
  acc?:('backpack'|'cane'|'camera'|'lanyard'|'tote'|'phone'|'glasses'|'headphones')[];
}

export const lbl=(x:number,y:number,s:string,cls='')=>`<text class="lb ${cls}" x="${x}" y="${y}">${esc(s)}</text>`;
export const prop=(f:string,v:string,x:number,y:number,art:string,label:string,hit:[number,number]=[56,80])=>`<g class="prop" data-f="${f}" data-v="${v}" transform="translate(${x} ${y})"><g class="pi"><ellipse class="glow" cx="0" cy="2" rx="${hit[0]/2}" ry="7"/>${art}${label?lbl(0,16,label):''}<rect x="${-hit[0]/2}" y="${-hit[1]}" width="${hit[0]}" height="${hit[1]+22}" fill="transparent"/></g></g>`;
/* ───────── environment, modelled on the real GEM: desert forecourt, alabaster triangle facade, hanging obelisk, stone halls under a skylit truss roof ───────── */
const OUT=(i:number)=>i<1;
export function room(i:number){
 const ox=zx(i);let s='';
 if(OUT(i)){
  s+=`<rect x="${ox}" y="-300" width="${ZW+1}" height="590" fill="url(#skyg)"/>`;
  s+=`<rect x="${ox}" y="286" width="${ZW+1}" height="74" fill="#d9c08f"/><rect x="${ox}" y="286" width="${ZW+1}" height="5" fill="#c4a774"/>`;
  for(let k=0;k<9;k++)s+=`<path d="M${ox+k*40+14} 291 L${ox+k*40-6} 360" stroke="#c8ad7c" stroke-width="1.2"/>`;
  s+=`<path d="M${ox} 318 H${ox+ZW}" stroke="#c8ad7c" stroke-width="1.2"/>`;
  return s;
 }
 s+=`<rect x="${ox}" y="-300" width="${ZW+1}" height="586" fill="#cba878"/><rect x="${ox}" y="-300" width="${ZW+1}" height="586" fill="url(#warmg)"/>`;
 for(let r=0;r<5;r++){const y=86+r*50;s+=`<path d="M${ox} ${y} h${ZW}" stroke="#b48f5c" stroke-width="1.5"/>`;
  for(let k=0;k<5;k++){const x=ox+k*90+(r%2?45:0);s+=`<path d="M${x} ${y-50} v50" stroke="#b48f5c" stroke-width="1.5"/>`;}}
 s+=`<path d="M${ox} 36 L${ox+ZW} 36 L${ox+ZW} 286 L${ox+ZW-40} 286Z" fill="#b99263" opacity=".45"/>`;
 s+=`<rect x="${ox}" y="-300" width="${ZW+1}" height="336" fill="#3a302c"/>`;
 let tr=`M${ox} 36`;for(let k=0;k<12;k++)tr+=` L${ox+k*30+15} 12 L${ox+k*30+30} 36`;
 s+=`<path d="${tr}" stroke="#5e4c40" stroke-width="2" fill="none"/><path d="M${ox} 12 H${ox+ZW}" stroke="#5e4c40" stroke-width="2"/>`;
 for(const x of [60,240]){s+=`<rect x="${ox+x}" y="28" width="44" height="8" fill="#ffd98a"/><path d="M${ox+x} 36 L${ox+x+44} 36 L${ox+x-56} 286 L${ox+x-110} 286Z" fill="url(#beam)" pointer-events="none" opacity=".55"/>`;}
 s+=`<rect x="${ox}" y="279" width="${ZW+1}" height="7" fill="#9c7a4c"/><rect x="${ox}" y="286" width="${ZW+1}" height="74" fill="url(#floorg)"/><rect x="${ox}" y="292" width="${ZW+1}" height="10" fill="#ffd98a" opacity=".22"/>`;
 for(let k=0;k<9;k++)s+=`<path d="M${ox+k*40+18} 286 L${ox+k*40-10} 360" stroke="#a8844f" stroke-width="1"/>`;
 /* atmosphere: a wall torch on the pillar between halls, and dust drifting in the lamp beams */
 if(i>=2)s+=torch(ox,122);
 s+=motes(ox);
 return s;
}
/* a bronze wall torch with a flickering flame, a warm halo and rising embers */
function torch(x:number,y:number){
 let s=`<g style="pointer-events:none"><circle class="tglow" cx="${x}" cy="${y-14}" r="85" fill="url(#torchg)"/>`;
 s+=`<rect x="${x-3}" y="${y}" width="6" height="26" rx="2" fill="#5e4c40"/><path d="M${x-7} ${y+26} h14 l-3 6 h-8z" fill="#5e4c40"/><path d="M${x-11} ${y-4} h22 l-4 10 h-14z" fill="#b07c10" stroke="#7a5410" stroke-width="1.2"/><path d="M${x-11} ${y-4} h22" stroke="#e0a526" stroke-width="2"/>`;
 s+=`<g class="flame"><path d="M${x} ${y-38} Q${x+11} ${y-22} ${x+9} ${y-10} Q${x+6} ${y-3} ${x} ${y-3} Q${x-6} ${y-3} ${x-9} ${y-10} Q${x-11} ${y-22} ${x} ${y-38}Z" fill="#f08a24"/></g>`;
 s+=`<g class="flame f2"><path d="M${x} ${y-28} Q${x+7} ${y-17} ${x+5} ${y-9} Q${x+3} ${y-5} ${x} ${y-5} Q${x-3} ${y-5} ${x-5} ${y-9} Q${x-7} ${y-17} ${x} ${y-28}Z" fill="#ffd34d"/></g><ellipse cx="${x}" cy="${y-9}" rx="3" ry="4" fill="#fff6d0"/>`;
 s+=[[-3,0],[4,.9],[0,1.7]].map(([dx,d])=>`<circle class="ember" cx="${x+dx}" cy="${y-30}" r="1.3" fill="#ffb347" style="--dx:${dx*3}px;animation-delay:${d}s"/>`).join('');
 return s+'</g>';
}
/* specks of dust floating in the lamp beams */
function motes(ox:number){
 return `<g style="pointer-events:none">${[[50,140],[30,200],[80,240],[225,120],[205,190],[255,230]].map(([dx,y],k)=>`<circle class="mote" cx="${ox+dx}" cy="${y}" r="${k%2?1.2:1.6}" fill="#fff2c4" opacity=".7" style="animation-delay:${k*1.1}s"/>`).join('')}</g>`;
}
/* the facade: translucent alabaster panels in a field of triangles, as on the real building */
function facade(ox:number,w:number,top0:number,top1:number){
 let s=`<path d="M${ox} ${top0} L${ox+w} ${top1} L${ox+w} 286 L${ox} 286Z" fill="#efe4cc"/>`;const T=26,H=22.5;
 for(let r=0;r<10;r++){const yb=286-r*H,yt=yb-H;
  for(let c=-1;c<w/T+1;c++){const x=ox+c*T+(r%2?T/2:0),top=top0+(top1-top0)*((x+T/2-ox)/w);if(yt<top||x<ox-1||x+T>ox+w+1)continue;
   const f=((r*7+c*3)%5);s+=`<path d="M${x} ${yb} L${x+T/2} ${yt} L${x+T} ${yb}Z" fill="${['#f6eedb','#e8dabb','#f1e6cd','#dfcfac','#fbf5e6'][f]}" stroke="#d6c39d" stroke-width=".8"/>`;}}
 s+=`<path d="M${ox} ${top0} L${ox+w} ${top1}" stroke="#cdb88f" stroke-width="3"/>`;
 return s;
}
function pyramids(x:number,y:number,k=1,c='#e2c189'){return `<g opacity=".85"><path d="M${x} ${y} L${x+46*k} ${y-40*k} L${x+92*k} ${y}Z" fill="${c}"/><path d="M${x+46*k} ${y-40*k} L${x+92*k} ${y} L${x+60*k} ${y}Z" fill="#cfa96d"/><path d="M${x+80*k} ${y} L${x+116*k} ${y-31*k} L${x+152*k} ${y}Z" fill="${c}"/><path d="M${x+116*k} ${y-31*k} L${x+152*k} ${y} L${x+128*k} ${y}Z" fill="#cfa96d"/><path d="M${x+140*k} ${y} L${x+160*k} ${y-17*k} L${x+180*k} ${y}Z" fill="${c}"/></g>`;}
const palm=(x:number,y:number,h=90)=>`<g transform="translate(${x} ${y})"><path d="M0 0 Q-4 ${-h/2} 2 ${-h}" stroke="#8a6340" stroke-width="6" fill="none"/><g fill="#5e8a4a"><path d="M2 ${-h} q-30 -6 -40 12 q20 -14 40 -12z"/><path d="M2 ${-h} q30 -8 40 10 q-20 -12 -40 -10z"/><path d="M2 ${-h} q-14 -24 -34 -22 q22 4 34 22z"/><path d="M2 ${-h} q16 -24 34 -20 q-22 4 -34 20z"/></g></g>`;

/* ───────── people: flat-style visitors with faces, hair, clothes and things they carry ───────── */
const SKIN: [string,string][]=[['#f1cfa8','#d9ad80'],['#d9a070','#b97f52'],['#a86b3c','#8a5530'],['#7a4a2a','#5e3820']];
export function visitor(o:Look){
 const H=o.h,kid=!!o.kid,r=H*(kid?.15:.112),hy=-H+r,sh=-H+2*r+H*.02,hip=sh+H*(kid?.28:.33),w=H*(kid?.27:.23),lw=Math.max(4,w*.36);
 const [sk,skd]=SKIN[o.skin||0]!,hc=o.hairC||'#2a1d16',acc=o.acc||[],has=(a:string)=>(acc as string[]).includes(a);
 let s=`<ellipse cy="1.5" rx="${w*.95}" ry="${Math.max(2.5,H*.035)}" fill="#0002"/>`;
 if(has('backpack'))s+=`<rect x="${-w*.95}" y="${sh+2}" width="${w*.6}" height="${(hip-sh)*.75}" rx="${w*.15}" fill="${o.packC||'#c0463e'}"/><rect x="${-w*.9}" y="${sh+(hip-sh)*.45}" width="${w*.5}" height="${(hip-sh)*.22}" rx="2" fill="#0002"/>`;
 if(has('cane'))s+=`<path d="M${w*.62} ${hip-2} L${w*.85} 0" stroke="#6b4a2c" stroke-width="2.4" stroke-linecap="round"/>`;
 /* back arm */
 s+=`<path d="M${-w*.32} ${sh+lw*.5} L${-w*.42} ${hip-lw*.4}" stroke="${o.top}" stroke-width="${lw}" stroke-linecap="round"/><circle cx="${-w*.42}" cy="${hip-lw*.1}" r="${lw*.48}" fill="${skd}"/>`;
 /* legs */
 const legTop=o.dress?hip+H*.18:hip-2;
 if(o.dress){s+=`<rect x="${-w*.3}" y="${legTop-2}" width="${lw*.75}" height="${-legTop-H*.04+2}" rx="2" fill="${skd}"/><rect x="${w*.04}" y="${legTop-2}" width="${lw*.75}" height="${-legTop-H*.04+2}" rx="2" fill="${sk}"/>`;}
 else{s+=`<rect x="${-w*.36}" y="${legTop}" width="${lw*.95}" height="${-legTop-H*.04}" rx="${lw*.3}" fill="${o.bottomD||'#2c3048'}"/><rect x="${w*.02}" y="${legTop}" width="${lw*.95}" height="${-legTop-H*.04}" rx="${lw*.3}" fill="${o.bottom||'#3b4058'}"/>`;}
 const shoe=o.shoe||'#fff8ea';s+=`<rect x="${-w*.38}" y="${-H*.05}" width="${lw*1.35}" height="${H*.05}" rx="${H*.02}" fill="${shoe}" stroke="#0003"/><rect x="${w*.0}" y="${-H*.05}" width="${lw*1.4}" height="${H*.05}" rx="${H*.02}" fill="${shoe}" stroke="#0003"/>`;
 /* body */
 if(o.dress)s+=`<path d="M${-w*.42} ${sh+2} Q0 ${sh-3} ${w*.42} ${sh+2} L${w*.62} ${legTop} L${-w*.62} ${legTop}Z" fill="${o.dress}"/>`;
 else s+=`<rect x="${-w/2}" y="${sh}" width="${w}" height="${hip-sh+3}" rx="${w*.32}" fill="${o.top}"/>`;
 if(o.apron)s+=`<path d="M${-w*.38} ${sh+(hip-sh)*.3} H${w*.42} L${w*.5} ${hip+H*.14} H${-w*.46}Z" fill="${o.apron}"/><path d="M${-w*.3} ${sh+(hip-sh)*.3} L${-w*.12} ${sh} M${w*.34} ${sh+(hip-sh)*.3} L${w*.16} ${sh}" stroke="${o.apron}" stroke-width="1.5"/>`;
 if(o.print)s+=`<text x="${w*.02}" y="${sh+(hip-sh)*.55}" font-size="${w*.26}" font-weight="800" text-anchor="middle" fill="${o.printC||'#fff8ea'}" style="font-family:var(--font)">${o.print}</text>`;
 if(o.stripe)s+=`<rect x="${-w/2}" y="${sh+(hip-sh)*.45}" width="${w}" height="${(hip-sh)*.14}" fill="${o.stripe}"/>`;
 if(has('camera'))s+=`<path d="M${-w*.3} ${sh+1} L${w*.3} ${sh+(hip-sh)*.55}" stroke="#2a2233" stroke-width="1.2"/><rect x="${w*.15}" y="${sh+(hip-sh)*.5}" width="${w*.42}" height="${w*.28}" rx="2" fill="#2a2233"/><circle cx="${w*.42}" cy="${sh+(hip-sh)*.5+w*.14}" r="${w*.09}" fill="#8fb4ff"/>`;
 if(has('lanyard'))s+=`<path d="M${-w*.1} ${sh+1} L${w*.12} ${sh+(hip-sh)*.5} L${w*.3} ${sh+1}" stroke="${o.lanC||'#e0a526'}" stroke-width="1.4" fill="none"/><rect x="${w*.04}" y="${sh+(hip-sh)*.48}" width="${w*.22}" height="${w*.28}" rx="1" fill="#fff8ea"/>`;
 if(has('tote'))s+=`<path d="M${-w*.25} ${sh+1} Q${-w*.6} ${sh+(hip-sh)*.4} ${-w*.62} ${hip-4}" stroke="#8a6340" stroke-width="1.5" fill="none"/><rect x="${-w*.85}" y="${hip-6}" width="${w*.5}" height="${w*.55}" rx="2" fill="${o.toteC||'#e9d3a6'}"/>`;
 /* neck and front arm */
 s+=`<rect x="${-r*.28}" y="${sh-r*.35}" width="${r*.56}" height="${r*.45}" fill="${skd}"/>`;
 const ax=has('phone')?w*.6:w*.38,ay=has('phone')?sh+(hip-sh)*.55:hip-lw*.4;
 s+=`<path d="M${w*.3} ${sh+lw*.5} L${ax} ${ay}" stroke="${o.sleeve||o.dress||o.top}" stroke-width="${lw}" stroke-linecap="round"/><circle cx="${ax+lw*.1}" cy="${ay+lw*.3}" r="${lw*.5}" fill="${sk}"/>`;
 if(has('phone'))s+=`<rect x="${ax-lw*.1}" y="${ay-lw*.9}" width="${lw*.6}" height="${lw*1.05}" rx="1" fill="#2a2233"/>`;
 /* head */
 const hair=o.hair||'short';
 if(hair==='hijab'){
  s+=`<path d="M${-r*1.15} ${hy+r*.1} Q${-r*1.2} ${hy-r*1.25} ${r*.1} ${hy-r*1.2} Q${r*1.2} ${hy-r*1.1} ${r*1.1} ${hy+r*.3} Q${r*1.05} ${sh+r*.6} ${w*.55} ${sh+r*.9} L${-w*.6} ${sh+r*.9} Q${-r*1.3} ${sh} ${-r*1.15} ${hy+r*.1}Z" fill="${o.hijab||'#1f4a44'}"/>`;
  s+=`<ellipse cx="${r*.28}" cy="${hy+r*.08}" rx="${r*.68}" ry="${r*.82}" fill="${sk}"/>`;
 }else{
  if(hair==='long')s+=`<path d="M${-r*.95} ${hy-r*.2} Q${-r*1.25} ${sh+H*.06} ${-r*.6} ${sh+H*.1} L${r*.2} ${sh+H*.04} L${r*.1} ${hy}Z" fill="${hc}"/>`;
  s+=`<circle cy="${hy}" r="${r}" fill="${sk}"/><ellipse cx="${-r*.2}" cy="${hy+r*.12}" rx="${r*.17}" ry="${r*.24}" fill="${skd}"/>`;
  const cap=`<path d="M${-r*1.03} ${hy+r*.15} Q${-r*1.15} ${hy-r*1.15} ${r*.15} ${hy-r*1.08} Q${r*1.02} ${hy-r*.95} ${r*1.0} ${hy-r*.3} Q${r*.45} ${hy-r*.62} ${-r*.05} ${hy-r*.35} Q${-r*.42} ${hy-r*.05} ${-r*.6} ${hy+r*.55}Z" fill="${hc}"/>`;
  if(hair==='short'||hair==='long'||hair==='ponytail'||hair==='bun'||hair==='grey')s+=cap;
  if(hair==='ponytail')s+=`<ellipse cx="${-r*1.15}" cy="${hy+r*.25}" rx="${r*.32}" ry="${r*.6}" fill="${hc}" transform="rotate(20 ${-r*1.15} ${hy+r*.25})"/>`;
  if(hair==='bun')s+=`<circle cx="${-r*.45}" cy="${hy-r*1.05}" r="${r*.42}" fill="${hc}"/>`;
  if(hair==='curly'){for(const [dx,dy,rr] of [[-.8,-.3,.42],[-.55,-.8,.45],[0,-1,.45],[.5,-.85,.4],[.85,-.45,.32],[-.95,.15,.36]])s+=`<circle cx="${r*dx}" cy="${hy+r*dy}" r="${r*rr}" fill="${hc}"/>`;}
  if(hair==='bald')s+=`<path d="M${-r*1.02} ${hy+r*.1} Q${-r*1.05} ${hy-r*.4} ${-r*.75} ${hy-r*.55} L${-r*.6} ${hy+r*.4}Z" fill="${hc}"/>`;
 }
 /* face */
 const ex=r*.48,ey=hy-r*.02;
 s+=`<path d="M${ex-r*.2} ${ey-r*.32} Q${ex} ${ey-r*.44} ${ex+r*.22} ${ey-r*.32}" stroke="${o.hijab?'#2a1d16':hc}" stroke-width="${Math.max(1,r*.12)}" fill="none" stroke-linecap="round"/>`;
 s+=`<g class="eye"><ellipse cx="${ex}" cy="${ey}" rx="${r*.11}" ry="${r*.16}" fill="#2a2233"/></g><circle cx="${ex+r*.04}" cy="${ey-r*.06}" r="${r*.04}" fill="#fff"/>`;
 s+=`<path d="M${r*.88} ${hy+r*.02} q${r*.16} ${r*.18} ${-r*.04} ${r*.24}" stroke="${skd}" stroke-width="${Math.max(1,r*.1)}" fill="none" stroke-linecap="round"/>`;
 s+=`<path d="M${r*.45} ${hy+r*.48} Q${r*.62} ${hy+r*.62} ${r*.8} ${hy+r*.46}" stroke="#7a3328" stroke-width="${Math.max(1,r*.1)}" fill="none" stroke-linecap="round"/><circle cx="${r*.3}" cy="${hy+r*.3}" r="${r*.14}" fill="#e07a6a" opacity=".35"/>`;
 if(o.beard)s+=`<path d="M${-r*.1} ${hy+r*.35} Q${r*.1} ${hy+r*1.05} ${r*.75} ${hy+r*.75} Q${r*.85} ${hy+r*.55} ${r*.7} ${hy+r*.42} Q${r*.55} ${hy+r*.65} ${r*.2} ${hy+r*.5}Z" fill="${o.beard}"/>`;
 if(has('glasses'))s+=`<circle cx="${ex}" cy="${ey}" r="${r*.26}" fill="none" stroke="#2a2233" stroke-width="${Math.max(1,r*.08)}"/><path d="M${ex-r*.26} ${ey} L${-r*.25} ${ey-r*.05}" stroke="#2a2233" stroke-width="${Math.max(1,r*.07)}"/>`;
 if(hair==='cap')s+=`<path d="M${-r*1.02} ${hy-r*.05} Q${-r} ${hy-r*1.15} ${r*.1} ${hy-r*1.1} Q${r*.95} ${hy-r*1.0} ${r*.98} ${hy-r*.2}Z" fill="${o.capC||'#c0463e'}"/><path d="M${r*.6} ${hy-r*.25} L${r*1.6} ${hy-r*.1} L${r*.9} ${hy-r*.5}Z" fill="${o.capC||'#c0463e'}"/><path d="M${-r*1.02} ${hy-r*.05} L${-r*.55} ${hy+r*.5}" stroke="${hc}" stroke-width="${r*.4}"/>`;
 if(hair==='sunhat')s+=`<path d="M${-r*1.02} ${hy+r*.1} Q${-r*.9} ${hy-r*.4} ${-r*.4} ${hy-r*.45} L${-r*.5} ${hy+r*.5}Z" fill="${hc}"/><ellipse cx="0" cy="${hy-r*.45}" rx="${r*1.55}" ry="${r*.3}" fill="${o.hatC||'#c9a26a'}"/><path d="M${-r*.8} ${hy-r*.45} Q${-r*.75} ${hy-r*1.45} 0 ${hy-r*1.45} Q${r*.75} ${hy-r*1.45} ${r*.8} ${hy-r*.45}Z" fill="${o.hatC||'#c9a26a'}"/><rect x="${-r*.8}" y="${hy-r*.75}" width="${r*1.6}" height="${r*.22}" fill="${o.bandC||'#8a6340'}"/>`;
 if(has('headphones'))s+=`<path d="M${-r*.4} ${hy+r*.05} Q${-r*.3} ${hy-r*1.35} ${r*.55} ${hy-r*.9}" stroke="#2a2233" stroke-width="${r*.18}" fill="none"/><rect x="${-r*.6}" y="${hy-r*.15}" width="${r*.4}" height="${r*.55}" rx="${r*.12}" fill="#c0463e"/>`;
 return s;
}
/* who appears for each age band; two looks per band, used in turn */
const LOOKS: Record<string,[Omit<Look,'h'>,Omit<Look,'h'>]>={
 u6:[{kid:1,hair:'curly',hairC:'#2a1d16',skin:2,dress:'#e46b8f',shoe:'#f6cf6a'},{kid:1,hair:'short',hairC:'#6b3f22',skin:0,top:'#f6cf6a',bottom:'#2f87c4',print:'★',printC:'#c0463e',shoe:'#c0463e'}],
 '6-12':[{kid:1,hair:'cap',capC:'#2f87c4',hairC:'#2a1d16',skin:1,top:'#1f8a70',bottom:'#3b4058',acc:['backpack'],packC:'#e0a526'},{kid:1,hair:'ponytail',hairC:'#4a2a18',skin:0,top:'#8a5aa8',bottom:'#e7d3b0',bottomD:'#d6c09a',stripe:'#fff8ea'}],
 '13-17':[{hair:'short',hairC:'#1d1a24',skin:2,top:'#3b4058',sleeve:'#3b4058',bottom:'#6b8ab0',bottomD:'#5a7698',acc:['headphones'],print:'GEM',printC:'#e0a526'},{hair:'long',hairC:'#5a341c',skin:1,top:'#d68a2e',bottom:'#2c3048',acc:['phone']}],
 '18-24':[{hair:'curly',hairC:'#1d1a24',skin:3,top:'#c0463e',bottom:'#e9d3a6',bottomD:'#d6c09a',acc:['tote'],toteC:'#fff8ea'},{hair:'bun',hairC:'#2a1d16',skin:0,top:'#2f87c4',bottom:'#2c3048',acc:['phone']}],
 '25-39':[{hair:'hijab',hijab:'#1f4a44',skin:1,dress:'#e9d3a6',sleeve:'#e9d3a6',acc:['tote'],toteC:'#c0463e'},{hair:'short',hairC:'#1d1a24',skin:1,beard:'#1d1a24',top:'#fff8ea',bottom:'#3b4058',acc:['camera']}],
 '40-59':[{hair:'short',hairC:'#4a4048',skin:2,beard:'#4a4048',top:'#6b6f8a',bottom:'#2c3048',acc:['glasses']},{hair:'long',hairC:'#3a2418',skin:0,top:'#b5524a',bottom:'#3b4058',acc:['glasses','tote'],toteC:'#e0a526'}],
 '60+':[{hair:'bald',hairC:'#d9d6d0',skin:1,beard:'#e8e4dc',top:'#8a6340',bottom:'#6b6f8a',acc:['glasses','cane']},{hair:'hijab',hijab:'#f3ede0',skin:1,dress:'#1f4fa0',sleeve:'#1f4fa0',acc:['glasses','cane']}]
};
const look=(band:string,k:number,h:number)=>visitor({...LOOKS[band][k%2],h});
/* an interest card: a cream tablet with a gold double frame, the picture on top and the name on a band below */
/* split a card name into at most two lines that fit a band of the given width */
function wrapName(label:string,w:number){
 const max=Math.max(6,Math.floor((w-8)/4.6)),words=label.split(' ');let a='';
 while(words.length&&(a?a+' '+words[0]:words[0]!).length<=max)a=a?a+' '+words.shift():words.shift()!;
 if(!a)a=words.shift()!;
 return words.length?[a,words.join(' ')]:[a];
}
/* an answer card: a cream tablet with a gold double frame, the picture on top and the same name as its answer button on a two-line band below */
const icard=(icon:string,label:string,alt=false,w=72)=>{
 const L=wrapName(label,w),bw=w-6,fit=(t:string)=>t.length*4.6>bw-4?` textLength="${bw-6}" lengthAdjust="spacingAndGlyphs"`:'';
 const txt=L.length>1?`<text class="cl" y="-15.5"${fit(L[0]!)}>${esc(L[0]!)}</text><text class="cl" y="-6.5"${fit(L[1]!)}>${esc(L[1]!)}</text>`:`<text class="cl" y="-11"${fit(L[0]!)}>${esc(L[0]!)}</text>`;
 return `<rect x="${2-w/2}" y="-65" width="${w}" height="66" rx="7" fill="#3a2a1a" opacity=".2"/><rect class="frame" x="${-w/2}" y="-68" width="${w}" height="66" rx="7" fill="${alt?'#fdebd0':'#fff8ea'}" stroke="#c9a26a" stroke-width="2.5"/><rect x="${4-w/2}" y="-64" width="${w-8}" height="58" rx="4" fill="none" stroke="#ead9b4"/><g transform="translate(0 -21.5) scale(.75)">${icon}</g><rect class="band" x="${3-w/2}" y="-26" width="${bw}" height="22" rx="4" fill="#3b4058"/>${txt}<g class="chk"><circle cx="${w/2-5}" cy="-66" r="7" fill="#e0a526" stroke="#fff8ea" stroke-width="1.5"/><path d="M${w/2-8.5} -66 l2.5 2.5 l4.5 -5" stroke="#2a2233" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
};
const ICON: Record<string,string>={
 tut:'<path d="M-17 -12 L-15 -40 Q0 -56 15 -40 L17 -12Z" fill="#e0a526"/><path d="M-15.5 -34 h6 M-16 -27 h6 M-16.5 -20 h6 M9.5 -34 h6 M10 -27 h6 M10.5 -20 h6" stroke="#1f4fa0" stroke-width="2.4"/><path d="M-9 -40 Q0 -46 9 -40 L9 -26 Q0 -16 -9 -26Z" fill="#f6cf6a"/><path d="M-6 -34 h4 M2 -34 h4" stroke="#2a2233" stroke-width="2" stroke-linecap="round"/><path d="M-3 -24 h6" stroke="#c0463e" stroke-width="1.6"/><path d="M-2.5 -19 h5 l-1 9 h-3z" fill="#1f4fa0"/><path d="M-2 -48 l2 -5 l2 5z" fill="#c0463e"/>',
 pharaohs:'<path d="M-7 -38 Q-8 -52 0 -55 Q8 -52 7 -38Z" fill="#fff8ea" stroke="#c9a26a" stroke-width="1.5"/><path d="M-12 -36 V-47 H-7 V-40 H12 V-32 H-12Z" fill="#c0463e"/><path d="M-12 -32 H12 L15 -11 H-15Z" fill="#e6c9a0"/><path d="M-12 -31 L-15 -11 M12 -31 L15 -11" stroke="#1f4fa0" stroke-width="3"/><ellipse cy="-22" rx="6.5" ry="7.5" fill="#d2a679"/><path d="M-4 -23 h2.5 M1.5 -23 h2.5" stroke="#2a2233" stroke-width="1.6"/><path d="M-1.5 -15 h3 v5 h-3z" fill="#8a6340"/>',
 boat:'<path d="M-26 -42 Q-30 -34 -22 -26 M26 -44 Q31 -36 22 -26" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-26" cy="-42" r="2" fill="#e0a526"/><circle cx="26" cy="-44" r="2" fill="#e0a526"/><path d="M-24 -28 Q-16 -18 -8 -18 H8 Q16 -18 24 -28 Q14 -24 8 -24 H-8 Q-14 -24 -24 -28Z" fill="#b07a42" stroke="#7a4e24" stroke-width="1.2"/><path d="M-18 -23 H18" stroke="#e0a526" stroke-width="1.2"/><rect x="-8" y="-36" width="14" height="11" rx="1.5" fill="#e6c48c" stroke="#8a6340" stroke-width="1.2"/><path d="M-8 -36 H6" stroke="#c0463e" stroke-width="2"/><path d="M-4 -33 v6 M0 -33 v6" stroke="#8a6340" stroke-width="1"/><path d="M10 -25 l6 -10" stroke="#7a4e24" stroke-width="1.5"/><path d="M-13 -20 l-4 6 M-5 -19 l-4 7 M4 -19 l-4 7 M12 -20 l-4 6" stroke="#7a4e24" stroke-width="1.4" stroke-linecap="round"/><path d="M-28 -12 q4.7 -3 9.3 0 t9.3 0 t9.3 0 t9.3 0 t9.3 0 t9.3 0" stroke="#2f87c4" stroke-width="2" fill="none" stroke-linecap="round"/>',
 mummies:'<path d="M0 -54 Q12 -54 12 -40 L10 -12 Q0 -8 -10 -12 L-12 -40 Q-12 -54 0 -54Z" fill="#e0a526" stroke="#a77a17" stroke-width="1.5"/><path d="M-9 -44 Q0 -50 9 -44 L8 -34 Q0 -28 -8 -34Z" fill="#f6cf6a"/><path d="M-11 -42 L-10 -26 M11 -42 L10 -26" stroke="#1f4fa0" stroke-width="3"/><path d="M-5 -40 h3 M2 -40 h3" stroke="#2a2233" stroke-width="1.6"/><path d="M-9 -27 Q0 -21 9 -27" stroke="#c0463e" stroke-width="2.5" fill="none"/><path d="M-7 -21 h14 M-6 -16 h12" stroke="#1f4fa0" stroke-width="1.6"/>',
 daily:'<ellipse cy="-11" rx="20" ry="2.5" fill="#0002"/><path d="M-14 -12 Q-22 -26 -12 -36 V-40 H-4 V-36 Q4 -26 -4 -12Z" fill="#c4683d"/><path d="M-17 -27 h12" stroke="#f6cf6a" stroke-width="2"/><path d="M4 -12 Q-2 -22 6 -30 V-34 H14 V-30 Q22 -22 16 -12Z" fill="#d9a066"/><path d="M3 -22 h15" stroke="#1f4fa0" stroke-width="2"/>',
 writing:'<rect x="-10" y="-54" width="20" height="42" rx="10" fill="#fff8ea" stroke="#3b4058" stroke-width="2.2"/><path d="M-12 -10 h24" stroke="#3b4058" stroke-width="2.5"/><text class="hg" x="0" y="-37" text-anchor="middle" font-size="12" fill="#c0463e">𓂀</text><text class="hg" x="0" y="-20" text-anchor="middle" font-size="12" fill="#1f4fa0">𓅓</text>',
 art:'<g fill="none" stroke-width="4.5"><path d="M-21 -46 A21 21 0 0 0 21 -46" stroke="#1f4fa0"/><path d="M-15.5 -46 A15.5 15.5 0 0 0 15.5 -46" stroke="#c0463e"/><path d="M-10 -46 A10 10 0 0 0 10 -46" stroke="#e0a526"/></g><g fill="#e0a526"><circle cy="-20" r="2.6"/><circle cx="-12.5" cy="-23.5" r="2.6"/><circle cx="12.5" cy="-23.5" r="2.6"/><circle cx="-21.6" cy="-33" r="2.6"/><circle cx="21.6" cy="-33" r="2.6"/></g>',
 kids:'<path d="M10 -14 Q21 -16 16 -27" stroke="#3b4058" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-10 -12 Q-14 -28 -6 -34 L-9 -47 L-2 -39 H2 L9 -47 L6 -34 Q14 -28 10 -12Z" fill="#3b4058"/><circle cx="-3" cy="-32" r="1.7" fill="#f6cf6a"/><circle cx="3" cy="-32" r="1.7" fill="#f6cf6a"/><path d="M-7 -24 h14" stroke="#e0a526" stroke-width="2.5"/><circle cy="-21" r="1.9" fill="#c0463e"/>',
 surprise:'<path d="M0 -55 l6.5 13 l14 2 l-10 10 l2.5 14 l-13 -7 l-13 7 l2.5 -14 l-10 -10 l14 -2z" fill="#e0a526" stroke="#b07c10" stroke-width="1.5"/><text x="0" y="-26" text-anchor="middle" font-size="15" font-weight="800" fill="#fff8ea" style="font-family:var(--font)">?</text>'
};

const granite:[string,string,string]=['#a9563f','#8d4430','#bf6c52'];
const statue=(x:number,y:number,k=1,c:[string,string,string]=granite,seated=false)=>{const [g,gd,gl]=c;
 if(seated)return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-13" y="-6" width="26" height="6" fill="#8f8577"/><rect x="-12" y="-30" width="24" height="24" fill="${gd}"/><rect x="-8" y="-50" width="16" height="22" rx="3" fill="${g}"/><path d="M-9 -50 L-7 -62 H7 L9 -50 L9 -42 H-9Z" fill="${gl}"/><circle cy="-55" r="5" fill="${g}"/><rect x="-6" y="-24" width="12" height="18" fill="${g}"/></g>`;
 return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-10" y="-6" width="20" height="6" fill="#8f8577"/><rect x="-6" y="-26" width="5" height="20" fill="${gd}"/><rect x="2" y="-26" width="5" height="20" fill="${g}"/><path d="M-8 -36 H8 L9 -26 H-9Z" fill="${gl}"/><rect x="-8" y="-52" width="16" height="17" rx="3" fill="${g}"/><path d="M-7 -52 L-5 -64 H5 L7 -52 V-46 H-7Z" fill="${gl}"/><circle cy="-57" r="4.5" fill="${g}"/></g>`;};
export const DRAW: Record<ZoneId,(ox:number,c:Ctx)=>string>={
 gate(ox:number,c:Ctx){
  let s=pyramids(ox+4,286,1.25)+facade(ox+250,ZW-250+1,214,178)+palm(ox+34,290,104)+palm(ox+232,290,86);
  /* the entrance plaque: the GEM logo, a welcome, and the visitor's ticket */
  s+=`<rect x="${ox+84}" y="178" width="174" height="108" rx="4" fill="#e6d3ab"/><rect x="${ox+84}" y="178" width="174" height="6" fill="#d2bb8c"/>`;
  s+=`<g transform="translate(${ox+171} 0)"><rect x="-80" y="188" width="160" height="92" rx="7" fill="#fffdf7" stroke="#e0a526" stroke-width="2"/><rect x="-76" y="192" width="152" height="84" rx="5" fill="none" stroke="#ead9b4" stroke-width="1"/>${gemLogo(-40,194)}`
   +`<text class="lb" y="241" style="font-size:8.5px;font-weight:600;fill:#6b6460">${c.lang==='ar'?'أهلاً بيك في':'Welcome to the'}</text><text class="lb" y="254" style="font-size:11.5px;font-weight:800">${c.lang==='ar'?'المتحف المصري الكبير':'Grand Egyptian Museum'}</text></g>`;
  /* the visitor's party, from the ticket: the ticket holder first, then everyone they booked for */
  const CAST=['25-39','40-59','18-24','25-39','60+','40-59','18-24','60+'];
  const n=Math.min(c.a.tickets,8),cx=ox+292,gap=Math.min(30,120/Math.max(1,n-1)),x0=cx-(n-1)*gap/2;
  /* a small board held up over the party's heads with the ticket details */
  const ar=c.lang==='ar',l1=c.a.tickets>1?(ar?`أهلاً يا ${c.a.name} وأصحابك!`:`Hey ${c.a.name} and your friends!`):(ar?`أهلاً يا ${c.a.name}!`:`Hey ${c.a.name}!`),l2=ar?`ميعادكم ${TICKET.dateAr} · ${TICKET.arrival}`:`It's ${TICKET.date} · ${TICKET.arrival}`;
  s+=`<g transform="translate(${cx-22} 0)"><rect x="20.5" y="168" width="3" height="58" fill="#8a6340"/><rect x="-62" y="138" width="124" height="32" rx="5" fill="#3a2a1a" opacity=".2" transform="translate(2 2)"/><rect x="-62" y="138" width="124" height="32" rx="5" fill="#fff8ea" stroke="#e0a526" stroke-width="2"/><rect x="-58" y="142" width="116" height="24" rx="3" fill="none" stroke="#ead9b4"/><text class="lb" y="153"${l1.length>22?' textLength="110" lengthAdjust="spacingAndGlyphs"':''} style="font-size:9px;font-weight:800"${ar?' direction="rtl"':''}>${esc(l1)}</text><text class="lb" y="164" style="font-size:7.5px;font-weight:600;fill:#6b6460"${ar?' direction="rtl"':''}>${esc(l2)}</text></g>`;
  s+=`<ellipse cx="${cx}" cy="306" rx="${Math.max(30,n*gap/2+22)}" ry="9" fill="#e8d4a6" stroke="#c9ad7a" stroke-width="2"/>`;
  s+=Array.from({length:n},(_,k)=>{const band=CAST[k]!,g=AGES.find(o=>o.v===band)!;return `<g class="fig" transform="translate(${x0+k*gap} 308)"><g class="body pop" style="animation-delay:${0.25+k*0.15}s">${look(band,k,92*(g.h??1))}</g></g>`;}).join('');
  if(c.a.tickets>8)s+=lbl(cx,226,`+${c.a.tickets-8}`);
  return s;
 },
 first(ox:number,c:Ctx){
  /* the main entrance: a tall stone portal where the forecourt's daylight meets the warm light of the halls */
  const X=ox;
  let s=`<rect x="${X}" y="36" width="140" height="250" fill="url(#spillg)" pointer-events="none"/><ellipse cx="${X+60}" cy="292" rx="80" ry="9" fill="#ffd27a" opacity=".35"/><ellipse cx="${X-50}" cy="292" rx="60" ry="8" fill="#ffe4a8" opacity=".35"/>`;
  s+=`<rect x="${X-10}" y="-300" width="20" height="400" fill="#cdb88f"/><rect x="${X+10}" y="-300" width="6" height="400" fill="#5a3a1c" opacity=".25"/>`;
  s+=`<rect x="${X-30}" y="96" width="60" height="190" fill="#d9c7a4"/><path d="M${X-30} 96 L${X} 70 L${X+30} 96Z" fill="#e8dabb" stroke="#cdb88f" stroke-width="2"/><rect x="${X-34}" y="94" width="68" height="8" fill="#b99a68"/>`;
  s+=`<rect x="${X-18}" y="110" width="36" height="176" fill="url(#doorg)"/><path d="M${X-18} 110 H${X+18} M${X} 110 V286 M${X-18} 168 H${X+18}" stroke="#5e4c40" stroke-width="2"/><path d="M${X-12} 120 l8 40 M${X+6} 180 l8 40" stroke="#fff" stroke-width="2" opacity=".5"/>`;
  s+=`<g stroke="#cdb88f" stroke-width="1">${[120,145,170,195,220,245,270].map(y=>`<path d="M${X-30} ${y} l12 -12 M${X+18} ${y} l12 -12"/>`).join('')}</g>`;
  /* Ramses II under the skylight, centred where the camera settles */
  const x=ox+180;
  s+=`<rect x="${x-62}" y="-300" width="124" height="336" fill="#f3dfae"/><g stroke="#5e4c40" stroke-width="3">${[-62,-31,0,31,62].map(d=>`<path d="M${x+d} -300 V36"/>`).join('')}</g><rect x="${x-66}" y="30" width="132" height="6" fill="#5e4c40"/>`;
  s+=`<path d="M${x-60} 36 L${x+60} 36 L${x+110} 286 L${x-110} 286Z" fill="url(#beam)" pointer-events="none" opacity=".85"/>`;
  s+=`<rect x="${x-56}" y="264" width="112" height="22" fill="#a89a86"/><rect x="${x-60}" y="258" width="120" height="7" fill="#c4b59d"/><rect x="${x-52}" y="268" width="104" height="12" fill="#9a8c78"/>`;
  s+=`<g fill="#7d705e">${Array.from({length:17},(_,k)=>k%3===0?`<circle cx="${x-48+k*6}" cy="274" r="1.6"/>`:k%3===1?`<rect x="${x-49.5+k*6}" y="271" width="3" height="6"/>`:`<path d="M${x-50+k*6} 277 l2 -6 l2 6z"/>`).join('')}</g>`;
  s+=ramses(x,258,.46,.45);
  s+=`<path d="M${x-74} 287 H${x+74} L${x+68} 297 H${x-68}Z" fill="#9fb2ba" opacity=".75"/><path d="M${x-56} 291 H${x-18} M${x+8} 293 H${x+48} M${x-32} 295 H${x-4}" stroke="#e4eef0" stroke-width="1.2" opacity=".8"/>`;
  /* the two guestbooks, side by side on the floor in front of the plinth: a new book with a gold star, and a stamped book with a return arrow */
  const NEWBOOK='<path d="M0 -40 Q-10 -46 -22 -42 V-16 Q-10 -20 0 -14 Q10 -20 22 -16 V-42 Q10 -46 0 -40Z" fill="#fff8ea" stroke="#8a6340" stroke-width="2"/><path d="M0 -40 V-14" stroke="#8a6340" stroke-width="1.5"/><path d="M-17 -34 h12 M-17 -28 h12 M-17 -22 h9" stroke="#c9b48a" stroke-width="1.5"/><path d="M11 -39 l2.6 5.3 5.8 .8 -4.2 4.1 1 5.8 -5.2 -2.7 -5.2 2.7 1 -5.8 -4.2 -4.1 5.8 -.8z" fill="#e0a526" stroke="#b07c10" stroke-width="1"/><path d="M0 -49 v-6 M-9 -47 l-3 -5 M9 -47 l3 -5" stroke="#e0a526" stroke-width="2.2" stroke-linecap="round"/>';
  const OLDBOOK='<path d="M0 -40 Q-10 -46 -22 -42 V-16 Q-10 -20 0 -14 Q10 -20 22 -16 V-42 Q10 -46 0 -40Z" fill="#fff8ea" stroke="#8a6340" stroke-width="2"/><path d="M0 -40 V-14" stroke="#8a6340" stroke-width="1.5"/><path d="M-17 -34 h12 M-17 -28 h12 M-17 -22 h9" stroke="#c9b48a" stroke-width="1.5"/><path d="M5 -34 h12 M5 -28 h7" stroke="#c9b48a" stroke-width="1.5"/><circle cx="12" cy="-23" r="6" fill="#c0463e"/><circle cx="12" cy="-23" r="3.5" fill="none" stroke="#f6cf6a" stroke-width="1"/><path d="M-9 -48 Q0 -58 9 -48" stroke="#1f4fa0" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M9 -48 l-5.5 -.5 M9 -48 l.5 -5.5" stroke="#1f4fa0" stroke-width="2.5" stroke-linecap="round"/>';
  s+=prop('first','yes',ox+130,330,icard(NEWBOOK,c.lab(Q.first[0]),false,92),'',[92,68]);
  s+=prop('first','no',ox+230,330,icard(OLDBOOK,c.lab(Q.first[1]),false,92),'',[92,68]);
  return s;
 },
 time(ox:number,c:Ctx){
  /* an upright clock on a stone pedestal; drag its hand across the top of the face to pick how long to stay */
  const cx=ox+230,cy=172,R=62,H=50;
  let s=`<circle cx="${ox+336}" cy="66" r="22" fill="#f6cf6a"/><circle cx="${ox+336}" cy="66" r="32" fill="#f6cf6a" opacity=".3"/>`;
  s+=`<path d="M${cx-14} ${cy+R-4} H${cx+14} L${cx+18} 272 H${cx-18}Z" fill="#c9a26a"/><path d="M${cx-6} ${cy+R} V268" stroke="#b08a52" stroke-width="2"/><rect x="${cx-34}" y="272" width="68" height="14" rx="2" fill="#b08a52"/><rect x="${cx-28}" y="266" width="56" height="8" rx="2" fill="#c9a26a"/>`;
  s+=`<g id="dial" style="cursor:grab"><circle cx="${cx}" cy="${cy}" r="${R+9}" fill="#d9a32c"/><circle cx="${cx}" cy="${cy}" r="${R+4}" fill="#8a6340"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff8ea"/><circle cx="${cx}" cy="${cy}" r="${R-10}" fill="none" stroke="#e8d3a5" stroke-width="1.5"/></g>`;
  s+=`<g style="pointer-events:none">${Array.from({length:12},(_,k)=>{const a=k*30*Math.PI/180,r0=k%3?R-7:R-11;return `<path d="M${cx+Math.sin(a)*r0} ${cy-Math.cos(a)*r0} L${cx+Math.sin(a)*(R-3)} ${cy-Math.cos(a)*(R-3)}" stroke="${k%3?'#c9b48a':'#8a6340'}" stroke-width="${k%3?1.5:3}" stroke-linecap="round"/>`;}).join('')}</g>`;
  Q.time.forEach((op,k)=>{const a=(-75+150*(k+.5)/4)*Math.PI/180;s+=`<circle cx="${cx+Math.sin(a)*(R-18)}" cy="${cy-Math.cos(a)*(R-18)}" r="4" fill="#e0a526" style="pointer-events:none"/>${lbl(cx+Math.sin(a)*(R+26),cy-Math.cos(a)*(R+24)+4,c.short(op))}`;});
  s+=`<line id="shadow" data-rx="${H}" data-ry="${H}" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-H}" stroke="#2a2233" stroke-width="5" stroke-linecap="round" style="pointer-events:none"/><circle cx="${cx}" cy="${cy}" r="6" fill="#d9a32c" stroke="#8a6340" stroke-width="2" style="pointer-events:none"/>`;
  s+=`<text id="readout" class="lb" x="${cx}" y="${cy+30}" style="font-size:13px;pointer-events:none">?</text>`;
  return s;
 },
 interests(ox:number,c:Ctx){
  /* the Grand Staircase: wide stone steps lined with statues, ending at a window onto the pyramids */
  const cx=ox+222;let s=`<rect x="${cx-92}" y="50" width="184" height="66" fill="#cfe6f0"/>${pyramids(cx-84,116,.9)}<g stroke="#5c5a66" stroke-width="3">${[0,1,2,3,4,5,6].map(k=>`<path d="M${cx-92+k*30.7} 50 v66"/>`).join('')}</g><rect x="${cx-96}" y="46" width="192" height="6" fill="#5c5a66"/>`;
  const SC:[string,string,string][]=[granite,['#7d7a80','#66636b','#959298'],['#d9c08a','#bfa46e','#e9d3a6']];
  for(let k=0;k<5;k++){const y=292-k*40,w=330-k*46,x=cx-w/2;s+=`<rect x="${x}" y="${y-40}" width="${w}" height="40" fill="${k%2?'#e6d2a6':'#dcc596'}"/><rect x="${x}" y="${y-40}" width="${w}" height="5" fill="#f4e6c4"/><rect x="${x}" y="${y-6}" width="${w}" height="6" fill="#0001"/>`;}
  for(let k=0;k<4;k++){const w=330-k*46,y=252-k*40,c=SC[k%3],sd=k%2===1;s+=statue(cx-w/2+14,y,.62,c,sd)+statue(cx+w/2-14,y,.62,SC[(k+1)%3],!sd);}
  const pos=[[-102,292],[-12,292],[78,292],[-102,220],[-12,220],[78,220],[-102,148],[-12,148],[78,148]];
  /* a neat 3 x 3 wall of picture cards on the steps, each with its name on the card */
  s+=Q.interests.map((op,k)=>prop('interests',op.v,cx+pos[k][0],pos[k][1]-2,icard(ICON[op.v],c.lab(op),op.v==='surprise',84),'',[84,68])).reverse().join('');
  return s;
 },
 wheel(ox:number,c:Ctx){
  let s=`<path d="M${ox+110} 290 L${ox+220} 220 h20 v70z" fill="#c9a26a" stroke="#8a6340" stroke-width="2"/><rect x="${ox+240}" y="150" width="70" height="140" rx="6" fill="#6b6f8a"/><rect x="${ox+248}" y="160" width="26" height="120" fill="#cfd6e6"/><rect x="${ox+276}" y="160" width="26" height="120" fill="#cfd6e6"/><path d="M${ox+275} 138 l-6 8 h12z" fill="#e0a526"/>`;
  s+=prop('wheel','yes',ox+170,258,`<circle r="18" cy="-24" fill="#1f4fa0"/><circle cx="-3" cy="-20" r="8" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="-1" cy="-37" r="3" fill="#fff"/><path d="M-1 -34 v9 h7 l3 7" stroke="#fff" stroke-width="2.5" fill="none"/>`,c.lab(Q.wheel[0]),[50,50]);
  s+=`<g transform="translate(${ox+330} 290)">${[0,1,2,3].map(k=>`<rect x="${-24+k*6}" y="${-(k+1)*14}" width="${48-k*6}" height="14" fill="${k%2?'#e4cc9a':'#d2ad74'}"/>`).join('')}</g>`;
  s+=prop('wheel','no',ox+330,234,`<circle r="18" cy="-24" fill="#fff8ea" stroke="#6b6f8a" stroke-width="3"/><path d="M-9 -24 l6 6 l12 -12" stroke="#1f4a44" stroke-width="4" fill="none" stroke-linecap="round"/>`,c.lab(Q.wheel[1]),[50,50]);
  return s;
 },
 food(ox:number,c:Ctx){
  let s=`<rect x="${ox+90}" y="74" width="250" height="40" rx="6" fill="#3b4058"/><rect x="${ox+94}" y="78" width="242" height="32" rx="4" fill="none" stroke="#e0a526" stroke-width="1.5"/>${platemark(ox+112,94)}${platemark(ox+318,94)}${lbl(ox+215,100,c.lang==='ar'?'وقفة الأكل':'Museum Food Stop','big w')}`;
  s+=`<g transform="translate(${ox+332} 214)">${baker()}</g>`;
  s+=`<rect x="${ox+84}" y="222" width="270" height="68" rx="6" fill="#8a6340"/><rect x="${ox+84}" y="214" width="270" height="10" rx="4" fill="#a87c4f"/>`;
  /* four matching cards along the counter top, one per answer */
  const art:Record<string,string>={
   no:'<circle cy="-32" r="15" fill="#fff8ea" stroke="#c9a26a" stroke-width="2"/><circle cy="-32" r="9" fill="none" stroke="#ead9b4" stroke-width="1.5"/><path d="M-21 -46 v12 M-23 -46 v5 M-19 -46 v5 M-21 -34 v16 M21 -46 q-4 6 0 12 v16" stroke="#8a6340" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-14 -46 L14 -18" stroke="#c0463e" stroke-width="4" stroke-linecap="round"/>',
   before:'<path d="M-20 -26 a20 20 0 0 1 40 0z" fill="#f6cf6a"/><path d="M0 -50 v-5 M-15 -44 l-3 -3 M15 -44 l3 -3 M-21 -32 h-4 M21 -32 h4" stroke="#e0a526" stroke-width="2" stroke-linecap="round"/><ellipse cy="-22" rx="22" ry="6" fill="#fff8ea" stroke="#c9a26a" stroke-width="2"/><ellipse cx="-5" cy="-26" rx="9" ry="4.5" fill="#e0a85a" stroke="#b97a3a"/><circle cx="9" cy="-26" r="4" fill="#c0463e"/>',
   mid:'<ellipse cx="-1" cy="-14" rx="20" ry="3.5" fill="#c9a26a"/><path d="M-13 -40 h22 l-2 18 a9 9 0 0 1 -18 0z" fill="#c4683d" stroke="#8d4f3c" stroke-width="1.5"/><path d="M-13 -36 h22" stroke="#1f4fa0" stroke-width="2.5"/><path d="M9 -36 q8 0 6 7 q-2 5 -7 4" stroke="#8d4f3c" stroke-width="2" fill="none"/><ellipse cx="16" cy="-17" rx="5" ry="3" fill="#8a5530"/><g class="steam" stroke="#b8925c" stroke-width="2" fill="none" stroke-linecap="round"><path d="M-7 -44 q3 -4 0 -8"/><path d="M1 -44 q3 -4 0 -8"/></g>',
   after:'<path d="M4 -56 a12 12 0 1 0 12 16 a9 9 0 0 1 -12 -16z" fill="#3b4058"/><path d="M-12 -52 l1.2 2.6 2.8.4 -2 2 .5 2.8 -2.5 -1.3 -2.5 1.3 .5 -2.8 -2 -2 2.8 -.4z" fill="#e0a526"/><ellipse cy="-20" rx="22" ry="6" fill="#fff8ea" stroke="#c9a26a" stroke-width="2"/><path d="M-10 -23 q10 -12 20 0z" fill="#e0a526"/><path d="M-10 -23 h20" stroke="#b07c10" stroke-width="1.5"/>'};
  s+=Q.food.map((op,k)=>prop('food',op.v,ox+100+k*58,214,icard(art[op.v],c.lab(op),false,56),'',[56,68])).join('');
  return s;
 },
 events(ox:number,c:Ctx){
  let s=`<rect x="${ox+70}" y="120" width="290" height="150" rx="8" fill="#8a6340"/><rect x="${ox+78}" y="128" width="274" height="134" fill="#c79c69"/><rect x="${ox+210}" y="270" width="10" height="20" fill="#8a6340"/>`;
  s+=EVENTS.map((e,k)=>{const cl=c.evClash(e),st=c.a.events[e.id]||{reg:false,plan:false},on=st.plan||st.reg;
   return prop('event',e.id,ox+135+k*80,256,`<rect class="frame" x="-34" y="-116" width="68" height="110" rx="3" fill="${cl?'#f6dcd5':'#fff8ea'}" stroke="${cl?'#c0463e':'#e0a526'}" stroke-width="2"/><circle cy="-116" r="4" fill="#c0463e"/><text class="lb" y="-92" style="font-size:15px">${e.t}</text>${wrapName(c.lang==='ar'?e.sar:e.sen,68).map((l,j,A)=>`<text class="lb" y="${-70+(j-(A.length-1)/2)*12}" style="font-size:10px">${esc(l)}</text>`).join('')}${e.full?`<text class="lb" y="-50" style="fill:#c0463e;font-size:10px">${c.ui('full')}</text>`:''}${on?`<text class="lb" y="-26" style="font-size:16px;fill:#1f4a44">✓</text>`:''}${cl?`<circle cx="28" cy="-110" r="8" fill="#c0463e"/><text class="lb" x="28" y="-106" style="fill:#fff;stroke:none;font-size:11px">!</text>`:''}`,'',[70,120]);}).join('');
  return s;
 },
 pocket(ox:number,c:Ctx){
  /* the information counter where pocket companions are handed out */
  let s=`<rect x="${ox+90}" y="74" width="250" height="40" rx="6" fill="#3b4058"/>${lbl(ox+215,100,c.lang==='ar'?'جهاز المرشد':'Guide device','big w')}`;
  s+=`<rect x="${ox+120}" y="232" width="230" height="58" rx="6" fill="#8a6340"/><rect x="${ox+120}" y="224" width="230" height="10" rx="4" fill="#a87c4f"/>`;
  const DEV='<path d="M-6 -54 q6 -8 12 0" stroke="#c0463e" stroke-width="2.5" fill="none"/><rect x="-13" y="-52" width="26" height="38" rx="6" fill="#3b4058"/><rect x="-10" y="-48" width="20" height="20" rx="2" fill="#f3e2b8"/><path d="M-7 -32 q4 -8 8 -4 t6 -8" stroke="#1f4fa0" stroke-width="1.8" fill="none" stroke-dasharray="2 1.5"/><circle cx="7" cy="-45" r="2.2" fill="#c0463e"/><circle cx="-5" cy="-21" r="3" fill="#e0a526"/><circle cx="5" cy="-21" r="3" fill="#e0a526"/>';
  const PHONE='<rect x="-11" y="-54" width="22" height="40" rx="4" fill="#2a2233"/><rect x="-9" y="-50" width="18" height="30" rx="1.5" fill="#fff8ea"/><path d="M-5 -30 l5 -12 l5 12z" fill="#e07b39"/><path d="M-6 -26 h12" stroke="#3b4058" stroke-width="1.5"/><circle cy="-17" r="1.5" fill="#fff8ea"/>';
  s+=prop('pocket','yes',ox+165,230,icard(DEV,c.lab(Q.pocket[0]),false,84),'',[84,68]);
  s+=prop('pocket','no',ox+265,230,icard(PHONE,c.lab(Q.pocket[1]),false,84),'',[84,68]);
  return s;
 },
 desk(ox:number,c:Ctx){
  let s=`<rect x="${ox+120}" y="226" width="220" height="64" rx="6" fill="#8a6340"/><rect x="${ox+140}" y="210" width="130" height="18" rx="3" fill="#ead9a8"/><circle cx="${ox+140}" cy="219" r="9" fill="#d9c08a"/><circle cx="${ox+270}" cy="219" r="9" fill="#d9c08a"/>`;
  const rows=REQ.map((id,k)=>`<text x="${ox+152+k*19}" y="223" font-size="11" text-anchor="middle" fill="${c.isDone(id)?'#2a2233':'#c9b48a'}">${Z[ZI[id]].ic}</text>`).join('');
  s+=rows+`<rect x="${ox+290}" y="204" width="30" height="20" rx="3" fill="#fff8ea" stroke="#3b4058"/><circle cx="${ox+299}" cy="214" r="4" fill="#c0463e"/><circle cx="${ox+311}" cy="214" r="4" fill="#2a2233"/>`;
  s+=`<circle id="seal" cx="${ox+205}" cy="219" r="10" fill="#c0463e" opacity="${c.built?1:0}"/>`;
  return s;
 }
};

/* Ramses II as he stands in the Grand Hall: double crown, striped nemes, false beard, fists at his sides holding rolled cloths, pleated kilt with a cartouche buckle, left leg forward.
   Drawn in a 335 x 560 frame (feet at y 562), lit from the left, and scaled (kx wide, k tall) so the feet sit at (x,y). */
function ramses(x:number,y:number,kx:number,k:number){
 const g='url(#rmg)',gd='#b9a68a',gl='#eee3cf',ln='#9c8a70',sh='#7d6c55';
 let s=`<defs><linearGradient id="rmg" gradientUnits="userSpaceOnUse" x1="96" y1="0" x2="238" y2="0"><stop offset="0" stop-color="#efe5d2"/><stop offset=".5" stop-color="#ddd0b8"/><stop offset="1" stop-color="#b8a487"/></linearGradient></defs>`;
 s+=`<g transform="translate(${(x-167*kx).toFixed(1)} ${(y-562*k).toFixed(1)}) scale(${kx} ${k})" stroke-linejoin="round">`;
 s+=`<path d="M104 552 H230 L234 562 H100Z" fill="${gd}"/><path d="M104 552 H230" stroke="${ln}" stroke-width="2"/>`;
 /* back pillar with a column of carved signs */
 s+=`<rect x="152" y="300" width="30" height="244" fill="${gd}"/><g fill="${sh}" opacity=".6">${[392,414,436,458,480,502,524].map((t,i)=>i%2?`<circle cx="167" cy="${t}" r="4"/>`:`<rect x="162" y="${t-5}" width="10" height="10"/>`).join('')}</g>`;
 /* legs: left leg striding forward */
 s+=`<path d="M128 372 H160 L158 430 Q162 448 157 462 L155 540 H133 L131 462 Q126 448 130 430Z" fill="${g}"/>`;
 s+=`<path d="M174 372 H206 L206 430 Q210 448 205 464 L204 544 H178 L177 464 Q172 448 176 430Z" fill="${g}"/><path d="M196 380 L198 540" stroke="${sh}" stroke-width="6" opacity=".18"/>`;
 s+=`<path d="M134 438 Q144 450 154 438 M180 440 Q190 452 200 440" stroke="${ln}" stroke-width="2.2" fill="none"/><path d="M137 480 Q143 500 140 530 M182 484 Q188 504 185 534" stroke="${ln}" stroke-width="1.4" fill="none" opacity=".7"/>`;
 s+=`<path d="M127 538 H162 Q166 546 164 553 H123 Q121 544 127 538Z" fill="${gl}"/><path d="M174 542 H210 Q216 550 214 557 H170 Q168 548 174 542Z" fill="${gd}"/>`;
 s+=`<g stroke="${ln}" stroke-width="1.6">${[131,138,145,152,158].map(t=>`<path d="M${t} 546 v7"/>`).join('')}${[178,185,192,199,206].map(t=>`<path d="M${t} 550 v7"/>`).join('')}</g>`;
 /* pleated kilt with the central apron */
 s+=`<path d="M126 290 H208 L216 380 H118Z" fill="${g}"/><g stroke="${ln}" stroke-width="1.2" opacity=".85">${[124,130,136,142,148,186,192,198,204,210].map(t=>`<path d="M${t+(t<167?3:-3)} 294 L${t+(t<167?-4:4)} 378"/>`).join('')}</g>`;
 s+=`<path d="M151 294 H183 L188 384 H146Z" fill="${gl}" stroke="${ln}" stroke-width="1"/><g stroke="${ln}" stroke-width="1" opacity=".7">${[302,312,322,332,342,352,362,372].map(t=>`<path d="M150 ${t} H184"/>`).join('')}</g><path d="M146 384 H188" stroke="${sh}" stroke-width="2"/>`;
 /* torso: broad shoulders, chest, ribs and navel */
 s+=`<path d="M96 198 Q100 178 124 176 H210 Q234 178 238 198 L222 282 L206 290 H128 L112 282Z" fill="${g}"/>`;
 s+=`<path d="M128 226 Q147 242 165 230 M169 230 Q187 242 206 226 M167 236 V278 M148 256 Q167 262 186 256 M150 266 Q167 272 184 266" stroke="${ln}" stroke-width="1.8" fill="none"/><circle cx="167" cy="272" r="2.2" fill="${ln}"/><path d="M134 196 Q150 204 160 198 M174 198 Q184 204 200 196" stroke="${ln}" stroke-width="1.4" fill="none" opacity=".8"/>`;
 /* belt with a zigzag band and the cartouche buckle */
 s+=`<rect x="124" y="280" width="86" height="13" rx="2" fill="${gd}"/><path d="M126 286 ${Array.from({length:14},(_,i)=>`l3 ${i%2?3:-3} l3 ${i%2?-3:3}`).join(' ')}" stroke="${ln}" stroke-width="1" fill="none"/><rect x="154" y="278" width="26" height="17" rx="8.5" fill="${gl}" stroke="${ln}" stroke-width="1.3"/><path d="M160 283 h4 M166 283 h8 M160 289 h14" stroke="${ln}" stroke-width="1.3"/>`;
 /* arms straight down: cartouches on the upper arms, bracelets, fists holding rolled cloths */
 for(const [a,b] of [[90,116],[218,244]] as [number,number][]){
  s+=`<path d="M${a+5} 194 Q${a-4} 262 ${a+2} 330 L${b} 330 Q${b+5} 262 ${b-2} 198Z" fill="${g}"/><path d="M${(a+b)/2} 232 Q${(a+b)/2+3} 250 ${(a+b)/2} 270" stroke="${ln}" stroke-width="1.3" fill="none" opacity=".6"/>`;
  s+=`<rect x="${(a+b)/2-6}" y="198" width="12" height="20" rx="6" fill="none" stroke="${ln}" stroke-width="1.6"/><path d="M${(a+b)/2-3} 204 h6 M${(a+b)/2-3} 210 h6" stroke="${ln}" stroke-width="1.2"/>`;
  s+=`<rect x="${a+1}" y="310" width="${b-a}" height="7" rx="2" fill="${gd}"/><rect x="${a-2}" y="326" width="${b-a+5}" height="32" rx="11" fill="${g}"/><path d="M${a+2} 336 h${b-a-3} M${a+2} 343 h${b-a-3} M${a+2} 350 h${b-a-3}" stroke="${ln}" stroke-width="1.1" opacity=".7"/><rect x="${a+5}" y="354" width="${b-a-6}" height="11" rx="3" fill="${gd}"/>`;
 }
 /* nemes headcloth with stripes, the lappets falling over the chest */
 s+=`<path d="M124 102 L210 102 L216 160 L224 204 L196 208 L192 156 H142 L138 208 L110 204 L118 160Z" fill="${gl}"/><path d="M192 156 L196 208 L224 204 L216 160 L210 102 L200 102Z" fill="${sh}" opacity=".15"/>`;
 s+=`<g stroke="${ln}" stroke-width="1.4">${[112,121,130,139,148,157,166,175,184,193].map(t=>`<path d="M116 ${t+(t>150?6:0)} H136 M198 ${t+(t>150?6:0)} H218"/>`).join('')}</g>`;
 s+=`<path d="M140 156 L136 208 L152 214 L154 166Z" fill="${gd}"/><path d="M194 156 L198 208 L182 214 L180 166Z" fill="${gd}"/><g stroke="${ln}" stroke-width="1.2">${[168,176,184,192,200].map(t=>`<path d="M139 ${t} h14 M181 ${t} h14"/>`).join('')}</g>`;
 /* face: ears, brows, almond eyes with cosmetic lines, nose, lips, false beard, cobra on the brow */
 s+=`<ellipse cx="140" cy="146" rx="5" ry="9" fill="${gd}"/><ellipse cx="194" cy="146" rx="5" ry="9" fill="${gd}"/><path d="M139 141 q2 5 0 10 M195 141 q-2 5 0 10" stroke="${ln}" stroke-width="1.2" fill="none"/>`;
 s+=`<path d="M146 118 H188 L190 150 Q188 176 167 180 Q146 176 144 150Z" fill="${g}"/><path d="M178 122 L188 118 L190 150 Q188 172 176 178Z" fill="${sh}" opacity=".12"/>`;
 s+=`<path d="M151 133 Q158 128 165 133 M169 133 Q176 128 183 133" stroke="${ln}" stroke-width="2.2" fill="none"/>`;
 s+=`<g class="eye"><path d="M152 140 Q158 136 164 140 Q158 143 152 140Z" fill="#3a1f14"/></g><g class="eye"><path d="M170 140 Q176 136 182 140 Q176 143 170 140Z" fill="#3a1f14"/></g><path d="M150 140 h-3 M184 140 h3" stroke="#3a1f14" stroke-width="1.5"/>`;
 s+=`<path d="M164 142 L162 158 Q167 161 172 158 L170 142" stroke="${ln}" stroke-width="1.6" fill="none"/><path d="M159 167 Q163 165 167 166 Q171 165 175 167 Q167 172 159 167Z" fill="${gd}"/>`;
 s+=`<path d="M160 176 H174 L172 208 Q167 212 162 208Z" fill="${gd}"/><g stroke="${ln}" stroke-width="1">${[182,188,194,200,206].map(t=>`<path d="M161 ${t} h12"/>`).join('')}</g>`;
 s+=`<path d="M163 118 Q159 104 167 100 Q175 104 171 118Z" fill="#e0a526"/><path d="M165 106 Q167 103 169 106" stroke="#a77a17" stroke-width="1" fill="none"/>`;
 /* the double crown */
 s+=`<path d="M126 104 L130 68 H204 L208 104Z" fill="${gd}"/><path d="M126 104 L124 26 L140 34 L142 68 L130 68Z" fill="${gd}"/><path d="M128 98 H206 M129 90 H205" stroke="${ln}" stroke-width="1.5"/>`;
 s+=`<path d="M146 68 Q142 32 156 16 Q167 6 178 16 Q192 32 188 68Z" fill="${g}"/><circle cx="167" cy="10" r="7.5" fill="${gl}"/><path d="M152 46 Q167 40 182 46 M150 58 Q167 52 184 58" stroke="${ln}" stroke-width="1.4" fill="none"/>`;
 return s+'</g>';
}
/* the Grand Egyptian Museum logo: the orange pyramid-shard with the Arabic name, a divider, and the English name; drawn at (x,y) about 80 x 36 */
const gemLogo=(x:number,y:number)=>`<g transform="translate(${x} ${y})"><g transform="scale(.15) translate(-157 -52)"><path d="M268 52 L392 190 L178 290 L157 222Z" fill="#e8731c"/><g fill="#fff" font-size="34" font-weight="700" text-anchor="middle" style="font-family:var(--font)" direction="rtl"><text x="262" y="122">المتحف</text><text x="256" y="160">المصري</text><text x="250" y="198">الكبير</text></g></g><path d="M39 14 V36" stroke="#6b6460" stroke-width=".8"/><g fill="#6b6460" font-size="7" font-weight="700" letter-spacing=".4" style="font-family:var(--font)"><text x="43" y="20">GRAND</text><text x="43" y="27.5">EGYPTIAN</text><text x="43" y="35">MUSEUM</text></g></g>`;
/* the food stop's sign mark: a plate with a fork and knife */
const platemark=(x:number,y:number)=>`<g transform="translate(${x} ${y})"><circle r="9" fill="#fff8ea"/><circle r="5.5" fill="none" stroke="#e0a526" stroke-width="1.5"/><path d="M-13 -8 v16 M-15 -8 v5 M-11 -8 v5 M13 -8 q4 6 0 9 v7" stroke="#fff8ea" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
/* the food stop's host: a baker drawn in the same flat Egyptian style as Bastet, offering a tray of fresh bread across the counter */
function baker(){
 return `<g class="host">
  <path d="M-17 12 L-19 -56 Q0 -66 19 -56 L17 12Z" fill="#b9774a"/>
  <path d="M-18 -40 Q0 -46 18 -40 L17 12 L-17 12Z" fill="#fff" stroke="#ddd2b8" stroke-width="1.5"/>
  <rect x="-18" y="-14" width="36" height="6" fill="#c0402e"/>
  <path d="M19 -54 L26 -30 L18 -16" stroke="#b9774a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 -36 h7" stroke="#d9a32c" stroke-width="3"/>
  <g transform="translate(13 -20)"><path d="M-6 -8 h12 l-2 10 h-8z" fill="#c4683d" stroke="#8d4f3c" stroke-width="1"/><path d="M-6 -8 h12" stroke="#2350a0" stroke-width="2"/><g class="steam" stroke="#fff8ea" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"><path d="M-2 -12 q3 -4 0 -8"/><path d="M3 -12 q3 -4 0 -8"/></g></g>
  <rect x="-5" y="-72" width="10" height="12" fill="#a8693f"/>
  <path d="M-21 -58 Q0 -42 21 -58" stroke="#2350a0" stroke-width="4" fill="none"/>
  <path d="M-20 -53 Q0 -37 20 -53" stroke="#c0402e" stroke-width="3" fill="none"/>
  <path d="M-19 -48 Q0 -32 19 -48" stroke="#d9a32c" stroke-width="3" fill="none"/>
  <circle cy="-86" r="14" fill="#b9774a"/>
  <path d="M-13 -86 l-5 4 l5 2" fill="#b9774a"/>
  <path d="M-2 -100 Q16 -104 18 -86 L19 -64 Q12 -60 6 -64 L6 -82 Q4 -94 -12 -94 Q-10 -100 -2 -100Z" fill="#22212b"/>
  <path d="M-13 -95 Q4 -104 17 -94" stroke="#2350a0" stroke-width="3" fill="none"/>
  <circle cx="7" cy="-76" r="2.5" fill="none" stroke="#d9a32c" stroke-width="1.5"/>
  <g class="eye"><path d="M-10 -88 Q-6 -91 -2 -88 Q-6 -86 -10 -88Z" fill="#22212b"/></g>
  <path d="M-2 -88 L4 -89" stroke="#22212b" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M-11 -93 Q-6 -95 -1 -93" stroke="#22212b" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M-12 -78 Q-9 -75 -6 -77" stroke="#7a3328" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M-15 -54 L-30 -60 L-40 -72" stroke="#b9774a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-27 -63 l6 -3" stroke="#d9a32c" stroke-width="3"/>
  <g transform="translate(-44 -76)"><ellipse rx="22" ry="5" fill="#8a6340"/><ellipse cy="-1.5" rx="20" ry="3.5" fill="#a87c4f"/>
   <g fill="#e0a85a" stroke="#b97a3a" stroke-width="1"><ellipse cx="-11" cy="-6" rx="8" ry="4.5"/><ellipse cx="7" cy="-6" rx="8" ry="4.5"/><ellipse cx="-2" cy="-11" rx="8" ry="4.5"/></g>
   <g fill="#b97a3a"><circle cx="-13" cy="-7" r=".9"/><circle cx="-9" cy="-6" r=".9"/><circle cx="5" cy="-7" r=".9"/><circle cx="9" cy="-6" r=".9"/><circle cx="-4" cy="-12" r=".9"/><circle cx="0" cy="-11" r=".9"/></g></g>
 </g>`;
}

/* characters */
export function bastet(){
 /* the guide: cat-headed figure from the person's own design (sun disk, lapis wig, broad collar, sistrum, ankh), drawn in its 452x587 coordinates */
 return `<g id="bastet"><g class="bob">
  <ellipse cy="2" rx="20" ry="4" fill="#0002"/>
  <g transform="scale(.25) translate(-236 -556)">
   <circle cx="222" cy="76" r="48" fill="#c84b2f" stroke="#d9a32c" stroke-width="7"/>
   <path d="M194 140 Q174 178 180 222 L208 224 L210 150Z" fill="#2350a0"/>
   <path d="M193 258 L270 258 L283 532 L184 532Z" fill="#fff" stroke="#ddd2b8" stroke-width="4"/>
   <rect x="188" y="303" width="88" height="14" fill="#c0402e"/>
   <path d="M224 317 L222 424 M241 317 L244 424" stroke="#c0402e" stroke-width="7"/>
   <rect x="190" y="511" width="86" height="10" fill="#2350a0"/>
   <path d="M190 532 L280 532 L306 556 L190 556Z" fill="#e3a33c"/>
   <path d="M193 248 L189 356" stroke="#e3a33c" stroke-width="18" stroke-linecap="round"/>
   <path d="M182 340 h16" stroke="#2350a0" stroke-width="5"/>
   <g stroke="#2350a0" stroke-width="7" fill="none" stroke-linecap="round"><ellipse cx="190" cy="384" rx="9" ry="13"/><path d="M175 404 h30 M190 398 v48"/></g>
   <rect x="208" y="176" width="38" height="44" fill="#e3a33c"/>
   <path d="M180 222 Q232 258 282 222" stroke="#2350a0" stroke-width="11" fill="none"/>
   <path d="M184 236 Q232 268 279 236" stroke="#c0402e" stroke-width="8" fill="none"/>
   <path d="M188 249 Q232 279 275 249" stroke="#d9a32c" stroke-width="8" fill="none"/>
   <g class="armR">
    <path d="M268 248 L302 282 L328 240" stroke="#e3a33c" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M290 276 h16" stroke="#2350a0" stroke-width="5"/>
    <path d="M330 248 V172" stroke="#d9a32c" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="330" cy="140" rx="17" ry="28" fill="none" stroke="#d9a32c" stroke-width="7"/>
    <path d="M315 132 h30 M315 148 h30" stroke="#d9a32c" stroke-width="5"/>
    <!-- the guiding light she carries: a soft glow around the sistrum with a bright core -->
    <g class="lamp" style="pointer-events:none"><circle cx="330" cy="140" r="110" fill="url(#lightg)"/><circle cx="330" cy="140" r="15" fill="#fffbe6"/><circle cx="330" cy="140" r="8" fill="#fff"/></g>
   </g>
   <path d="M198 132 L206 92 L224 122 L237 90 L247 126 Q268 138 291 160 Q284 171 258 173 L222 186 Q198 178 194 152Z" fill="#22212b"/>
   <g class="eye"><path d="M246 150 Q257 143 268 149 Q257 156 246 150Z" fill="#f2c230"/></g>
   <path d="M266 148 L280 147" stroke="#2350a0" stroke-width="3"/>
   <g class="brow"><path d="M248 140 Q258 136 268 140" stroke="#3a394a" stroke-width="3" fill="none"/></g>
   <path id="nMs" d="M272 168 Q280 171 288 166" stroke="#3a394a" stroke-width="3" fill="none" stroke-linecap="round"/>
   <ellipse id="nMo" cx="281" cy="169" rx="7" ry="5" fill="#c84b2f"/>
  </g>
 </g>
 <g id="emote" class="off" transform="translate(0 -146)"><path d="M-15 -26 h30 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-11 l-4 6 l-4 -6 h-11 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6z" fill="#fff8ea" stroke="#3b4058" stroke-width="2"/><text id="emoteT" class="lb" y="-8" style="font-size:15px;stroke:none">!</text></g>
 <rect x="-24" y="-136" width="60" height="140" fill="transparent"/></g>`;
}
