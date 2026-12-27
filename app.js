'use strict';
/* ---------- พื้นฐาน ---------- */
const KEY='workout-log-v1';
const $=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)&&n>0?Math.round(n*100)/100:0};
const int=v=>Math.round(num(v));
const F=(n,d=1)=>(Math.round(n*10**d)/10**d).toLocaleString('en-US',{maximumFractionDigits:d});
const sg=(n,d=1)=>(n>0?'+':n<0?'−':'')+F(Math.abs(n),d);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const D=s=>new Date(s+'T12:00:00');
const today=()=>ymd(new Date());
const addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return ymd(d)};
const wk=s=>addD(s,-((D(s).getDay()+6)%7));
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],DOW=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
const dm=s=>{const d=D(s);return d.getDate()+' '+MON[d.getMonth()]};
const dl=s=>DOW[D(s).getDay()]+' '+dm(s);
const wkL=w=>dm(w)+' – '+dm(addD(w,6));
const ago=s=>{const n=Math.round((D(today())-D(s))/864e5);return n<=0?'วันนี้':n===1?'เมื่อวาน':n+' วันก่อน'};
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(D(s));
const BODY=[['weight','น้ำหนัก','กก.'],['fat','ไขมัน','%'],['muscle','มวลกล้ามเนื้อ','กก.'],['shoulder','รอบไหล่','ซม.'],['chest','อก','ซม.'],['waist','เอว','ซม.'],['hip','สะโพก','ซม.'],['armL','แขนซ้าย','ซม.'],['armR','แขนขวา','ซม.'],['thighL','ต้นขาซ้าย','ซม.'],['thighR','ต้นขาขวา','ซม.'],['calfL','น่องซ้าย','ซม.'],['calfR','น่องขวา','ซม.']];
const CARDIO=['วิ่ง','เดินเร็ว','เดินชัน','ปั่นจักรยาน','ว่ายน้ำ','กระโดดเชือก','เครื่องเดินวงรี','กรรเชียงบก','HIIT','เต้น/แอโรบิก'];

/* ---------- ข้อมูล ---------- */
const mkItem=(ex,sets=3,lo=8,hi=12,w=0,g='')=>({id:uid(),ex,sets,lo,hi,w,g});
// superset: ท่าที่อยู่ติดกันและมี g เดียวกัน = กลุ่มเดียวกัน
const blocks=a=>{const o=[];a.forEach((it,i)=>{const b=o[o.length-1];if(b&&it.g&&a[b[0]].g===it.g)b.push(i);else o.push([i])});return o};
const blockOf=(a,i)=>blocks(a).find(b=>b.includes(+i));
// กลุ่มที่เหลือท่าเดียวหรือถูกแยกจากกันไม่ใช่ superset อีกต่อไป
const fixG=a=>{const seen=new Set();blocks(a).forEach(b=>{const g=a[b[0]].g;if(b.length<2)a[b[0]].g='';else if(seen.has(g)){const n=uid();b.forEach(i=>{a[i].g=n})}else seen.add(g)});return a};
const pairNext=(a,i)=>{const b=blockOf(a,i),n=blockOf(a,b[b.length-1]+1);if(!n)return;const g=a[b[0]].g||uid();b.concat(n).forEach(k=>{a[k].g=g});fixG(a)};
const unpair=(a,i)=>{blockOf(a,i).forEach(k=>{a[k].g=''})};
const SST='<span class="sst">SUPERSET</span>';
const LT=k=>`<span class="lt l${k%3}">${'ABCDEFGHIJ'[k]||k+1}</span>`;
const fromTpl=t=>({id:uid(),name:t.name,days:t.days.map(([name,s])=>({id:uid(),name,items:s.split(' ').map(x=>{const[e,a,b,c]=x.split(':');return mkItem(e,+a,+b,+c)})}))});
function fresh(){const p=[fromTpl(TEMPLATES[0]),fromTpl(TEMPLATES[1])];
  return{v:1,custom:[],programs:p,main:p[0].id,weekProg:{},logs:[],cardio:[],body:[],active:null,lastBackup:0,goals:{},mgoal:{},cfg:{cardio:150,db:2,bb:2.5,home:['db','bb','bn','rk']}}}
const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];
const str=(s,d='')=>typeof s==='string'?s.slice(0,120):d;
function normLog(l){return{id:str(l.id)||uid(),date:isDate(l.date)?l.date:today(),name:str(l.name,'เวท'),prog:str(l.prog),day:str(l.day),start:+l.start||0,edit:!!l.edit,
  items:fixG(arr(l.items).map(i=>({g:str(i.g),id:str(i.id)||uid(),ex:str(i.ex),pid:str(i.pid),lo:int(i.lo),hi:int(i.hi),sets:arr(i.sets).map(s=>({w:num(s.w),r:int(s.r),done:!!s.done}))})))}}
function norm(o){const f=fresh();if(!o||typeof o!=='object')return f;const c=o.cfg||{};
  const S={v:1,lastBackup:+o.lastBackup||0,
  custom:arr(o.custom).map(e=>({id:str(e.id)||uid(),th:str(e.th),en:str(e.en)||str(e.th)||'Exercise',t:e.t==='i'?'i':'c',m:MUSCLES[e.m]?e.m:'chest',m2:(Array.isArray(e.m2)?e.m2:[]).filter(m=>MUSCLES[m]),eq:(Array.isArray(e.eq)?e.eq:[]).filter(q=>EQUIP[q]),f:str(e.f),custom:1,hide:!!e.hide})),
  programs:arr(o.programs).map(p=>({id:str(p.id)||uid(),name:str(p.name,'โปรแกรม'),days:arr(p.days).map(d=>({id:str(d.id)||uid(),name:str(d.name,'วัน'),items:fixG(arr(d.items).map(i=>({g:str(i.g),id:str(i.id)||uid(),ex:str(i.ex),sets:Math.min(20,int(i.sets)||1),lo:int(i.lo),hi:int(i.hi),w:num(i.w)})))}))})),
  main:str(o.main),weekProg:{},logs:arr(o.logs).map(normLog),
  cardio:arr(o.cardio).map(x=>({id:str(x.id)||uid(),date:isDate(x.date)?x.date:today(),kind:str(x.kind,'คาร์ดิโอ'),min:int(x.min)})),
  body:arr(o.body).filter(x=>isDate(x.date)).map(x=>{const b={id:str(x.id)||uid(),date:x.date};BODY.forEach(([k])=>{if(num(x[k]))b[k]=num(x[k])});return b}),
  active:o.active&&typeof o.active==='object'?normLog(o.active):null,
  cfg:{cardio:int(c.cardio)||150,db:num(c.db)||2,bb:num(c.bb)||2.5,home:Array.isArray(c.home)?c.home.filter(q=>EQUIP[q]):f.cfg.home}};
  S.goals={};S.mgoal={};BODY.forEach(([k])=>{const g=o.goals&&o.goals[k];if(g&&num(g.g))S.goals[k]={g:num(g.g),from:num(g.from)}});
  for(const m in MUSCLES){const g=o.mgoal&&o.mgoal[m];if(g)S.mgoal[m]={s:int(g.s)}}
  S.custom.forEach(e=>{if(!e.eq.length)e.eq=['bw']});
  for(const k in(o.weekProg||{}))if(isDate(k))S.weekProg[k]=str(o.weekProg[k]);
  return S}
let S;
try{const raw=localStorage.getItem(KEY);try{S=raw?norm(JSON.parse(raw)):fresh()}catch(e){localStorage.setItem(KEY+'-broken',raw);S=fresh()}}catch(e){S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('บันทึกไม่สำเร็จ พื้นที่เก็บข้อมูลเต็มหรือถูกปิดอยู่');return false}}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- ท่าและการคำนวณ ---------- */
const allEx=()=>S.custom.concat(LIB);
const ex=id=>LIB.find(e=>e.id===id)||S.custom.find(e=>e.id===id)||{id,th:'ท่าที่ถูกลบ',en:'',m:'',m2:[],eq:['bw'],f:'',t:'c'};
const N=e=>e.en||e.th;
const typ=e=>`<span class="ty ${e.t==='i'?'iso':''}">${e.t==='i'?'ISOLATION':'COMPOUND'}</span>`;
const isHome=e=>e.eq.every(q=>q==='bw'||S.cfg.home.includes(q));
const has=(e,f)=>e.f.includes(f);
const mult=e=>e.eq[0]==='db'&&!has(e,'1')?2:1;
const unitW=e=>has(e,'a')?'กก. ช่วย':mult(e)===2?'กก./ข้าง':e.eq[0]==='bw'?'กก. ถ่วง':e.eq[0]==='bb'?'กก. รวมคาน':'กก.';
const unitR=e=>has(e,'s')?'วินาที':'ครั้ง';
const e1=s=>s.r?s.w*(1+Math.min(s.r,30)/30):0;           // Epley
const vol=(e,s)=>has(e,'s')||has(e,'a')?0:s.w*s.r*mult(e);
// คะแนนเทียบได้ [หลัก, รอง] ของเซ็ตที่ดีที่สุด
const score=(e,s)=>has(e,'a')?[-s.w,s.r]:has(e,'s')?[s.r,s.w]:[e1(s),s.r];
const cmp=(a,b)=>Math.abs(a[0]-b[0])>.01?a[0]-b[0]:a[1]-b[1];
// เพิ่มน้ำหนักแล้ว rep ลดลงเป็นเรื่องปกติ: นับว่าดีขึ้นถ้าแรงโดยประมาณตกไม่เกิน 10%
const verdict=(e,b,a)=>{const c=cmp(score(e,b),score(e,a));return c>0||!has(e,'a')&&!has(e,'s')&&a.w&&b.w>a.w&&e1(b)>=e1(a)*.9?'up':c<0?'down':'same'};
const best=(e,sets)=>sets.reduce((a,s)=>!a||cmp(score(e,s),score(e,a))>0?s:a,null);
const setT=(e,s)=>has(e,'s')?(s.w?F(s.w,2)+' กก. × ':'')+s.r+' วิ':s.w?F(s.w,2)+' กก. × '+s.r:s.r+' ครั้ง';
const setsT=(e,sets)=>{const g=[];sets.forEach(s=>{const l=g[g.length-1];if(l&&l.w===s.w)l.r.push(s.r);else g.push({w:s.w,r:[s.r]})});return g.map(x=>(x.w?F(x.w,2)+' กก. × ':'')+x.r.join(', ')+(has(e,'s')?' วิ':x.w?'':' ครั้ง')).join(' / ')};
const sorted=()=>S.logs.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start-b.start);
// ประวัติของท่า: [{date, sets}] เก่าไปใหม่
function hist(id,{before,skip}={}){const o=[];for(const l of sorted()){if(l.id===skip||before&&l.date>before)continue;const m=l.items.filter(i=>i.ex===id),s=m.flatMap(i=>i.sets);if(s.length)o.push({date:l.date,sets:s,ss:m.some(i=>i.g)})}return o}
const lastOf=(id,a)=>{const h=hist(id,{before:a&&a.date,skip:a&&a.id});return h[h.length-1]};
const stepOf=e=>e.eq[0]==='db'?S.cfg.db:e.eq[0]==='bb'?S.cfg.bb:2.5;
// ทำครบทุกเซ็ตที่ rep สูงสุดแล้วหรือยัง -> น้ำหนักที่ควรลองครั้งนี้
function suggest(e,it,last){if(!last||!it.hi||has(e,'s')||last.sets.length<Math.max(1,it.plan||it.sets.length||1))return 0;
  const w=best(e,last.sets).w;if(!w||!last.sets.every(s=>s.r>=it.hi&&s.w===w))return 0;return has(e,'a')?Math.max(0,w-stepOf(e)):w+stepOf(e)}
