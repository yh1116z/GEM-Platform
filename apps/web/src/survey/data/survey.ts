import type { EventInfo, Opt, QuestionId, Txt, TxtFn, ZoneId } from '../types';

const o=(v:string,en:string,ar:string,x:Partial<Opt>={}):Opt=>({v,en,ar,...x});
const T=(en:string,ar:string):Txt=>({en,ar});
const F=<A,>(en:(x:A)=>string,ar:(x:A)=>string):TxtFn<A>=>({en,ar});

export const AGES: Opt[]=[o('u6','Under 6','أقل من ٦',{h:.5}),o('6-12','6 to 12','٦ لـ ١٢',{h:.68}),o('13-17','13 to 17','١٣ لـ ١٧',{h:.86}),o('18-24','18 to 24','١٨ لـ ٢٤',{h:.97}),o('25-39','25 to 39','٢٥ لـ ٣٩',{h:1}),o('40-59','40 to 59','٤٠ لـ ٥٩',{h:.98}),o('60+','60 and over','٦٠ وأكبر',{h:.93})];
export const Q: Record<QuestionId, Opt[]>={
 first:[o('yes','Yes','أيوه'),o('no',"No, I've been before",'لأ، جيت قبل كده')],
 time:[o('quick','Under 2 hours','أقل من ساعتين',{s:'<2h',sa:'<٢س',m:120,rows:1}),
  o('balanced','2 to 3 hours','من ساعتين لـ ٣',{s:'2–3h',sa:'٢–٣س',m:165,rows:2}),
  o('slow','3 to 5 hours','من ٣ لـ ٥ ساعات',{s:'3–5h',sa:'٣–٥س',m:240,rows:3}),
  o('day','All day','اليوم كله',{s:'Day',sa:'اليوم',m:420,rows:4})],
 interests:[o('tut',"Tutankhamun's treasures",'كنوز توت عنخ آمون',{s:'Tut',sa:'توت'}),o('pharaohs','Pharaohs and the Grand Staircase','الفراعنة والدرج العظيم',{s:'Pharaohs',sa:'الفراعنة'}),o('boat',"Khufu's solar boat",'مركب خوفو الشمسية',{s:'Solar boat',sa:'المركب'}),
  o('mummies','Mummies and the afterlife','المومياوات والعالم الآخر',{s:'Afterlife',sa:'العالم الآخر'}),o('daily','Daily life in ancient Egypt','الحياة اليومية',{s:'Daily life',sa:'حياة يومية'}),o('writing','Hieroglyphs and writing','الهيروغليفي والكتابة',{s:'Hieroglyphs',sa:'هيروغليفي'}),
  o('art','Art and jewelry','الفن والمجوهرات',{s:'Jewelry',sa:'مجوهرات'}),o('kids',"Children's Museum",'متحف الطفل',{s:'Kids',sa:'الأطفال'}),o('surprise',"Can't decide",'مش عارف أختار',{s:"Can't decide",sa:'مش عارف'})],
 wheel:[o('yes','Yes','أيوه'),o('no','No','لأ')],
 food:[o('no','No food stop','مفيش أكل',{s:'No',sa:'لأ'}),o('before','Before the visit','قبل الزيارة',{s:'Before',sa:'قبل'}),o('mid','Mid-visit break','بريك في النص',{s:'Mid-visit',sa:'في النص'}),o('after','After the visit','بعد الزيارة',{s:'After',sa:'بعد'})],
 pocket:[o('yes','Yes, lend me one','أيوه، عايز جهاز'),o('no',"No, I'll use my phone",'لأ، هستخدم موبايلي')]
};
/* sample events for the ticket date; in production these come from the GEM calendar */
export const EVENTS: EventInfo[]=[
 {id:'eternalsun',t:'13:00',d:45,en:'Eternal Sun: An Immersive Light Experience',ar:'الشمس الأبدية: تجربة ضوئية غامرة',sen:'Eternal Sun',sar:'الشمس الأبدية',pen:'Grand Hall',par:'البهو العظيم'},
 {id:'gemnights',t:'18:30',d:120,en:'GEM Nights',ar:'ليالي المتحف المصري الكبير',sen:'GEM Nights',sar:'ليالي المتحف',pen:'Museum Plaza',par:'ساحة المتحف'},
 {id:'ummkulthum',t:'20:00',d:90,en:'Umm Kulthum concert',ar:'حفلة أم كلثوم',sen:'Umm Kulthum concert',sar:'حفلة أم كلثوم',pen:'GEM Theater',par:'مسرح المتحف'}
];

