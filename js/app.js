(function(){
const $=id=>document.getElementById(id);let MODE=localStorage.getItem('eps_mode')||'private';const KEY=()=>'eps_'+MODE+'_v3',COLS=['#1f4e79','#1b6b3a','#7a3b9a','#a8431b','#0e7490','#8a6d00'];
const DEFCAPS=Object.assign({},window.LIB.CAPS);
let S,Y=1,TAB='plan';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const NEWYEAR=()=>({comps:['','',''],glob:'',fin:'',crit:'',kn:[['فكري',''],['منهجي',''],['تواصلي',''],['شخصي واجتماعي','']],rows:[],res:''});
const normName=s=>String(s).replace(/[\s‏]/g,'').replace(/^ال/,'');
const defCfg=(first)=>({low:{n:12,k:2,diag:first?1:0,mom:1,g:1,f:1},high:first?{n:6,k:2,diag:1,mom:1,g:1,f:1}:{n:5,k:2,diag:0,mom:1,g:0,f:1}});
// عدد الحصص من مخطط حمومي 2026/2027: سنوات1-3 وضعيات17 حركات17 هيكلة19؛ سنوات4-5 وضعيات10 حركات9 هيكلة8
function defCfgFor(name){const n=normName(name||'');
 if(n.includes('هيكلة'))return{low:{n:14,k:2,diag:0,mom:1,g:1,f:1},high:{n:4,k:2,diag:0,mom:1,g:0,f:1}};
 if(n.includes('حركات'))return{low:{n:12,k:2,diag:0,mom:1,g:1,f:1},high:{n:5,k:2,diag:0,mom:1,g:0,f:1}};
 if(n.includes('وضعيات'))return{low:{n:12,k:2,diag:0,mom:1,g:1,f:1},high:{n:6,k:2,diag:0,mom:1,g:0,f:1}};
 return defCfg(false)}
/* ---------- حفظ وتحميل ---------- */
const DEFSET=()=>({workshops:4,pupils:32,durations:{low:60,y4:90,y5:60}});
function freshState(){return MODE==='private'?{teacher:'حمومي عبدالنور',school:'اسماعيل بن عمرو - ندرومة',court:'فضاء الممارسة',equip:Object.assign({},DEFCAPS),customEquip:[],settings:DEFSET(),cur:'d1',domains:Object.fromEntries(JSON.parse(JSON.stringify(window.BUILTIN_PLAN)).map(d=>[d.id,d]))}
 :{teacher:'',school:'',court:'',equip:Object.fromEntries(Object.keys(DEFCAPS).map(k=>[k,0])),customEquip:[],settings:DEFSET(),subscription:{active:false,code:''},cur:'d1',domains:Object.fromEntries(JSON.parse(JSON.stringify(window.BUILTIN_PLAN)).map(d=>[d.id,d]))}}

/* المخطط السنوي مضمّن للميادين الثلاثة: الفصل الثاني والثالث يولّدان بلا رفع ملف، والترحيل لا يمس تعديلات المستخدم */
function ensurePlan(){(window.BUILTIN_PLAN||[]).forEach(bp=>{let id=Object.keys(S.domains).find(k=>normName(S.domains[k].name)===normName(bp.name));
 if(!id){S.domains[bp.id]=JSON.parse(JSON.stringify(bp));return}
 const d=S.domains[id];d.years=d.years||{};if(!d.color)d.color=bp.color;
 [1,2,3,4,5].forEach(y=>{const b=bp.years[y],p=d.years[y];
  if(!p){d.years[y]=JSON.parse(JSON.stringify(b));return}
  if(!p.res||!p.res.trim()){p.res=b.res;p.comps=b.comps;p.glob=b.glob;p.fin=b.fin;p.kn=b.kn;p.crit=b.crit}
  if(!p.rows)p.rows=[]})})}
const expectedRows=(d,y)=>BANK.total(y<=3?d.cfg.low:d.cfg.high);
const needsGen=(d,y)=>{const p=d.years[y];return !!(p&&p.res&&p.res.trim()&&(!p.rows||p.rows.length!==expectedRows(d,y)||(p.rows.length&&!(p.gver>=12))))};
function load(){try{S=JSON.parse(localStorage.getItem(KEY()))}catch(e){}
 if(!S||!S.domains){let old=null;if(MODE==='private'){try{old=JSON.parse(localStorage.getItem('eps_app_v2'))||JSON.parse(localStorage.getItem('eps_app_v1'))}catch(e){}}
  S=old&&old.domains?old:freshState()}
 S.equip=Object.assign({},MODE==='private'?DEFCAPS:{},S.equip||{});S.court=S.court||(MODE==='private'?'فضاء الممارسة':'');if(/ملعب|كرة يد|كرة اليد/.test(S.court))S.court='فضاء الممارسة';
 S.settings=Object.assign(DEFSET(),S.settings||{});S.settings.durations=Object.assign(DEFSET().durations,S.settings.durations||{});S.customEquip=S.customEquip||[];
 if(MODE==='teachers')S.subscription=S.subscription||{active:false,code:''};
 ensurePlan();Object.values(S.domains).forEach((d,i)=>{if(!d.cfg||d.cfgV<2){d.cfg=defCfgFor(d.name);d.cfgV=2}if(!d.years)d.years={}});
 if(!S.domains[S.cur])S.cur=Object.keys(S.domains)[0];applyEquip();
 // ترحيل v5.5: الوحدات القديمة جمعت عدة محتويات تعلم في وحدة واحدة؛
 // تُعاد مرة واحدة تلقائياً بمحتوى تعلم واحد لكل وحدة وتعلمات مختلفة
 let migrated=0;Object.values(S.domains).forEach(d=>[1,2,3,4,5].forEach(y=>{const p=d.years[y];
  if(p&&p.rows&&p.rows.length&&!(p.gver>=12)&&p.res&&p.res.trim()){genYear(y,d);migrated++}}));
 if(migrated)save()}
function save(){try{localStorage.setItem(KEY(),JSON.stringify(S))}catch(e){toast('تعذّر الحفظ في المتصفح (التخزين ممنوع)')}}
function applyEquip(){Object.assign(window.LIB.CAPS,S.equip)}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
function msg(id,t,cls){const e=$(id);e.hidden=!t;e.textContent=t||'';e.className='msg '+(cls||'')}
function arm(btn,label,fn){ // تأكيد بنقرتين بدل confirm()
 if(btn._arm){clearTimeout(btn._t);btn.textContent=btn._old;btn._arm=0;return fn()}
 btn._old=btn.textContent;btn.textContent=label;btn._arm=1;btn._t=setTimeout(()=>{btn.textContent=btn._old;btn._arm=0},3500)}
const dom=()=>S.domains[S.cur];
function yd(){const d=dom();if(!d.years[Y])d.years[Y]=NEWYEAR();return d.years[Y]}
function theme(){const c=dom().color;document.documentElement.style.setProperty('--c',c);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}
/* ---------- النمط الليلي ---------- */
function setDark(on){document.documentElement.dataset.theme=on?'dark':'light';const b=$('dark');if(b){b.textContent=on?'☀️':'🌙';b.setAttribute('aria-pressed',on?'true':'false');b.title=on?'النمط النهاري':'النمط الليلي';b.setAttribute('aria-label',b.title)}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=on?'#071f1b':'#14957f';try{localStorage.setItem('eps_dark',on?'1':'0')}catch(e){}}
function initDark(){let v=null;try{v=localStorage.getItem('eps_dark')}catch(e){}if(v===null)v=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'1':'0';setDark(v==='1');$('dark').onclick=()=>setDark(document.documentElement.dataset.theme!=='dark')}
/* ---------- التبويبات ---------- */
function go(t){TAB=t;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id==='t-'+t));if(t==='home')renderHome();if(t==='out')fillOut();if(t==='dom'){fillDom();fillYear()}if(t==='settings')fillSettings();window.scrollTo(0,0)}
/* ---------- استيراد المخطط ---------- */
async function importPdf(file){
 msg('impMsg','⏳ جارٍ قراءة الملف…');$('impSum').innerHTML='';
 try{const U=t=>URL.createObjectURL(new Blob([t],{type:'text/javascript'}));const pdfjs=await import(U(window.__PDF_MAIN));pdfjs.GlobalWorkerOptions.workerSrc=U(window.__PDF_WORKER);
  const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;const pages=[];
  for(let n=1;n<=doc.numPages;n++){const pg=await doc.getPage(n),f=841.89/pg.view[2],tc=await pg.getTextContent();
   pages.push(tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4]*f,y:i.transform[5]*f,w:i.width*f})))}
  const r=PLAN.parseAll(pages);const ys=Object.keys(r.years).filter(y=>r.years[y].doms.length);
  if(!ys.length)throw new Error('لم أتعرّف على جدول المخطط السنوي. تأكد أن الملف بنفس النموذج (صفحة لكل سنة).');
  if(r.teacher)S.teacher=r.teacher;if(r.school)S.school=r.school;
  let nd=0;const sum=[];
  ys.forEach(y=>{const p=r.years[y];sum.push(`<div><b>السنة ${GEN.LV[y]}</b> — ${p.doms.length} ميادين: ${p.doms.map(d=>esc(d.name)).join('، ')}</div>`);
   p.doms.forEach(pd=>{const key=normName(pd.name);let id=Object.keys(S.domains).find(k=>normName(S.domains[k].name)===key);
    if(!id){id='d'+Date.now()+Math.floor(Math.random()*999);const i=Object.keys(S.domains).length;S.domains[id]={id,name:pd.name,color:COLS[i%COLS.length],cfg:defCfgFor(pd.name),cfgV:2,years:{}};nd++}
    const d=S.domains[id];const old=d.years[y]||NEWYEAR();
    d.years[y]=Object.assign(old,{glob:p.glob,fin:pd.fin,comps:pd.comps,kn:pd.kn,res:pd.res,crit:pd.crit||''})})});
  save();msg('impMsg',`✔ تم استخراج ${ys.length} سنوات${nd?` وإنشاء ${nd} ميدان جديد`:''}. راجع النتيجة ثم انتقل إلى الخطوة التالية.`,'ok');$('impSum').innerHTML=sum.join('');
  fillDom();fillYear();fillOut();$('nextEq').hidden=false;toast('تم استيراد المخطط السنوي')
 }catch(e){console.error(e);msg('impMsg','تعذّر الاستيراد: '+(e&&e.message||e)+(location.protocol==='file:'?' — افتح التطبيق من رابطه على GitHub Pages لا من الملف المحلي.':''),'err')}}
