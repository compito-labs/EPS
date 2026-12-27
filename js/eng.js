// محرك الرسوم التوضيحية (SVG) — مساران (أ) و(ب)، مسالك فنية، ملعب الأفواج
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TH=()=>window.THEME||'#1f4e79';
const CA='#1d70b8',CB='#c2410c';
const cone=(x,y,s=1,big=true)=>{const c=big?'#e8731c':'#f2c200';s*=big?1:.72;return `<polygon points="${x-8*s},${y+7*s} ${x+8*s},${y+7*s} ${x},${y-13*s}" fill="${c}" stroke="#7a3b00" stroke-width="1"/>`};
const chair=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})" stroke="#4b2e12" stroke-width="1.6" fill="#a8743a"><rect x="-10" y="-3" width="20" height="7"/><rect x="-10" y="-19" width="4" height="16"/><line x1="-9" y1="4" x2="-9" y2="13"/><line x1="9" y1="4" x2="9" y2="13"/></g>`;
const binn=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})" stroke="#333" stroke-width="1.2"><polygon points="-11,-12 11,-12 8,11 -8,11" fill="#8e9aa5"/><line x1="-11" y1="-7" x2="11" y2="-7"/><line x1="-4" y1="-4" x2="-3" y2="8"/><line x1="4" y1="-4" x2="3" y2="8"/></g>`;
const hoop=(x,y,s=1,big=true)=>{const r=(big?14:9)*s;return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.55}" fill="none" stroke="#d4262c" stroke-width="3"/>`};
const ball=(x,y,s=1,big=true)=>{const r=(big?8:5.5)*s,c=big?'#e63946':'#2a9d8f';return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#222" stroke-width="1"/><path d="M${x-r},${y} Q${x},${y-r*.6} ${x+r},${y}" fill="none" stroke="#fff" stroke-width=".9"/>`};
const mat=(x,y,w=60,h=22,c='#2f8f5b')=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="4" fill="${c}" opacity=".9" stroke="#145a36" stroke-width="1.2"/>`;
const pupil=(x,y,c=CA,s=1,star=false)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-5" y="-4" width="10" height="13" rx="4" fill="${c}"/><circle cx="0" cy="-9" r="4.5" fill="${c}" stroke="#fff" stroke-width="1"/></g>`+(star?`<text x="${x-13*s}" y="${y+3}" font-size="13" fill="#f2b705" stroke="#7a5c00" stroke-width=".5">★</text>`:'');
const POSE={stand:"M0,-9 L0,3 M0,-6 L-7,1 M0,-6 L7,1 M0,3 L-4,13 M0,3 L4,13",wide:"M0,-9 L0,3 M0,-6 L-9,-3 M0,-6 L9,-3 M0,3 L-8,13 M0,3 L8,13",side:"M0,-9 L0,3 M0,-6 L-7,1 M0,-6 L7,1 M0,3 L-3,13 M0,3 L11,11",back:"M0,-9 L0,3 M0,-6 L-6,0 M0,-6 L6,0 M0,3 L-2,13 M0,3 L2,13",sit:"M0,-8 L0,4 M0,-5 L-6,1 M0,-5 L6,1 M0,4 L-9,9 M0,4 L9,9 M-9,9 L3,12 M9,9 L-3,12",chairsit:"M-3,-8 L-3,4 M-3,-5 L3,0 M-3,4 L8,4 M8,4 L8,13",squat:"M0,-4 L2,6 M2,-1 L9,3 M2,6 L-6,8 M-6,8 L-3,13",lie:"M-12,2 L4,2 M-6,2 L-6,-3 M4,2 L12,-2 M4,2 L12,4",belly:"M-12,2 L4,2 M-9,2 L-15,-2 M4,2 L12,0 M4,2 L12,5",sidelie:"M-12,2 L4,2 M-4,2 L2,-4 M4,2 L12,-1 M4,2 L12,5",four:"M-9,-3 L6,-3 M-8,-3 L-8,7 M5,-3 L5,7 M6,-3 L10,4",rfour:"M-9,4 L6,4 M-8,4 L-8,12 M5,4 L5,12 M-9,4 L-12,-2",onelegs:"M0,-9 L0,3 M0,-6 L-8,-2 M0,-6 L8,-2 M0,3 L0,13 M0,3 L8,4 L8,-1",kneel:"M0,-9 L0,3 M0,-6 L-7,1 M0,-6 L7,1 M0,3 L-5,10 M0,3 L5,10 M-5,10 L-9,13 M5,10 L1,13",bend:"M-4,-3 L3,5 M3,5 L3,13 M-4,-3 L4,-1 M3,5 L8,13",crawl:"M-12,3 L4,3 M-10,3 L-14,-1 M4,3 L12,1",run:"M0,-9 L-2,3 M0,-6 L-7,-1 M0,-6 L7,-3 M-2,3 L-8,12 M-2,3 L7,8",walk:"M0,-9 L0,3 M0,-6 L-5,0 M0,-6 L5,0 M0,3 L-5,13 M0,3 L5,13",jump:"M0,-12 L0,0 M0,-9 L-7,-14 M0,-9 L7,-14 M0,0 L-5,10 M0,0 L5,10",throw:"M0,-9 L0,3 M0,-6 L8,-12 M0,-6 L-6,0 M0,3 L-4,13 M0,3 L4,13"};
const HEAD={lie:[-15,0],belly:[-15,0],sidelie:[-15,0],crawl:[-15,0],four:[-13,-5],rfour:[-13,-5],bend:[-8,-8],squat:[-1,-9],chairsit:[-3,-13],sit:[0,-13],jump:[0,-16]};
const pose=(x,y,k,c='#222',s=1)=>{const h=HEAD[k]||[0,-13];return `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${POSE[k]||POSE.stand}"/><circle cx="${h[0]}" cy="${h[1]}" r="3.4" fill="${c}"/></g>`};
const arr=(x1,y1,x2,y2,c='#157347',dash=false,w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="6 4"':''} marker-end="url(#a${c.slice(1)})"/>`;
const nw=t=>String(t||'').replace(/كرة اليد|كرة يد/g,'اللعب الجماعي').replace(/الملعب/g,'فضاء اللعب').replace(/ملعب/g,'فضاء لعب').replace(/الأفواج/g,'الفرق').replace(/الفوج/g,'الفريق').replace(/فوج/g,'فريق');
const txt=(x,y,t,cl='tn',fill='#111')=>`<text x="${x}" y="${y}" class="${cl}" fill="${fill}">${esc(nw(t))}</text>`;
const icon=(k,x,y,s=1)=>({cone:cone,conesm:(x,y,s)=>cone(x,y,s,false),chair:chair,bin:binn,hoop:hoop,hoopsm:(x,y,s)=>hoop(x,y,s,false),ball:ball,ballsm:(x,y,s)=>ball(x,y,s,false),mat:(x,y,s)=>mat(x,y,46*s,18*s)}[k]||(()=>''))(x,y,s);
const AR={cone:'قمع كبير',conesm:'قمع صغير',chair:'كرسي',bin:'سلة مهملات',hoop:'حلقة كبيرة',hoopsm:'حلقة صغيرة',ball:'كرة كبيرة',ballsm:'كرة صغيرة',mat:'بساط'};
const DEFS=['157347','c1121f','1d70b8','b8860b'].map(c=>`<marker id="a${c}" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#${c}"/></marker>`).join('');
const STYLE=`<style>text{font-family:'Amiri','Traditional Arabic','FreeSerif','DejaVu Sans',sans-serif;direction:rtl}.tn{font-size:13px;text-anchor:middle}.tl{font-size:16px;font-weight:bold;text-anchor:middle}.tb{font-size:14px;font-weight:bold;text-anchor:middle}.tlabel{font-size:12.5px;font-weight:bold;text-anchor:middle}</style>`;
const T=36,S=196,BADGE=`<circle cx="190" cy="13" r="12" fill="#1d70b8"/>`;
function lane(cx,sp,col,tag){
 const k=sp.kind||'line',end=sp.end||'cone',n=sp.n||3,d=sp.d||8,mode=sp.mode||'';let s=[];
 s.push(`<rect x="${cx-72}" y="${T-12}" width="144" height="${S-T+12}" rx="6" fill="#f4f7f3" stroke="#b9c3b5" stroke-dasharray="4 3"/>`);
 s.push(`<circle cx="${cx}" cy="13" r="12" fill="${col}"/>`+txt(cx,19,tag,'tb','#fff'));
 let go=cx-30,back=cx+30;const endy=T+10;
 if(k==='line'||k==='pairs'){s.push(icon(end,cx,endy+6,1.25));
  if(sp.marks)for(let i=0;i<sp.marks;i++){const my=S-30-i*(S-T-60)/Math.max(sp.marks-1,1);
   if(sp.layout===1)s.push(`<line x1="${cx-52}" y1="${my}" x2="${cx+52}" y2="${my}" stroke="#b8860b" stroke-width="3"/>`,icon('conesm',cx-58,my,.75),icon('conesm',cx+58,my,.75));
   else s.push(icon('conesm',cx+(sp.layout===2?(i%2?58:-58):58),my,.8))}
  if(k==='pairs'&&sp.layout===1)s.push(pupil(cx+34,S-46,col,1.15),`<line x1="${cx-30}" y1="${S-46}" x2="${cx+34}" y2="${S-46}" stroke="#222" stroke-width="2" stroke-dasharray="4 3"/>`);
  if(k==='pairs'&&sp.layout===2)s.push(pupil(cx+18,endy+64,'#c2410c',1.15)+txt(cx+18,endy+90,'الزميل','tn','#c2410c'));
  if(k==='pairs'&&sp.layout===3)s.push(pupil(cx+36,S-46,'#c2410c',1.15));
  if(sp.layout===2&&k==='line')s.push(`<polyline points="${go},${S-10} ${cx+24},${S-60} ${go},${S-110} ${cx+24},${endy+60} ${go},${endy+30}" fill="none" stroke="#157347" stroke-width="3" marker-end="url(#a157347)"/>`);
  else s.push(arr(go,sp.launch?S-74:S-10,go,endy+30));
  if(sp.launch)s.push(mat(go,S-42,56,22,'#2f8f5b')+txt(go,S-62,'وضعية الانطلاق','tn','#145a36'));}
 else if(k==='slalom'){const ys=[...Array(n)].map((_,i)=>S-34-i*(S-T-70)/Math.max(n-1,1));let pts=[[cx,S-12]];
  ys.forEach((y,i)=>{const sg=(i%2?1:-1)*(sp.flip?-1:1);s.push(icon(sp.g||'cone',cx+sg*24,y,1.05));pts.push([cx-sg*24,y]);});
  pts.push([cx,endy+30]);s.push(icon(end,cx,endy+6,1.2));
  s.push(`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#157347" stroke-width="3" stroke-linejoin="round" marker-end="url(#a157347)"/>`);back=cx+50;}
 else if(k==='gates'){const g=sp.g||'cone';for(let i=0;i<n;i++){const y=S-40-i*(S-T-80)/Math.max(n-1,1);s.push(icon(g,cx-26,y,1),icon(g,cx+26,y,1),`<line x1="${cx-26}" y1="${y}" x2="${cx+26}" y2="${y}" stroke="#e8731c" stroke-width="1.2" stroke-dasharray="3 4"/>`);}
  s.push(icon(end,cx,endy+6,1.2),arr(cx,S-10,cx,endy+28));back=cx+56;go=cx;}
 else if(k==='mats'){const poses=sp.poses||[],m=sp.n||poses.length||3;for(let i=0;i<m;i++){const y=S-42-i*(S-T-84)/Math.max(m-1,1);
   let mx=cx,mw=76;if(sp.layout===1)mx=cx+(i%2?26:-26);else if(sp.layout===2)mx=cx+Math.round(34*Math.sin(i/(Math.max(m-1,1))*Math.PI));else if(sp.layout===3){mx=cx-18+i*14;mw=58+i*12}else if(sp.layout===4)mx=cx+(i%2?36:-36);
   s.push(mat(mx,y,mw,30,sp.mc||['#2f8f5b','#1d70b8','#7a5c99','#c2410c'][i%4]));if(poses.length)s.push(pose(mx,y+1,poses[i%poses.length],'#fff',1));s.push(txt(mx+mw/2+8,y+4,String(i+1),'tb','#145a36'))}
  if(sp.layout===5)s.push(pupil(cx+58,Math.floor((S+T)/2),'#c2410c',1.15)+txt(cx+58,Math.floor((S+T)/2)+26,'الحامي','tn','#c2410c'));
  s.push(icon(end,cx,endy+6,1.2),arr(cx-58,S-10,cx-58,endy+28));go=cx-58;back=cx+62;}
 else if(k==='zones'){const zs=sp.zones||['بطيئة','متوسطة','سريعة'],cols=['#dff3e4','#fff3c4','#ffd9c2','#f6c9d0'];
  if(sp.layout===1){const wdt=140/zs.length;zs.forEach((z,i)=>{const xx=cx-70+i*wdt;s.push(`<rect x="${xx}" y="${T+14}" width="${wdt}" height="${S-T-28}" fill="${cols[i%4]}" stroke="#999" stroke-width=".8"/>`+txt(xx+wdt/2,Math.floor((S+T)/2),z,'tb'));if(i)s.push(icon('conesm',xx,S-16,.8))});
   s.push(icon(end,cx+52,endy+6,1.1),`<polyline points="${cx-52},${S-14} ${cx-52},${endy+44} ${cx},${endy+44} ${cx},${S-40} ${cx+52},${S-40} ${cx+52},${endy+28}" fill="none" stroke="#157347" stroke-width="3.5" marker-end="url(#a157347)"/>`);go=cx-52;back=cx+66;}
  else if(sp.layout===2){const h=(S-T-30)/zs.length;zs.forEach((z,i)=>{const yy=S-(i+1)*h;s.push(`<polygon points="${cx-70},${yy+h} ${cx+70},${yy+h-18} ${cx+70},${yy-18} ${cx-70},${yy}" fill="${cols[i%4]}" stroke="#999" stroke-width=".8"/>`+txt(cx+26,yy+h/2,z,'tb'))});
   s.push(icon(end,cx,endy+6,1.2),arr(cx-40,S-10,cx-40,endy+26,'#157347',false,4));go=cx-40;back=cx+66;}
  else{const h=(S-T-30)/zs.length;zs.forEach((z,i)=>{const yy=S-(i+1)*h;s.push(`<rect x="${cx-70}" y="${yy}" width="140" height="${h}" fill="${cols[i%4]}" stroke="#999" stroke-width=".8"/>`+txt(cx+30,yy+h/2+5,z,'tb'));if(i)s.push(icon('conesm',cx-64,yy,.8),icon('conesm',cx+64,yy,.8));});
   s.push(icon(end,cx,endy+6,1.2),arr(cx-38,S-10,cx-38,endy+26,'#157347',false,4));go=cx-38;back=cx+66;}}
 else if(k==='circle'){const oy=Math.floor((S+T)/2)+6;
  const shape=sp.layout===1?`<rect x="${cx-46}" y="${oy-38}" width="92" height="80" rx="10" fill="none" stroke="#157347" stroke-width="3" stroke-dasharray="7 4"/>`
   :sp.layout===2?`<polygon points="${cx},${oy-44} ${cx+50},${oy+40} ${cx-50},${oy+40}" fill="none" stroke="#157347" stroke-width="3" stroke-dasharray="7 4"/>`
   :`<ellipse cx="${cx}" cy="${oy+4}" rx="46" ry="34" fill="none" stroke="#157347" stroke-width="3" stroke-dasharray="7 4"/>`;
  s.push(icon(end,cx,oy,1.3),shape,arr(cx-32,S-10,cx-32,oy+44));go=cx-32;back=cx+52;}
 else if(k==='throw'){const td=sp.td||4,ly=S-62,thr=sp.thr||'hoop';
  s.push(`<line x1="${cx-60}" y1="${ly}" x2="${cx+60}" y2="${ly}" stroke="#c1121f" stroke-width="4"/>`+txt(cx,ly+15,'خط الرمي','tn','#c1121f'),icon(end,cx,endy+8,1.3),
   sp.high?chair(cx-38,endy+34,1.1)+chair(cx+38,endy+34,1.1)+`<line x1="${cx-38}" y1="${endy+16}" x2="${cx+38}" y2="${endy+16}" stroke="#c1121f" stroke-width="3" stroke-dasharray="6 3"/>`+txt(cx,endy+12,'العلو','tn','#c1121f'):'',
   sp.zone?`<rect x="${cx-34}" y="${endy+18}" width="68" height="34" fill="#fff3c4" stroke="#b8860b" stroke-width="2.5" stroke-dasharray="5 3"/>`+txt(cx,endy+40,'المكان المعين','tn','#7a5c00'):'',
   sp.back?txt(cx,ly-24,'ظهره للهدف','tn','#c1121f'):'',
   sp.side?txt(cx,ly-24,'وقوف جانبي','tn','#c1121f'):'',
   `<path d="M${cx-4},${ly-12} Q${cx+(sp.flip?-50:50)},${endy+10} ${cx+8},${endy+14}" fill="none" stroke="#1d70b8" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#a1d70b8)"/>`,icon(thr,cx-36,ly-12,1),icon(thr,cx+36,ly-12,1),txt(cx+44,Math.floor((ly+endy)/2),td+' م','tb','#1d70b8'),arr(go,S-10,go,ly+22));back=cx+56;}
 else if(k==='jump'){const ly=S-58;s.push(mat(cx,endy+34,92,40,sp.mc||'#2f8f5b'),
   `<line x1="${cx-60}" y1="${ly}" x2="${cx+60}" y2="${ly}" stroke="#c1121f" stroke-width="4"/>`+txt(cx,ly+16,'خط الانطلاق','tn','#c1121f'),
   `<path d="M${cx-26},${ly-8} Q${cx},${endy-6} ${cx+24},${endy+26}" fill="none" stroke="#157347" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#a157347)"/>`);
  if(sp.pose)s.push(pose(cx-6,Math.floor((ly+endy)/2)+8,sp.pose,col,1.35));
  if(sp.far)[0,1,2].forEach(i=>s.push(icon('conesm',cx+58,endy+16+i*26,.75)));
  if(sp.layout===3)s.push(mat(cx,endy+86,76,26,'#1d70b8'));
  if(sp.layout===4)s.push(hoop(cx,endy+34,.9));
  if(sp.layout===2||sp.approach)[0,1,2,3].forEach(i=>s.push(icon('conesm',cx-44,ly+18+i*0,.7),`<line x1="${cx-52}" y1="${ly+24+i*14}" x2="${cx+52}" y2="${ly+24+i*14}" stroke="#b8860b" stroke-width="2.5"/>`));
  if(sp.layout===5)s.push(arr(cx-64,ly-20,cx-30,endy+30,'#157347',true));
  go=cx-30;back=cx+56;}
 else if(k==='space'){s.push(`<rect x="${cx-64}" y="${T+8}" width="128" height="${S-T-24}" rx="8" fill="#e8f4ec" stroke="#157347" stroke-width="2.5" stroke-dasharray="7 4"/>`,
   `<rect x="${cx-64}" y="${T+8}" width="64" height="${S-T-24}" fill="#cfe8d8" opacity=".7"/>`);
  [[cx-64,T+8],[cx+64,T+8],[cx-64,S-16],[cx+64,S-16]].forEach(([x,y])=>s.push(icon('conesm',x,y,.9)));
  if(sp.layout===3){s.push(`<line x1="${cx}" y1="${T+8}" x2="${cx}" y2="${S-16}" stroke="#157347" stroke-width="2"/><line x1="${cx-64}" y1="${Math.floor((S+T)/2)}" x2="${cx+64}" y2="${Math.floor((S+T)/2)}" stroke="#157347" stroke-width="2"/>`);
   [[cx-32,T+44],[cx+32,T+44],[cx-32,S-48],[cx+32,S-48]].forEach(([x,y])=>s.push(pupil(x,y,col,1)))}
  else if(sp.form){[0,1,2,3].forEach(i=>s.push(pupil(cx-36+i*24,Math.floor((S+T)/2),col,1)))}
  else{[cx-34,cx,cx+34].forEach((x,i)=>s.push(pupil(x,S-52-i*34,col,1)))}
  s.push(`<ellipse cx="${cx}" cy="${Math.floor((S+T)/2)+4}" rx="44" ry="52" fill="none" stroke="#157347" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#a157347)"/>`);
  go=cx-30;back=cx+56;}
 else if(k==='store'){const by=sp.layout===1?[endy+36,endy+14,endy+36]:[endy+22,endy+22,endy+22];s.push(icon('bin',cx-42,by[0],1.25),icon('bin',cx,by[1],1.25),icon('bin',cx+42,by[2],1.25),
   icon('ball',cx-42,endy+2,.9,false),icon('conesm',cx,endy+4,.9),icon('hoopsm',cx+42,endy+4,.9),
   `<line x1="${cx-64}" y1="${endy+42}" x2="${cx+64}" y2="${endy+42}" stroke="#7a5c00" stroke-width="2" stroke-dasharray="4 3"/>`,
   arr(cx-30,S-34,cx-30,endy+52));
  if(sp.pose)s.push(pose(cx+28,S-52,sp.pose,col,1.25));
  s.push(ball(cx+14,S-58,.9,false));go=cx-30;back=cx+56;}
 else if(k==='team'){s.push(`<rect x="${cx-66}" y="${T+6}" width="132" height="${S-T-18}" rx="8" fill="#eef6ee" stroke="#157347" stroke-width="2.5"/>`,
   `<line x1="${cx-66}" y1="${Math.floor((S+T)/2)}" x2="${cx+66}" y2="${Math.floor((S+T)/2)}" stroke="#157347" stroke-width="1.6"/>`,
   `<circle cx="${cx}" cy="${Math.floor((S+T)/2)}" r="20" fill="none" stroke="#157347" stroke-width="1.6"/>`);
  if(sp.map){[[cx-66,T+6],[cx+66,T+6],[cx-66,S-12],[cx+66,S-12]].forEach(([x,y])=>s.push(icon('conesm',x,y,.85)));
   [cx-36,cx,cx+36].forEach(x=>s.push(pupil(x,Math.floor((S+T)/2)+34,col,1)))}
  else if(sp.duel){s.push(pupil(cx-28,S-46,col,1.15),ball(cx-14,S-40,.95),pupil(cx+24,endy+52,'#c2410c',1.15),icon('bin',cx,endy+16,1.15),
   arr(cx-28,S-58,cx-6,endy+34,'#157347',true))}
  else if(sp.dribble){[0,1,2].forEach(i=>s.push(icon('conesm',cx+(i%2?24:-24),S-44-i*38,.95)));
   s.push(`<polyline points="${cx},${S-14} ${cx+24},${S-44} ${cx-24},${S-82} ${cx+24},${S-120} ${cx},${endy+30}" fill="none" stroke="#157347" stroke-width="3" marker-end="url(#a157347)"/>`,ball(cx+14,S-30,.95))}
  else if(sp.shoot){s.push(pupil(cx-40,S-38,col,1.1),pupil(cx+34,Math.floor((S+T)/2)+20,col,1.1),pupil(cx-14,endy+62,col,1.1),icon('bin',cx+30,endy+18,1.2),
   `<path d="M${cx-32},${S-48} Q${cx+16},${Math.floor((S+T)/2)} ${cx+24},${endy+30}" fill="none" stroke="#1d70b8" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#a1d70b8)"/>`,ball(cx-24,S-50,.9))}
  else{s.push(pupil(cx-38,S-40,col,1.1),pupil(cx+38,Math.floor((S+T)/2)+16,col,1.1),pupil(cx-20,endy+58,col,1.1),
   icon('bin',cx+34,endy+18,1.1),
   `<path d="M${cx-30},${S-50} Q${cx+20},${Math.floor((S+T)/2)} ${cx+30},${endy+30}" fill="none" stroke="#1d70b8" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#a1d70b8)"/>`,ball(cx-24,S-52,.9))}
  if(sp.ref)s.push(pupil(cx+58,S-30,'#111',1.05)+`<circle cx="${cx+58}" cy="${S-52}" r="8" fill="#f2b705" stroke="#7a5c00"/>`+txt(cx+58,S-48,'ح','tb','#111')+txt(cx+58,S-12,'الحكم','tn','#7a5c00'));
  go=cx-30;back=cx+56;}
 else if(k==='safety'){const my=Math.floor((S+T)/2);
  s.push(`<rect x="${cx-64}" y="${T+8}" width="128" height="${my-T-8}" fill="#f8d7d7" stroke="#c1121f" stroke-width="2"/>`,
   `<rect x="${cx-64}" y="${my}" width="128" height="${S-my-12}" fill="#d9efdd" stroke="#157347" stroke-width="2"/>`,
   txt(cx,T+30,'منطقة خطر','tb','#c1121f'),txt(cx,S-24,'منطقة آمنة','tb','#157347'),
   `<line x1="${cx-64}" y1="${my}" x2="${cx+64}" y2="${my}" stroke="#111" stroke-width="3"/>`);
  if(sp.thr)s.push(icon(sp.end||'cone',cx,endy+30,1.2),icon(sp.thr,cx-36,my+24,.95),
   `<path d="M${cx-30},${my+16} Q${cx+34},${endy+8} ${cx+8},${endy+34}" fill="none" stroke="#1d70b8" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#a1d70b8)"/>`);
  if(sp.pose)s.push(pose(cx+30,my+34,sp.pose,col,1.2));
  go=cx-30;back=cx+56;}
 s.push(`<line x1="${cx-80}" y1="${T}" x2="${cx-80}" y2="${S}" stroke="#444" stroke-width="1.2" stroke-dasharray="2 3"/>`);
 s.push(`<rect x="${cx-97}" y="${Math.floor((S+T)/2)-9}" width="34" height="17" rx="4" fill="#fff" stroke="#444" stroke-width=".8"/>`+txt(cx-80,Math.floor((S+T)/2)+4,d+' م','tb'));
 s.push(arr(back,k==='throw'?endy+30:endy+34,back,S-10,'#c1121f',true));
 if(sp.pose&&!['mats','jump','store','team','space','safety'].includes(k))s.push(pose(go,S-46,sp.pose,col,1.3));
 if(sp.duel)s.push(pupil(cx+18,endy+52,'#c2410c',1.2)+txt(cx+18,endy+78,'المنافس','tn','#c2410c'));
 const lab=nw(sp.label||mode);
 if(lab){const wdt=Math.min(188,Math.max(56,lab.length*9.4+22));const lx=Math.max(3,Math.min(397-wdt,cx-wdt/2));
  s.push(`<rect x="${lx}" y="${S+34}" width="${wdt}" height="19" rx="9" fill="#fff" stroke="${TH()}" stroke-width="1.4"/><text x="${lx+wdt/2}" y="${S+48}" class="tlabel" fill="${TH()}" textLength="${Math.min(wdt-14,lab.length*9.4)}" lengthAdjust="spacingAndGlyphs">${esc(lab)}</text>`)}
 s.push(`<line x1="${cx-72}" y1="${S}" x2="${cx+72}" y2="${S}" stroke="#111" stroke-width="4"/>`);
 [cx-34,cx-8,cx+18].forEach((x,i)=>s.push(pupil(x,S+22,col,1.1,i===0)));s.push(cone(cx-52,S+16,.75));
 const c=sp.carry;if(c==='cone')s.push(cone(cx-34,S+2,.6));if(c==='ball')s.push(ball(cx-20,S+18,.9,false));if(c==='ballbig')s.push(ball(cx-20,S+16,1.1));if(c==='hoop')s.push(hoop(cx-34,S+6,.8,false));if(c==='pair')s.push(`<line x1="${cx-8}" y1="${S+24}" x2="${cx+18}" y2="${S+24}" stroke="#222" stroke-width="3"/>`);
 return s.join('');}
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>${STYLE}${body}</svg>`;
function workshop(sp){return svg(400,256,`<rect width="400" height="256" fill="#fff"/>`+lane(300,sp,CA,'أ')+lane(100,sp,CB,'ب')+
 `<line x1="168" y1="12" x2="188" y2="12" stroke="#157347" stroke-width="3" marker-end="url(#a157347)"/>`+txt(150,16,'ذهاب','tn','#157347')+
 `<line x1="232" y1="12" x2="212" y2="12" stroke="#c1121f" stroke-width="3" stroke-dasharray="5 3" marker-end="url(#a157347)"/>`+txt(252,16,'عودة','tn','#c1121f')); }
function wrap(t,n=22){const out=[];let cur='';t.split(/\s+/).forEach(w=>{if((cur+' '+w).length>n&&cur){out.push(cur);cur=w}else cur=(cur+' '+w).trim()});if(cur)out.push(cur);return out;}
function course(st){let s=`<rect width="800" height="500" fill="#fff"/>`;const tiles=[[404,2],[2,2],[2,252],[404,252]];
 st.forEach((o,i)=>{const [x0,y0]=tiles[i];s+=`<g transform="translate(${x0},${y0})"><rect width="394" height="244" rx="12" fill="#f5f9fd" stroke="${TH()}" stroke-width="2.5"/><g transform="translate(116,1) scale(0.94)">${lane(190,o.p,'#1d70b8','').replace(BADGE,'')}</g><circle cx="30" cy="30" r="19" fill="${TH()}"/>`+txt(30,37,String(i+1),'tl','#fff')+txt(110,34,o.t,'tl',TH())+wrap(o.task).slice(0,9).map((l,j)=>txt(106,64+j*21,l,'tn','#222')).join('')+`</g>`;});
 s+=arr(396,124,408,124,'#157347',false,6)+arr(200,248,200,258,'#157347',false,6)+arr(398,372,410,372,'#157347',false,6)+txt(770,494,'■ نهاية المسلك','tb','#c1121f')+txt(770,16,'▶ الانطلاق','tb','#c1121f');return svg(800,500,s);}
function court(N){N=Math.max(1,Math.min(6,N||4));const cols=['#1d70b8','#157347','#d4262c','#e8731c','#7a3b9a','#b8860b'];
 const per=7,slots=N*(per+1)+(N-1),x0=18,dx=(400-36)/(slots-1),y=34;let s=`<rect width="400" height="72" fill="#fff"/>`;
 s+=`<line x1="10" y1="${y+14}" x2="390" y2="${y+14}" stroke="#222" stroke-width="2.5"/>`;
 let slot=0;for(let g=0;g<N;g++){s+=pupil(x0+slot*dx,y-4,'#000',1.35,true);slot++;
  for(let i=0;i<per;i++){s+=pupil(x0+slot*dx,y,cols[g],.85);slot++}
  slot++}
 return svg(400,72,s);}
function circ(){let s=`<rect width="400" height="100" fill="#fff"/><ellipse cx="200" cy="50" rx="150" ry="38" fill="#eef5ee" stroke="#9bb89b"/>`;for(let i=0;i<16;i++){const a=i/16*2*Math.PI;s+=pupil(200+135*Math.cos(a),48+30*Math.sin(a),CA,.7);}
 return svg(400,100,s+txt(200,46,'دائرة الختام','tl','#157347')+txt(200,64,'تنفس عميق وتمطيط وأسئلة'));}
window.ENG={workshop,course,court,circ,AR,esc};
})();