export const ZW=360;
export const Z: {id:ZoneId;ic:string;name:Txt;q?:boolean}[]=[
 {id:'gate',ic:'🎟',name:T('Forecourt','الساحة الأمامية')},
 {id:'first',ic:'👑',name:T('Grand Hall','البهو العظيم'),q:true},
 {id:'time',ic:'☀',name:T('Sun Court','ساحة الشمس'),q:true},
 {id:'interests',ic:'✦',name:T('Grand Staircase','الدرج العظيم'),q:true},
 {id:'wheel',ic:'♿',name:T('Ramps and lifts','المنحدرات والأسانسيرات'),q:true},
 {id:'food',ic:'🍽',name:T('Museum Food Stop','وقفة الأكل في المتحف'),q:true},
 {id:'events',ic:'📅',name:T("Today's events",'فعاليات اليوم')},
 {id:'pocket',ic:'📱',name:T('Guide device','جهاز المرشد'),q:true},
 {id:'desk',ic:'✎',name:T("Bastet's desk",'مكتب باستت')}
];
export const ZI=Object.fromEntries(Z.map((z,i)=>[z.id,i])) as Record<ZoneId,number>;
export const WW=ZW*Z.length;
export const zx=(i:number)=>i*ZW,spot=(i:number)=>zx(i)+52;