/* ---------- العتاد ---------- */
function fillEquip(){const L=window.LIB;$('eq').innerHTML=L.ORDER.map(c=>`<div><span>${L.NAMES[c]}</span><button data-c="${c}" data-d="-1">−</button><input type="number" min="0" max="99" data-c="${c}" value="${S.equip[c]}"><button data-c="${c}" data-d="1">+</button></div>`).join('');
 $('eq').querySelectorAll('button').forEach(b=>b.onclick=()=>setEq(b.dataset.c,S.equip[b.dataset.c]+ +b.dataset.d));
 $('eq').querySelectorAll('input').forEach(i=>i.onchange=()=>setEq(i.dataset.c,+i.value));$('court').value=S.court}
function setEq(c,v){v=Math.max(0,Math.min(99,Math.round(+v||0)));S.equip[c]=v;applyEquip();save();fillEquip();setSummary()}
function setSummary(){const st=S.settings,per=Math.max(1,Math.round(st.pupils/st.workshops));const el=$('setSummary');if(el)el.innerHTML=`<span><b>${st.workshops}</b> ورشات</span><span><b>${st.pupils}</b> تلميذاً</span><span>حوالي <b>${per}</b> في كل فوج</span><span>الوسائل مقسمة على <b>${st.workshops}</b></span>`}
function adaptRows(){const N=S.settings.workshops;Object.values(S.domains).forEach(d=>Object.values(d.years||{}).forEach(y=>(y.rows||[]).forEach(r=>{if(!r.ws||!r.ws.length)return;while(r.ws.length<N)r.ws.push(JSON.parse(JSON.stringify(r.ws[r.ws.length%Math.max(1,r.ws.length)])));r.ws=r.ws.slice(0,N)})))}
function fillSettings(){$('teacher').value=S.teacher||'';$('school').value=S.school||'';$('court').value=S.court||'';
 $('workshops').value=S.settings.workshops;$('pupils').value=S.settings.pupils;$('durLow').value=S.settings.durations.low;$('dur4').value=S.settings.durations.y4;$('dur5').value=S.settings.durations.y5;
 fillEquip();fillCustomEq();setSummary();fillSub();
 $('modePrivate').classList.toggle('on',MODE==='private');$('modeTeachers').classList.toggle('on',MODE==='teachers')}
function fillCustomEq(){$('customEq').innerHTML=S.customEquip.length?S.customEquip.map((x,i)=>`<div class="eqrow"><input data-i="${i}" data-f="name" value="${esc(x.name)}" aria-label="اسم الوسيلة"><input data-i="${i}" data-f="qty" type="number" min="0" max="99" value="${x.qty}" aria-label="الكمية"><button class="b d" data-del="${i}">حذف</button></div>`).join(''):'<p class="hint">لا وسائل إضافية بعد.</p>';
 $('customEq').querySelectorAll('input').forEach(el=>el.onchange=()=>{const x=S.customEquip[+el.dataset.i];x[el.dataset.f]=el.dataset.f==='qty'?Math.max(0,Math.min(99,+el.value||0)):el.value;save()});
 $('customEq').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{S.customEquip.splice(+b.dataset.del,1);save();fillCustomEq()})}
function fillSub(){const box=$('subBox');if(!box)return;box.hidden=MODE!=='teachers';if(MODE!=='teachers')return;
 $('subState').textContent=S.subscription.active?'اشتراكك مفعّل على هذا الجهاز. يمكنك توليد الوحدات وطباعتها حسب عتادك.':'نسخة الأساتذة: أدخل كود الاشتراك الذي اشتريته لتفعيل التوليد والطباعة. بياناتك وعتادك يبقيان في جهازك.'}
