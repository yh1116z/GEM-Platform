/* The on-device route. Used when the museum journey planner can't be reached, and for the papyrus profile. */
import { EVENTS, Q } from '../data/survey';
import { TICKET } from '../data/ticket';
import type { Answers, EventInfo, Lang, Txt } from '../types';

const T=(en:string,ar:string):Txt=>({en,ar});
export const total=(a:Answers)=>Object.values(a.ages).reduce((x,y)=>x+y,0)||a.tickets;
export const kidsU12=(a:Answers)=>a.party==='group'&&((a.ages.u6||0)+(a.ages['6-12']||0))>0;
export interface Stop { k?:string; en:string; ar:string; sen:string; sar:string; d?:number; pri?:number; time?:string; cls?:string }
export interface LocalPlan { galleries:string[]; route:Stop[]; stepFree:boolean; kids:boolean }

export const mins=(hm:string)=>{const [h,m]=(hm||'10:00').split(':').map(Number);return (h||0)*60+(m||0);};
export const hm=(m:number)=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(Math.round(m%60)).padStart(2,'0')}`;
const budget=(a:Answers)=>(Q.time.find(x=>x.v===a.time)??Q.time[1]!).m??165;
const visitStart=(a:Answers)=>mins(a.arrival)+(a.food==='before'?50:0);
export const breakAt=(a:Answers)=>visitStart(a)+Math.round(budget(a)/2);
export function evClash(a:Answers,e:EventInfo){if(a.food!=='mid')return false;const b=breakAt(a),s=mins(e.t);return s<b+25&&s+e.d>b;}
export function evOutside(a:Answers,e:EventInfo){const s=mins(e.t),st=visitStart(a),en=st+budget(a)+(a.food==='after'?50:0);return s<mins(a.arrival)||s+e.d>en;}
export const GAL: Record<string,Record<string,string>>={S:{old:'01',middle:'06',new:'07',late:'12'},K:{old:'02',middle:'05',new:'08',late:'11'},B:{old:'03',middle:'04',new:'09',late:'10'}};
export const ROWS=['late','new','middle','old'],ROWORDER=['new','middle','old','late'];
export function plan(a:Answers):LocalPlan{
 const I=a.interests,has=(x:string)=>I.includes(x)||I.includes('surprise');
 const tm=Q.time.find(x=>x.v===a.time)??Q.time[1]!,tmRows=tm.rows??2,tmM=tm.m??165,first=a.first!=='no',step=a.wheel==='yes',kids=kidsU12(a)||has('kids');
 const cols:('S'|'K'|'B')[]=[];if(has('daily')||has('writing')||has('art'))cols.push('S');if(has('pharaohs'))cols.push('K');if(has('mummies'))cols.push('B');
 const rows=ROWORDER.slice(0,tmRows);
 /* priority follows the order the visitor tapped the cards; surprise ranks everything equally */
 const idx=(...xs:string[])=>Math.min(...xs.map(x=>I.indexOf(x)>=0?I.indexOf(x):(I.includes('surprise')?2:99)));
 const colPri:Record<string,number>={S:idx('daily','writing','art'),K:idx('pharaohs'),B:idx('mummies')};
 const S2:Stop[]=[],add=(k:string,en:string,ar:string,sen:string,sar:string,d:number,pri:number)=>S2.push({k,en,ar,sen,sar,d,pri});
 if(first)add('hall','Grand Hall and Ramses II','البهو العظيم ورمسيس التاني','Your big welcome','الترحيب الكبير',10,-1);
 if(first||has('pharaohs'))add('stairs',step?'Grand Staircase, step-free alongside':'Grand Staircase',step?'الدرج العظيم من المسار الجانبي':'الدرج العظيم',step?'Elevator to the top':'Kings and gods all the way up',step?'أسانسير لفوق':'ملوك وآلهة على طول الطلعة',20,first?-1:idx('pharaohs'));
 const colName:Record<string,Txt>={S:T('Society','المجتمع'),K:T('Kingship','الملكية'),B:T('Beliefs and afterlife','المعتقدات والعالم الآخر')};
 cols.forEach(c=>add('gal'+c,`Main galleries: ${colName[c]!.en}`,`القاعات الرئيسية: ${colName[c]!.ar}`,`Galleries ${rows.map(r=>GAL[c]![r]).join(', ')}`,`القاعات ${rows.map(r=>GAL[c]![r]).join('، ')}`,10+tmRows*10,colPri[c]));
 if(has('tut')||has('art'))add('tut','Tutankhamun Galleries','قاعات توت عنخ آمون',has('art')?'Gold, jewelry and the famous mask':'The full tomb collection',has('art')?'الدهب والمجوهرات والقناع الشهير':'مجموعة المقبرة كاملة',40,idx('tut','art'));
 if(has('boat'))add('boat',"Khufu's Boat Museum",'متحف مركب خوفو','About 4,500 years old','عمرها حوالي ٤٥٠٠ سنة',25,idx('boat'));
 if(kids)add('kids',"Children's Museum",'متحف الطفل',kidsU12(a)&&!I.includes('kids')?'Added for your young explorers':'Hands-on play',kidsU12(a)&&!I.includes('kids')?'اتضاف عشان الصغيرين':'لعب وتجارب',30,I.includes('kids')?idx('kids'):.5);
 if(!S2.some(x=>x.k==='tut'||(x.k??'').startsWith('gal')||x.k==='boat'))add('tut','Tutankhamun Galleries','قاعات توت عنخ آمون','A must on any visit','لازم في أي زيارة',40,0);
 /* trim to fit the time */
 let room=tmM-15-(a.food==='mid'?25:0);
 const keep:Stop[]=[];for(const s of [...S2].sort((x,y)=>(x.pri??0)-(y.pri??0))){const d=s.d??0;if(room-d-5>=0||keep.length<2){keep.push(s);room-=d+5;}}
 const stops=S2.filter(s=>keep.includes(s));
 const galleries=stops.filter(s=>(s.k??'').startsWith('gal')).flatMap(s=>rows.map(r=>GAL[(s.k??'galS')[3]!]![r]!)).sort();
 const R:Stop[]=[];let tt=mins(a.arrival);const put=(x:Stop,cls='')=>{R.push({...x,time:hm(tt),cls});tt+=(x.d||0)+5;};
 put({en:'Arrive at the main entrance',ar:'الوصول للمدخل الرئيسي',sen:'Your ticket time',sar:'ميعاد تذكرتك',d:0});tt-=5;
 if(a.food==='before')put({en:'Meal before the visit',ar:'أكل قبل الزيارة',sen:'Museum restaurants',sar:'مطاعم المتحف',d:45});
 const evs=EVENTS.filter(e=>a.events[e.id]?.plan).sort((x,y)=>mins(x.t)-mins(y.t));let lastEv:EventInfo|null=null;
 const evRow=(e:EventInfo):Stop=>({en:e.en,ar:e.ar,sen:`${e.pen}${a.events[e.id]?.reg?(e.full?' · waitlist':' · registered'):''}`,sar:`${e.par}${a.events[e.id]?.reg?(e.full?' · قائمة انتظار':' · متسجل'):''}`,time:e.t,cls:'ev2'});
 /* fixed-time events go in before any stop they would overlap */
 const flush=(d:number)=>{lastEv=null;while(evs.length&&mins(evs[0]!.t)<tt+d){const e=evs.shift()!;R.push(evRow(e));tt=Math.max(tt,mins(e.t)+e.d+5);lastEv=e;}};
 const cafe=()=>{flush(25);put({en:'Café break',ar:'بريك في الكافيه',sen:lastEv?`Right after the ${(lastEv as EventInfo).en}`:'Rest your feet',sar:lastEv?`بعد ${(lastEv as EventInfo).ar} على طول`:'ريّح رجليك',d:25});};
 const half=Math.ceil(stops.length/2);
 stops.forEach((s,k)=>{
  if(k===half&&a.food==='mid')cafe();
  flush(s.d??0);put(s);
  if(s.k==='stairs'){flush(10);put({en:'Photo spot: pyramids view',ar:'مكان تصوير: منظر الأهرامات',sen:'At the top of the staircase',sar:'فوق الدرج',d:10});}
 });
 if(a.food==='mid'&&stops.length<2)cafe();
 if(!stops.some(s=>s.k==='stairs')){flush(10);put({en:'Photo spot: pyramids view',ar:'مكان تصوير: منظر الأهرامات',sen:'Added for everyone',sar:'متضاف للكل',d:10});}
 flush(15);put({en:'Gift shop',ar:'محل الهدايا',sen:'On the way out',sar:'في طريق الخروج',d:15});
 if(a.food==='after'){flush(45);put({en:'Meal after the visit',ar:'أكل بعد الزيارة',sen:'Museum restaurants',sar:'مطاعم المتحف',d:45});}
 flush(1e4);
 return {galleries,route:R,stepFree:step,kids};
}
export function profile(a:Answers,lang:Lang,p:LocalPlan){
 return {ticket:{name:a.name,date:TICKET.isoDate,arrival:a.arrival,tickets:a.tickets},formLanguage:lang,
  party:{type:a.party,ages:a.party==='solo'?(a.self?{[a.self]:1}:{}):a.ages,total:a.party==='solo'?1:total(a)},
  firstVisit:a.first==='yes',time:a.time,interests:a.interests,wheelchair:a.wheel==='yes',food:a.food,pocketCompanion:a.pocket==='yes',
  events:Object.entries(a.events).filter(([,v])=>v.reg||v.plan).map(([k,v])=>({id:k,register:v.reg,inPlan:v.plan})),
  derived:{stepFreeRoute:p.stepFree,kidFriendlyStops:kidsU12(a),skipIntroStops:a.first==='no',photoSpots:true,giftShopAtEnd:true,suggestedGalleries:p.galleries},
  consent:a.consent};
}