const inWk=(a,w)=>a.filter(x=>x.date>=w&&x.date<=addD(w,6));
// นับเซ็ตต่อกล้ามเนื้อ: กล้ามเนื้อหลัก 1 เซ็ต กล้ามเนื้อช่วย 0.5 เซ็ต
const HALF=.5;
function stats(w){const L=inWk(S.logs,w),o={logs:L,n:L.length,sets:0,reps:0,vol:0,mus:{},ex:new Set(),cardio:inWk(S.cardio,w).reduce((a,c)=>a+c.min,0)};
  const M=m=>o.mus[m]||(o.mus[m]={sets:0,main:0,ind:0,reps:0,vol:0});
  L.forEach(l=>l.items.forEach(i=>{const e=ex(i.ex);o.ex.add(i.ex);i.sets.forEach(s=>{const v=vol(e,s),r=has(e,'s')?0:s.r;o.sets++;o.reps+=r;o.vol+=v;if(e.m){const m=M(e.m);m.sets++;m.main++;m.reps+=r;m.vol+=v}e.m2.forEach(k=>{const m=M(k);m.sets+=HALF;m.ind++})})}));return o}
const mixT=(ss,p)=>`<br><span class="m warn">${ss?`${p}เล่นแบบปกติ ครั้งนี้ superset`:`${p}เล่นแบบ superset ครั้งนี้ปกติ`} ตัวเลขอาจเทียบกันไม่ตรง</span>`;
function progress(w){const st=stats(w),end=addD(w,6),out=[];
  st.ex.forEach(id=>{const e=ex(id),h=hist(id,{before:end}),now=h.filter(x=>x.date>=w).flatMap(x=>x.sets),pr=h.filter(x=>x.date<w),p=pr[pr.length-1];
    const b=best(e,now),ss=h[h.length-1].ss;if(!p){out.push({e,b,ss,k:'new'});return}
    const a=best(e,p.sets),pb=best(e,pr.flatMap(x=>x.sets));
    out.push({e,b,a,ss,mix:h.some(x=>x.date>=w&&x.ss!==p.ss),d:p.date,dw:b.w-a.w,k:verdict(e,b,a),pr:cmp(score(e,b),score(e,pb))>0})});
  const ord={up:0,same:1,down:2,new:3};return out.sort((x,y)=>ord[x.k]-ord[y.k])}
const progOf=w=>S.programs.find(p=>p.id===S.weekProg[w])||S.programs.find(p=>p.id===S.main)||S.programs[0];

/* ---------- เป้าหมาย ---------- */
const DEF={chest:10,back:10,quad:10,ham:6,glute:6,sd:6,rd:6,bi:6,tri:6,calf:6,abs:6};
const mg=m=>S.mgoal[m]||{s:DEF[m]||0};
const mgHas=m=>mg(m).s>0;
const PARTS=[['อก',['chest']],['หลัง',['back','trap','lowb']],['ไหล่',['fd','sd','rd']],['แขน',['bi','tri','fore']],['ขาและก้น',['quad','ham','glute','add','calf']],['แกนกลาง',['abs']]];
// เซ็ตต่อสัปดาห์ที่โปรแกรมวางไว้ รวมกล้ามเนื้อช่วย
function plan(p,extra=[]){const o={},M=m=>o[m]||(o[m]={s:0,main:0,ind:0}),add=i=>{const e=ex(i.ex);if(e.m){const x=M(e.m);x.s+=i.sets;x.main+=i.sets}e.m2.forEach(k=>{const x=M(k);x.s+=i.sets*HALF;x.ind+=i.sets})};
  p.days.forEach(d=>d.items.forEach(add));extra.forEach(id=>add(newItem(id)));return o}
function gstat(m,v){const g=mg(m).s;if(!g)return{f:0,c:'m',t:'ไม่ได้ตั้งเป้า'};const f=v.s/g,miss=F(g-v.s)+' เซ็ต';
  return f>1.5?{f,c:'warn',t:'เกินเป้าไปมาก'}:f>=1?{f,c:'up',t:'✓ ครบเป้า'}:f>=.7?{f,c:'up',t:'ใกล้ครบ ขาด '+miss}:{f,c:'warn',t:'ยังขาด '+miss}}
const gRow=(m,v)=>{const g=mg(m),x=gstat(m,v);return`<div class="row"><div class="g"><div class="sp"><span class="b">${MUSCLES[m]}</span><span class="num"><b>${F(v.s)}</b>${g.s?' / '+g.s:''} เซ็ต</span></div>${mgHas(m)?`<div class="bar"><i class="${x.c==='warn'?'w':''}" style="width:${Math.min(100,x.f*100)}%"></i></div>`:''}<div class="m sp" style="margin-top:5px"><span class="${x.c}">${x.t}</span>${v.ind?`<span>หลัก ${v.main} + ช่วย ${v.ind} × 0.5</span>`:''}</div></div></div>`};
const zero={s:0,main:0,ind:0};
const planRows=(p,ms,extra)=>{const o=plan(p,extra);return ms.map(m=>gRow(m,o[m]||zero)).join('')};
function gInfo(k){const g=S.goals[k],a=bodyS().filter(x=>x[k]);if(!g)return null;if(!a.length)return{g:g.g};const now=a[a.length-1][k],from=g.from||a[0][k],up=g.g>from,done=g.g===from?Math.abs(now-g.g)<=g.g*.01:up?now>=g.g:now<=g.g;
  return{g:g.g,now,from,done,left:g.g-now,pc:done?100:g.g===from?0:Math.max(0,Math.min(100,(now-from)/(g.g-from)*100))}}
function gLine(k){const i=gInfo(k),u=BODY.find(b=>b[0]===k)[2];if(!i)return'';if(!i.now)return`<div class="m">เป้า ${F(i.g)} ${u}</div>`;
  return`<div class="bar"><i style="width:${i.pc}%"></i></div><div class="m sp" style="margin-top:5px"><span>เป้า ${F(i.g)} ${u}</span><span class="${i.done?'up':''}">${i.done?'✓ ถึงเป้าแล้ว':`อีก ${sg(i.left)} ${u} · ไปแล้ว ${F(i.pc,0)}%`}</span></div>`}
const shBGoal=()=>['เป้าสัดส่วน',`<div class="m">ตั้งเฉพาะค่าที่อยากติดตาม เว้นว่างเพื่อไม่ตั้งเป้า ความคืบหน้านับจากค่าล่าสุดตอนที่ตั้งเป้า</div><div class="grid2">${BODY.map(([k,n,u])=>{const p=bodyS().filter(b=>b[k]).pop();return`<label class="f">${n} (${u})${p?' · ตอนนี้ '+F(p[k]):''}<input inputmode="decimal" id="g-${k}" value="${S.goals[k]?S.goals[k].g:''}"></label>`}).join('')}</div><button class="btn" ${A('bgsave')}>บันทึกเป้า</button>`];
const shMGoal=()=>['เป้าต่อสัปดาห์',`<div class="m">จำนวนเซ็ตต่อสัปดาห์ของแต่ละส่วน เว้นว่างถ้าไม่ตั้งเป้า กล้ามเนื้อหลักนับ 1 เซ็ต กล้ามเนื้อช่วยนับ 0.5 เซ็ต</div>${PARTS.map(([n,ms])=>`<div class="cap" style="margin-top:12px">${n}</div>`+ms.map(m=>`<div class="mgr"><span>${MUSCLES[m]}</span><input inputmode="numeric" aria-label="เซ็ต ${MUSCLES[m]}" id="ms-${m}" value="${mg(m).s||''}" placeholder="-"></div>`).join('')).join('')}<button class="btn" ${A('mgsave')}>บันทึกเป้า</button>`];
function bodyChart(){const b=bodyS(),M=BODY.filter(([k])=>b.some(x=>x[k]));if(!M.length)return'';if(!M.some(m=>m[0]===V.metric))V.metric=M[0][0];const m=M.find(m=>m[0]===V.metric),g=S.goals[m[0]];
  return`<div class="chips">${M.map(([k,l])=>chip(V.metric===k,l,A('metric',k))).join('')}</div>${line(b.filter(x=>x[m[0]]).map(x=>[x.date,x[m[0]]]),m[1],g&&g.g)}<div style="margin-top:10px">${gLine(m[0])||`<button class="pill" ${A('bgoal')}>+ ตั้งเป้า${m[1]}</button>`}</div>`}