function locked(){return MODE==='teachers'&&!(S.subscription&&S.subscription.active)}
function switchMode(m){if(m===MODE)return;save();MODE=m;try{localStorage.setItem('eps_mode',m)}catch(e){}load();OD=null;OY=null;fillSettings();fillDom();fillYear();go(m==='private'?'home':'settings');toast(m==='private'?'نسختك الخاصة ببياناتك':'نسخة الأساتذة — بيانات فارغة واشتراك بكود')}
/* ---------- الميادين ---------- */
function cfgHtml(k){const c=dom().cfg[k];return `<div class="cfg"><div><label>الوحدات التعليمية</label><input type="number" min="0" max="40" data-k="${k}" data-f="n" value="${c.n}"></div><div><label>حصص الإدماج</label><input type="number" min="0" max="8" data-k="${k}" data-f="k" value="${c.k}"></div></div>`+
 [['diag','تقويم تشخيصي'],['mom','وضعية مشكلة انطلاقية (أم)'],['g','إدماج كلي'],['f','تقويم تحصيلي']].map(([f,t])=>`<label class="ck"><input type="checkbox" data-k="${k}" data-f="${f}" ${c[f]?'checked':''}>${t}</label>`).join('')+`<div class="tot" id="tot_${k}"></div>`}
function fillDom(){const ids=Object.keys(S.domains);$('domChips').innerHTML=ids.map(k=>`<button data-id="${k}" class="${k===S.cur?'on':''}" style="${k===S.cur?'':`border-color:${S.domains[k].color}`}">${esc(S.domains[k].name)}</button>`).join('');
 $('domChips').querySelectorAll('button').forEach(b=>b.onclick=()=>{readPlan();S.cur=b.dataset.id;save();fillDom();fillYear()});
 $('domName').value=dom().name;$('domColor').value=dom().color;theme();
 ['low','high'].forEach(k=>{$(k==='low'?'cfgLow':'cfgHigh').innerHTML=cfgHtml(k);totals(k)});
 document.querySelectorAll('#cfgLow [data-f],#cfgHigh [data-f]').forEach(i=>i.onchange=()=>{const c=dom().cfg[i.dataset.k];c[i.dataset.f]=i.type==='checkbox'?(i.checked?1:0):Math.max(0,+i.value||0);save();totals(i.dataset.k)})}
function totals(k){const c=dom().cfg[k];$('tot_'+k).textContent='المجموع: '+BANK.total(c)+' حصة'}
function fillYear(){const t=$('yTabs');t.innerHTML=[1,2,3,4,5].map(y=>{const has=dom().years[y]&&dom().years[y].rows.length;return `<button class="${y===Y?'on':''}" data-y="${y}">السنة ${GEN.LV[y]}${has?' ✓':''}</button>`}).join('');
 t.querySelectorAll('button').forEach(b=>b.onclick=()=>{readPlan();Y=+b.dataset.y;fillYear()});const y=yd();
 $('pGlob').value=y.glob||'';$('pFin').value=y.fin||'';[0,1,2].forEach(i=>$('pC'+i).value=(y.comps||[])[i]||'');[0,1,2,3].forEach(i=>$('pK'+i).value=((y.kn||[])[i]||[])[1]||'');$('pRes').value=y.res||'';const pc=$('pCrit');if(pc)pc.value=y.crit||'';
 fillRows();msg('genMsg',y.rows.length?`لهذه السنة ${y.rows.length} حصة جاهزة.`:(y.res?'لم تُولَّد حصص هذه السنة بعد — اضغط «توليد».':'لا يوجد مخطط لهذه السنة: ارفع ملف المخطط السنوي في الخطوة 1.'))}
function readPlan(){const y=yd();y.glob=$('pGlob').value;y.fin=$('pFin').value;y.comps=[0,1,2].map(i=>$('pC'+i).value);y.kn=['فكري','منهجي','تواصلي','شخصي واجتماعي'].map((n,i)=>[n,$('pK'+i).value]);y.res=$('pRes').value;const pc=$('pCrit');if(pc)y.crit=pc.value;save()}
function genYear(y,d){const p=d.years[y];if(!p||!p.res||!p.res.trim())return 0;const cfg=y<=3?d.cfg.low:d.cfg.high;
 const g=BANK.generateYear(BANK.seqFrom(cfg),y,{comps:p.comps,glob:p.glob,fin:p.fin,kn:p.kn,res:p.res,crit:p.crit},{workshops:S.settings.workshops,pupils:S.settings.pupils,seed:S.seed||0,domain:d.name});d.years[y]=Object.assign(g,{res:p.res});return g.rows.length}
function fillRows(){const y=yd();$('rows').innerHTML=y.rows.length?y.rows.map((r,i)=>`<div class="rowbox"><label>عنوان الحصة</label><input data-i="${i}" data-f="lab" value="${esc(r.lab)}"><label>التعلم</label><input data-i="${i}" data-f="lr" value="${esc(r.lr)}"><label>محتوى التعلم</label><input data-i="${i}" data-f="ct" value="${esc(r.ct)}">`+
 (r.course?`<label>نص المسلك</label><textarea data-i="${i}" data-f="story">${esc(r.story)}</textarea>`:'')+r.ws.map((w,j)=>`<div class="ws"><label>ورشة ${j+1} — الاسم</label><input data-i="${i}" data-j="${j}" data-f="t" value="${esc(w.t)}"><label>المهمة (محتوى التعلم)</label><input data-i="${i}" data-j="${j}" data-f="task" value="${esc(w.task)}"><label>السير (خطوات مرقمة قصيرة)</label><input data-i="${i}" data-j="${j}" data-f="flow" value="${esc(w.flow||'')}"><label>القانون</label><input data-i="${i}" data-j="${j}" data-f="cond" value="${esc(w.cond)}"><label>الفوز</label><input data-i="${i}" data-j="${j}" data-f="win" value="${esc(w.win||'')}"><label>وسائل الورشة (اتركها فارغة للقسمة التلقائية على الورشات)</label><input data-i="${i}" data-j="${j}" data-f="eqText" value="${esc(w.eqText||'')}"><label>توجيهات الورشة</label><input data-i="${i}" data-j="${j}" data-f="guide" value="${esc(w.guide||'')}"></div>`).join('')+'</div>').join(''):'<p style="color:var(--mu)">لا توجد حصص بعد.</p>';
 $('rows').querySelectorAll('[data-f]').forEach(el=>el.oninput=()=>{const r=yd().rows[+el.dataset.i];if(el.dataset.j!==undefined)r.ws[+el.dataset.j][el.dataset.f]=el.value;else r[el.dataset.f]=el.value;save()})}