export const SAY={
 gate:F((k:{name:string;date:string;time:string;n:number})=>`Welcome, ${k.name}! I'm Bastet. Walk with me and answer a few questions!`,
  (k:{name:string;date:string;time:string;n:number})=>`أهلاً يا ${k.name}! أنا باستت. امشي معايا وجاوب على شوية أسئلة!`),
 gate2:T('Tap the floor to walk, tap me to chat.','دوس على الأرض عشان تمشي، ودوس عليّا ندردش.'),
 crew:T("Who's coming today? Exploring solo, or with a group?",'مين جاي النهارده؟ هتستكشف لوحدك ولا مع مجموعة؟'),
 crewSolo:T('Your ticket is just for you. Which age group are you? Tap a sign.','تذكرتك ليك انت بس. انت من أنهي فئة عمرية؟ دوس على يافطة.'),
 crewGroup:F((n:number)=>`Your ticket is for a group of ${n}. Use + and − to tell me everyone's age, you included. Your crew appears on the plaza!`,(n:number)=>`تذكرتك لمجموعة من ${n}. استخدم + و − وقولي سن كل واحد، وانت معاهم. شلتك هتظهر في الساحة!`),
 first:T('Is this your first visit?','دي أول زيارة ليك؟'),
 time:T("How long would you like to stay? Turn the clock's hand to your answer.",'عايز تقعد قد إيه؟ لف عقرب الساعة على إجابتك.'),
 interests:T('Tap the picture cards that excite you. Each one leads to a real place in the museum. Pick as many as you like!','دوس على الكروت اللي بتشدك. كل كارت بيوديك لمكان حقيقي في المتحف. اختار براحتك!'),
 wheel:T('Will anyone in your group use a wheelchair?','في حد معاك هيستخدم كرسي متحرك؟'),
 food:T('Should I plan a food stop?','أخطط لك وقفة أكل؟'),
 events:F((d:string)=>`Here's what's on for ${d}. Tap a poster to see it, register, or add it to your plan. This part is optional.`,(d:string)=>`ده اللي هيحصل يوم ${d}. دوس على بوستر عشان تشوفه أو تسجل أو تضيفه لخطتك. الجزء ده اختياري.`),
 pocket:T("Would you like to borrow a handheld guide device? It shows your route and stories, so you won't need your phone.",'تحب تستلف جهاز إرشاد صغير؟ بيوريك طريقك وحكايات المتحف، من غير ما تحتاج موبايلك.'),
 deskMissing:F((l:string)=>`Almost there! My papyrus still has gaps: ${l}. Tap one and I'll walk you there.`,(l:string)=>`قربنا! البردية لسه فيها فراغات: ${l}. دوس على واحدة وأنا أوديك.`),
 deskReady:T("Everything's written! Tap Build My Journey and I'll seal your papyrus.",'كل حاجة اتكتبت! دوس على ابني رحلتي وأنا أختم البردية.')
};
export const REACT: {solo:Txt;group:Txt;first:Record<string,Txt>;time:Record<string,Txt>;interests:Record<string,Txt>;wheel:Record<string,Txt>;food:Record<string,Txt>;pocket:Record<string,Txt>}={
 solo:T('Just the two of us, then. I like it!','يبقى احنا الاتنين بس. حلو!'),
 group:T('A whole crew! Count them for me.','شلة كاملة! عدّهم لي.'),
 first:{yes:T("A first visit! I'll start you with the big welcome: Ramses and the Grand Staircase.",'أول زيارة! هبدأ معاك بالترحيب الكبير: رمسيس والدرج العظيم.'),no:T("Welcome back! I'll skip the intro stops and show you something new.",'أهلاً بيك تاني! هتخطى وقفات البداية وأوريك حاجات جديدة.')},
 time:{quick:T('Swift as a falcon! Only the very best.','سريع زي الصقر! أحسن الحاجات بس.'),balanced:T('A steady scarab pace. Nice.','خطوة جعران ثابتة. حلو.'),slow:T('Slow and curious: my favorite kind of visitor.','على مهلك وفضولي: ده نوع الزوار اللي بحبه.'),day:T("All day! This is going to be epic.",'اليوم كله! هتبقى رحلة أسطورية.')},
 interests:{tut:T("Gold! Tut's treasures are my favorite too.",'دهب! كنوز توت أنا كمان بحبها.'),pharaohs:T('Kings and queens! Stand tall.','ملوك وملكات! افرد ضهرك.'),boat:T("Khufu's boat is about 4,500 years old. All aboard!",'مركب خوفو عمرها حوالي ٤٥٠٠ سنة. اطلع!'),mummies:T('Ooh, mysterious and sacred.','أوه، غامض ومقدس.'),daily:T('Bread, games and gossip. I love everyday Egypt.','عيش وألعاب ورغي. بحب الحياة اليومية.'),writing:T("A fellow scribe! We'll read hieroglyphs together.",'زميل كاتب! هنقرا هيروغليفي سوا.'),art:T('Shiny! The jewelry here is unbelievable.','بيلمع! المجوهرات هنا مش طبيعية.'),kids:T("The Children's Museum is the best place to play.",'متحف الطفل أحلى مكان للعب.'),surprise:T("Can't decide? No problem, I'll pick my favorites for you.",'مش عارف تختار؟ ولا يهمك، هختار لك حاجاتي المفضلة.')},
 wheel:{yes:T('Got it. Ramps and elevators only, I promise.','تمام. منحدرات وأسانسيرات بس، وعد.'),no:T("Got it. I'll take the quickest way.",'تمام. هاخد أسرع طريق.')},
 food:{no:T('No stop. More time for treasures!','من غير وقفة. وقت أكتر للكنوز!'),before:T('A meal first. Explorers need fuel.','أكل الأول. المستكشف محتاج طاقة.'),mid:T('A café break halfway. Perfect for resting your feet.','بريك كافيه في النص. ترتاح فيه رجليك.'),after:T('A meal to celebrate after. Great plan.','أكلة تحتفل بيها في الآخر. خطة حلوة.')},
 pocket:{yes:T("Great! A guide device will be waiting for you at the information desk.",'تمام! جهاز الإرشاد هيكون مستنيك عند مكتب الاستعلامات.'),no:T("Perfect, I'll be right here on your phone!",'تمام، أنا معاك على موبايلك!')}
};
export const FACTS: Record<ZoneId,Txt[]>={
 gate:[T('The museum sits about 2 km from the Giza pyramids. From inside, you can see them through the windows!','المتحف على بعد حوالي ٢ كيلو من أهرامات الجيزة. ومن جوه ممكن تشوفهم من الشبابيك!')],
 first:[T('This statue of Ramses II is about 11 meters tall and weighs over 80 tons. It moved here in 2018.','تمثال رمسيس التاني ده طوله حوالي ١١ متر ووزنه أكتر من ٨٠ طن. اتنقل هنا سنة ٢٠١٨.')],
 time:[T('Ancient Egyptians split the day and night into 12 hours each. That is where our 24 hours come from!','المصريين القدماء قسموا النهار ١٢ ساعة والليل ١٢ ساعة. ومن هنا جت الـ ٢٤ ساعة!')],
 interests:[T('The Grand Staircase is lined with dozens of statues of kings and gods, and at the top there is a view of the pyramids.','الدرج العظيم عليه عشرات التماثيل للملوك والآلهة، وفي آخره منظر للأهرامات.')],
 wheel:[T("I'll check every ramp and elevator on your route, so you never meet a step you didn't ask for.",'هراجع كل منحدر وأسانسير في مسارك، عشان متقابلش ولا سلمة.')],
 food:[T('The workers who built the pyramids were paid partly in bread and beer!','العمال اللي بنوا الأهرامات كانوا بياخدوا جزء من أجرهم عيش وبيرة!')],
 events:[T('Ancient scribes wrote headings in red ink and everything else in black.','الكتبة زمان كانوا بيكتبوا العناوين بالحبر الأحمر والباقي بالأسود.')],
 pocket:[T('Ancient Egyptians carried small amulets as pocket-sized protectors. A scarab was the favorite.','المصريين القدماء كانوا بيشيلوا تمايم صغيرة تحميهم. والجعران كان المفضل.')],
 desk:[T('Cats were so loved in ancient Egypt that, according to the Greek historian Herodotus, families shaved their eyebrows to mourn a pet cat.','القطط كانت محبوبة جداً في مصر القديمة، لدرجة إن المؤرخ اليوناني هيرودوت كتب إن العيلة كانت بتحلق حواجبها حزناً على قطتها.'),T('The rattle in my hand is a sistrum. Its jingle was meant to bring joy and keep bad luck away.','الشخشيخة اللي في إيدي اسمها صلاصل. صوتها كان بيجيب الفرحة ويبعد النحس.')]
};