/* ---------- ไอคอน / กราฟ ---------- */
const IC={today:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',prog:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/>',lib:'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',sum:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',body:'<circle cx="12" cy="5" r="2.5"/><path d="M6 10h12M12 10v5M12 15l-3 6M12 15l3 6"/>'};
const TABS=[['today','วันนี้'],['prog','โปรแกรม'],['lib','ท่าเวท'],['sum','สรุป'],['body','ร่างกาย']];
function line(pts,label,goal){if(pts.length<2)return'<div class="m">ต้องมีข้อมูลอย่างน้อย 2 ครั้งจึงจะเห็นกราฟ</div>';
  const W=320,H=130,v=pts.map(p=>p[1]);const gv=goal?v.concat(goal):v;let lo=Math.min(...gv),hi=Math.max(...gv);if(hi-lo<1){lo-=.5;hi+=.5}
  const t0=+D(pts[0][0]),t1=+D(pts[pts.length-1][0]),X=(p,i)=>34+(t1>t0?(+D(p[0])-t0)/(t1-t0):i/(pts.length-1))*276,Y=n=>104-(n-lo)/(hi-lo)*88;
  const c=pts.map((p,i)=>[X(p,i),Y(p[1])]);
  return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(label)} จาก ${F(v[0])} เป็น ${F(v[v.length-1])}"><path d="M34 16H310M34 104H310" stroke="var(--line)"/><text x="0" y="20">${F(hi)}</text><text x="0" y="108">${F(lo)}</text>${goal?`<path d="M34 ${Y(goal).toFixed(1)}H310" stroke="var(--goal)" stroke-width="2" stroke-dasharray="6 5"/><text x="310" y="${(Y(goal)<30?Y(goal)+14:Y(goal)-6).toFixed(1)}" text-anchor="end" style="fill:var(--goal);font-weight:700">GOAL ${F(goal)}</text>`:''}<polyline points="${c.map(a=>a.map(n=>n.toFixed(1)).join()).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>${c.map(a=>`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.2" fill="var(--accent)"/>`).join('')}<text x="34" y="125">${dm(pts[0][0])}</text><text x="310" y="125" text-anchor="end">${dm(pts[pts.length-1][0])}</text></svg>`}
function bars(d,label,goal){const mx=Math.max(...d.map(x=>x[1]),goal||0,1),gy=goal?104-goal/mx*84:0;return`<svg class="ch" viewBox="0 0 320 132" role="img" aria-label="${E(label)}">${d.map((x,i)=>{const h=x[1]/mx*84,cx=i*40+20;return`<rect x="${cx-12}" y="${(104-h).toFixed(1)}" width="24" height="${Math.max(h,1).toFixed(1)}" rx="4" fill="var(--accent)" opacity="${i===d.length-1?1:.5}"/><text x="${cx}" y="${(98-h).toFixed(1)}" text-anchor="middle">${x[1]>=1e4?F(x[1]/1e3)+'k':F(x[1],x[1]<100?1:0)}</text><text x="${cx}" y="122" text-anchor="middle">${E(x[0])}</text>`}).join('')}${goal?`<path d="M0 ${gy.toFixed(1)}H320" stroke="var(--goal)" stroke-width="2" stroke-dasharray="6 5"/><text x="0" y="${(gy-5).toFixed(1)}" style="fill:var(--goal);font-weight:700">GOAL ${goal}</text>`:''}</svg>`}

/* ---------- สถานะหน้าจอ ---------- */
const V={tab:'today',prog:null,day:null,wo:!!S.active,week:wk(today()),metric:'weight',tm:'all',tv:'sets',sv:'week',pr:56,lib:{q:'',place:'home',m:'all',t:'all'}};
let SH=[],hold=false,pend;
const A=(a,x='',y='')=>`data-a="${a}" data-x="${E(x)}" data-y="${E(y)}"`;
const C=(c,x='',y='')=>`data-c="${c}" data-x="${E(x)}" data-y="${E(y)}"`;
function render(top){
  if(hold)return;
  const inWo=V.tab==='today'&&V.wo&&S.active;let t,h,back='',right='',sub='';
  if(inWo){t=S.active.name;h=vWork();back='woback'}
  else if(V.tab==='today'){t='Ready?';sub=dl(today());h=vToday();right=`<button class="ib" ${A('settings')} aria-label="ตั้งค่า">⚙</button>`}
  else if(V.tab==='prog'){const p=S.programs.find(p=>p.id===V.prog),d=p&&p.days.find(d=>d.id===V.day);
    if(d){t=d.name;h=vDay(p,d);back='pback'}else if(p){t=p.name;h=vProg(p);back='pback'}else{t='โปรแกรม';h=vProgs()}}
  else if(V.tab==='lib'){t='ท่าเวท';h=vLib();right=`<button class="pill" ${A('exnew')}>+ สร้างท่า</button>`}
  else if(V.tab==='sum'){t='สรุป';h=vSum()}
  else{t='ร่างกาย';h=vBody();right=`<button class="pill" ${A('bodynew')}>+ วัดใหม่</button>`}
  $('#hd').innerHTML=(back?`<button class="ib" ${A(back)} aria-label="กลับ">‹</button>`:'')+`<h1>${sub?`<span class="cap">${sub}</span>`:''}${E(t)}</h1>`+right;
  $('#main').innerHTML=h;
  $('#tabs').innerHTML=TABS.map(([k,l])=>`<button class="${V.tab===k?'on':''}" ${A('tab',k)}><svg class="i" viewBox="0 0 24 24">${IC[k]}</svg>${l}</button>`).join('');
  if(top)scrollTo(0,0)}
function sheet(){if(hold)return;const el=$('#sheet'),s=SH[SH.length-1];document.body.classList.toggle('lock',!!s);if(!s){el.hidden=true;el.innerHTML='';return}
  const y=el._s===s&&el.firstChild?el.firstChild.scrollTop:0;el._s=s;const[t,h]=s();
  el.innerHTML=`<div class="sh" role="dialog" aria-modal="true" aria-label="${E(t)}"><div class="top"><h2>${E(t)}<button class="ib" ${A('close')} aria-label="ปิด">✕</button></h2></div>${h}</div>`;el.hidden=false;el.firstChild.scrollTop=y}
const open=f=>{SH.push(f);sheet()};
const close=()=>{SH.pop();sheet()};
const chip=(on,l,a)=>`<button class="chip ${on?'on':''}" aria-pressed="${!!on}" ${a}>${E(l)}</button>`;
const tagOf=e=>isHome(e)?'<span class="tag">โฮมยิม</span>':'<span class="tag gym">ยิม</span>';

/* ---------- วันนี้ ---------- */
function vToday(){const w=wk(today()),st=stats(w),p=progOf(w),goal=p?p.days.length:0;let h='';
  const tot=p?p.days.reduce((n,d)=>n+d.items.reduce((a,i)=>a+i.sets,0),0):0,pcw=tot?Math.min(100,st.sets/tot*100):0,
    day=Array.from({length:7},(_,i)=>st.logs.filter(l=>l.date===addD(w,i)).reduce((n,l)=>n+l.items.reduce((a,x)=>a+x.sets.length,0),0)),mx=Math.max(...day,1),ti=(new Date().getDay()+6)%7;
  h+=`<div class="sp"><span class="cap">WEEKLY VOLUME</span><span class="num cap up">${st.sets} / ${tot} เซ็ต</span></div><div class="wv"><i style="width:${pcw}%"></i><b>${st.n}<small> / ${goal} ครั้ง</small></b><span>${F(pcw,0)}%</span></div><div class="days">${day.map((n,i)=>`<div class="${i===ti?'t':''}"><u><i style="height:${n?Math.max(18,n/mx*100):0}%"></i></u>${['จ','อ','พ','พฤ','ศ','ส','อา'][i]}</div>`).join('')}</div>`;
  const nx=p&&(p.days.find(d=>d.items.length&&!st.logs.some(l=>l.day===d.id)));
  const qs=(c,t,s,a)=>`<button class="qs" ${a}><span class="g"><span class="cap">${c}</span><span class="big">${E(t)}</span><span class="sm">${s}</span></span><span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span></button>`;
  h+=S.active?qs(S.active.edit?'กำลังแก้บันทึก':'กำลังเล่นอยู่',S.active.name,'แตะเพื่อจดต่อ',A('woopen')):nx?qs('QUICK START',nx.name,nx.items.length+' ท่า · '+nx.items.reduce((a,i)=>a+i.sets,0)+' เซ็ต',A('start',p.id,nx.id)):qs(p&&goal?'สัปดาห์นี้ครบแล้ว':'เริ่มเลย','Free workout','เลือกท่าเอง',A('start'));
  h+=`<div class="card"><h2>โปรแกรมสัปดาห์นี้</h2>`;
  if(S.programs.length>1)h+=`<div class="chips">${S.programs.map(q=>chip(p===q,q.name,A('weekprog',q.id))).join('')}</div><div class="m">สลับได้เฉพาะสัปดาห์นี้ สัปดาห์หน้าจะกลับไปใช้โปรแกรมหลัก</div>`;
  h+=p?p.days.map(d=>{const done=st.logs.some(l=>l.day===d.id),ls=sorted().filter(l=>l.day===d.id).pop();
    return`<div class="row"><div class="g"><div class="b">${done?'<span class="up">✓</span> ':''}${E(d.name)}</div><div class="m">${d.items.length} ท่า · ${ls?'ล่าสุด '+ago(ls.date):'ยังไม่เคยเล่น'}</div></div><button class="${d===nx?'pill':'chip'}" ${A('start',p.id,d.id)}>${done?'เล่นอีก':'เริ่ม'}</button></div>`}).join(''):'<div class="m">ยังไม่มีโปรแกรม สร้างได้ที่แท็บโปรแกรม</div>';
  h+=`<div class="btns"><button class="btn sec" ${A('tpls')}>เทมเพลตทั้งหมด</button><button class="btn sec" ${A('start')}>เลือกท่าเอง</button></div></div>`;
  const ll=sorted().pop();if(ll){const n=ll.items.reduce((a,i)=>a+i.sets.length,0),v=ll.items.reduce((a,i)=>a+i.sets.reduce((b,s)=>b+vol(ex(i.ex),s),0),0);
    h+=`<div class="sp cap" style="margin:20px 2px 0"><span>PREVIOUS SESSION</span><button ${A('tab','sum')}>ดูสรุป ›</button></div><button class="card" style="display:block;width:100%" ${A('log',ll.id)}><div class="m">${dl(ll.date)} · ${ago(ll.date)}</div><div class="big" style="margin:2px 0 12px">${E(ll.name)}</div><div class="tiles"><div><div class="cap">เซ็ต</div><div class="v num">${n}</div></div><div><div class="cap">น้ำหนักรวม</div><div class="v num">${F(v,0)}<small> กก.</small></div></div></div></button>`}
  h+=`<div class="card"><h2>คาร์ดิโอ <button class="pill" ${A('cardio')}>+ บันทึก</button></h2><div class="v num">${st.cardio}<small> / ${S.cfg.cardio} นาที</small></div><div class="bar" style="margin-bottom:8px"><i style="width:${Math.min(100,st.cardio/S.cfg.cardio*100)}%"></i></div>${inWk(S.cardio,w).sort((a,b)=>a.date<b.date?1:-1).map(cRow).join('')}</div>`;
  const b=bodyS().pop(),gk=BODY.filter(([k])=>S.goals[k]&&bodyS().some(x=>x[k])).slice(0,4);
  h+=`<div class="card"><h2>สัดส่วน <button class="pill" ${A('bodynew')}>+ วัดใหม่</button></h2><div class="m">${b?'วัดล่าสุด '+ago(b.date):'ยังไม่เคยบันทึก แนะนำวัดเก็บไว้เป็นจุดเริ่มต้น'}</div>${gk.map(([k,l,u])=>`<div class="row"><div class="g"><div class="sp"><span class="b">${l}</span><span class="num"><b>${F(gInfo(k).now)}</b> ${u}</span></div>${gLine(k)}</div></div>`).join('')}</div>`;
  if(S.logs.length>3&&Date.now()-S.lastBackup>14*864e5)h+=`<button class="btn sec" ${A('export')}>ไม่ได้สำรองข้อมูลเกิน 14 วัน แตะเพื่อสำรอง</button>`;
  return h}
const cRow=c=>`<button class="row" ${A('cardio',c.id)}><span class="g"><span class="b">${E(c.kind)}</span><br><span class="m">${dl(c.date)}</span></span><span class="num b">${c.min} นาที</span></button>`;

const exNames=d=>d.items.map(i=>E(N(ex(i.ex)))).join(', ');
const shTpls=()=>['เลือกเทมเพลต',(S.programs.map(p=>`<div class="m b" style="margin-top:14px">${E(p.name)}</div>`+(p.days.map(d=>`<div class="row"><div class="g"><div class="b">${E(d.name)}</div><div class="m">${d.items.length?exNames(d):'ยังไม่มีท่า'}</div></div><button class="pill" ${A('start',p.id,d.id)}>เริ่ม</button></div>`).join('')||'<div class="m">ยังไม่มีวัน</div>')).join('')||'<div class="m">ยังไม่มีเทมเพลต</div>')+`<button class="btn sec" ${A('tab2prog')}>สร้างหรือแก้เทมเพลต</button>`];
const shSaveT=id=>()=>{const l=S.logs.find(l=>l.id===id);return['บันทึกเป็นเทมเพลต',`<div class="m">เก็บท่า จำนวนเซ็ต rep และน้ำหนักของครั้งนี้ไว้เรียกใช้ครั้งหน้า</div><label class="f">ชื่อเทมเพลต<input id="tn" maxlength="60" value="${E(l.name)}"></label><label class="f">เก็บไว้ใน<select id="tp">${S.programs.map(p=>`<option value="${E(p.id)}">${E(p.name)}</option>`).join('')}<option value="">+ โปรแกรมใหม่</option></select></label><button class="btn" ${A('tsave',id)}>บันทึก</button>`]};
/* ---------- จดเวท ---------- */
function mkWork(it,a){const e=ex(it.ex),l=lastOf(it.ex,a),n=it.sets||3;
  return{id:uid(),ex:it.ex,g:it.g||'',pid:it.id||'',plan:n,lo:it.lo,hi:it.hi,sets:Array.from({length:n},(_,i)=>{const s=l&&(l.sets[i]||l.sets[l.sets.length-1]);return{w:it.w||(s?s.w:0),r:s?s.r:it.lo||0,done:false}})}}
function ssCard(a,b){const its=b.map(i=>a.items[i]),n=Math.max(...its.map(i=>i.sets.length)),all=its.flatMap(i=>i.sets),d=all.filter(s=>s.done).length;
  return`<div class="card"><h2><span>${SST}</span><span class="m">${d} / ${all.length} เซ็ต${d===all.length?' <span class="up">✓</span>':''}</span></h2>
${its.map((it,k)=>{const e=ex(it.ex),l=lastOf(it.ex,a),sug=suggest(e,it,l),ix=b[k];return`<div style="margin-top:10px"><button ${A('exinfo',it.ex)}>${LT(k)}<span class="b">${E(N(e))}</span></button><div class="m">${it.hi?`เป้า ${it.lo}–${it.hi} ${unitR(e)} · `:''}${l?`ครั้งก่อน ${setsT(e,l.sets)}`:'ยังไม่เคยเล่นท่านี้'}</div>${sug&&it.sets.some(s=>!s.done&&s.w!==sug)?`<button class="pill" style="margin-top:6px;white-space:normal" ${A('usesug',ix,sug)}>ครั้งก่อนทำได้ครบ ลอง ${F(sug,2)} กก. แตะเพื่อใช้</button>`:''}<div class="acts"><button ${A('swap',ix)}>เปลี่ยนท่า</button><button ${A('delwo',ix)}>ลบท่า</button></div></div>`}).join('')}
${Array.from({length:n},(_,j)=>`<div class="rd"><div class="cap">รอบ ${j+1}</div>${its.map((it,k)=>{const s=it.sets[j],e=ex(it.ex),ix=b[k];return s?`<div class="set ss ${s.done?'done':''}">${LT(k)}<span class="nm">${E(N(e))}<br>${unitW(e)}${has(e,'s')?' · วินาที':''}</span><input inputmode="decimal" aria-label="น้ำหนัก ${E(N(e))} รอบ ${j+1}" value="${s.w||''}" placeholder="0" ${C('setw',ix,j)}><input inputmode="numeric" aria-label="${unitR(e)} ${E(N(e))} รอบ ${j+1}" value="${s.r||''}" placeholder="0" ${C('setr',ix,j)}><button class="ck" aria-pressed="${s.done}" aria-label="${E(N(e))} รอบ ${j+1} เสร็จ" ${A('done',ix,j)}>✓</button></div>`:''}).join('')}</div>`).join('')}
<div class="acts"><button ${A('addrd',b[0])}>+ รอบ</button><button ${A('delrd',b[0])}>− รอบ</button><button ${A('wounpair',b[0])}>แยกออกจากกัน</button>${b[b.length-1]<a.items.length-1?`<button class="up" ${A('wopair',b[0])}>จับคู่กับท่าถัดไป</button>`:''}</div></div>`}
function vWork(){const a=S.active,done=a.items.reduce((n,i)=>n+i.sets.filter(s=>s.done).length,0),all=a.items.reduce((n,i)=>n+i.sets.length,0);
  let h=`<div class="card"><div class="btns" style="align-items:center"><div style="flex:1"><div class="b">${done} / ${all} เซ็ต</div><div class="bar"><i style="width:${all?done/all*100:0}%"></i></div></div><input type="date" aria-label="วันที่เล่น" style="width:160px" max="${today()}" value="${a.date}" ${C('wodate')}></div></div>`;
  h+=blocks(a.items).map(b=>{if(b.length>1)return ssCard(a,b);const ix=b[0],it=a.items[ix],e=ex(it.ex),l=lastOf(it.ex,a),sug=suggest(e,it,l);
    return`<div class="card"><h2><button class="g" ${A('exinfo',it.ex)}>${E(N(e))}<div class="m">${typ(e)} · ${MUSCLES[e.m]||''}</div></button>${it.sets.length&&it.sets.every(s=>s.done)?'<span class="up">✓</span>':''}</h2>
<div class="m">${it.hi?`เป้า ${it.lo}–${it.hi} ${unitR(e)}<br>`:''}${l?`ครั้งก่อน (${dm(l.date)}): ${setsT(e,l.sets)}`:'ยังไม่เคยเล่นท่านี้'}</div>
${sug&&it.sets.some(s=>!s.done&&s.w!==sug)?`<button class="pill" style="margin-top:8px;white-space:normal" ${A('usesug',ix,sug)}>ครั้งก่อนทำได้ครบ ลอง ${F(sug,2)} กก. แตะเพื่อใช้</button>`:''}
<div class="set m" style="text-align:center"><span>เซ็ต</span><span>${unitW(e)}</span><span>${unitR(e)}</span><span></span></div>
${it.sets.map((s,j)=>`<div class="set ${s.done?'done':''}"><span class="m" style="text-align:center">${j+1}</span><input inputmode="decimal" aria-label="น้ำหนักเซ็ต ${j+1}" value="${s.w||''}" placeholder="0" ${C('setw',ix,j)}><input inputmode="numeric" aria-label="${unitR(e)}เซ็ต ${j+1}" value="${s.r||''}" placeholder="0" ${C('setr',ix,j)}><button class="ck" aria-pressed="${s.done}" aria-label="เซ็ต ${j+1} เสร็จ" ${A('done',ix,j)}>✓</button></div>`).join('')}
<div class="acts"><button ${A('addset',ix)}>+ เซ็ต</button><button ${A('delset',ix)}>− เซ็ต</button><button ${A('swap',ix)}>เปลี่ยนท่า</button><button ${A('delwo',ix)}>ลบท่า</button>${ix<a.items.length-1?`<button class="up" ${A('wopair',ix)}>จับคู่กับท่าถัดไป</button>`:''}</div></div>`}).join('');
  return h+`<button class="btn sec" ${A('addwo')}>+ เพิ่มท่า</button><button class="btn" ${A('finish')}>${a.edit?'บันทึกการแก้ไข':'จบการเล่น'}</button><button class="btn bad" ${A('cancelwo')}>${a.edit?'ยกเลิกการแก้ไข':'ยกเลิกครั้งนี้'}</button>`}
const doneItems=a=>fixG(a.items.map(i=>({...i,sets:i.sets.filter(s=>s.done)})).filter(i=>i.sets.length));
function shFinish(){const a=S.active,items=doneItems(a).map(i=>({i,e:ex(i.ex),s:i.sets}));const un=a.items.reduce((n,i)=>n+i.sets.filter(s=>!s.done).length,0);
  return['สรุปครั้งนี้',(un?`<div class="m warn">มี ${un} เซ็ตที่ยังไม่ได้กด ✓ จะไม่ถูกบันทึก</div>`:'')+items.map(({i,e,s})=>{const l=lastOf(i.ex,a);let t='<span class="m">ครั้งแรก</span>';if(l){const c=verdict(e,best(e,s),best(e,l.sets));t=c==='up'?'<span class="up">▲ ดีขึ้น</span>':c==='down'?'<span class="down">▼ ลดลง</span>':'<span class="m">เท่าเดิม</span>'}return`<div class="row"><div class="g"><div class="b">${E(N(e))}${i.g?' '+SST:''}</div><div class="m">${setsT(e,s)}</div>${l&&l.ss!==!!i.g?mixT(!!i.g,'ครั้งก่อน').replace('<br>',''):''}</div>${t}</div>`}).join('')
  +(!a.edit&&a.day?`<label class="row"><span class="g">ใช้น้ำหนักวันนี้เป็นน้ำหนักในโปรแกรมครั้งหน้า</span><input type="checkbox" id="upd" checked></label>`:'')+`<button class="btn" ${A('savewo')}>บันทึก</button>`]}

/* ---------- โปรแกรม ---------- */
function vProgs(){return S.programs.map(p=>`<button class="card" style="display:block;width:100%" ${A('prog',p.id)}><h2><span>${E(p.name)}</span>${p.id===S.main?'<span class="tag" style="color:var(--ink)">โปรแกรมหลัก</span>':''}</h2><div class="m">${p.days.length} วันต่อสัปดาห์ · ${p.days.map(d=>E(d.name)).join(', ')||'ยังไม่มีวัน'}</div>${p.days.some(d=>d.items.some(i=>!isHome(ex(i.ex))))?'<div class="m warn">มีท่าที่ต้องใช้อุปกรณ์ยิม</div>':''}</button>`).join('')+`<button class="btn" ${A('prognew')}>+ สร้างโปรแกรมใหม่</button>`}
function vProg(p){const pl=plan(p),mk=Object.keys(MUSCLES).filter(m=>mgHas(m)||pl[m]&&pl[m].s),gm=mk.filter(mgHas),ok=gm.filter(m=>gstat(m,pl[m]||zero).f>=1).length;
  return`<div class="m">ตั้งท่าไว้ครั้งเดียว แล้วกดเริ่มได้ทุกครั้งที่เล่น</div><div class="card"><label class="f" style="margin:0">ชื่อโปรแกรม<input maxlength="60" value="${E(p.name)}" ${C('pname',p.id)}></label>${p.id===S.main?'<div class="m" style="margin-top:10px">นี่คือโปรแกรมหลัก ใช้ทุกสัปดาห์โดยอัตโนมัติ</div>':`<button class="btn sec" ${A('main',p.id)}>ตั้งเป็นโปรแกรมหลัก</button>`}</div>
<div class="card"><h2>วันในโปรแกรม</h2>${p.days.map((d,i)=>`<div class="row"><button class="g" ${A('day',d.id)}><span class="b">${E(d.name)}</span><br><span class="m">${d.items.length} ท่า · ${d.items.reduce((n,i)=>n+i.sets,0)} เซ็ต</span></button>${i?`<button class="ib" aria-label="เลื่อนขึ้น" ${A('dayup',p.id,i)}>↑</button>`:''}<button class="chip" ${A('day',d.id)}>แก้ไข</button>${d.items.length?`<button class="pill" ${A('start',p.id,d.id)}>เริ่ม</button>`:''}</div>`).join('')}<button class="btn sec" ${A('dayadd',p.id)}>+ เพิ่มวัน</button></div>
<div class="card"><h2>เทียบเป้าต่อสัปดาห์ <button class="pill" ${A('mgoal')}>ตั้งเป้า</button></h2><div class="m">ถ้าเล่นครบทุกวัน จะครบเป้า ${ok} จาก ${gm.length} ส่วน</div>${planRows(p,mk.sort((a,b)=>gstat(a,pl[a]||zero).f-gstat(b,pl[b]||zero).f))}</div>
<div class="btns"><button class="btn sec" ${A('progcopy',p.id)}>ทำสำเนา</button><button class="btn sec bad" ${A('progdel',p.id)}>ลบโปรแกรม</button></div>`}
function goalCard(p,d){const ms=[...new Set(d.items.flatMap(i=>[ex(i.ex).m,...ex(i.ex).m2]))].filter(m=>m&&mgHas(m)),pl=plan(p),low=Object.keys(MUSCLES).filter(m=>mgHas(m)&&!ms.includes(m)&&gstat(m,pl[m]||zero).f<1);
  return`<div class="card"><h2>เป้าของทั้งโปรแกรม <button class="pill" ${A('mgoal')}>ตั้งเป้า</button></h2><div class="m">นับรวมทุกวันใน ${E(p.name)}</div>${planRows(p,ms)}${low.length?`<div class="row"><span class="m">ส่วนอื่นที่ยังไม่ครบ: ${low.map(m=>MUSCLES[m]).join(', ')}</span></div>`:''}</div>`}
function vDay(p,d){return`<div class="card"><label class="f" style="margin:0">ชื่อวัน<input maxlength="60" value="${E(d.name)}" ${C('dname')}></label></div>`+goalCard(p,d)+blocks(d.items).map(b=>{const ss=b.length>1,one=b.map((ix,k)=>{const it=d.items[ix],e=ex(it.ex),f=(k,l,v,m='numeric')=>`<label>${l}<input inputmode="${m}" value="${v||''}" placeholder="0" ${C('it',ix,k)}></label>`;
    return`<div class="${ss?'ssi':''}"><h2><button class="g" ${A('exinfo',it.ex)}>${ss?LT(k):''}${E(N(e))}<div class="m">${typ(e)} · ${MUSCLES[e.m]||''}${tagOf(e)}${e.m2.length?`<br>ช่วย: ${e.m2.map(m=>MUSCLES[m]).join(', ')}`:''}</div></button></h2><div class="pi">${f('sets',ss?'รอบ':'เซ็ต',it.sets)}${f('lo',(has(e,'s')?'วิ':'rep')+' ต่ำสุด',it.lo)}${f('hi',(has(e,'s')?'วิ':'rep')+' สูงสุด',it.hi)}${f('w',unitW(e),it.w,'decimal')}</div><div class="acts">${ss?(k?`<button ${A('itswp',ix)}>↑ สลับลำดับ</button>`:''):ix?`<button ${A('itup',ix)}>↑ เลื่อนขึ้น</button>`:''}<button ${A('itswap',ix)}>เปลี่ยนท่า</button><button ${A('itdel',ix)}>ลบ</button></div></div>`}).join('');
    const pr=b[b.length-1]<d.items.length-1?`<button class="up" ${A('itpair',b[0])}>จับคู่กับท่าถัดไป</button>`:'';
    return`<div class="card">${ss?`<h2>${SST}</h2>`:''}${one}<div class="acts">${ss?(b[0]?`<button ${A('itup',b[0])}>↑ เลื่อนทั้งชุด</button>`:'')+`<button ${A('itunpair',b[0])}>แยกออกจากกัน</button>`:''}${pr}</div></div>`}).join('')
  +`<button class="btn" ${A('itadd')}>+ เพิ่มท่า</button><button class="btn bad" ${A('daydel')}>ลบวันนี้ออกจากโปรแกรม</button>`}
const curDay=()=>{const p=S.programs.find(p=>p.id===V.prog);return p&&p.days.find(d=>d.id===V.day)};

/* ---------- คลังท่า ---------- */
function find(f){const q=f.q.trim().toLowerCase();return allEx().filter(e=>!e.hide&&(f.place==='all'||(f.place==='home')===isHome(e))&&(f.m==='all'||e.m===f.m)&&(!f.t||f.t==='all'||e.t===f.t)&&(!q||(e.th+' '+e.en+' '+(MUSCLES[e.m]||'')+' '+e.eq.map(k=>EQUIP[k]).join(' ')).toLowerCase().includes(q)))}
function filt(f,k){return`<input type="search" placeholder="ค้นหาท่า เช่น bench, row, squat" aria-label="ค้นหาท่า" value="${E(f.q)}" data-q="${k}"><div class="chips" style="margin-top:10px">${[['home','โฮมยิม'],['gym','ต้องไปยิม'],['all','ทั้งหมด']].map(([v,l])=>chip(f.place===v,l,A('fplace',k,v))).join('')}</div><div class="chips">${[['all','ทุกประเภท'],['c','Compound'],['i','Isolation']].map(([v,l])=>chip(f.t===v,l,A('ft',k,v))).join('')}</div><div class="chips">${chip(f.m==='all','ทุกส่วน',A('fm',k,'all'))}${Object.entries(MUSCLES).map(([v,l])=>chip(f.m===v,l,A('fm',k,v))).join('')}</div>`}
const exRow=(e,a,r)=>`<button class="row" ${a}><span class="g"><span class="b">${E(N(e))}</span><br><span class="m">${typ(e)} · ${MUSCLES[e.m]} · ${e.eq.map(q=>EQUIP[q]).join(' + ')}${tagOf(e)}</span></span>${r}</button>`;
const libList=()=>{const l=find(V.lib);return`<div class="m">${l.length} ท่า</div>`+(l.map(e=>exRow(e,A('exinfo',e.id),'<span class="m">›</span>')).join('')||'<div class="m">ไม่พบท่า ลองเปลี่ยนตัวกรอง หรือกดสร้างท่าเอง</div>')};
const vLib=()=>filt(V.lib,'lib')+`<div class="card" id="llist">${libList()}</div>`;
let PK=null;
const pkList=()=>find(PK).map(e=>exRow(e,A('pick',e.id),PK.sel.includes(e.id)?'<span class="up b">✓</span>':'<span class="m">+</span>')).join('')||'<div class="m">ไม่พบท่า ลองเปลี่ยนตัวกรอง</div>';
const pkGoal=()=>{if(!PK.p)return'';const ms=[...new Set(PK.sel.flatMap(id=>[ex(id).m,...ex(id).m2]).concat(PK.m==='all'?[]:PK.m))].filter(m=>MUSCLES[m]);return ms.length?`<div class="tile" style="margin-top:12px"><div class="cap">เทียบเป้า ถ้าเพิ่มท่าที่เลือก (ท่าละ 3 เซ็ต)</div>${planRows(PK.p,ms,PK.sel)}</div>`:''};
const shPick=()=>[PK.one?'เลือกท่าแทน':'เลือกท่า',filt(PK,'pk')+(PK.one?'':`<button class="btn" ${A('pickok')}>${PK.sel.length?`เพิ่ม ${PK.sel.length} ท่า`:'แตะเลือกท่าด้านล่างก่อน'}</button>`)+pkGoal()+`<div id="plist">${pkList()}</div>`];
function picker(one,cb,m,pr){PK={q:'',place:'home',t:'all',m:m||'all',p:pr,sel:[],one,cb};open(shPick)}
const shEx=id=>()=>{const e=ex(id),h=hist(id),b=best(e,h.flatMap(x=>x.sets)),alt=allEx().filter(x=>!x.hide&&x.m===e.m&&x.id!==id);
  const y=has(e,'a')?s=>s.w:has(e,'s')||(b&&!b.w)?s=>s.r:e1,l=has(e,'a')?'น้ำหนักช่วยพยุง (กก.)':has(e,'s')?'เวลาสูงสุด (วินาที)':b&&!b.w?'จำนวนครั้งสูงสุด':'น้ำหนักที่ยกได้ 1 ครั้งโดยประมาณ (กก.)';
  return[N(e),`<div style="margin:0 0 10px">${typ(e)}${tagOf(e)}<span class="tag">${e.eq.map(q=>EQUIP[q]).join(' + ')}</span></div><div>กล้ามเนื้อหลัก: <b>${MUSCLES[e.m]||'-'}</b> <span class="m">(นับ 1 เซ็ต)</span></div>${e.m2.length?`<div class="m">กล้ามเนื้อช่วย: ${e.m2.map(m=>MUSCLES[m]).join(', ')} (นับ 0.5 เซ็ต)</div>`:''}<p><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent((e.en||e.th)+' proper form')}">ค้นหาวิดีโอสอนท่านี้ใน YouTube</a></p>
${b?`<h2 style="font-size:16px;margin:16px 0 8px">${l}</h2>${line(h.map(x=>[x.date,y(best(e,x.sets))]),l)}<div class="m" style="margin-top:8px">ดีที่สุด: ${setT(e,b)}</div>${h.slice(-8).reverse().map(x=>`<div class="row"><span class="m">${dl(x.date)}${x.ss?' '+SST:''}</span><span class="num">${setsT(e,x.sets)}</span></div>`).join('')}`:'<div class="m">ยังไม่มีประวัติของท่านี้</div>'}
<h2 style="font-size:16px;margin:18px 0 4px">ท่าอื่นที่เล่นส่วนเดียวกัน</h2>${alt.sort((a,b)=>isHome(b)-isHome(a)).slice(0,6).map(x=>exRow(x,A('exinfo',x.id),'')).join('')}${e.custom?`<div class="btns"><button class="btn sec" ${A('exedit',e.id)}>แก้ไข</button><button class="btn sec bad" ${A('exdel',e.id)}>ลบท่านี้</button></div>`:''}`]};
const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}" ${k===v?'selected':''}>${l}</option>`).join('');
const shExForm=id=>()=>{const e=id?ex(id):{th:'',en:'',m:V.lib.m==='all'?'chest':V.lib.m,m2:[],eq:['db'],f:''};return[id?'แก้ไขท่า':'สร้างท่าเอง',`<label class="f">ชื่อท่า<input id="xn" maxlength="80" value="${E(N(e))}"></label><label class="f">ประเภท<select id="xt">${opt({c:'Compound (หลายข้อต่อ)',i:'Isolation (ข้อต่อเดียว)'},e.t||'c')}</select></label><label class="f">กล้ามเนื้อหลัก<select id="xm">${opt(MUSCLES,e.m)}</select></label><div class="m" style="margin:14px 0 6px">กล้ามเนื้อช่วย (นับ 0.5 เซ็ต) เลือกได้หลายส่วน</div><div class="chips wrap" id="xm2">${Object.entries(MUSCLES).map(([k,l])=>chip(e.m2.includes(k),l,A('xh',k))).join('')}</div><label class="f">อุปกรณ์<select id="xe">${opt(EQUIP,e.eq[0])}</select></label><label class="f">วิธีนับ<select id="xf"><option value="">จำนวนครั้ง</option><option value="s" ${has(e,'s')?'selected':''}>วินาที</option><option value="1" ${has(e,'1')?'selected':''}>จำนวนครั้ง (ดัมเบลลูกเดียว)</option></select></label><button class="btn" ${A('exsave',id||'')}>บันทึก</button>`]};