/* ---------- عرض الوحدات والطباعة ---------- */
let OD=null,OY=null,V={kind:'memo',only:null};
const TERMS=[['الفصل الأول','الوضعيات والتنقلات'],['الفصل الثاني','الحركات القاعدية'],['الفصل الثالث','الهيكلة والبناء']];
const termOf=n=>{const t=TERMS.find(x=>normName(x[1])===normName(n));return t?t[0]+' — ':''};
const BD={unit:'وحدة تعليمية',i:'إدماج',g:'إدماج كلي',f:'تقويم تحصيلي',mom:'وضعية أم',diag:'تقويم تشخيصي'};
function readyYears(d){return [1,2,3,4,5].filter(y=>d.years[y]&&d.years[y].rows&&d.years[y].rows.length)}
function fillOut(){if(!S.domains[OD])OD=S.cur;const d=S.domains[OD];
 $('oDomChips').innerHTML=Object.keys(S.domains).map(k=>`<button data-id="${k}" class="${k===OD?'on':''}" style="${k===OD?`background:${S.domains[k].color};border-color:${S.domains[k].color}`:`border-color:${S.domains[k].color}`}">${esc(termOf(S.domains[k].name)+S.domains[k].name)}</button>`).join('');
 $('oDomChips').querySelectorAll('button').forEach(b=>b.onclick=()=>{OD=b.dataset.id;OY=null;fillOut()});
 $('termBtns').innerHTML=TERMS.map(([t,n])=>{const id=Object.keys(S.domains).find(k=>normName(S.domains[k].name)===normName(n));const dd=id?S.domains[id]:null;const cnt=dd?readyYears(dd).reduce((a,y)=>a+dd.years[y].rows.length,0):0;return `<button class="b${id===OD?'':' s'}" data-term="${id||''}" ${id?'':'disabled'} style="${dd?`background:${dd.color};border-color:${dd.color};color:#fff`:''}">${t}<small>${n}${cnt?' · '+cnt+' حصة':''}</small></button>`}).join('');
 $('termBtns').querySelectorAll('button[data-term]').forEach(b=>b.onclick=()=>{if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}if(!b.dataset.term)return;OD=b.dataset.term;const dd=S.domains[OD];[1,2,3,4,5].forEach(y=>{if(needsGen(dd,y))genYear(y,dd)});save();OY='all';fillOut();toast('تم توليد '+termOf(dd.name)+dd.name+' لجميع السنوات')});
 document.documentElement.style.setProperty('--c',d.color);
 const ys=readyYears(d);if(OY!=='all'&&!ys.includes(OY))OY=ys[0]||null;const tot=ys.reduce((a,y)=>a+d.years[y].rows.length,0);
 $('oYearChips').innerHTML=ys.length?`<button data-y="all" class="${OY==='all'?'on':''}">جميع السنوات (${tot})</button>`+ys.map(y=>`<button data-y="${y}" class="${y===OY?'on':''}">السنة ${GEN.LV[y]} (${d.years[y].rows.length})</button>`).join(''):'';
 $('oYearChips').querySelectorAll('button').forEach(b=>b.onclick=()=>{OY=b.dataset.y==='all'?'all':+b.dataset.y;fillOut()});
 if(!OY){$('pack').innerHTML='<div class="msg">لا توجد حصص جاهزة لهذا الميدان بعد. انتقل إلى الخطوة 3 واضغط «توليد».</div>';$('ucards').innerHTML='';msg('viol','');return}
 const n=OY==='all'?tot:d.years[OY].rows.length;
 $('pack').innerHTML=`<div class="pack"><div class="pi">${esc(termOf(d.name)+d.name)} — ${OY==='all'?'جميع السنوات (1-5)':'السنة '+GEN.LV[OY]+' ابتدائي'} · ${n} حصة</div><button class="b" data-k="memo">📄 ${OY==='all'?'مذكرات الميدان لجميع السنوات':'مذكرات السنة'}<small>${n} مذكرة</small></button><button class="b s" data-k="clips">🗺 ${OY==='all'?'مقاطع جميع السنوات':'مقطع السنة'}<small>A4 أفقي</small></button><button class="b s" data-k="both">🖨 المقطع + الوحدات معًا<small>${OY==='all'?'كل سنة: مقطعها ووحداتها':'مقطع ومذكرات هذه السنة'}</small></button></div>`;
 $('pack').querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.k==='both'?printBoth():openViewer(b.dataset.k,null));
 const card=(r,i,y)=>`<div class="uc ${r.kd||'unit'}" data-i="${i}" data-y="${y}"><div class="tp"><div class="n">${i+1}</div><div class="lb">${OY==='all'?'السنة '+GEN.LV[y]+' — ':''}${esc(r.lab)}</div><span class="bd">${BD[r.kd]||'حصة'}</span></div><div class="lr">${esc(r.lr)}</div><div class="ct">${esc(r.ct)}</div><div class="wp">${(r.ws||[]).map(w=>`<span>${esc(String(w.t).split(' — ')[0])}</span>`).join('')}</div><button class="b d ureset" data-i="${i}" data-y="${y}" title="محو تعديلات هذه الوحدة والبدء من جديد">↺ إعادة هذه الوحدة</button></div>`;
 $('ucards').innerHTML=OY==='all'?ys.map(y=>`<h3 style="color:var(--c);margin:14px 0 4px">السنة ${GEN.LV[y]} ابتدائي (${d.years[y].rows.length} حصة)</h3>`+d.years[y].rows.map((r,i)=>card(r,i,y)).join('')).join(''):d.years[OY].rows.map((r,i)=>card(r,i,OY)).join('');
 $('ucards').querySelectorAll('.uc').forEach(c=>c.onclick=()=>openViewer('memo',{y:+c.dataset.y,i:+c.dataset.i}));
 $('ucards').querySelectorAll('.ureset').forEach(b=>b.onclick=e=>{e.stopPropagation();arm(b,'سيُمحى تعديل هذه الوحدة — اضغط للتأكيد',()=>resetUnit(+b.dataset.y,+b.dataset.i))});viol(d)}
function resetUnit(y,i){const d=S.domains[OD],p=d.years[y];if(!p||!p.res)return toast('لا يوجد مخطط لهذه السنة');
 const cfg=y<=3?d.cfg.low:d.cfg.high;
 const g=BANK.generateYear(BANK.seqFrom(cfg),y,{comps:p.comps,glob:p.glob,fin:p.fin,kn:p.kn,res:p.res,crit:p.crit},{workshops:S.settings.workshops,pupils:S.settings.pupils,seed:(S.seed=(S.seed||0)+1),domain:d.name});
 if(g.rows[i]){p.rows[i]=g.rows[i];p.gver=12;save();fillOut();toast('أُعيدت الوحدة من جديد ومُحيت تعديلاتها ✔')}}
function viol(d){msg('viol','','')}
let DOCKEY='',DOCVAL='';
function docOf(kind,only){const d=S.domains[OD];const sig=kind+'|'+JSON.stringify(only)+'|'+OD+'|'+OY+'|'+S.teacher+'|'+S.school+'|'+S.court+'|'+JSON.stringify(S.settings)+'|'+JSON.stringify(S.customEquip)+'|'+[1,2,3,4,5].map(y=>{const r=(d.years[y]||{}).rows||[];let h=r.length;const j=JSON.stringify(r);for(let i=0;i<j.length;i+=97)h=(h*31+j.charCodeAt(i))>>>0;return h}).join(',');
 if(sig===DOCKEY)return DOCVAL;const out=docBuild(kind,only,d);DOCKEY=sig;DOCVAL=out;return out}
function docBuild(kind,only,d){if(only&&typeof only==='object')return GEN.buildDoc(kind,d,[only.y],{teacher:S.teacher,school:S.school,court:S.court,workshops:S.settings.workshops,pupils:S.settings.pupils,durations:S.settings.durations,customEquip:S.customEquip},only.i);return GEN.buildDoc(kind,d,OY==='all'?readyYears(d):[OY],{teacher:S.teacher,school:S.school,court:S.court,workshops:S.settings.workshops,pupils:S.settings.pupils,durations:S.settings.durations,customEquip:S.customEquip},only)}
function openViewer(kind,only){if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}V.kind=kind;V.only=only;const d=S.domains[OD];$('vt').textContent=termOf(d.name)+d.name+' — '+(only&&typeof only==='object'?'السنة '+GEN.LV[only.y]+' — '+d.years[only.y].rows[only.i].lab:OY==='all'?'جميع السنوات':'السنة '+GEN.LV[OY]);
 $('viewer').classList.add('on');document.body.style.overflow='hidden';showV()}
