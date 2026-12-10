import type { Ticket } from '../types';

export const UI_EN={lang:'عربي',sub:'museum guardian',tk:(t:Ticket)=>`${t.name} · ${t.date} · ${t.arrival} · ${t.tickets>1?'group of '+t.tickets:'solo'}`,
  solo:'Solo',group:'Group',me:'You',walkOn:'Walk on',next:'Next',people:'people',ticketSays:(n:number)=>`Your ticket is for ${n}.`,
  needTwo:'Add at least 2 people for a group.',beSolo:'Switch to solo',beGroup:'Switch to group',
  menu:["What's next?",'Tell me something cool','Read my papyrus','Back to this area'],
  reg:'Register',regd:'Registered',wait:'Join waitlist',waitd:'On the waitlist',addP:'Add to my plan',inP:'In my plan',
  full:'Full',clash:(t:string)=>`This overlaps your café break around ${t}. I'll plan the break right after it.`,outside:'This is outside your planned visit time.',
  consent:'I agree to use my answers to personalize my visit.',build:'Build My Journey',
  journey:'Your journey',stops:'Your route, written by Bastet',map:'Main galleries on your route',prof:'Profile sent to navigation',copy:'Copy profile',copied:'Copied',edit:'Change answers',again:'Start over',
  society:'Society',kingship:'Kingship',beliefs:'Beliefs',sample:'Ticket, events, times and route rules are sample data. Check the museum layout before launch.',
  stepFree:'Step-free route: ramps and elevators only.',arrive:'Arrive',minutes:'min',
  planning:'Bastet is writing your journey with the museum planner…',planFail:'The journey planner could not be reached, so this route was drawn on this device.',retry:'Try again',fromPlanner:'Planned by the museum journey planner',walk:'walk',view:'view',total:'Total',offline:'You are offline.'
};

export const UI_AR: typeof UI_EN={lang:'English',sub:'حارسة المتحف',tk:(t:Ticket)=>`${t.name} · ${t.dateAr} · ${t.arrival} · ${t.tickets>1?'مجموعة '+t.tickets:'لوحدك'}`,
  solo:'لوحدي',group:'مجموعة',me:'انت',walkOn:'كمّل مشي',next:'التالي',people:'أشخاص',ticketSays:(n:number)=>`تذكرتك لـ ${n} أشخاص.`,
  needTwo:'ضيف شخصين على الأقل للمجموعة.',beSolo:'خليها لوحدي',beGroup:'خليها مجموعة',
  menu:['إيه اللي بعده؟','قولي حاجة حلوة','اقرا البردية بتاعتي','ارجع للمكان ده'],
  reg:'سجّل',regd:'اتسجلت',wait:'قائمة الانتظار',waitd:'في قائمة الانتظار',addP:'ضيفها لخطتي',inP:'في خطتي',
  full:'مكتمل',clash:(t:string)=>`دي متداخلة مع بريك الكافيه حوالي ${t}. هخلي البريك بعدها على طول.`,outside:'دي خارج وقت زيارتك المتخطط.',
  consent:'موافق إن إجاباتي تُستخدم لتخصيص زيارتي.',build:'ابني رحلتي',
  journey:'رحلتك',stops:'مسارك، بخط باستت',map:'القاعات الرئيسية في مسارك',prof:'البروفايل اللي هيروح للملاحة',copy:'انسخ البروفايل',copied:'اتنسخ',edit:'غيّر إجاباتي',again:'ابدأ من الأول',
  society:'المجتمع',kingship:'الملكية',beliefs:'المعتقدات',sample:'التذكرة والفعاليات والمواعيد وقواعد المسار بيانات تجريبية. راجع خريطة المتحف قبل الإطلاق.',
  stepFree:'مسار بدون سلالم: منحدرات وأسانسيرات بس.',arrive:'الوصول',minutes:'د',
  planning:'باستت بتكتب رحلتك مع مخطط المتحف…',planFail:'مقدرناش نوصل لمخطط الرحلات، فالمسار ده اترسم على جهازك.',retry:'جرّب تاني',fromPlanner:'متخطط بمخطط رحلات المتحف',walk:'مشي',view:'تفرّج',total:'الإجمالي',offline:'انت أوفلاين.'
};

export type UiKey = keyof typeof UI_EN;
export const UI = { en: UI_EN, ar: UI_AR };
