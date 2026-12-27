// توليد الحصص من المخطط السنوي: تصنيف محتوى التعلم وبناء الورشات من فئته
(function(){
const D=window.GEN.DEFD;
const PRESETS={P1:{name:'مع تقويم تشخيصي (مثل الميدان الأول)',low:['diag','mom','U6','i1','U6','i2','g','f'],high:['diag','mom','U3','i1','U3','i2','g','f']},
 P2:{name:'بلا تقويم تشخيصي (مثل الميدان الثاني)',low:['mom','U6','i1','U6','i2','g','f'],high:['mom','U3','i1','U2','i2','f']}};
function parseRes(t){const it=[];let cur=null;(t||'').split(/\n/).map(s=>s.trim()).filter(Boolean).forEach(l=>{if(l[0]==='*'||l[0]==='✱'){cur={lrn:l.replace(/^[*✱]\s*/,''),cs:[]};it.push(cur)}else{if(!cur){cur={lrn:'',cs:[]};it.push(cur)}cur.cs.push(l.replace(/^[-–—•]\s*/,''))}});
 return it.map(x=>{if(x.cs.length)return x;const i=x.lrn.indexOf(':');return i>0?{lrn:x.lrn.slice(0,i).trim(),cs:[x.lrn.slice(i+1).trim()]}:{lrn:x.lrn,cs:[x.lrn]}}).filter(x=>x.cs.length&&x.cs[0])}
const clean=s=>String(s).replace(/\s+/g,' ').replace(/[.\s]+$/,'').trim();
const noP=s=>clean(s).replace(/[:：]/g,' ').replace(/\s+/g,' ');

/* ---------- تقطيع الموارد إلى عبارات ذات معنى (بلا شظايا) ---------- */
const WEAK=/^(و|على|في|إلى|الى|ل|ب|من|حسب|أثناء|عند|مع|ثم|أو|ذات|غير)(?=\s|$)/;
function weakFrag(s){s=clean(s);if(!s)return true;
 if(/^[ء-ي]+$/.test(s)&&s.length<=9)return true;               // خلفا، ضما، متوسطة…
 if(WEAK.test(s)&&s.split(' ').length<=4)return true;
 if(/^(ل|إلى|الى|على|في|من)[ء-ي]/.test(s)&&s.split(' ').length<=3)return true;              // على الجنب، باليدين، من جثو…
 if((s.match(/\(/g)||[]).length>(s.match(/\)/g)||[]).length)return true;
 return false}
function phrasesOf(plan){const out=[];
 parseRes(plan.res).forEach(it=>{let head=clean(it.lrn);const hi=head.indexOf(':');
  if(hi>0&&head.slice(hi+1).trim()){it.cs.unshift(head.slice(hi+1).trim());head=head.slice(0,hi).trim()}
  let h=head;
  it.cs.forEach(c=>{c=clean(c);if(!c)return;
   if(/[:：]\s*$/.test(c)){h=clean(c.replace(/[:：]\s*$/,''));return}   // عنوان فرعي
   const ci=c.indexOf(':');
   if(ci>0&&ci<=30&&!c.slice(0,ci).includes('،')&&c.slice(ci+1).trim()){h=clean(c.slice(0,ci));c=clean(c.slice(ci+1))}
   else c=c.replace(/[:：]/g,'،')
   // تقطيع بالفواصل والشرطات ثم دمج الشظايا الضعيفة في سابقتها
   const parts=c.split(/\s*،\s*|\s+[-–—]\s+/).map(clean).filter(Boolean);const merged=[];
   parts.forEach(p=>{const prev=merged[merged.length-1];
    if(prev&&(weakFrag(p)||(prev.match(/\(/g)||[]).length>(prev.match(/\)/g)||[]).length))merged[merged.length-1]=prev+'، '+p;
    else merged.push(p)});
   merged.forEach(p=>out.push({text:p,head:h}))})});
 return out.length?out:[{text:'محتوى التعلم',head:''}]}

/* ---------- تصنيف المحتوى ---------- */
function classifyText(t){
 const has=re=>re.test(t);
 if(has(/كرة اليد|كرة السلة|ألعاب جماعية|لعب جماعي|تمرير|مراوغ|دفاع|هجوم|قذف|تنقل بالكرة|مسك الكرة|توزيع.*ملعب/))return 'team';
 if(has(/ترتيب القوى/))return 'throw';
 if(has(/ترتيب|تنظيف|تخزين|حفظ الأدوات|تسليم|استلام|الكور|الشواهد|الجلة|صون الوسائل|حفظها/)||/^الوسائل$/.test(t))return 'store';
 if(has(/تدحرج|شمعة|نجمة|توازن على|توازن أمامي|التوازن الجانبي|توازن جانبي|الجمة|دورة كاملة|نصف دورة|ربع دورة|وثبة الغزالة|حجلة|نقزان|السقوط الآمن|سقوط آمن|السقوط السليم|سقوط سليم|جمباز/))return 'gym';
 if(has(/أمن وسلامة|قواعد أمنية|مجال الرمي|مسافات الرمي|احترام مجال|آمن، خطير|منطقة.*خطر/))return 'safety';
 if(has(/رمي|دحرجة/))return 'throw';
 if(has(/وثب|قفز|مسار الوثبة/))return 'jump';
 if(has(/استرخاء|وقوف|جلوس|استلقاء|انبطاح|انتصاب على أربع|ركبتين|جثو|انحناء|تمدد|قرفصاء|تربع|وضعيات غير مألوفة|ترابط وتتابع/)&&!has(/أثناء الجري|وضعية الجسم أثناء/))return 'pose';
 if(has(/فضاء|حدود|تشكيلات|صفوف|الأعداد|الأقران|رواق|فناء|ساحة|انتشار|مجالات|الأبعاد|معالم|مشاركة فضاء|ضبط فضاء/))return 'space';
 if(has(/مشي|جري|هرولة|تنقل|تسارع|سرعة|اتجاه|إفلات|منعرج|متعرج|دارة|خطوات|وتيرة|إيقاع|تحول|اقتراب|ابتعاد|ازدحام|لحاق|موانع|أطراف|دفع/))return 'move';
 return null}
function classify(text,head){const c=classifyText(text);
 if(c)return c;
 if(/مشي|جري|هرولة|تنقل|تسارع|سرعة|اتجاه|إفلات|منعرج|متعرج|دارة|خطوات|وتيرة|إيقاع|تحول|اقتراب|ابتعاد|ازدحام|لحاق|موانع|أطراف|دفع/.test(text))return 'move';
 return (head&&classifyText(head))||'move'}
function poseOf(f,cat){const t=f;
 if(/تدحرج/.test(t))return 'crawl';if(/جانبي/.test(t)&&!/توازن/.test(t))return 'side';if(/خلفا|خلفاً/.test(t))return 'back';
 if(/جلوس على شيء|على كرسي/.test(t))return 'chairsit';if(/قرفصاء/.test(t))return 'squat';
 if(/جلوس|تربع/.test(t))return 'sit';if(/على الجنب/.test(t))return 'sidelie';
 if(/على البطن|انبطاح/.test(t))return 'belly';if(/استلقاء|تمدد|شمعة|استرخاء/.test(t))return 'lie';
 if(/أربع.*معكوس/.test(t))return 'rfour';if(/على أربع/.test(t))return 'four';
 if(/ركبتين|جثو/.test(t))return 'kneel';if(/انحناء|توازن أمامي/.test(t))return 'bend';
 if(/رجل واحدة|نجمة|توازن/.test(t))return 'onelegs';
 if(cat==='jump'||/وثب|قفز/.test(t))return 'jump';
 if(cat==='throw'||cat==='team'||/رمي|قذف|تمرير/.test(t))return 'throw';
 if(/جري|هرولة|تسارع|لحاق|إفلات/.test(t))return 'run';
 if(/مشي/.test(t))return 'walk';if(/فتحا|فتحاً/.test(t))return 'wide';
 return 'stand'}
function dropWeak(s){const w=clean(s).split(' ');
 while(w.length>1&&/^(إلى|الى|في|من|على|و|ثم|أو|ذات|حسب|عند|مع)$/.test(w[w.length-1]))w.pop();
 let r=w.join(' ');if((r.match(/\(/g)||[]).length>(r.match(/\)/g)||[]).length)r=r.slice(0,r.lastIndexOf('(')).trim();
 return r}
function focusOf(p){let f=clean(p.text).replace(/^و(?=[ء-ي])/,'');
 if(!f.includes('(')||/الجلوس|الوقوف/.test(f)){
  const byComma=f.split(/\s*،\s*/).map(clean).filter(Boolean);
  if(byComma.length>1&&byComma.every(x=>x.split(' ').length<=3))return {f,subs:byComma.map(x=>x.replace(/^و(?=[ء-ي])/,'').split(' ').pop()===x?x:x)};
  const byW=f.split(/\s+و(?=من\s|ال)/).map(clean).filter(Boolean);
  if(byW.length>1&&byW.every(x=>x.length>=4&&x.split(' ').length>=2))return {f,subs:byW};
  if(byComma.length>1&&byComma[0].length>=10)f=byComma[0]}
 if(f.length>36){const w=f.split(' ');let t='';for(const x of w){if((t+' '+x).trim().length>36)break;t=(t+' '+x).trim()}f=t}
 return {f:dropWeak(f),subs:null}}
function labelOf(f){const w=dropWeak(f).split(' ');let s='';
 for(const x of w){if((s+' '+x).trim().length>24)break;s=(s+' '+x).trim()}
 return dropWeak(s)||dropWeak(f)}
/* ---------- قوالب الورشات حسب الفئة ---------- */
// كل قالب: اسم، رسم، عتاد، هدف، سير، قانون، أمان، متعة — والهدف دائماً من محتوى التعلم نفسه
function variants(cat,ctx){const f=ctx.f;let sub=ctx.sub||f;const y=ctx.y,ph=ctx.phase;
 if(cat==='store'&&/^(الترتيب|التنظيف|التخزين|التسليم|الاستلام)$/.test(sub))sub='الوسائل';
 const P={pose:poseOf(f+' '+(ctx.head||''),cat),label:labelOf(sub),cat};
 if(cat==='move'&&P.pose==='stand')P.pose=/جري|هرولة|تسارع/.test(f)?'run':'walk';
 if(/أثناء الجري/.test(ctx.head||''))P.pose='run';
 const V={
 move:[
  {t:'مسار الإيقاع',k:'zones',eq:'cs4 cl2',p:{zones:['هادئة','متوسطة','سريعة'],end:'cone'},
   task:`ينفّذ ${f} بتدرج الوتيرة عبر المناطق الثلاث`,flow:'① ينطلق عند الصافرة ② يغيّر وتيرته عند كل منطقة ③ يدور حول القمع ويعود من خارج المسار ليلمس يد زميله',
   cond:'عدم احترام وتيرة المنطقة = إعادة مقطعها',safe:'مسار خالٍ وانطلاق واحد في كل مرة',fun:'تغيير الإيقاع كالقطار'},
  {t:'بوابات الاتجاه',k:/متعرج|منعرج|اتجاه|إفلات|موانع/.test(f)?'slalom':'gates',eq:'cs6 cl2',p:{n:3,g:'conesm',end:'cone'},
   task:`ينفّذ ${f} عبر البوابات دون لمس الأقماع`,flow:'① ينطلق عند الصافرة ② يعبر كل بوابة بالحركة المطلوبة ③ يعود من خارج المسار ليلمس يد زميله',
   cond:'لمس قمع = إعادة البوابة',safe:'تعرج بهدوء أولاً وبلا قفز فوق الأقماع',fun:'تحدي الأفعى السريعة'},
  {t:'سباق التتابع',k:'line',eq:'cl2',p:{end:'cone'},
   task:`ينفّذ ${f} حتى القمع ثم يعود بسرعة`,flow:'① ينطلق عند الصافرة ② يدور حول القمع ③ يعود ويلمس يد زميله فينطلق',
   cond:'الخروج من المسار = إعادة المقطع',safe:'العودة من خارج المسار حتى لا يصطدم بالمنطلق',fun:'سباق تتابع مشوق بين الفريقين'},
  {t:'ظل الزميل',k:'pairs',eq:'cl2',p:{end:'cone',carry:'pair'},
   task:`ينفّذ ${f} متجاوراً مع زميله دون افتراق`,flow:'① ينطلق الزميلان معاً عند الصافرة ② يحافظان على التجاور حتى القمع ③ يعودان معاً ويلمسان يدي الزميلين التاليين',
   cond:'افتراق الزميلين = إعادة الجولة',safe:'مسافة أمان بين الزميلين وبلا دفع أو شد',fun:'تحدي الثنائي المتناسق'}],
 throw:[
  {t:'رمية الهدف',k:'throw',eq:'bn1 bs1',p:{end:'bin',thr:'ballsm',td:y<=2?3:4},
   task:`يرمي الكرة الصغيرة نحو السلة مطبقاً ${f}`,flow:'① يقف خلف خط الرمي ② يرمي عند إشارة الأستاذ ③ يسترجع الكرة بعد إشارة ثانية ويعيدها لزميله',
   cond:'الرمي من خلف الخط فقط، ولا أحد أمام الهدف',safe:'استرجاع الكرات بعد إشارة الأستاذ فقط',fun:'إصابة الهدف والاحتفال بالنقطة'},
  {t:'رمية المسافة',k:'throw',eq:'cl2 bs1',p:{end:'cone',thr:'ballsm',td:y<=2?3:4},
   task:`يرمي لأبعد مسافة ممكنة مطبقاً ${f}`,flow:'① يقف خلف الخط ② يرمي الكرة نحو منطقة المسافة ③ تُقاس أبعد رمية ثم يسترجع الكرة بعد الإشارة',
   cond:'تجاوز الخط قبل الرمي = رمية ملغاة',safe:'مجال رمي خالٍ تماماً قبل كل رمية',fun:'من يرمي أبعد؟'},
  {t:'رمية الدقة',k:'throw',eq:'ch1 hs2',p:{end:'chair',thr:'hoopsm',td:3},
   task:`يرمي الحلقة الصغيرة نحو الكرسي مطبقاً ${f}`,flow:'① يقف خلف الخط ② يرمي الحلقة نحو الكرسي ③ يسترجعها بعد الإشارة ويسلمها لزميله',
   cond:'الرمي من خلف الخط فقط',safe:'لا أحد أمام الكرسي أثناء الرمي',fun:'حلقة على الكرسي = نقطة ذهبية'},
  {t:'رمية الاقتراب',k:'throw',eq:'cl2 bs1',p:{end:'cone',thr:'ballsm',td:4},
   task:`يقترب بخطوات قصيرة ثم يرمي مطبقاً ${f}`,flow:'① يمشي أو يهرول بخطوات قصيرة نحو الخط ② يتوقف خلف الخط ويرمي ③ يسترجع الكرة بعد الإشارة',
   cond:'التوقف خلف الخط قبل الرمي شرط لاحتساب النقطة',safe:'اقتراب هادئ وتوقف تام قبل الرمي',fun:'اقتراب ثم رمية الأبطال'}],
 jump:[
  {t:'وثبة الهدف',k:'jump',eq:'mr2 cl2',p:{end:'mat',n:1},
   task:`يوثب مطبقاً ${f} ويسقط متوازناً على البساط`,flow:'① يقف خلف خط الانطلاق ② يوثب عند الصافرة ③ يثبت متوازناً ثانيتين ثم يخرج من جانب البساط',
   cond:'السقوط خارج البساط أو فقدان التوازن = إعادة المحاولة',safe:'بساط ثابت وواحد في كل مرة، وبلا وثب على الحلقات',fun:'سقوط متوازن كالأبطال'},
  {t:'وثبات متتالية',k:'jump',eq:'mr4 cl2',p:{end:'mat',n:2},
   task:`يوثب وثبتين متتاليتين مطبقاً ${f}`,flow:'① يوثب إلى البساط الأول ويثبت ② يوثب إلى الثاني ويثبت ③ يعود ماشياً من خارج المسار',
   cond:'الخروج من البساط = إعادة المحاولة',safe:'مسافة آمنة بين البساطين وثبات قبل الوثبة التالية',fun:'قفزتان ونجمتان'},
  {t:'وثبة المسافة',k:'jump',eq:'mr2 cs2',p:{end:'mat',n:1,far:1},
   task:`يوثب لأبعد مسافة مطبقاً ${f} مع سقوط سليم`,flow:'① يقف خلف الخط ② يوثب نحو أبعد علامة ③ يثبت متوازناً ثم يعود من الجانب',
   cond:'تجاوز خط الانطلاق = محاولة ملغاة',safe:'منطقة سقوط خالية وبساط لا ينزلق',fun:'من يقفز أبعد؟'},
  {t:'وثبة الإيقاع',k:'jump',eq:'mr2 cs2',p:{end:'mat',n:1,approach:1},
   task:`يقترب بإيقاع منتظم ثم يوثب مطبقاً ${f}`,flow:'① يقترب بخطوات منتظمة نحو الخط ② يوثب من خلف الخط ③ يسقط متوازناً على البساط ويثبت',
   cond:'الوثب من خلف الخط شرط لاحتساب المحاولة',safe:'اقتراب متحكم فيه وبلا اندفاع خطير',fun:'إيقاع ثم طيران قصير'}],
 pose:[
  {t:'محطة الوضعية',k:'mats',eq:'mr2 cl2',p:{n:2,poses:[P.pose,'stand'],end:'cone'},
   task:`يأخذ وضعية ${f} على البساط ويثبت ثلاث ثوانٍ`,flow:'① يمشي بهدوء إلى البساط ② يأخذ الوضعية ويثبت عند الصافرة ③ يعود ماشياً ويلمس يد زميله',
   cond:'الثبات ثلاث ثوانٍ دون سقوط شرط للنقطة',safe:'بساط ثابت ومسافة بين المتعلمين وبلا قفز',fun:'تمثال الوضعية الصحيحة'},
  {t:'مرآة الوضعية',k:'pairs',eq:'mr2 cl2',p:{end:'cone',carry:'pair'},
   task:`يقلّد زميله في وضعية ${f} ثم يتبادلان الدور`,flow:'① يؤدي الأول الوضعية على البساط ② يقلده الثاني بجانبه ③ يتبادلان ثم يعودان معاً',
   cond:'مطابقة الوضعية لزميله شرط للنقطة',safe:'تقليد هادئ وبلا لمس أو دفع',fun:'مرآة صديقي'},
  {t:'سلسلة الوضعيات',k:'mats',eq:'mr4 cl2',p:{n:3,poses:[P.pose,'walk','stand'],end:'cone'},
   task:`ينتقل بين الأبسطة ويؤدي ${f} على كل بساط`,flow:'① يمشي إلى البساط الأول ويؤدي الوضعية ② ينتقل للثاني ثم الثالث ③ يعود من خارج المسار',
   cond:'الخروج من البساط = إعادة المحاولة',safe:'انتقال ماشياً بين الأبسطة وبلا جري',fun:'جسور الوضعيات'},
  {t:'تحدي الثبات',k:'mats',eq:'mr2 cl2',p:{n:2,poses:[P.pose,P.pose],end:'cone'},
   task:`يثبت في وضعية ${f} أطول مدة آمنة دون اهتزاز`,flow:'① يأخذ الوضعية عند الصافرة ② يثبت بينما يعدّ زميله ③ يتوقف عند صافرة ثانية ويعود',
   cond:'السقوط أو تغيير الوضعية يوقف العدّ',safe:'توقف فوراً عند التعب وبلا منافسة خطيرة',fun:'من يثبت أطول؟'}],
 gym:[
  {t:'محطة الجمباز',k:'mats',eq:'mr2 cl2',p:{n:2,poses:[P.pose,'stand'],end:'cone'},
   task:`يؤدي ${f} على البساط بهدوء ومراقبة زميل`,flow:'① يقف عند بداية البساط ② يؤدي الحركة ببطء بينما يراقبه زميله ③ ينهض ويخرج من جانب البساط',
   cond:'الأداء الهادئ الصحيح شرط للنقطة، لا السرعة',safe:'بساط ثابت وواحد في كل مرة ومساعدة عند الحاجة',fun:'عرض جمباز الأبطال'},
  {t:'سلسلة التوازن',k:'mats',eq:'mr4 cl2',p:{n:3,poses:[P.pose,'stand',P.pose],end:'cone'},
   task:`يؤدي ${f} على ثلاثة أبسطة متتالية مع ثبات`,flow:'① يؤدي على البساط الأول ويثبت ② ينتقل ماشياً للثاني ثم الثالث ③ يعود من خارج المسار',
   cond:'الخروج من البساط = إعادة المحاولة',safe:'انتقال ماشياً وثبات قبل كل أداء',fun:'جسور التوازن'},
  {t:'تحدي الثبات',k:'mats',eq:'mr2 cl2',p:{n:2,poses:[P.pose,P.pose],end:'cone'},
   task:`يثبت في ${f} أطول مدة آمنة دون اهتزاز`,flow:'① يأخذ الوضعية عند الصافرة ② يثبت بينما يعدّ زميله ③ يتوقف عند صافرة ثانية',
   cond:'فقدان التوازن يوقف العدّ',safe:'توقف عند التعب ومراقبة زميل بجانب البساط',fun:'تمثال التوازن'},
  {t:'عرض الأبطال',k:'mats',eq:'mr2 cl2',p:{n:2,poses:['stand',P.pose],end:'cone'},
   task:`يؤدي ${f} أمام فريقه ثم يحيّيهم بثبات`,flow:'① يتقدم إلى البساط ② يؤدي الحركة كاملة بهدوء ③ يثبت في النهاية ويعود لمكانه',
   cond:'إكمال الحركة بثبات شرط للنقطة',safe:'أداء واحد في كل مرة وتصفيق بلا صراخ',fun:'تصفيق الأبطال'}],
 space:[
  {t:'خريطة الفضاء',k:'space',eq:'cs6 cl2',p:{end:'cone'},
   task:/^(الفناء|الساحة|الملعب|الرواق)$/.test(sub)?`يحدّد حدود ${sub} بالأقماع وينتقل داخلها دون خروج`:`يحدّد حدود فضاء الممارسة بالأقماع وينتقل داخله مطبقاً ${sub}`,flow:'① يضع الأقماع على حدود الفضاء ② ينتقل داخله ماشياً ثم مهرولاً ③ يتوقف عند الصافرة داخل الحدود',
   cond:'الخروج من الحدود = إعادة الجولة',safe:'حدود واضحة ومسافة بين المتعلمين',fun:'رسم خريطة ملعبنا'},
  {t:'تشكيلات الصفوف',k:'space',eq:'cs4 cl2',p:{end:'cone',form:1},
   task:/^(الفناء|الساحة|الملعب|الرواق)$/.test(sub)?`يتشكّل في ${sub} حسب إشارة الأستاذ بسرعة وانتظام`:`يتشكّل حسب إشارة الأستاذ مطبقاً ${sub} بسرعة وانتظام`,flow:'① ينتشر داخل الفضاء ② عند الإشارة يصطف في التشكيلة المطلوبة ③ يثبت منتظماً حتى الصافرة',
   cond:'الانتظام والهدوء شرط للنقطة، لا الدفع',safe:'تنقل دون ازدحام أو احتكاك',fun:'تشكيلة الأبطال'},
  {t:'مشاركة الفضاء',k:'space',eq:'cs4 cl2',p:{end:'cone',share:1},
   task:/^(الفناء|الساحة|الملعب|الرواق)$/.test(sub)?`ينتقل داخل ${sub} محترماً حدود زملائه`:`ينتقل داخل فضاء مشترك مطبقاً ${sub} دون ازدحام`,flow:'① ينتقل داخل منطقته ② يبدّل المنطقة عند الصافرة ③ يتجنب الازدحام ويحترم حدود الآخرين',
   cond:'دخول منطقة الزميل أو الاحتكاك = إعادة',safe:'رفع الرأس أثناء التنقل ومسافة أمان',fun:'فضاء يتسع للجميع'},
  {t:'معالم الفضاء',k:'slalom',eq:'cs6 cl2',p:{n:3,g:'conesm',end:'cone'},
   task:/^(الفناء|الساحة|الملعب|الرواق)$/.test(sub)?`ينتقل بين معالم ${sub} دون لمسها ودون خروج من الحدود`:`ينتقل بين المعالم مطبقاً ${sub} دون خروج من الحدود`,flow:'① ينطلق عند الصافرة ② يمر بجانب كل معلم ③ يعود من خارج المسار ليلمس يد زميله',
   cond:'لمس معلم أو الخروج من الحدود = إعادة المقطع',safe:'تعرج بهدوء وبلا قفز فوق الأقماع',fun:'رحلة بين المعالم'}],
 store:[
  {t:'محطة الترتيب',k:'store',eq:'bn1 cs2 bs1',p:{end:'bin'},
   task:`يرتّب ${sub} في مكانها المرسوم على الأرض`,flow:'① يأخذ وسيلة واحدة ② يضعها في مكانها الصحيح ③ يعود لأخذ التالية حتى يكمل الترتيب',
   cond:'الوسيلة في غير مكانها = إعادة وضعها',safe:'حمل وسيلة واحدة بيدين والمشي لا الجري',fun:'كل شيء في مكانه'},
  {t:'التسليم والاستلام',k:'pairs',eq:'bs1 cl2',p:{end:'cone',carry:'pair'},
   task:`يسلّم ويستلم ${sub} بيدين ناظراً إلى زميله`,flow:'① يحمل الوسيلة بيدين نحو زميله ② يسلّمها وينتظر إمساكه بها ③ يستلمها عائداً بنفس الطريقة',
   cond:'التسليم بيدين والنظر للزميل شرط للنقطة',safe:'لا رمي للوسائل عند التسليم',fun:'يداً بيد'},
  {t:'تنظيف وتخزين',k:'store',eq:'bn1 cs2 bs1',p:{end:'bin',clean:1},
   task:`يجمع ${sub} وينظّفها ثم يخزّنها في السلة الصحيحة`,flow:'① يجمع الوسائل المبعثرة ② يمسحها بمنديل ③ يخزّن كل وسيلة في سلتها',
   cond:'تخزين كل وسيلة في مكانها شرط للنقطة',safe:'مشي هادئ وحمل آمن بيدين',fun:'فريق النظافة'},
  {t:'جرد الوسائل',k:'store',eq:'bn1 cs2 bs1',p:{end:'bin',count:1},
   task:`يعدّ ${sub} ويطابق عددها مع العدد المطلوب`,flow:'① يعدّ الوسائل بصوت مسموع ② يرتبها في صف ③ يعلن العدد ويتحقق مع زميله',
   cond:'العدد الصحيح والترتيب شرط للنقطة',safe:'عدّ بهدوء وبلا ازدحام حول السلة',fun:'محاسب الوسائل'}],
 team:[
  {t:'تمريرات الأبطال',k:'team',eq:'bl1 cl2',p:{end:'cone',pass:1},
   task:`يمرّر الكرة ويمسكها مع زملائه مطبقاً ${f}`,flow:'① يمرر لزميل في فضاء حر ② يتحرك بعد التمرير لمكان جديد ③ يكمل الفريق خمس تمريرات دون سقوط',
   cond:'سقوط الكرة يعيد العدّ من الصفر',safe:'تمرير نحو الصدر وبلا احتكاك',fun:'خمس تمريرات وهدف'},
  {t:'التنقل بالكرة',k:'team',eq:'bl1 cs4',p:{end:'cone',dribble:1},
   task:`يتنقل بالكرة بين الأقماع مطبقاً ${f} ثم يمرّر`,flow:'① ينطّط الكرة أو يحملها حسب القاعدة بين الأقماع ② يرفع رأسه ليرى زميله ③ يمرر ويعود من خارج المسار',
   cond:'لمس قمع أو فقدان الكرة = إعادة المقطع',safe:'تحكم هادئ ومسافة بين المنطلقين',fun:'مراوغة الأبطال'},
  {t:'الدفاع والهجوم',k:'team',eq:'bl1 cl2',p:{end:'cone',duel:1},
   task:`يهاجم نحو الهدف ويدافع زميله دون احتكاك مطبقاً ${f}`,flow:'① يحاول المهاجم العبور بالكرة نحو الهدف ② يغلق المدافع الطريق بجسمه دون لمس ③ يتبادلان الدور عند الصافرة',
   cond:'الاحتكاك أو الدفع = نقطة للخصم',safe:'دفاع بالتموضع فقط وبلا لمس',fun:'عبور أم إغلاق؟'},
  {t:'قذف الهدف',k:'team',eq:'bl1 bn1',p:{end:'bin',shoot:1},
   task:`يقذف الكرة نحو الهدف بعد تمريرتين مطبقاً ${f}`,flow:'① يتبادل الفريق تمريرتين ② يقذف الثالث نحو السلة أو الهدف ③ يسترجع الكرة ويعيدها لبداية المسار',
   cond:'القذف بعد تمريرتين شرط لاحتساب النقطة',safe:'لا أحد أمام الهدف أثناء القذف',fun:'قذفة الفوز'},
  {t:'خريطة الملعب',k:'team',eq:'cs6 bl1',p:{end:'cone',map:1},
   task:`يحدّد خطوط الملعب ويقف في موقعه مطبقاً ${f}`,flow:'① يضع الأقماع على خطوط الملعب المصغر ② يقف كل لاعب في موقعه ③ يتبادلون المواقع عند الصافرة دون ازدحام',
   cond:'الوقوف في الموقع الصحيح واحترام القاعدة شرط للنقطة',safe:'تنقل هادئ وبلا احتكاك',fun:'خريطة فريقنا'}],
 safety:[
  {t:'مجال الأمان',k:'safety',eq:'cl2 bs1',p:{end:'cone',thr:'ballsm',td:4},
   task:`يحترم ${f} فيقف خلف خط الأمان ويرمي عند الإشارة فقط`,flow:'① يقف خلف الخط وينتظر الإشارة ② يرمي نحو الهدف ③ يسترجع الكرة بعد إشارة ثانية فقط',
   cond:'الرمي أو الاسترجاع دون إشارة = إعادة',safe:'مجال رمي خالٍ ولا أحد أمامه',fun:'حارس الأمان'},
  {t:'إشارات السلامة',k:'zones',eq:'cs4 cl2',p:{zones:['تحرك','توقف','عد'],end:'cone'},
   task:`يستجيب لإشارات الأستاذ محترماً ${f}`,flow:'① يتحرك داخل المنطقة ② يتجمد عند صافرة التوقف ③ يعود لمكانه عند إشارة العودة',
   cond:'الاستجابة الصحيحة للإشارة شرط للنقطة',safe:'توقف فوري ومسافة بين المتعلمين',fun:'لعبة الإشارات'},
  {t:'مسافة الأمان',k:'pairs',eq:'cl2',p:{end:'cone',carry:'pair'},
   task:`يتنقل مع زميله محافظاً على مسافة أمان محترماً ${f}`,flow:'① ينطلق الزميلان متباعدين ② يحافظان على المسافة حتى القمع ③ يعودان بنفس التباعد',
   cond:'الاقتراب الخطير أو الاحتكاك = إعادة',safe:'ذراعان ممدودتان مقياساً للمسافة',fun:'فقاعة الأمان'},
  {t:'الآمن والخطير',k:'safety',eq:'cs4 cl2',p:{end:'cone',zones2:1},
   task:`يميّز المنطقة الآمنة من الخطيرة ويتنقل إلى الآمنة محترماً ${f}`,flow:'① ينظر إلى المنطقتين الملونتين ② ينتقل إلى المنطقة الآمنة عند الصافرة ③ يشرح لزميله لماذا هي آمنة',
   cond:'اختيار المنطقة الآمنة شرط للنقطة',safe:'تنقل ماشياً وبلا ازدحام',fun:'اختر الأمان'}]};
 const list=V[cat]||V.move;
 return list.map(v=>Object.assign({},v,{p:Object.assign({},P,v.p)}))}
const PHASE=['',' — التثبيت',' — التوظيف',' — التحدي'];
function clause(cat,f,head){
 if(cat==='move'){
  if(f==='الازدحام')return 'تجنب الازدحام أثناء التنقل';
  if(f==='دارة مغلقة')return 'التنقل في دارة مغلقة';
  if(f==='متعرج')return 'التنقل في مسار متعرج';
  if(/^على (محور|منحنى|خط)/.test(f))return 'الجري '+f;
  if(/^(في|أثناء) /.test(f))return (head||'الحركة')+' '+f;
  if(/^حسب وتائر/.test(f))return 'الحركة بوتيرة '+f.replace(/^حسب وتائر\s*/,'');
  if(/^(بطيئة|متوسطة|سريعة)$/.test(f))return 'الحركة بوتيرة '+f;
  if(f==='عمل الأطراف')return 'عمل الأطراف أثناء التنقل';
  if(f==='خفض السرعة')return 'خفض السرعة تدريجياً';
 }
 if(cat==='throw'){
  if(/^(قريب|بعيد|جانبي|أمامي|خلفي)$/.test(f))return 'الرمي ال'+f;
  if(f==='دحرجة')return 'دحرجة الكرة على الأرض';
 }
 if(cat==='safety'&&/آمن/.test(f)&&/خطير/.test(f))return 'التمييز بين الآمن والخطير';
 if(cat==='team'&&/الأخطاء/.test(f))return 'مبادئ التكتيك الأولية';
 if(cat==='space'){
  if(f==='المسافات')return 'ضبط مسافات الرمي';
  if(f==='الأبعاد')return 'ضبط أبعاد الفضاء';
  if(f==='المجالات')return 'ضبط مجالات الممارسة';
 }
 if(cat==='pose'){
  if(/^من /.test(f))return 'الانطلاق من وضعية '+f.slice(3);
  if(/^(على الظهر|على الجنب|على البطن)$/.test(f))return 'الاستلقاء '+f;
  if(f==='على الركبتين')return 'الوقوف على الركبتين';
 }
 return f}
function preferred(cat,f){
 const t=f;
 if(cat==='team'){if(/قواعد|أخطاء|ملعب|توزيع|مفاهيم/.test(t))return 4;if(/قذف/.test(t))return 3;
  if(/دفاع|هجوم/.test(t))return 2;if(/مراوغ|تنقل بالكرة/.test(t))return 1;if(/تمرير|مسك/.test(t))return 0}
 if(cat==='throw'){if(/أبعد|بعيد/.test(t))return 1;if(/علو|دقة|مكان معين|حدود|قريب/.test(t))return 0;
  if(/اقتراب|من حركة|استثمار الجري/.test(t))return 3;if(/ثبات/.test(t))return 0}
 if(cat==='jump'){if(/أبعد/.test(t))return 2;if(/متتالية|تبادلية/.test(t))return 1;
  if(/اقتراب|استثمار الجري|إيقاع/.test(t))return 3;return 0}
 if(cat==='move'){if(/وتيرة|وتائر|سرعة|تسارع|إيقاع|بطيئة|متوسطة|سريعة/.test(t))return 0;
  if(/متعرج|منعرج|اتجاه|إفلات|موانع|دارة/.test(t))return 1;if(/ثنائي|زميل|اقتراب|ابتعاد|ازدحام/.test(t))return 3}
 if(cat==='pose'){if(/تحول|ترابط|تتابع/.test(t))return 2;if(/ثبات|توازن|رجل واحدة/.test(t))return 3}
 if(cat==='gym'){if(/ثبات|توازن|شمعة|نجمة/.test(t))return 2;if(/سلسلة/.test(t))return 1;return 0}
 if(cat==='space'){if(/صفوف|أعداد|تشكيل|أقران/.test(t))return 1;if(/مشاركة|ازدحام|انتشار/.test(t))return 2;
  if(/معالم|حدود/.test(t))return 0}
 if(cat==='store'){if(/تسليم|استلام/.test(t))return 1;if(/تنظيف|تخزين/.test(t))return 2;if(/ترتيب/.test(t))return 0}
 if(cat==='safety'){if(/مجال|مسافات الرمي/.test(t))return 0;if(/تعليمات|إشارة/.test(t))return 1;
  if(/سلامة زملاء|مسافة/.test(t))return 2;if(/آمن|خطير/.test(t))return 3;return 0}
 return -1}
function buildWS(y,phrase,unitIdx,j,phase,occ){occ=occ==null?j:occ;
 let cat=classify(phrase.text,phrase.head);
 const fo=focusOf(phrase);
 let sub=fo.subs?fo.subs[j%fo.subs.length]:null;
 let f=sub&&cat!=='move'?sub:fo.f;
 // محتوى مركب: تناوب الفئتين عبر الورشات
 if(/الجري والرمي/.test(phrase.text)){cat=j%2?'move':'throw';f=j%2?'الجري':'الرمي';sub=null}
 else if(/الوثب أو الرمي/.test(phrase.text)){cat=j%2?'throw':'jump';f=j%2?'الرمي':'الوثب';sub=null}
 else if(sub==='الوسائل'&&cat==='space')cat='store';
 if(/المشي الجانبي/.test(phrase.text)&&/المشي خلفا/.test(phrase.text)){cat='move';f=j%2?'المشي خلفاً':'المشي الجانبي';sub=null}
 const cf=clause(cat,f,phrase.head);
 const list=variants(cat,{f:cf,sub:sub||cf,y,phase,head:phrase.head});
 const pref=preferred(cat,f);
 let order=list.map((_,i)=>(unitIdx+i)%list.length);
 if(pref>=0)order=[pref,...order.filter(x=>x!==pref)];
 if(cat==='throw'&&/ثبات/.test(f))order=order.filter(x=>x!==3);
 if(cat==='store'){const act=sub||f;
  if(/تسليم|استلام/.test(act))order=[1,0,3,2];
  else if(/تنظيف/.test(act))order=[2,0,3,1];
  else if(/تخزين/.test(act))order=[2,0,3,1];
  else if(/ترتيب/.test(act))order=[0,3,2,1]}
 if(cat==='safety'&&/آمن/.test(f)&&/خطير/.test(f))order=[3,1,2,0];
 if(cat==='team'&&/قواعد|أخطاء|ملعب|أطوال/.test(f))order=[4,0,2,1,3];
 const v=list[order[occ%order.length]];
 const w={t:v.t+(sub&&cat!=='move'?' — '+sub:'')+(PHASE[phase]||''),k:v.k,eq:v.eq,
  task:v.task,cond:v.cond,flow:v.flow,safe:v.safe,fun:v.fun,cat,
  win:'نقطة لكل أداء صحيح، ويفوز الفريق الأكثر نقاطاً عند انتهاء الوقت',
  p:Object.assign({kind:v.k,d:D[y]},v.p)};
 if(sub==='الجلة')w.cond+='؛ لا تُرمى الجلة، تُحمل بيدين وتوضع بهدوء';
 if(phase===3)w.win='نقطة لكل أداء صحيح ونقطة إضافية لأول فريق يكمل جميع أفراده، ويفوز الأكثر نقاطاً';
 return w}
function pickWS(y,phrases,unitIdx,phase,N){N=N||4;
 const out=Array.from({length:N},(_,j)=>buildWS(y,phrases[j%phrases.length],unitIdx,j,phase,Math.floor(j/phrases.length)));
 const seen=new Set();out.forEach(w=>{const key=w.t+'|'+w.task;
  if(seen.has(key)){w.t+=' — التحدي';w.cond+='؛ وفي التحدي مسافة أطول أو شرط أصعب يحدده الأستاذ'}seen.add(key)});
 window.GEN.autofix(out);return out}
function course(y,phrases,N){N=N||4;
 const picked=[];const seen=new Set();
 for(const p of phrases){const c=classify(p.text,p.head);if(!seen.has(c)){seen.add(c);picked.push(p)}if(picked.length>=N)break}
 let i=0;while(picked.length<N)picked.push(phrases[i++%phrases.length]);
 return picked.slice(0,N).map((p,j)=>{const w=buildWS(y,p,0,j,0,0);
  return Object.assign(w,{t:'محطة '+(j+1)+' — '+w.t.split(' — ')[0]})})}

/* ---------- تعلمات مختصرة بأفعال يتعرف / يوظف / يحترم ---------- */
const LVERB=['يتعرف','يوظف','يحترم'];
const SHORT=[
 [/مختلف الوضعيات الطبيعية المألوفة وغير المألوفة في محيطه المباشر/,'الوضعيات الطبيعية'],
 [/تكامل أطرافه ويستثمرها في الوضعيات مألوفة وغير مألوفة حسب الموقف/,'تكامل أطرافه في الوضعيات'],
 [/القواعد العامة عند أخذ مختلف الوضعيات/,'قواعد أخذ الوضعيات'],
 [/الوضعيات والتنقلات والمواقف ومختلف التنظيمات/,'الوضعيات والتنقلات'],
 [/الموقف بما يتماشى وإمكانياته الفردية في مختلف الوضعيات/,'إمكانياته في الوضعيات'],
 [/سلامة وأمن زملائه/,'سلامة زملائه'],
 [/كيفية الربط بين تدرج جملة من الحركات \(الجري، الرمي\)/,'الربط بين الجري والرمي'],
 [/بالتعليمات والتوجيهات المناسبة عند الرمي والجري/,'تعليمات الجري والرمي'],
 [/التعليمات والتوجيهات المقدمة/,'التعليمات المقدمة'],
 [/وضعيات الجسم وعمل الأطراف ووتيرة الجري ضمن مجموعة/,'وضعية الجسم ووتيرة الجري'],
 [/جسمه وعمل أطرافه وفق مختلف وضعيات التنقل/,'جسمه وأطرافه في التنقل'],
 [/مع المجموعة/,'العمل مع المجموعة'],
 [/الوضعيات الملائمة للجسم في وضعيات الجري والوثب للرمي وكيفيات تعديلها/,'وضعية الجسم في الجري والوثب والرمي'],
 [/وضعيات جسمه حسب مختلف المواقف/,'وضعية جسمه حسب الموقف'],
 [/مختلف الوضعيات المناسبة حسب الموقف/,'الوضعية المناسبة للموقف'],
 [/مختلف الحركات القاعدية والتحولات/,'الحركات القاعدية والتحولات'],
 [/مختلف الحركات القاعدية عند التحول/,'الحركات القاعدية عند التحول'],
 [/مختلف الحركات ومسارات التحول/,'الحركات ومسارات التحول'],
 [/الحركات القاعدية الملائمة وتكامل عمل الأطراف في مختلف الوضعيات/,'الحركات القاعدية وتكامل الأطراف'],
 [/الحركات القاعدية الملائمة في مختلف الوضعيات/,'الحركات القاعدية في الوضعيات'],
 [/على حسن أداء مختلف الحركات/,'حسن أداء الحركات'],
 [/الحركات القاعدية حسب وتائرها والقواعد الأمنية/,'الحركات القاعدية ووتائرها'],
 [/الحركات القاعدية ويلتزم بالقواعد الأمنية/,'الحركات القاعدية بأمان'],
 [/أنماط الوثب والرمي وعلى الحركات القاعدية وضوابطها، وعلى فضاء الممارسة المتاح/,'أنماط الوثب والرمي'],
 [/أنماط الوثب والرمي والحركات القاعدية للجمباز/,'الوثب والرمي والجمباز'],
 [/أخلاقيات الممارسة/,'أخلاقيات الممارسة'],
 [/الحركات القاعدية المرتبطة بالجري للوثب، للرمي حسب نوعية الأداة المستعملة/,'الحركات القاعدية للوثب والرمي'],
 [/الدينامية المناسبة حسب الوضعية والموقف/,'الدينامية المناسبة للموقف'],
 [/بالتقنيات الملائمة للوضعية وللموقف/,'التقنيات الملائمة للموقف'],
 [/فضاءات الممارسة وضوابطها ومختلف التشكيلات والتنقلات المنتظمة/,'فضاء الممارسة وضوابطه'],
 [/فضاءات الممارسة وفق معالمها وقواعدها/,'فضاء الممارسة وفق معالمه'],
 [/على فضاءات الممارسة/,'فضاء الممارسة'],
 [/الوسائل وكيفيات توظيفها وحفظها ومجالات استعمالها/,'الوسائل وكيفيات حفظها'],
 [/مختلف الوسائل بالكيفيات المناسبة ويحفظها/,'الوسائل وحفظها'],
 [/الوسائل ويحفظها/,'الوسائل وحفظها'],
 [/التصرفات القاعدية، وطرق التنقل بين المعالم، وعلى الرمي وقواعد المنافسة المناسبة/,'التنقل بين المعالم وقواعد المنافسة'],
 [/بين المعالم وفق قواعد المنافسة المناسبة/,'التنقل بين المعالم'],
 [/التنقل بين المعالم وفق قواعد المنافسة المناسبة/,'التنقل بين المعالم'],
 [/قواعد المنافسة/,'قواعد المنافسة'],
 [/قدرات جسمه للتنقل والرمي والوثب بما يناسب وفضاء الممارسة/,'التنقل والرمي والوثب في الفضاء'],
 [/الفضاء المتاح للتنقل والرمي والوثب/,'الفضاء المتاح للتنقل والرمي'],
 [/ضوابط الممارسة في الفضاء المتاح/,'ضوابط الممارسة في الفضاء'],
 [/بعض الألعاب الجماعية، ويتعرف على قواعدها/,'الألعاب الجماعية وقواعدها'],
 [/المفاهيم الأساسية للألعاب الجماعية ومبادئها الأولية/,'مفاهيم الألعاب الجماعية'],
 [/قواعد اللعب الجماعي الأساسية ومبادئه/,'قواعد اللعب الجماعي']];
function learnBase(compText,comp){let t=clean(compText).replace(/^[-–—•]\s*/,'');const v=LVERB[comp]||LVERB[0];
 if(!t)return v;
 t=t.replace(/^يجند\s+معارفه\s+الأساسية\s+المتعلقة\s+ب/,'').replace(/^يجند\s+معارفه\s+و\s*/,'').replace(/^يجند\s+/,'');
 // إزالة فعل المركبة الأصلي أياً كان
 t=t.replace(/^(يتعرف|يوظف|يحترم|ينفذ|يؤدي|يمارس|يختار|يلائم|يضبط|يستغل|يستخدم|ينتقل|يلتزم|يتقيد|يتعايش|يسهر|يحافظ|يصون|يستثمر)\s+/,'');
 for(const [re,rep] of SHORT)if(re.test(t)){t=t.replace(re,rep);break}
 t=t.replace(/^(على|ب|في)\s+/,'').replace(/^ب(?=[ء-ي])/,'');
 t=t.replace(/\bمختلف\b/g,'').replace(/\bكيفية\b/g,'').replace(/\s+/g,' ').trim();
 // قص عند حدود طبيعية إن بقي طويلاً
 if(t.length>34){for(const sep of [' حسب ',' وفق ',' عند ',' في محيط',' بما ',' وكيفيات','، وعلى ','، و']){
   const i=t.indexOf(sep);if(i>=14){t=t.slice(0,i);break}}}
 if(t.length>38){const w=t.split(' ');let s='';for(const x of w){if((s+' '+x).length>38)break;s=(s+' '+x).trim()}t=s}
 t=clean(t);
 if(comp===0)return 'يتعرف على '+t.replace(/^على\s+/,'');
 return v+' '+t}
function shortLearn(compText,comp,phrase){let base=learnBase(compText,comp);
 const fo=focusOf(phrase);let f=fo.subs?fo.subs.join(' و'):fo.f;
 if(/^(على|في|من|إلى|ل) /.test(f)&&phrase.head)f=phrase.head.length<=14?phrase.head+' '+f:phrase.head;
 f=dropWeak(f);
 if(f.length>26){const w=f.split(' ');let s='';for(const x of w){if((s+' '+x).length>26)break;s=(s+' '+x).trim()}f=dropWeak(s)}
 const cand=base+': '+f;
 return cand.length<=56?cand:base}
function critBlocks(t){return String(t||'').split(/\n/).map(s=>s.trim()).filter(Boolean)}
function critFor(t,comp){const b=critBlocks(t);if(!b.length)return '';const per=b.length/3;return b.slice(Math.floor(comp*per),Math.max(Math.floor(comp*per)+1,Math.floor((comp+1)*per))).join(' ')}

function generateYear(preset,y,plan,opts){const NW=Math.max(2,Math.min(6,(opts&&opts.workshops)||4));
 const seq=Array.isArray(preset)?preset:((PRESETS[preset]||PRESETS.P1)[y<=3?'low':'high']);
 const phrases=phrasesOf(plan);
 const nU=seq.reduce((a,s)=>a+(/^U(\d+)$/.test(s)?+/^U(\d+)$/.exec(s)[1]:0),0);
 let uk=0,ik=0;const rows=[];
 const FIXT={diag:['تقويم تشخيصي (مسلك فني)','يشخص مكتسباته القبلية في الميدان'],mom:['وضعية مشكلة انطلاقية (أم)','يكتشف وضعية مشكلة ويبحث عن حل لها'],g:['حصة الإدماج الكلي','يوظف موارد الميدان في وضعية مركبة'],f:['التقويم التحصيلي','يبرهن على تحكمه في الكفاءة الختامية']};
 seq.forEach(s=>{const m=/^U(\d+)$/.exec(s);
  if(m){for(let q=0;q<+m[1];q++,uk++){const comp=Math.floor(uk*3/nU);
   // توزيع العبارات على الوحدات: مجموعات متتالية إن كثرت، وتكرار بمراحل تدرج إن قلّت
   let unitPhrases,phase=0;
   if(phrases.length>=nU){const per=phrases.length/nU,a=Math.floor(uk*per),b=Math.max(a+1,Math.floor((uk+1)*per));
    unitPhrases=phrases.slice(a,Math.min(b,phrases.length))}
   else{const pi=Math.min(phrases.length-1,Math.floor(uk*phrases.length/nU));
    let occ=0;for(let q=0;q<uk;q++)if(Math.min(phrases.length-1,Math.floor(q*phrases.length/nU))===pi)occ++;
    unitPhrases=[phrases[pi]];phase=occ}
   let lastHead='';const ct=unitPhrases.map(p=>{const pre=p.head&&p.head!==lastHead&&!p.text.includes(p.head)&&p.head.length<=30?p.head+': ':'';lastHead=p.head;return pre+p.text}).join('؛ ');
   const lr=shortLearn((plan.comps||[])[comp],comp,unitPhrases[0]);
   const lab=y<=3?`وحدة تعليمية (${Math.floor(uk/2)+1} ${uk%2?'ب':'أ'})`:`وحدة تعليمية (${uk+1})`;
   rows.push({lab,kd:'unit',lr,ct,crit:critFor(plan.crit,comp),ws:pickWS(y,unitPhrases,uk,phase,NW)})}}
  else if(s==='i1'||s==='i2'){ik++;const us=rows.filter(r=>r.kd==='unit');
   const sel=Array.from({length:NW},(_,j)=>{const r=us.slice(-4)[j%Math.max(1,us.slice(-4).length)];
    const w=JSON.parse(JSON.stringify(r.ws[j%r.ws.length]));w.t='إدماج — '+w.t;return w});
   rows.push({lab:`حصة إدماجية (${ik})`,kd:'i',lr:'يدمج مكتسبات الوحدات السابقة',
    ct:'دمج '+us.slice(-NW).map(r=>r.ct.split('؛')[0].split('،')[0]).join(' و'),ws:sel})}
  else{const f=FIXT[s];const isC=s!=='g';
   rows.push(Object.assign({lab:f[0],kd:s,lr:f[1],ct:s==='diag'?'مسلك فني':s==='mom'?'الوضعية المشكلة الأم':s==='f'?'تقويم تحصيلي':'إدماج كلي'},
    isC?{course:true,story:(s==='diag'?'مسلك فني واحد بمحطات من محتوى الميدان يمر به كل متعلم وحده بالتتابع':s==='mom'?'وضعية مشكلة تضع المتعلم أمام محطات من محتوى الميدان ثم يبحث الفوج عن أنجع حل':'نسخة محسّنة من الوضعية الأم بمحطات من محتوى الميدان وشروط إضافية')+'. عدّل النص ليناسب ميدانك.',ws:course(y,phrases,NW)}
      :{ws:JSON.parse(JSON.stringify(Array.from({length:NW},(_,j)=>{const us=rows.filter(r=>r.kd==='unit');
        const r=us.slice(-4)[j%Math.max(1,us.slice(-4).length)];
        const w=JSON.parse(JSON.stringify(r.ws[(j+1)%r.ws.length]));w.t='إدماج كلي — '+w.t;return w})))}) )}});
 return {comps:(plan.comps||[]).slice(),glob:plan.glob,fin:plan.fin,kn:(plan.kn||[]).map(x=>x.slice()),crit:plan.crit||'',rows,gver:2}}
function seqFrom(c){c=c||{};const n=Math.max(0,+c.n||0),k=Math.max(0,+c.k||0),q=[];if(c.diag)q.push('diag');if(c.mom)q.push('mom');
 if(k===0){if(n)q.push('U'+n)}else{const base=Math.floor(n/k);let rem=n-base*k;for(let i=0;i<k;i++){const m=base+(i<rem?1:0);if(m)q.push('U'+m);q.push('i'+(i%2?2:1))}}
 if(c.g)q.push('g');if(c.f)q.push('f');return q}
const total=c=>seqFrom(c).reduce((a,s)=>a+(/^U(\d+)$/.test(s)?+s.slice(1):1),0);
const DEFCFG=(low)=>low?{n:12,k:2,diag:1,mom:1,g:1,f:1}:{n:6,k:2,diag:1,mom:1,g:1,f:1};
window.BANK={PRESETS,generateYear,parseRes,seqFrom,total,DEFCFG,learnBase,classify,phrasesOf};
})();