function showV(){$('vf').onload=null;document.querySelectorAll('#viewer .seg button').forEach(b=>b.classList.toggle('on',b.dataset.k===V.kind));$('vf').srcdoc=docOf(V.kind,V.kind==='clips'?null:V.only)}
function closeV(){$('viewer').classList.remove('on');document.body.style.overflow='';$('vf').srcdoc=''}
function printV(){const f=$('vf');try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('افتحه في نافذة جديدة ثم اطبع')}}
function printBoth(){openViewer('memo',null);const f=$('vf');f.onload=()=>{setTimeout(()=>{printV();setTimeout(()=>{V.kind='clips';showV();f.onload=()=>{setTimeout(printV,400)}},600)},400)}}

/* ---------- تحميل PDF داخل التطبيق (بلا تذييل المتصفح) ---------- */
let PDFLIBS=null;
function loadScript(src){return new Promise((res,rej)=>{const t=document.createElement('script');t.src=src;t.onload=res;t.onerror=()=>rej(new Error(src));document.head.appendChild(t)})}
function loadPdfLibs(){if(!PDFLIBS)PDFLIBS=(async()=>{if(!window.modernScreenshot)await loadScript('js/vendor/modern-screenshot.js');if(!(window.jspdf&&window.jspdf.jsPDF))await loadScript('js/vendor/jspdf.umd.min.js');return{domToJpeg:window.modernScreenshot.domToJpeg,jsPDF:window.jspdf.jsPDF}})();return PDFLIBS}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* جودة PDF: دقة طباعة عالية، تتكيف مع عدد الصفحات حتى لا يتضخم الملف والذاكرة */
function pdfQuality(land,pages){if(land||pages<=25)return{scale:2.6,quality:0.92};if(pages<=80)return{scale:2.3,quality:0.9};return{scale:2,quality:0.88}}
function pdfPageMB(land,pages){const q=pdfQuality(land,pages);return q.scale>=2.6?1:q.scale>=2.3?0.75:0.58}
async function downloadPdf(){
 const btn=$('vPdf'),old=btn.textContent;btn.disabled=true;
 try{
  btn.textContent='جارٍ تجهيز PDF…';
  const{domToJpeg,jsPDF}=await loadPdfLibs();
  const f=$('vf'),doc=f.contentDocument,win=f.contentWindow;
  if(!doc||!doc.querySelector('.page,.pg'))throw new Error('no pages');
  try{await doc.fonts.ready}catch(e){}
  win.dispatchEvent(new Event('beforeprint'));await sleep(350);
  const land=V.kind==='clips';
  const pages=[...doc.querySelectorAll(land?'.pg':'.page')];
  if(!pages.length)throw new Error('no pages');
  const bodyBg=doc.body.style.background,bodyPad=doc.body.style.padding;
  doc.body.style.background='#fff';doc.body.style.padding='0';
  pages.forEach(pg=>{pg.style.zoom='1';pg.style.margin='0';pg.style.boxShadow='none';pg.style.contentVisibility='visible'});
  await sleep(120);
  const pdf=new jsPDF({orientation:land?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const W=land?297:210,H=land?210:297;
  for(let i=0;i<pages.length;i++){
   btn.textContent=`جارٍ إنشاء PDF… ${i+1}/${pages.length}`;
   const img=await domToJpeg(pages[i],{...pdfQuality(land,pages.length),backgroundColor:'#ffffff'});
   if(i)pdf.addPage('a4',land?'landscape':'portrait');
   pdf.addImage(img,'JPEG',0,0,W,H,undefined,'FAST');
   if(i%4===3)await sleep(30);
  }
  doc.body.style.background=bodyBg;doc.body.style.padding=bodyPad;
  const d=S.domains[OD];
  const yr=(V.only&&typeof V.only==='object')?'year-'+V.only.y:(OY==='all'?'all-years':'year-'+OY);
  const name='EPS-'+(land?'segments-':'memos-')+pdfSlug(d.name)+'-'+yr+'.pdf';
  pdf.save(name);
  toast('تم تحميل PDF بلا رابط الموقع ✔');
  showV();
 }catch(e){console.error(e);toast('تعذّر إنشاء PDF — جرّب زر الطباعة');try{showV()}catch(_){}}
 btn.disabled=false;btn.textContent=old;
}

/* ---------- تحميل PDF باختيار الميادين: المذكرات والمقاطع ---------- */
let PDFKIND='memo',PDFBUSY=false;
const docSettings=()=>({teacher:S.teacher,school:S.school,court:S.court,workshops:S.settings.workshops,pupils:S.settings.pupils,durations:S.settings.durations,customEquip:S.customEquip});
function termDomains(){return TERMS.map(([term,name])=>{const id=termId(name);return id?{term,name,id,d:S.domains[id]}:null}).filter(Boolean)}
function pdfSlug(name){const n=normName(name||'');if(n.includes('وضعيات'))return 'positions';if(n.includes('حركات'))return 'movements';if(n.includes('هيكلة'))return 'structure';return 'domain'}
function ensureDomains(list){let changed=false;list.forEach(({d})=>[1,2,3,4,5].forEach(y=>{if(needsGen(d,y)){genYear(y,d);changed=true}}));if(changed)save()}
function pdfCounts(item){const ys=readyYears(item.d);return{years:ys,memos:ys.reduce((a,y)=>a+item.d.years[y].rows.length,0),clips:ys.length}}
function pdfPages(kind,list){return list.reduce((a,x)=>a+(kind==='clips'?pdfCounts(x).clips:pdfCounts(x).memos),0)}
function selectedPdfDomains(){const ids=[...document.querySelectorAll('#pdfDomains input:checked')].map(x=>x.value);return termDomains().filter(x=>ids.includes(x.id))}
function updatePdfSheet(){const list=termDomains(),sel=selectedPdfDomains(),pages=pdfPages(PDFKIND,sel),all=pdfPages(PDFKIND,list);
 $('pdfAll').checked=list.length>0&&sel.length===list.length;
 $('pdfAllInfo').textContent=(PDFKIND==='clips'?'المقاطع':'المذكرات')+' كلها · '+all+' صفحة في ملف واحد';
 $('pdfSheetNote').textContent=pages?('الحجم التقريبي '+(pages*pdfPageMB(PDFKIND==='clips',pages)).toFixed(pages>30?0:1)+' MB'+(pages>80?' — ملف كبير، قد يستغرق التوليد دقائق؛ خلّي التطبيق مفتوحاً حتى يكمل.':'')):'';
 $('pdfGo').disabled=PDFBUSY||!pages;
 $('pdfGo').textContent=pages?`⬇ تحميل PDF (${pages} صفحة)`:'اختر ميداناً واحداً على الأقل'}
function openPdfSheet(kind){if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}if(PDFBUSY)return;
 PDFKIND=kind;const list=termDomains();ensureDomains(list);
 $('pdfSheetTitle').textContent=kind==='clips'?'تحميل PDF المقاطع':'تحميل PDF المذكرات';
 $('pdfSheetSub').textContent=kind==='clips'?'اختر جميع الميادين أو ميادين بعينها. كل ميدان فيه مقاطع السنوات 1–5، A4 أفقي، في ملف واحد.':'اختر جميع الميادين أو ميادين بعينها. مذكرات السنوات 1–5، A4 عمودي، في ملف واحد.';
 $('pdfDomains').innerHTML=list.map(x=>{const c=pdfCounts(x),n=kind==='clips'?c.clips:c.memos;return `<label class="pdfOpt"><input type="checkbox" value="${x.id}" checked><span><b>${esc(x.term)} — ${esc(x.name)}</b><small>${kind==='clips'?n+' مقاطع':'مذكرات جميع السنوات · '+n+' مذكرة'}</small></span></label>`}).join('');
 document.querySelectorAll('#pdfDomains input').forEach(x=>x.onchange=updatePdfSheet);
 msg('pdfSheetMsg','');$('pdfSheet').hidden=false;document.body.style.overflow='hidden';updatePdfSheet()}
function closePdfSheet(){if(PDFBUSY)return;$('pdfSheet').hidden=true;document.body.style.overflow=''}
function loadPdfFrame(frame,html){return new Promise((res,rej)=>{const to=setTimeout(()=>rej(new Error('انتهت مهلة تجهيز الصفحات')),30000);
 frame.onload=()=>{clearTimeout(to);res()};frame.onerror=()=>{clearTimeout(to);rej(new Error('تعذّر تجهيز الصفحات'))};frame.srcdoc=html})}
async function downloadSelectedPdf(){
 if(PDFBUSY)return;const kind=PDFKIND,land=kind==='clips',sel=selectedPdfDomains(),total=pdfPages(kind,sel);
 if(!sel.length||!total)return msg('pdfSheetMsg','اختر ميداناً واحداً على الأقل.','err');
 PDFBUSY=true;const goBtn=$('pdfGo'),cancel=$('pdfCancel');
 goBtn.disabled=true;cancel.disabled=true;document.querySelectorAll('#pdfSheet input').forEach(x=>x.disabled=true);
 const progress=t=>{goBtn.textContent=t;msg('pdfSheetMsg',t);msg('pdfStatus',t)};
 try{
  progress('جارٍ تجهيز PDF…');
  const{domToJpeg,jsPDF}=await loadPdfLibs();
  let frame=$('pdfFrame');
  if(!frame){frame=document.createElement('iframe');frame.id='pdfFrame';frame.title='تجهيز PDF';frame.setAttribute('aria-hidden','true');
   frame.style.cssText='position:fixed;left:-10000px;top:0;width:850px;height:900px;opacity:0;pointer-events:none;border:0';document.body.appendChild(frame)}
  const pdf=new jsPDF({orientation:land?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const W=land?297:210,H=land?210:297;let done=0;
  for(const item of sel){for(const y of readyYears(item.d)){
   progress(`جارٍ تجهيز ${item.term} — السنة ${GEN.LV[y]}… ${done}/${total}`);
   await loadPdfFrame(frame,GEN.buildDoc(land?'clips':'memo',item.d,[y],docSettings(),null));
   const doc=frame.contentDocument,win=frame.contentWindow;
   if(!doc)throw new Error('تعذّر تجهيز الصفحات');
   try{await Promise.race([doc.fonts.ready,sleep(3000)])}catch(e){}
   win.dispatchEvent(new Event('beforeprint'));await sleep(350);
   const pages=[...doc.querySelectorAll(land?'.pg':'.page')];
   const expected=land?1:item.d.years[y].rows.length;
   if(pages.length!==expected)throw new Error('عدد الصفحات غير مكتمل في '+item.name+' — السنة '+GEN.LV[y]);
   doc.body.style.background='#fff';doc.body.style.padding='0';
   pages.forEach(pg=>{pg.style.zoom='1';pg.style.margin='0';pg.style.boxShadow='none';pg.style.contentVisibility='visible'});
   await sleep(120);
   for(const pg of pages){
    progress(`جارٍ إنشاء PDF… ${done+1}/${total} صفحة`);
    const img=await domToJpeg(pg,{...pdfQuality(land,total),backgroundColor:'#ffffff'});
    if(done)pdf.addPage('a4',land?'landscape':'portrait');
    pdf.addImage(img,'JPEG',0,0,W,H,undefined,'FAST');done++;
    await sleep(done%4===0?30:0);
   }
   frame.srcdoc='';await sleep(30);
  }}
  if(done!==total)throw new Error('عدد الصفحات غير مكتمل');
  const all=sel.length===termDomains().length;
  const scope=all?'all-domains':sel.map(x=>pdfSlug(x.name)).join('-');
  const name='EPS-'+(land?'segments-':'memos-')+scope+'-all-years.pdf';
  progress('جارٍ تحميل الملف… '+total+' صفحة');
  pdf.save(name);
  PDFBUSY=false;closePdfSheet();
  msg('pdfStatus','تم تحميل '+(land?'المقاطع':'المذكرات')+' في ملف واحد: '+total+' صفحة، بلا رابط الموقع ✔','ok');
  toast('تم تحميل PDF في ملف واحد ✔');fillOut();
 }catch(e){console.error(e);msg('pdfSheetMsg','تعذّر إنشاء PDF: '+(e&&e.message||e)+' — جرّب ميداناً واحداً أو زر الطباعة.','err');
  msg('pdfStatus','تعذّر إنشاء PDF — جرّب ميداناً واحداً أو زر الطباعة.','err')}
 PDFBUSY=false;cancel.disabled=false;document.querySelectorAll('#pdfSheet input').forEach(x=>x.disabled=false);updatePdfSheet();
}
function wirePdfSheet(){
 $('memoPdfBtn').onclick=()=>openPdfSheet('memo');
 $('clipsPdfBtn').onclick=()=>openPdfSheet('clips');
 $('pdfAll').onchange=e=>{document.querySelectorAll('#pdfDomains input').forEach(x=>x.checked=e.target.checked);updatePdfSheet()};
 $('pdfGo').onclick=downloadSelectedPdf;
 $('pdfCancel').onclick=closePdfSheet;
 $('pdfSheet').addEventListener('click',e=>{if(e.target.id==='pdfSheet')closePdfSheet()});
}
function wireViewer(){$('vClose').onclick=closeV;$('vPdf').onclick=downloadPdf;$('vPrint').onclick=printV;$('vOpen').onclick=()=>{const u=URL.createObjectURL(new Blob([docOf(V.kind,V.kind==='clips'?null:V.only)],{type:'text/html'}));if(!window.open(u,'_blank'))toast('المتصفح منع النافذة الجديدة')};
 document.querySelectorAll('#viewer .seg button').forEach(b=>b.onclick=()=>{V.kind=b.dataset.k;showV()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeV()})}
/* ---------- التثبيت ---------- */
let DP=null;
function wireInstall(){const b=$('inst');window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DP=e;b.hidden=false});
 window.addEventListener('appinstalled',()=>{b.hidden=true;toast('تم تثبيت التطبيق ✔')});
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)b.hidden=true;
 b.onclick=async()=>{if(DP){DP.prompt();try{await DP.userChoice}catch(e){}DP=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);msg_inst(ios?'في آيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».':'من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». يعمل التثبيت عند فتح الرابط (https) لا الملف المحلي.')}
 if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})}