/* ---------- สรุป ---------- */
const dt=(n,d=0,u='')=>n?`<span class="${n>0?'up':'down'}">${sg(n,d)}${u}</span>`:'<span class="m">เท่าเดิม</span>';
// เทียบครั้งแรกกับครั้งล่าสุดของแต่ละท่าในช่วงที่เลือก
const REG=[['อก',['chest'],['chest']],['หลัง',['back'],[]],['ไหล่',['fd','sd','rd'],['shoulder']],['แขน',['bi','tri'],['armL','armR']],['ต้นขา',['quad','ham'],['thighL','thighR']],['ก้น / สะโพก',['glute'],['hip']],['น่อง',['calf'],['calfL','calfR']]];
const val=(e,s,bw)=>has(e,'s')||bw?s.r:e1(s);
function trend(from){const ids=new Set(S.logs.filter(l=>l.date>=from).flatMap(l=>l.items.map(i=>i.ex)));return[...ids].map(id=>{const e=ex(id),all=hist(id),h=all.filter(x=>x.date>=from),o={e,n:h.length,k:'new',pct:null,stall:0};
    const B=all.map(x=>best(e,x.sets));let bi=0;B.forEach((b,i)=>{if(cmp(score(e,b),score(e,B[bi]))>0)bi=i});o.stall=B.length-1-bi;
    o.b=best(e,h[h.length-1].sets);o.ss=h[h.length-1].ss;o.mix=h[0].ss!==o.ss;if(h.length<2)return o;o.a=best(e,h[0].sets);o.d=h[0].date;o.k=verdict(e,o.b,o.a);
    const bw=!o.a.w&&!o.b.w;if(!has(e,'a')&&(bw||has(e,'s')||o.a.w&&o.b.w)){const v0=val(e,o.a,bw);if(v0)o.pct=(val(e,o.b,bw)/v0-1)*100}return o})}