export const TYPES: Record<string,[string,string]>={tut:['Treasure Hunter','صياد الكنوز'],pharaohs:['Royal Chronicler','مؤرخ الملوك'],boat:['Nile Navigator','ملّاح النيل'],mummies:['Keeper of Secrets','حارس الأسرار'],daily:['Storyteller of Everyday Egypt','حكّاء الحياة اليومية'],writing:['Fellow Scribe','زميل الكاتب'],art:['Master Artisan','الفنان الكبير'],kids:['Young Explorer','المستكشف الصغير'],surprise:['Curious Wanderer','المستكشف الفضولي']};
export const HG: Record<string,string>={a:'𓄿',b:'𓃀',c:'𓎡',d:'𓂧',e:'𓇋',f:'𓆑',g:'𓎼',h:'𓉔',i:'𓇋',j:'𓆓',k:'𓎡',l:'𓃭',m:'𓅓',n:'𓈖',o:'𓍯',p:'𓊪',q:'𓈎',r:'𓂋',s:'𓋴',t:'𓏏',u:'𓅱',v:'𓆑',w:'𓅱',x:'𓎡𓋴',y:'𓇌',z:'𓊃','ا':'𓄿','أ':'𓄿','إ':'𓄿','آ':'𓄿','ب':'𓃀','ت':'𓏏','ث':'𓏏','ج':'𓆓','ح':'𓎛','خ':'𓐍','د':'𓂧','ذ':'𓂧','ر':'𓂋','ز':'𓊃','س':'𓋴','ش':'𓈙','ص':'𓋴','ض':'𓂧','ط':'𓏏','ظ':'𓊃','ع':'𓂝','غ':'𓎼','ف':'𓆑','ق':'𓈎','ك':'𓎡','ل':'𓃭','م':'𓅓','ن':'𓈖','ه':'𓉔','و':'𓅱','ي':'𓇋','ى':'𓇋','ة':'𓏏'};
export const cart=(n:string)=>[...(n||'').toLowerCase()].map(c=>HG[c]||'').join('')||'𓀀';


/** the questions the visitor must answer before the journey can be built */
export const REQ: ZoneId[]=['first','time','interests','wheel','food','pocket'];