function msg_inst(t){toast(t);const e=$('toast');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),7000)}
/* ---------- طلب Claude (متقدم) ---------- */
function mkPrompt(){readPlan();const d=dom(),y=yd(),L=window.LIB,cfg=Y<=3?d.cfg.low:d.cfg.high,n=cfg.n;
 const eq=L.ORDER.map(c=>`${L.NAMES[c]} (${c}) ${S.equip[c]}`).join('، ');
 return `أنت أستاذ تربية بدنية بالمدرسة الابتدائية الجزائرية. اكتب حصص الميدان «${d.name}» للسنة ${GEN.LV[Y]} ابتدائي (الحصة ${Y===4?S.settings.durations.y4:Y===5?S.settings.durations.y5:S.settings.durations.low} د، ${S.settings.pupils} تلميذاً).\nالكفاءة الشاملة: ${y.glob}\nالكفاءة الختامية: ${y.fin}\nمركبات الكفاءة: ${y.comps.join(' / ')}\nالمعارف المجندة: ${y.kn.map(k=>k.join(': ')).join(' | ')}\nالموارد المعرفية (محتوى التعلم حرفياً):\n${y.res}\n\nالقواعد: ${S.settings.workshops} ورشات ثابتة في كل حصة، كل ورشة سباق بين فريقين (أ) و(ب) على مسارين متوازيين بمهمة وحافز، ولا يشترط لمس اليد. عند المشي يُفرض شرط (قمع على الرأس، كرة موازنة). ألعاب ممتعة ومنوعة غير مكررة؛ ممنوع الوثب على الحلقات أو فيها ("الحلقات للرمي فقط") وممنوع «الجري ثم الوثب». العتاد المتاح فقط وبحد أقصى للوحدة: ${eq}. المكان: ${S.court}.\nالهيكل: ${BANK.seqFrom(cfg).join(' ← ')} (U = وحدات تعليمية، i = إدماج، g = إدماج كلي، f = تقويم تحصيلي، mom = الوضعية الأم، diag = تشخيصي) بمجموع ${BANK.total(cfg)} حصة، منها ${n} وحدة تعليمية.\nأجبني بـ JSON فقط: {"rows":[{"lab":"وحدة تعليمية (1 أ)","kd":"unit|i|g|diag|mom|f","lr":"التعلم بفعل مركبه: الوحدات الأولى يتعرف ثم يوظف ثم يحترم في الأخير، بلا يجند وبلا دورة متكررة، ولكل وحدة تعلمها الخاص بمحتواها","ct":"محتوى التعلم","course":true,"story":"نص المسلك","ws":[{"t":"اسم","k":"line|pairs|slalom|gates|mats|zones|circle|throw","eq":"cl2 bs2","task":"المهمة","cond":"الشرط","p":{"kind":"نفس k","d":6,"end":"cone|conesm|chair|bin|hoop|ball|mat","mode":"نص","n":4}}]}]}`}