function bodyCh(k,from){const a=bodyS().filter(x=>x[k]);if(a.length<2)return null;const n=a[a.length-1],p=a.filter(x=>x.date<=from).pop()||a[0];return n===p?null:{n:n[k],d:n[k]-p[k],from:p.date}}
const pc=n=>n===null?'':`<span class="${n>.5?'up':n<-.5?'down':'m'}">${sg(n)}%</span>`;
const byPart=(l,avg)=>PARTS.map(([n,ms])=>{const x=l.filter(i=>ms.includes(i.e.m));return[n,x,avg?avg(x):null]}).concat([['อื่นๆ',l.filter(i=>!i.e.m),null]]).filter(x=>x[1].length);
function vProgress(){const from=V.pr?addD(today(),-V.pr):'0000-01-01',T=trend(from),two=T.filter(x=>x.a),avg=l=>{const v=l.filter(x=>x.pct!==null);return v.length?v.reduce((a,x)=>a+x.pct,0)/v.length:null};
  let h=`<div class="chips">${[[28,'4 สัปดาห์'],[56,'8 สัปดาห์'],[84,'12 สัปดาห์'],[0,'ทั้งหมด']].map(([n,l])=>chip(V.pr===n,l,A('pr',n))).join('')}</div>`;
  const total=avg(two),up=two.filter(x=>x.k==='up').length;
  h+=`<div class="card"><h2>ภาพรวมพัฒนาการ</h2>${two.length?`<div class="tiles"><div class="tile"><div class="m">ความแข็งแรงเฉลี่ย</div><div class="v num">${pc(total)||'-'}</div></div><div class="tile"><div class="m">ท่าที่ดีขึ้น</div><div class="v num">${up}<span class="m"> / ${two.length} ท่า</span></div></div></div>`:'<div class="m">ต้องเล่นท่าเดิมอย่างน้อย 2 ครั้งในช่วงนี้จึงจะเห็นพัฒนาการ</div>'}
${['weight','muscle','fat','waist'].map(k=>{const c=bodyCh(k,from),m=BODY.find(b=>b[0]===k);return c?`<div class="row"><span>${m[1]}</span><span class="num"><b>${F(c.n)}</b> ${m[2]} <span class="m">${sg(c.d)} จาก ${dm(c.from)}</span></span></div>`:''}).join('')}</div>`;
  if(S.body.length)h+=`<div class="card"><h2>สัดส่วนเทียบเป้า <button class="pill" ${A('bgoal')}>ตั้งเป้า</button></h2>${bodyChart()}</div>`;
  const rg=REG.map(([n,ms,bs])=>({n,s:avg(two.filter(x=>ms.includes(x.e.m))),b:bs.map(k=>[k,bodyCh(k,from)]).filter(x=>x[1])})).filter(x=>x.s!==null||x.b.length);
  if(rg.length)h+=`<div class="card"><h2>แรงเทียบกับขนาด</h2><div class="m">ความแข็งแรงของแต่ละส่วน คู่กับสัดส่วนที่วัดได้</div>${rg.map(x=>`<div class="row"><span class="b">${x.n}</span><span class="num" style="text-align:right">แรง ${pc(x.s)||'<span class="m">ยังไม่มี</span>'}${x.b.map(([k,c])=>`<br><span class="m">${BODY.find(b=>b[0]===k)[1]} ${sg(c.d)} ซม.</span>`).join('')}</span></div>`).join('')}</div>`;
  const st=T.filter(x=>x.stall>=3);if(st.length)h+=`<div class="card"><h2>ท่าที่เริ่มนิ่ง</h2><div class="m">ไม่ทำสถิติใหม่ 3 ครั้งขึ้นไป อาจลองเพิ่ม rep หรือเซ็ต ลดน้ำหนักชั่วคราว หรือเปลี่ยนท่า</div>${st.sort((a,b)=>b.stall-a.stall).map(x=>`<button class="row" ${A('exinfo',x.e.id)}><span class="g b">${E(N(x.e))}</span><span class="num warn">${x.stall} ครั้ง ›</span></button>`).join('')}</div>`;
  if(two.length)h+=`<div class="card"><h2>พัฒนาการรายท่า</h2><div class="m">ครั้งแรกในช่วงนี้ → ครั้งล่าสุด แตะเพื่อดูกราฟ</div>${byPart(two,avg).map(([n,l,p])=>`<div class="sec"><span>${n}</span><span class="num">${pc(p)}</span></div>`+l.sort((a,b)=>(b.pct??-1e9)-(a.pct??-1e9)).map(x=>`<button class="row" ${A('exinfo',x.e.id)}><span class="g"><span class="b">${E(N(x.e))}</span>${x.ss?' '+SST:''}<br><span class="m">${setT(x.e,x.a)} → ${setT(x.e,x.b)} · ${x.n} ครั้ง</span>${x.mix?mixT(x.ss,'ครั้งแรก'):''}</span><span class="num">${x.pct===null?{up:'<span class="up">▲ ดีขึ้น</span>',down:'<span class="down">▼ ลดลง</span>',same:'<span class="m">เท่าเดิม</span>'}[x.k]:pc(x.pct)}</span></button>`).join('')).join('')}</div>`;
  return h+'<div class="m">% คิดจากน้ำหนักที่น่าจะยกได้ 1 ครั้ง ซึ่งประมาณจากน้ำหนักและจำนวนครั้ง ท่าที่ไม่ใช้น้ำหนักคิดจากจำนวนครั้งหรือวินาที</div>'}
const vSum=()=>`<div class="chips">${chip(V.sv==='week','รายสัปดาห์',A('sv','week'))}${chip(V.sv==='prog','พัฒนาการ',A('sv','prog'))}</div>`+(V.sv==='week'?vWeek():vProgress());
function vWeek(){const w=V.week,cur=w===wk(today()),st=stats(w),pv=stats(addD(w,-7)),pg=progress(w),cn=k=>pg.filter(x=>x.k===k).length;
  let h=`<div class="btns" style="align-items:center;justify-content:space-between"><button class="ib" ${A('week',-7)} aria-label="สัปดาห์ก่อน">‹</button><div style="text-align:center"><div class="b">${wkL(w)}</div><div class="m">${cur?'สัปดาห์นี้ (ยังไม่จบ)':D(w).getFullYear()+543}</div></div>${cur?'<span style="width:42px"></span>':`<button class="ib" ${A('week',7)} aria-label="สัปดาห์ถัดไป">›</button>`}</div>`;
  h+=`<div class="card"><h2>ภาพรวม <span class="m">เทียบสัปดาห์ก่อน</span></h2><div class="tiles">${[['เวท',st.n,pv.n,'ครั้ง'],['คาร์ดิโอ',st.cardio,pv.cardio,'นาที'],['เซ็ตรวม',st.sets,pv.sets,'เซ็ต'],['ครั้งรวม (rep)',st.reps,pv.reps,'ครั้ง'],['น้ำหนักรวมที่ยก',st.vol,pv.vol,'กก.']].map(([l,a,b,u],i)=>`<div class="tile" ${i===4?'style="grid-column:1/-1"':''}><div class="m">${l}</div><div class="v num">${F(a,0)}<span class="m"> ${u}</span></div><div class="m">${dt(a-b)}</div></div>`).join('')}</div></div>`;
  h+=`<div class="card"><h2>แข็งแรงขึ้นไหม</h2>`;
  if(!pg.length)h+='<div class="m">สัปดาห์นี้ยังไม่มีบันทึกเวท</div>';
  else{const cp=pg.length-cn('new');h+=`<div class="b ${cn('up')>cn('down')?'up':''}" style="margin-bottom:6px">${cp?`ดีขึ้น ${cn('up')} ท่า · เท่าเดิม ${cn('same')} · ลดลง ${cn('down')}`:'ยังไม่มีครั้งก่อนให้เทียบ เริ่มเห็นผลเมื่อเล่นท่าเดิมซ้ำ'}</div><div class="m">เทียบเซ็ตที่ดีที่สุดกับครั้งก่อนที่เล่นท่าเดียวกัน ไม่ว่าจะอยู่โปรแกรมไหน โดยดูทั้งน้ำหนักและจำนวนครั้ง</div>`;
    h+=byPart(pg).map(([n,l])=>`<div class="sec"><span>${n}</span></div>`+l.map(x=>`<button class="row" ${A('exinfo',x.e.id)}><span class="g"><span class="b">${E(N(x.e))}</span>${x.pr?'<span class="tag" style="color:var(--ink)">สถิติใหม่</span>':''}${x.ss?' '+SST:''}<br><span class="m">${x.a?setT(x.e,x.a)+' → ':''}${setT(x.e,x.b)}</span>${x.mix?mixT(x.ss,'ครั้งก่อน'):''}</span><span class="num ${x.k==='up'?'up':x.k==='down'?'down':'m'}">${{up:'▲ ',down:'▼ ',same:'เท่าเดิม',new:'ครั้งแรก'}[x.k]}${x.k==='up'||x.k==='down'?(x.dw?sg(x.dw,2)+' กก.':sg(x.b.r-x.a.r,0)+' '+unitR(x.e)):''}</span></button>`).join('')).join('')}
  h+=`</div><div class="card"><h2>กล้ามเนื้อที่เล่น <button class="pill" ${A('mgoal')}>ตั้งเป้า</button></h2>`;
  const ms=Object.entries(st.mus).filter(([,m])=>m.sets).sort((a,b)=>b[1].sets-a[1].sets);
  h+=ms.map(([k,m])=>{const q=pv.mus[k]||{sets:0};return gRow(k,{s:m.sets,main:m.main,ind:m.ind})+`<div class="m" style="margin:-6px 0 10px">${m.vol?`ยกรวม ${F(m.vol,0)} กก. · `:''}เซ็ตเทียบสัปดาห์ก่อน ${dt(m.sets-q.sets,1)}</div>`}).join('')||'<div class="m">ยังไม่มีข้อมูล</div>';
  if(ms.length){const no=Object.keys(MUSCLES).filter(k=>mgHas(k)&&!(st.mus[k]&&st.mus[k].sets));if(no.length)h+=`<div class="row"><span class="m">มีเป้าแต่ยังไม่ได้เล่น: ${no.map(k=>MUSCLES[k]).join(', ')}</span></div>`}
  h+=`</div><div class="card"><h2>สัดส่วนเปลี่ยนไหม</h2>${bodyWk(w)}</div>`;
  const wks=Array.from({length:8},(_,i)=>addD(w,(i-7)*7)),tm=V.tm;
  h+=`<div class="card"><h2>แนวโน้ม 8 สัปดาห์</h2><select aria-label="กล้ามเนื้อ" ${C('tm')}><option value="all">ทุกส่วนรวมกัน</option>${opt(MUSCLES,tm)}</select><div class="chips" style="margin-top:10px">${chip(V.tv==='sets','เซ็ต',A('tv','sets'))}${chip(V.tv==='vol','น้ำหนักรวม (กก.)',A('tv','vol'))}</div>${bars(wks.map(x=>{const s=stats(x),o=tm==='all'?s:s.mus[tm]||{sets:0,vol:0},d=D(x);return[d.getDate()+'/'+(d.getMonth()+1),o[V.tv]]}),'แนวโน้ม 8 สัปดาห์',V.tv==='sets'&&tm!=='all'?mg(tm).s:0)}</div>`;
  const c=inWk(S.cardio,w);h+=`<div class="card"><h2>บันทึกในสัปดาห์นี้</h2>${st.logs.slice().sort((a,b)=>a.date<b.date?1:-1).map(l=>`<button class="row" ${A('log',l.id)}><span class="g"><span class="b">${E(l.name)}</span><br><span class="m">${dl(l.date)}</span></span><span class="m">${l.items.reduce((n,i)=>n+i.sets.length,0)} เซ็ต ›</span></button>`).join('')+c.map(cRow).join('')||'<div class="m">ยังไม่มีบันทึก</div>'}</div>`;
  return h}
function bodyWk(w){const end=addD(w,6),b=bodyS();let o='';BODY.forEach(([k,l,u])=>{const n=b.filter(x=>x[k]&&x.date>=w&&x.date<=end).pop();if(!n)return;const p=b.filter(x=>x[k]&&x.date<w).pop();o+=`<div class="row"><div class="g"><div class="sp"><span>${l}</span><span class="num"><b>${F(n[k])}</b> ${u} <span class="m">${p?sg(n[k]-p[k])+' จาก '+dm(p.date):'ครั้งแรก'}</span></span></div>${gLine(k)}</div></div>`});
  return o||`<div class="m">สัปดาห์นี้ยังไม่ได้วัดสัดส่วน</div>${w===wk(today())?`<button class="btn sec" ${A('bodynew')}>+ วัดใหม่</button>`:''}`}
const shLog=id=>()=>{const l=S.logs.find(l=>l.id===id);return[l.name,`<div class="m">${dl(l.date)}</div>${blocks(l.items).map(b=>(b.length>1?`<div style="padding-top:12px">${SST}</div>`:'')+b.map((ix,k)=>{const i=l.items[ix],e=ex(i.ex);return`<div class="row"><div class="g"><div class="b">${b.length>1?LT(k):''}${E(N(e))}</div><div class="m">${setsT(e,i.sets)}</div></div></div>`}).join('')).join('')}<button class="btn" ${A('tplsave',id)}>บันทึกเป็นเทมเพลต</button><div class="btns"><button class="btn sec" ${A('logedit',id)}>แก้ไข</button><button class="btn sec bad" ${A('logdel',id)}>ลบ</button></div>`]};