/* ---------- الشاشة الرئيسية ---------- */
let HT=null,HY='all';
const TERMCLS=['t1','t2','t3'],TERMNUM=['1','2','3'];
function termId(n){return Object.keys(S.domains).find(k=>normName(S.domains[k].name)===normName(n))}
function renderHome(){
 const first=(S.teacher||'').trim().split(/\s+/).slice(-1)[0];
 $('homeHello').textContent=first?('أهلاً، '+first+' 👋'):'أهلاً بك 👋';
 $('homeMeta').innerHTML=(S.school?`<span>${esc(S.school)}</span>`:'')+`<span>${S.settings.workshops} ورشات</span><span>${S.settings.pupils} تلميذاً</span>`;
 let ready=0,total=0;
 TERMS.forEach(([t,n])=>{const id=termId(n);if(!id)return;const d=S.domains[id];[1,2,3,4,5].forEach(y=>{const cfg=y<=3?d.cfg.low:d.cfg.high;total+=BANK.total(cfg);ready+=(d.years[y]&&d.years[y].rows?d.years[y].rows.length:0)})});
 const pct=total?Math.min(100,Math.round(ready/total*100)):0;
 $('ringPct').textContent=pct+'%';
 const fg=$('ringFg');if(fg){const C=2*Math.PI*52;fg.style.strokeDasharray=C;fg.style.strokeDashoffset=C*(1-pct/100)}
 if(!HT||!S.domains[HT])HT=termId(TERMS[0][1])||S.cur;
 $('homeTerms').innerHTML=TERMS.map(([t,n],i)=>{const id=termId(n);const d=id?S.domains[id]:null;
  const cnt=d?readyYears(d).reduce((a,y)=>a+d.years[y].rows.length,0):0;
  const tot=d?Math.max(cnt,[1,2,3,4,5].reduce((a,y)=>a+BANK.total(y<=3?d.cfg.low:d.cfg.high),0)):0;
  return `<button class="termCard ${TERMCLS[i]} ${id===HT?'on':''}" data-id="${id||''}" ${id?'':'disabled'}>
   <span class="thumb"><b>${TERMNUM[i]}</b><i></i></span>
   <span class="tcTxt"><small>${t}</small><b>${n}</b><em>${cnt?cnt+' حصة جاهزة للطباعة':'لم تُولَّد بعد — اضغط التوليد'}</em></span>
   <span class="chev">←</span></button>`}).join('');
 $('homeTerms').querySelectorAll('.termCard').forEach(b=>b.onclick=()=>{if(!b.dataset.id)return;HT=b.dataset.id;renderHome()});
 $('homeYears').innerHTML=`<button data-y="all" class="${HY==='all'?'on':''}">جميع السنوات</button>`+[1,2,3,4,5].map(y=>`<button data-y="${y}" class="${HY===y?'on':''}">السنة ${GEN.LV[y]}</button>`).join('');
 $('homeYears').querySelectorAll('button').forEach(b=>b.onclick=()=>{HY=b.dataset.y==='all'?'all':+b.dataset.y;renderHome()});
}
function homeGenerate(){
 if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}
 const d=S.domains[HT];if(!d)return;
 let made=0;[1,2,3,4,5].forEach(y=>{if(needsGen(d,y))made+=genYear(y,d)});
 save();OD=HT;OY=HY;
 if(!readyYears(d).length){msg('homeMsg','لا يوجد مخطط لهذا الفصل بعد. ارفع ملف المخطط السنوي من «رفع المخطط».','err');return}
 go('out');toast('تم توليد '+termOf(d.name)+d.name+(HY==='all'?' لجميع السنوات':' للسنة '+GEN.LV[HY]));
}
/* ---------- ربط الأزرار ---------- */
function wire(){
 initDark();wireViewer();wirePdfSheet();wireInstall();document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{if(TAB==='dom')readPlan();go(b.dataset.t)});
 const drop=$('drop'),pdf=$('pdf');drop.onclick=()=>pdf.click();pdf.onchange=()=>{if(pdf.files[0])importPdf(pdf.files[0]);pdf.value=''};
 ['dragover','dragenter'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.add('over')}));['dragleave','drop'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.remove('over')}));
 drop.addEventListener('drop',ev=>{const f=ev.dataTransfer.files[0];if(f)importPdf(f)});
 $('nextEq').onclick=()=>go('settings');$('homeGen').onclick=homeGenerate;document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>go(b.dataset.go));
 $('modePrivate').onclick=()=>switchMode('private');$('modeTeachers').onclick=()=>switchMode('teachers');
 $('teacher').value=S.teacher;$('school').value=S.school;$('teacher').oninput=e=>{S.teacher=e.target.value;save()};$('school').oninput=e=>{S.school=e.target.value;save()};
 $('court').oninput=e=>{S.court=e.target.value;save()};
 $('workshops').onchange=e=>{S.settings.workshops=+e.target.value;adaptRows();save();fillSettings();fillRows();toast('طُبّق عدد الورشات: '+S.settings.workshops)};
 $('pupils').onchange=e=>{S.settings.pupils=Math.max(5,Math.min(60,+e.target.value||32));save();fillSettings()};
 [['durLow','low'],['dur4','y4'],['dur5','y5']].forEach(([id,k])=>$(id).onchange=e=>{S.settings.durations[k]=Math.max(30,Math.min(150,+e.target.value||60));save();fillSettings()});
 $('addEq').onclick=()=>{const n=$('newEqName').value.trim();if(!n)return toast('اكتب اسم الوسيلة أولاً');S.customEquip.push({name:n,qty:Math.max(1,Math.min(99,+$('newEqQty').value||1))});$('newEqName').value='';save();fillCustomEq();toast('أُضيفت الوسيلة وستقسم على الورشات')};
 $('subActivate').onclick=()=>{const code=$('subCode').value.trim().toUpperCase();if(!/^EPS-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code))return msg('subMsg','الكود غير صالح. تأكد من صيغته EPS-XXXX-XXXX.','err');
  S.subscription={active:true,code,at:new Date().toISOString()};save();fillSub();msg('subMsg','تم تفعيل الاشتراك على هذا الجهاز. أدخل عتادك ثم ولّد وحداتك.','ok')};
 const rb=$('resetAll');if(rb)rb.onclick=function(){arm(this,'سيُمحى كل شيء في هذه النسخة — اضغط للتأكيد',()=>{
  const keepSub=S.subscription,keepSeed=(S.seed||0)+1;S=freshState();S.seed=keepSeed;if(MODE==='teachers'&&keepSub)S.subscription=keepSub;
  try{localStorage.removeItem(KEY())}catch(e){}ensurePlan();applyEquip();save();OD=null;OY=null;
  $('teacher').value=S.teacher;$('school').value=S.school;fillSettings();fillDom();fillYear();go('home');
  toast('مُحي كل شيء وبدأت من جديد ✔')})};
 const db=$('deleteAllUnits');if(db)db.onclick=function(){arm(this,'سيُحذف كل الوحدات في كل الميادين — اضغط للتأكيد',()=>{
  Object.values(S.domains).forEach(d=>Object.values(d.years).forEach(y=>{y.rows=[]}));
  S.seed=(S.seed||0)+1;save();OD=null;OY=null;fillYear();go('home');
  toast('حُذفت كل الوحدات في كل الميادين، والتوليد القادم بمحتوى مختلف ✔')})};
 $('eqReset').onclick=()=>{S.equip=Object.assign({},DEFCAPS);applyEquip();save();fillEquip();toast('أُعيدت الكميات الأصلية')};
 $('eqFit').onclick=()=>{let fixed=0,left=0;Object.values(S.domains).forEach(d=>Object.values(d.years).forEach(y=>(y.rows||[]).forEach(r=>{if(GEN.violations(r.ws).length){GEN.autofix(r.ws);fixed++}if(GEN.violations(r.ws).length)left++})));save();
  adaptRows();save();fillRows();msg('eqMsg','الوسائل كلها تقسم على الورشات ('+S.settings.workshops+') في كل وحدة، كل ورشة تأخذ حصتها وقمع انطلاق لكل فوج ✔','ok')};
 $('domName').oninput=e=>{dom().name=e.target.value;save();const b=$('domChips').querySelector(`[data-id="${S.cur}"]`);if(b)b.textContent=e.target.value};
 $('domColor').oninput=e=>{dom().color=e.target.value;save();theme()};
 $('addDom').onclick=()=>{const n=$('newDom').value.trim();if(!n)return toast('اكتب اسم الميدان أولًا');readPlan();const id='d'+Date.now(),i=Object.keys(S.domains).length;S.domains[id]={id,name:n,color:COLS[i%COLS.length],cfg:defCfgFor(n),cfgV:2,years:{}};S.cur=id;$('newDom').value='';save();fillDom();fillYear();toast('أُضيف الميدان «'+n+'»')};
 $('delDom').onclick=function(){if(Object.keys(S.domains).length<2)return toast('لا يمكن حذف آخر ميدان');arm(this,'اضغط مرة أخرى للتأكيد',()=>{delete S.domains[S.cur];S.cur=Object.keys(S.domains)[0];save();fillDom();fillYear();toast('حُذف الميدان')})};
 ['pGlob','pFin','pC0','pC1','pC2','pK0','pK1','pK2','pK3','pRes','pCrit'].forEach(i=>$(i).onchange=readPlan);
 const run=()=>{if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}readPlan();const n=genYear(Y,dom());if(!n)return msg('genMsg','أدخل «الموارد المعرفية» أولًا (أو ارفع المخطط السنوي).','err');save();fillYear();msg('genMsg','تم توليد '+n+' حصة.','ok');OD=S.cur;OY=Y;toast('تم توليد '+n+' حصة مع مذكراتها ومقطعها');go('out')};
 $('toOut').onclick=()=>{OD=S.cur;OY=Y;go('out')};
 $('gen').onclick=function(){if(yd().rows.length)arm(this,'سيُستبدل ما لديك — اضغط للتأكيد',run);else run()};
 $('genAll').onclick=()=>{if(locked()){go('settings');return toast('فعّل اشتراك نسخة الأساتذة أولاً')}readPlan();let c=0,s=0;[1,2,3,4,5].forEach(y=>{if(needsGen(dom(),y)){s+=genYear(y,dom());c++}});save();fillYear();if(c){OD=S.cur;OY=null}msg('genMsg',c?`ولّدتُ ${c} سنوات (${s} حصة).`:'لا توجد سنوات فارغة جاهزة للتوليد.',c?'ok':'err')};
 $('exp').onclick=()=>{readPlan();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='eps-data.json';document.body.appendChild(a);a.click();a.remove()};
 $('impBtn').onclick=()=>$('impFile').click();$('impFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o.domains)throw 0;S=o;load2();toast('تم الاستيراد')}catch(x){toast('ملف غير صالح')}};r.readAsText(f)};
 $('mkPrompt').onclick=()=>{const p=mkPrompt();$('prm').value=p;$('prm').select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}try{navigator.clipboard&&navigator.clipboard.writeText(p)}catch(e){}toast(ok?'تم نسخ الطلب — الصقه في Claude':'حدّد النص في الخانة وانسخه')};
 $('impJson').onclick=()=>{try{const o=JSON.parse($('ans').value.replace(/^\s*```(json)?|```\s*$/g,'').trim());if(!o.rows)throw 0;yd().rows=o.rows;save();fillYear();toast('تم استيراد الحصص')}catch(e){toast('الجواب ليس JSON صالحًا بصيغة {"rows":[...]}')}};
}
function load2(){ensurePlan();S.equip=Object.assign({},DEFCAPS,S.equip||{});Object.values(S.domains).forEach((d,i)=>{if(!d.cfg||d.cfgV<2){d.cfg=defCfgFor(d.name);d.cfgV=2}if(!d.years)d.years={}});if(!S.domains[S.cur])S.cur=Object.keys(S.domains)[0];applyEquip();save();$('teacher').value=S.teacher||'';$('school').value=S.school||'';fillSettings();fillDom();fillYear()}
load();wire();fillSettings();fillDom();fillYear();go('home');
window.__eps={importPdf,get S(){return S}};
})();