/* ---------- ร่างกาย ---------- */
const bodyS=()=>S.body.slice().sort((a,b)=>a.date<b.date?-1:1);
function vBody(){const b=bodyS();if(!b.length)return`<div class="card"><h2>เริ่มวัดครั้งแรก</h2><div class="m">กรอกเฉพาะค่าที่วัดได้ แนะนำวัดตอนเช้า จุดเดิม ทุก 2–4 สัปดาห์ เพราะสัดส่วนเปลี่ยนช้ากว่าน้ำหนักที่ยกได้</div><button class="btn" ${A('bodynew')}>+ วัดใหม่</button><button class="btn sec" ${A('bgoal')}>ตั้งเป้าสัดส่วน</button></div>`;
  const M=BODY.filter(([k])=>b.some(x=>x[k]));
  return`<div class="card"><h2>เทียบเป้า <button class="pill" ${A('bgoal')}>ตั้งเป้า</button></h2>${bodyChart()}</div><div class="card"><h2>ล่าสุด <span class="m">ครั้งก่อน / ตั้งแต่เริ่ม</span></h2>${M.map(([k,l,u])=>{const a=b.filter(x=>x[k]),n=a[a.length-1],p=a[a.length-2];return`<div class="row"><div class="g"><div class="sp"><span>${l}</span><span class="num"><b>${F(n[k])}</b> ${u} <span class="m">${p?sg(n[k]-p[k])+' / '+sg(n[k]-a[0][k]):'ครั้งแรก'}</span></span></div>${gLine(k)}</div></div>`}).join('')}</div><div class="card"><h2>ประวัติการวัด</h2>${b.reverse().map(x=>`<button class="row" ${A('bodynew',x.id)}><span class="g">${dl(x.date)} ${D(x.date).getFullYear()+543}</span><span class="m">${BODY.filter(([k])=>x[k]).length} ค่า ›</span></button>`).join('')}</div>`}
const shBody=id=>()=>{const x=S.body.find(b=>b.id===id)||{},l=bodyS();return[id?'แก้ไขการวัด':'วัดสัดส่วน',`<div class="m">กรอกเฉพาะค่าที่วัด เว้นว่างได้</div><label class="f">วันที่<input type="date" id="bd" max="${today()}" value="${x.date||today()}"></label><div class="grid2">${BODY.map(([k,n,u])=>{const p=l.filter(b=>b[k]&&b.id!==id).pop();return`<label class="f">${n} (${u})<input inputmode="decimal" id="b-${k}" value="${x[k]||''}" placeholder="${p?'ก่อน '+F(p[k]):''}"></label>`}).join('')}</div><button class="btn" ${A('bodysave',id)}>บันทึก</button>${id?`<button class="btn bad" ${A('bodydel',id)}>ลบ</button>`:''}`]};
let CK='';
const shCardio=id=>()=>{const x=S.cardio.find(c=>c.id===id)||{};return[id?'แก้ไขคาร์ดิโอ':'บันทึกคาร์ดิโอ',`<div class="chips wrap">${CARDIO.map(k=>chip(CK===k,k,A('ck',k))).join('')}</div><label class="f">หรือพิมพ์ประเภทอื่น<input id="ckx" maxlength="40" value="${CARDIO.includes(CK)?'':E(CK)}"></label><div class="grid2"><label class="f">นาที<input id="cm" inputmode="numeric" value="${x.min||''}" placeholder="30"></label><label class="f">วันที่<input type="date" id="cd" max="${today()}" value="${x.date||today()}"></label></div><button class="btn" ${A('cardiosave',id)}>บันทึก</button>${id?`<button class="btn bad" ${A('cardiodel',id)}>ลบ</button>`:''}`]};
const shSet=()=>['ตั้งค่า',`<div class="btns" style="margin-bottom:18px"><button class="btn sec" ${A('mgoal')}>เป้าเซ็ต</button><button class="btn sec" ${A('bgoal')}>เป้าสัดส่วน</button></div><div class="b">อุปกรณ์ที่มีที่บ้าน</div><div class="m">ใช้แยกท่าโฮมยิมกับท่าที่ต้องไปยิม</div><div class="chips wrap" style="margin-top:8px">${Object.entries(EQUIP).filter(([k])=>!['bw','mc'].includes(k)).map(([k,l])=>chip(S.cfg.home.includes(k),l,A('eq',k))).join('')}</div><div class="grid2">${[['cardio','เป้าคาร์ดิโอ (นาที/สัปดาห์)'],['db','เพิ่มดัมเบลทีละ (กก./ข้าง)'],['bb','เพิ่มบาร์เบลทีละ (กก.)']].map(([k,l])=>`<label class="f">${l}<input inputmode="decimal" value="${S.cfg[k]}" ${C('cfg',k)}></label>`).join('')}</div><div class="b" style="margin-top:20px">สำรองข้อมูล</div><div class="m">ข้อมูลอยู่ในเครื่องนี้เท่านั้น ถ้าลบแอพข้อมูลจะหาย ควรส่งออกไฟล์เก็บไว้เป็นประจำ${S.lastBackup?'<br>สำรองล่าสุด '+dl(ymd(new Date(S.lastBackup))):''}</div><div class="btns"><button class="btn" ${A('export')}>ส่งออกไฟล์สำรอง</button><button class="btn sec" ${A('import')}>นำเข้าไฟล์</button></div>`];

/* ---------- การกด ---------- */
const go=()=>{save();render()};
const goTop=()=>{save();render(true)};
const ACT={
  tab(k){if(k===V.tab){V.prog=V.day=null;V.wo=false}V.tab=k;if(k==='sum')V.week=wk(today());render(true)},
  close,settings(){open(shSet)},
  eq(k){const h=S.cfg.home,i=h.indexOf(k);i<0?h.push(k):h.splice(i,1);go();sheet()},
  weekprog(id){const w=wk(today());if(id===S.main)delete S.weekProg[w];else S.weekProg[w]=id;go()},
  // จดเวท
  start(pid,did){if(S.active){SH=[];sheet();V.tab='today';V.wo=true;render(true);toast('มีรายการที่ยังไม่จบ จบหรือยกเลิกก่อน');return}
    const p=S.programs.find(p=>p.id===pid),d=p&&p.days.find(d=>d.id===did);
    if(d&&!d.items.length){toast('วันนี้ยังไม่มีท่า เพิ่มท่าในโปรแกรมก่อน');return}
    SH=[];sheet();V.tab='today';
    const a={id:uid(),date:today(),name:d?d.name:'เลือกท่าเอง',prog:p?p.id:'',day:d?d.id:'',start:Date.now(),edit:false,items:[]};
    if(d)a.items=d.items.map(i=>mkWork(i,a));S.active=a;V.wo=true;goTop();if(!d)ACT.addwo()},
  tpls(){open(shTpls)},tab2prog(){close();V.prog=V.day=null;V.tab='prog';render(true)},
  tplsave(id){open(shSaveT(id))},
  tsave(id){const l=S.logs.find(l=>l.id===id),name=$('#tn').value.trim();if(!name){toast('ใส่ชื่อก่อน');return}
    let p=S.programs.find(p=>p.id===$('#tp').value);if(!p){p={id:uid(),name:'เทมเพลตของฉัน',days:[]};S.programs.push(p);if(!S.programs.some(q=>q.id===S.main))S.main=p.id}
    p.days.push({id:uid(),name,items:l.items.map(i=>{const e=ex(i.ex),rs=i.sets.map(s=>s.r);return mkItem(i.ex,i.sets.length,i.lo||Math.min(...rs),i.hi||Math.max(...rs),topW(e,i.sets),i.g)})});
    SH=[];sheet();V.tab='prog';V.prog=p.id;V.day=null;goTop();toast('บันทึกเทมเพลตแล้ว')},
  woopen(){V.wo=true;render(true)},woback(){V.wo=false;render(true)},
  done(i,j){const it=S.active.items[i],s=it.sets[j];if(!s.done&&!s.r){toast('ใส่จำนวนก่อน');return}s.done=!s.done;go()},
  addset(i){const s=S.active.items[i].sets,l=s[s.length-1];s.push({w:l?l.w:0,r:l?l.r:0,done:false});go()},
  delset(i){const s=S.active.items[i].sets;if(s.length>1)s.pop();else toast('เหลือเซ็ตเดียว ใช้ลบท่าแทน');go()},
  usesug(i,w){S.active.items[i].sets.forEach(s=>{if(!s.done){s.w=+w;s.r=S.active.items[i].lo||s.r}});go()},
  delwo(i){const it=S.active.items[i];if(it.sets.some(s=>s.done)&&!confirm('ลบท่านี้พร้อมเซ็ตที่จดไว้?'))return;S.active.items.splice(i,1);fixG(S.active.items);go()},
  swap(i){const it=S.active.items[i];if(it.sets.some(s=>s.done)&&!confirm('ท่านี้จดไปแล้วบางเซ็ต ถ้าเปลี่ยนท่าเซ็ตเหล่านั้นจะหายไป เปลี่ยนเลยไหม?'))return;picker(true,([id])=>{S.active.items[i]=mkWork({ex:id,g:it.g,sets:it.sets.length,lo:it.lo,hi:it.hi},S.active);go()},ex(it.ex).m)},
  wopair(i){pairNext(S.active.items,i);go()},wounpair(i){unpair(S.active.items,i);go()},
  addrd(i){const a=S.active.items;blockOf(a,i).forEach(k=>{const s=a[k].sets,l=s[s.length-1];s.push({w:l?l.w:0,r:l?l.r:0,done:false})});go()},
  delrd(i){const a=S.active.items,b=blockOf(a,i),n=Math.max(...b.map(k=>a[k].sets.length)),t=b.filter(k=>a[k].sets.length===n);if(n<2){toast('เหลือรอบเดียวแล้ว');return}
    if(t.some(k=>a[k].sets[n-1].done)&&!confirm('รอบสุดท้ายจดไปแล้ว ลบรอบนี้เลยไหม?'))return;t.forEach(k=>a[k].sets.pop());go()},
  addwo(){picker(false,ids=>{ids.forEach(id=>S.active.items.push(mkWork(newItem(id),S.active)));go()})},
  finish(){if(!S.active.items.some(i=>i.sets.some(s=>s.done))){toast('ยังไม่มีเซ็ตที่กด ✓');return}open(shFinish)},
  savewo(){const a=S.active,u=$('#upd'),upd=u&&u.checked;
    const items=doneItems(a);
    if(upd){const p=S.programs.find(p=>p.id===a.prog),d=p&&p.days.find(d=>d.id===a.day);if(d)items.forEach(i=>{const t=d.items.find(x=>x.id===i.pid&&x.ex===i.ex);if(t)t.w=topW(ex(i.ex),i.sets)})}
    const g={...a,items,edit:false};
    S.logs=S.logs.filter(l=>l.id!==a.id).concat(g);S.active=null;V.wo=false;SH=[];const ok=save();sheet();V.week=wk(g.date);V.sv='week';V.tab='sum';render(true);if(ok)toast('บันทึกแล้ว')},
  cancelwo(){if(!confirm(S.active.edit?'ยกเลิกการแก้ไข? บันทึกเดิมยังอยู่':'ยกเลิกครั้งนี้? เซ็ตที่จดไว้จะหายไป'))return;S.active=null;V.wo=false;goTop()},
  log(id){open(shLog(id))},
  logedit(id){if(S.active){toast('มีรายการที่ยังไม่จบ จบหรือยกเลิกก่อน');return}const l=JSON.parse(JSON.stringify(S.logs.find(l=>l.id===id)));l.edit=true;S.active=l;SH=[];sheet();V.tab='today';V.wo=true;goTop()},
  logdel(id){if(!confirm('ลบบันทึกนี้? ย้อนกลับไม่ได้'))return;S.logs=S.logs.filter(l=>l.id!==id);if(S.active&&S.active.id===id)S.active=null;close();go()},
  // โปรแกรม
  prog(id){V.prog=id;V.day=null;render(true)},day(id){V.day=id;render(true)},pback(){if(V.day)V.day=null;else V.prog=null;render(true)},
  main(id){S.main=id;go();toast('ตั้งเป็นโปรแกรมหลักแล้ว')},
  prognew(){open(()=>['สร้างโปรแกรมใหม่',`<div class="b">ตั้งเอง</div><label class="f">ชื่อโปรแกรม<input id="pn" maxlength="60" placeholder="เช่น Upper Lower ของฉัน"></label><label class="f">กี่วันต่อสัปดาห์<select id="pd">${[1,2,3,4,5,6,7].map(n=>`<option ${n===4?'selected':''}>${n}</option>`).join('')}</select></label><button class="btn" ${A('progmk','-1')}>สร้างแล้วไปเลือกท่า</button><div class="b" style="margin:20px 0 4px">หรือเริ่มจากตัวอย่าง</div>`+TEMPLATES.map((t,i)=>`<button class="row" ${A('progmk',i)}><span class="g"><span class="b">${E(t.name)}</span><span class="tag ${t.place==='gym'?'gym':''}">${t.place==='gym'?'ยิม':'โฮมยิม'}</span><br><span class="m">${t.days.length} วันต่อสัปดาห์ มีท่าให้แล้ว แก้ได้</span></span>›</button>`).join('')])},
  progmk(i){const p=+i<0?{id:uid(),name:$('#pn').value.trim()||'โปรแกรมใหม่',days:Array.from({length:+$('#pd').value},(_,n)=>({id:uid(),name:'วันที่ '+(n+1),items:[]}))}:fromTpl(TEMPLATES[i]);S.programs.push(p);if(S.programs.length===1)S.main=p.id;V.prog=p.id;V.day=null;close();goTop()},
  progcopy(id){const p=JSON.parse(JSON.stringify(S.programs.find(p=>p.id===id)));p.id=uid();p.name+=' (สำเนา)';p.days.forEach(d=>{d.id=uid();d.items.forEach(i=>i.id=uid())});S.programs.push(p);V.prog=p.id;goTop();toast('ทำสำเนาแล้ว')},
  progdel(id){if(!confirm('ลบโปรแกรมนี้? ประวัติการเล่นยังอยู่'))return;S.programs=S.programs.filter(p=>p.id!==id);if(S.main===id)S.main=S.programs[0]?S.programs[0].id:'';V.prog=null;goTop()},
  dayadd(id){const p=S.programs.find(p=>p.id===id),d={id:uid(),name:'วันที่ '+(p.days.length+1),items:[]};p.days.push(d);V.day=d.id;goTop()},
  dayup(id,i){const d=S.programs.find(p=>p.id===id).days;i=+i;[d[i-1],d[i]]=[d[i],d[i-1]];go()},
  daydel(){if(!confirm('ลบวันนี้ออกจากโปรแกรม? ประวัติการเล่นยังอยู่'))return;const p=S.programs.find(p=>p.id===V.prog);p.days=p.days.filter(d=>d.id!==V.day);V.day=null;goTop()},
  itup(i){const a=curDay().items,B=blocks(a),k=B.findIndex(b=>b.includes(+i));if(k<1)return;const mv=a.splice(B[k][0],B[k].length);a.splice(B[k-1][0],0,...mv);go()},
  itswp(i){const a=curDay().items;i=+i;[a[i-1],a[i]]=[a[i],a[i-1]];go()},
  itpair(i){const a=curDay().items;pairNext(a,i);const b=blockOf(a,i),n=a[b[0]].sets;b.forEach(k=>{a[k].sets=n});go();toast('จับคู่เป็น superset แล้ว')},
  itunpair(i){unpair(curDay().items,i);go()},
  itdel(i){curDay().items.splice(i,1);fixG(curDay().items);go()},
  itswap(i){const it=curDay().items[i];picker(true,([id])=>{it.ex=id;it.w=lastW(id);go()},ex(it.ex).m)},
  itadd(){picker(false,ids=>{ids.forEach(id=>curDay().items.push(newItem(id)));go();const p=S.programs.find(p=>p.id===V.prog),o=plan(p);toast([...new Set(ids.map(id=>ex(id).m))].filter(mgHas).map(m=>MUSCLES[m]+': '+gstat(m,o[m]).t).join(' · ')||'เพิ่มท่าแล้ว')},'all',S.programs.find(p=>p.id===V.prog))},
  // คลังท่า
  fplace(k,v){(k==='pk'?PK:V.lib).place=v;k==='pk'?sheet():render()},
  ft(k,v){(k==='pk'?PK:V.lib).t=v;k==='pk'?sheet():render()},
  fm(k,v){(k==='pk'?PK:V.lib).m=v;k==='pk'?sheet():render()},
  pick(id){if(PK.one){const c=PK.cb;close();c([id]);return}const i=PK.sel.indexOf(id);i<0?PK.sel.push(id):PK.sel.splice(i,1);sheet()},
  pickok(){if(!PK.sel.length){toast('แตะเลือกท่าก่อน');return}const{cb,sel}=PK;close();toast(`เพิ่ม ${sel.length} ท่าแล้ว`);cb(sel)},
  exinfo(id){open(shEx(id))},exnew(){open(shExForm(''))},exedit(id){open(shExForm(id))},
  xh(k){const b=document.querySelector(`#xm2 [data-x="${k}"]`);b.setAttribute('aria-pressed',b.classList.toggle('on'))},
  exsave(id){const th=$('#xn').value.trim();if(!th){toast('ใส่ชื่อท่าก่อน');return}const m=$('#xm').value,m2=[...document.querySelectorAll('#xm2 .on')].map(b=>b.dataset.x).filter(k=>k!==m),o={th:'',en:th,t:$('#xt').value,m,m2,eq:[$('#xe').value],f:$('#xf').value,custom:1};
    if(id)Object.assign(S.custom.find(e=>e.id===id),o);else S.custom.unshift({id:'c-'+uid(),...o,hide:false});close();go();toast('บันทึกท่าแล้ว')},
  exdel(id){if(!confirm('ลบท่านี้ออกจากคลัง? ประวัติและโปรแกรมที่ใช้อยู่ยังเห็นท่านี้'))return;S.custom.find(e=>e.id===id).hide=true;close();go()},
  // สรุป
  week(n){V.week=addD(V.week,+n);render(true)},tv(k){V.tv=k;render()},sv(k){V.sv=k;render(true)},pr(n){V.pr=+n;render()},metric(k){V.metric=k;render()},
  // ร่างกาย / คาร์ดิโอ
  bgoal(){open(shBGoal)},mgoal(){open(shMGoal)},
  bgsave(){BODY.forEach(([k])=>{const v=num($('#g-'+k).value),o=S.goals[k];if(!v)delete S.goals[k];else if(!o||o.g!==v){const p=bodyS().filter(b=>b[k]).pop();S.goals[k]={g:v,from:p?p[k]:0}}});close();go();toast('บันทึกเป้าแล้ว')},
  mgsave(){for(const m in MUSCLES)S.mgoal[m]={s:int($('#ms-'+m).value)};close();go();toast('บันทึกเป้าแล้ว')},
  bodynew(id){open(shBody(id))},
  bodysave(id){const d=$('#bd').value;if(!isDate(d)){toast('เลือกวันที่ก่อน');return}const o={id:id||uid(),date:d};BODY.forEach(([k])=>{const v=num($('#b-'+k).value);if(v)o[k]=v});if(Object.keys(o).length<3){toast('กรอกอย่างน้อย 1 ค่า');return}
    const same=!id&&S.body.find(b=>b.date===d);if(same)Object.assign(same,o,{id:same.id});else S.body=S.body.filter(b=>b.id!==id).concat(o);close();go();toast('บันทึกแล้ว')},
  bodydel(id){if(!confirm('ลบการวัดนี้?'))return;S.body=S.body.filter(b=>b.id!==id);close();go()},
  cardio(id){const c=S.cardio.find(c=>c.id===id)||S.cardio[S.cardio.length-1];CK=c?c.kind:CARDIO[0];open(shCardio(id))},
  ck(k){CK=k;$('#ckx').value='';document.querySelectorAll('#sheet [data-a=ck]').forEach(b=>{const on=b.dataset.x===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})},
  cardiosave(id){const kind=$('#ckx').value.trim()||CK,min=int($('#cm').value),date=$('#cd').value;if(!min){toast('ใส่จำนวนนาทีก่อน');return}if(!isDate(date)){toast('เลือกวันที่ก่อน');return}
    const o={id:id||uid(),date,kind,min};S.cardio=S.cardio.filter(c=>c.id!==id).concat(o);close();go();toast('บันทึกแล้ว')},
  cardiodel(id){if(!confirm('ลบรายการนี้?'))return;S.cardio=S.cardio.filter(c=>c.id!==id);close();go()},
  // สำรอง
  async export(){const n='workout-backup-'+today()+'.json',f=new File([JSON.stringify({app:KEY,data:S})],n,{type:'application/json'});
    const ok=()=>{S.lastBackup=Date.now();go();sheet();toast('ส่งออกไฟล์สำรองแล้ว')};
    if(navigator.canShare&&navigator.canShare({files:[f]})&&navigator.maxTouchPoints>0){try{await navigator.share({files:[f]});ok();return}catch(e){if(e.name==='AbortError')return}}
    const u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=n;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000);ok()},
  import(){$('#file').click()}
};
const topW=(e,sets)=>has(e,'a')?best(e,sets).w:Math.max(...sets.map(s=>s.w));
const lastW=id=>{const l=lastOf(id);return l?best(ex(id),l.sets).w:0};
const newItem=id=>has(ex(id),'s')?mkItem(id,3,30,60,lastW(id)):mkItem(id,3,8,12,lastW(id));
const CH={
  setw(i,j,v){const a=S.active.items[i].sets,o=a[j].w,n=num(v);for(let k=+j;k<a.length;k++)if(k===+j||!a[k].done&&a[k].w===o)a[k].w=n;go()},
  setr(i,j,v){const s=S.active.items[i].sets[j];s.r=int(v);if(!s.r)s.done=false;go()},
  wodate(x,y,v){if(isDate(v)&&v<=today())S.active.date=v;go()},
  pname(id,y,v){S.programs.find(p=>p.id===id).name=v.trim()||'โปรแกรม';go()},
  dname(x,y,v){curDay().name=v.trim()||'วัน';go()},
  it(i,k,v){const t=curDay().items[i];t[k]=k==='w'?num(v):int(v);if(k==='sets'){t.sets=Math.min(20,Math.max(1,t.sets));const a=curDay().items;blockOf(a,i).forEach(x=>{a[x].sets=t.sets})}if(k==='lo'&&t.hi<t.lo)t.hi=t.lo;if(k==='hi'&&t.lo>t.hi)t.lo=t.hi;go()},
  tm(x,y,v){V.tm=v;render()},
  cfg(k,y,v){const n=num(v);if(n)S.cfg[k]=n;go();sheet()}
};
document.addEventListener('click',e=>{if(e.target.id==='sheet'){close();return}const b=e.target.closest('[data-a]');if(b)ACT[b.dataset.a](b.dataset.x,b.dataset.y)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='file'){imp(t);return}
  if(!t.dataset.c)return;
  // เก็บค่าทันที แต่เลื่อนการวาดหน้าจอใหม่ออกไป ไม่อย่างนั้นการแตะปุ่มถัดไปจะหาย
  hold=true;try{CH[t.dataset.c](t.dataset.x,t.dataset.y,t.value)}finally{hold=false}clearTimeout(pend);pend=setTimeout(redraw,t.tagName==='SELECT'?0:350)});
function redraw(){const f=document.activeElement;if(f&&f.matches('main input:not([type=date]),#sheet input:not([type=checkbox])')){pend=setTimeout(redraw,350);return}render();if(SH[SH.length-1]===shSet)sheet()}
document.addEventListener('input',e=>{const k=e.target.dataset.q;if(!k)return;if(k==='pk'){PK.q=e.target.value;$('#plist').innerHTML=pkList()}else{V.lib.q=e.target.value;$('#llist').innerHTML=libList()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH.length)close();if(e.key==='Enter'&&e.target.matches('input'))e.target.blur()});
async function imp(t){const f=t.files[0];t.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(o.app!==KEY||!o.data)throw 0;const n=norm(o.data);if(!confirm(`นำเข้าไฟล์นี้แทนข้อมูลปัจจุบันทั้งหมด?\nในไฟล์: เวท ${n.logs.length} ครั้ง, คาร์ดิโอ ${n.cardio.length}, วัดสัดส่วน ${n.body.length}\nในเครื่อง: เวท ${S.logs.length} ครั้ง, คาร์ดิโอ ${S.cardio.length}, วัดสัดส่วน ${S.body.length}`))return;S=n;V.prog=V.day=null;V.wo=false;SH=[];sheet();goTop();toast('นำเข้าข้อมูลแล้ว')}catch(e){toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอพนี้')}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
save();render();
