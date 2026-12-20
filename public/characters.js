(()=>{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null,root,stack=[];
const api=async(p,o={})=>{const r=await fetch('/api'+p,{credentials:'same-origin',...o,headers:{'content-type':'application/json'},body:o.body?JSON.stringify(o.body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||r.status),{status:r.status});return j};
const css=`#cai{position:fixed;inset:0;z-index:60;background:var(--bg,#0b0f14);color:var(--fg,#fff);display:flex;flex-direction:column;font:16px/1.4 system-ui,sans-serif;animation:caiin .3s}@keyframes caiin{from{transform:translateX(100%)}}
#cai header{display:flex;align-items:center;gap:8px;padding:14px;font-weight:700}#cai header b{flex:1;text-align:center}#cai button{color:inherit;background:none;border:0;font:inherit;cursor:pointer}
#cai .bt{background:#4f6bff;border-radius:10px;padding:10px 16px;font-weight:600}#cai .bt.g{background:rgba(128,128,128,.25)}#cai main{flex:1;overflow:auto;padding:0 14px 20px}
#cai .row{display:flex;gap:12px;align-items:center;padding:10px 0;text-align:left;width:100%}#cai .av{width:52px;height:52px;border-radius:50%;object-fit:cover;background:#444;flex:none}#cai .big .av{width:84px;height:84px}
#cai .mut{color:var(--mut,#98a)}#cai .st{display:flex;gap:28px;margin:12px 0}#cai .st b{display:block;font-size:17px}#cai .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin:14px -14px 0}#cai .gr img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
#cai input,#cai textarea{width:100%;box-sizing:border-box;background:var(--sf,#222);color:inherit;border:0;border-radius:10px;padding:12px;font:inherit;margin:4px 0 10px}#cai label{font-size:13px;color:var(--mut,#98a)}
#cai .ms{display:flex;flex-direction:column;gap:8px}#cai .m{max-width:80%;padding:9px 13px;border-radius:18px;white-space:pre-wrap;word-break:break-word;background:var(--sf,#262a31)}#cai .m.u{align-self:flex-end;background:#4f6bff}
#cai footer{display:flex;gap:8px;padding:10px 14px 18px}#cai footer input{margin:0;border-radius:24px}#cai .err{color:#ff6b81;margin:8px 0}
#cai .ms{gap:2px}#cai .m{max-width:76%;padding:11px 17px;border-radius:24px;line-height:1.3}#cai .m.u{background:linear-gradient(180deg,#8d3ff0,#5b5cf6);color:#fff}
#cai footer{align-items:center;margin:6px 12px 14px;padding:4px;border-radius:30px;background:var(--sf,#262a31)}#cai footer input{background:none;border-radius:0;padding:0 14px;height:44px}#cai footer .bt{background:none;color:#7f93ff;font-weight:700}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css+`#cai{--bd:rgba(128,150,180,.28)}#cai .sdh{padding:12px 16px 0}#cai .rb{width:46px;height:46px;border-radius:50%;border:1px solid var(--bd);display:grid;place-items:center}
#cai .sdt{margin:14px 20px 8px;font-size:32px;font-weight:800}#cai .sdtabs{position:relative;display:flex;margin:10px 20px 0;border-bottom:1px solid var(--bd)}#cai .sdtabs button{flex:1;padding:14px 0;font-size:16px;font-weight:600;color:var(--mut,#98a)}#cai .sdtabs .on{color:var(--fg,#fff);font-weight:800}#cai .sdtabs i{position:absolute;bottom:-2px;width:84px;height:4px;border-radius:4px;background:linear-gradient(90deg,#f0a6ff,#6b7bff);transition:left .3s cubic-bezier(.3,1.2,.4,1)}
#cai .sdm{flex:1;overflow:auto;padding:22px 20px 24px}#cai .fg{margin-bottom:22px}#cai .fg>label{display:block;font-size:17px;font-weight:700;margin-bottom:10px}
#cai .sdi{width:100%;box-sizing:border-box;border:1px solid var(--bd);background:rgba(128,128,128,.07);color:inherit;border-radius:18px;padding:14px 16px;font:inherit;margin:0;outline:0}#cai .sdi:focus{border-color:#6b7bff}#cai .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#cai .sda{display:flex;align-items:center;gap:14px;margin-bottom:22px}#cai .sdc{width:84px;height:84px;border-radius:50%;border:1px dashed var(--bd);display:grid;place-items:center;overflow:hidden;background:rgba(128,128,128,.07)}#cai .sdc img{width:100%;height:100%;object-fit:cover}
#cai .chips{display:flex;flex-wrap:wrap;gap:8px}#cai .chips button,#cai .chips span{padding:8px 14px;border-radius:20px;border:1px solid var(--bd);font-size:15px}#cai .chips .on{background:#6b7bff;border-color:#6b7bff;color:#fff}
#cai .sg{display:flex;border:1px solid var(--bd);border-radius:20px;padding:4px;gap:4px}#cai .sg button{flex:1;padding:10px 4px;border-radius:16px;font-size:15px}#cai .sg .on{background:var(--fg,#fff);color:var(--bg,#0b0f14);font-weight:700}
#cai .ed{border:1px solid var(--bd);border-radius:26px;overflow:hidden;background:rgba(128,128,128,.05)}#cai .ed.ai{border-color:rgba(100,150,190,.5);background:rgba(60,100,160,.1)}
#cai .tbr{display:flex;gap:10px;padding:12px;border-bottom:1px solid var(--bd);align-items:center}#cai .tbn{min-width:46px;height:46px;border-radius:14px;border:1px solid var(--bd);display:grid;place-items:center;padding:0 10px;font-size:16px}#cai .tbr .sp{flex:1}
#cai .ed textarea{display:block;width:100%;box-sizing:border-box;min-height:190px;border:0;background:none;color:inherit;font:inherit;font-size:18px;padding:18px;margin:0;resize:vertical;outline:0}
#cai .ed.fs{position:fixed;inset:0;z-index:5;border-radius:0;background:var(--bg,#0b0f14);display:flex;flex-direction:column}#cai .ed.fs textarea{flex:1;resize:none}
#cai .bdg{padding:3px 12px;border-radius:14px;border:1px solid #1f5a86;background:rgba(40,120,190,.18);color:#7cc4ff;font-size:14px;font-weight:700}
#cai .hd2{display:flex;align-items:center;gap:10px;margin:30px 0 6px}#cai .hd2 b{font-size:19px}#cai .hd2 .cnt{margin-left:auto}
#cai .info{display:none;background:rgba(128,128,128,.12);border-radius:14px;padding:10px 14px;margin:8px 0;font-size:14px}#cai .info.on{display:block}
#cai .pre{white-space:pre-wrap;font-size:14px;padding:14px;border-radius:16px;border:1px dashed var(--bd);margin-top:12px}
#cai .pv{border:1px solid var(--bd);border-radius:24px;padding:18px}#cai .pvh{display:flex;gap:14px;align-items:center}
#cai .sdb{display:flex;gap:14px;padding:14px 20px 22px;border-top:1px solid var(--bd);background:var(--bg,#0b0f14)}#cai .sdb button{flex:1;height:54px;border-radius:30px;font-weight:700;font-size:17px}#cai .sdb .out{border:1px solid var(--fg,#fff)}#cai .sdb .fill{background:#ececee;color:#000}
#cai .sdn{position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#ececee;color:#000;padding:10px 18px;border-radius:20px;z-index:9;font-weight:600}
`}));
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`/* ===== Studio: กันข้อความล้น + ตัวเลือกเพิ่มเติม ===== */
#cai .sdm{overflow-x:hidden}#cai .sdtabs button{min-width:0;padding:14px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(13px,3.9vw,16px)}#cai .sdtabs i{width:64px}
#cai .sg{flex-wrap:wrap}#cai .sg button{flex:1 1 auto;min-width:0;padding:10px 12px;white-space:nowrap}
#cai .two{grid-template-columns:repeat(2,minmax(0,1fr))}#cai .fg>label{overflow-wrap:anywhere}#cai .sdi,#cai .ed textarea{max-width:100%;overflow-wrap:anywhere}
#cai .chips button,#cai .chips span{max-width:100%;overflow-wrap:anywhere;text-align:center}#cai .tbr{flex-wrap:wrap;gap:8px}#cai .hd2{flex-wrap:wrap}
#cai .sct{margin:30px 0 16px;padding-top:14px;border-top:1px solid var(--bd);font-size:15px;font-weight:800;color:var(--mut,#98a)}#cai .sct:first-child{margin-top:0;border:0;padding-top:0}
#cai .chips.qk{margin-top:8px}#cai .qk button{padding:5px 12px;font-size:14px}#cai .hint{font-size:13px;color:var(--mut,#98a);margin-top:8px}
#cai .pv{overflow:hidden}#cai .pvi{min-width:0;flex:1}#cai .pv b,#cai .pv .mut,#cai .pv p,#cai .pre{overflow-wrap:anywhere}#cai .chips.ro .inf{background:rgba(107,123,255,.16);border-color:transparent}
#cai .sdb{padding-bottom:max(22px,env(safe-area-inset-bottom))}`}));
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`/* ===== ครอปรูปโปรไฟล์ + ยืนยันลบตัวละคร ===== */
#cai .cpw,#cai .dlg{position:absolute;inset:0;z-index:14;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:20px;animation:caiin2 .2s}
#cai .cpb,#cai .dlb{width:100%;max-width:340px;box-sizing:border-box;background:var(--bg,#0b0f14);border:1px solid var(--bd,rgba(128,150,180,.28));border-radius:24px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:12px}
#cai .cpb b,#cai .dlb b.t{font-size:18px}#cai .cpv{width:260px;height:260px;border-radius:50%;touch-action:none;background:var(--sf,#262a31);cursor:grab;margin:4px 0}
#cai input.cpz{width:100%;padding:0;margin:0;background:none;border:0;accent-color:#6b7bff}#cai .cpr,#cai .dlr{display:flex;gap:10px;width:100%;margin-top:4px}#cai .cpr .bt,#cai .dlr .bt{flex:1;text-align:center}
#cai .dlg{align-items:start;padding-top:14vh}#cai .dlb{align-items:stretch;text-align:left}#cai .dlb p{margin:0;font-size:15px}#cai .dlb label{font-size:15px;color:var(--fg,#fff)}#cai .dlb input{margin:0}
#cai .bt.dg{background:#e5344f;color:#fff}#cai .bt:disabled{opacity:.4;cursor:not-allowed}#cai .dlb .err{margin:0;min-height:0}`}));
const av=c=>c.avatar?`<img class="av" src="${esc(c.avatar)}" alt="">`:'<div class="av"></div>';
const shrink=(f,px,q)=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const s=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};im.onerror=no;im.src=u});
const pickImg=(px,q)=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>ok(i.files[0]?await shrink(i.files[0],px,q):null);i.click()});
const pickFile=()=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>ok(i.files[0]||null);i.oncancel=()=>ok(null);i.click()});
/* ครอปเป็นสี่เหลี่ยมจัตุรัส: ลากเพื่อจัดตำแหน่ง ใช้แถบเพื่อซูม (เหมือนปรับรูปโปรไฟล์ของ User) ส่งคืน data URL jpeg 320x320 หรือ null ถ้ายกเลิก */
const cropAvatar=f=>new Promise(async ok=>{let b;
 try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{try{b=await createImageBitmap(f)}catch{stNote('เปิดไฟล์นี้ไม่ได้ ลองรูป JPG หรือ PNG');return ok(null)}}
 const st={x:0,y:0,z:1},m=document.createElement('div');m.className='cpw';
 m.innerHTML='<div class="cpb"><b>ปรับรูปโปรไฟล์</b><canvas class="cpv" width="260" height="260"></canvas><input class="cpz" type="range" min="1" max="3" step="0.01" value="1"><span class="mut" style="font-size:13px">ลากเพื่อจัดตำแหน่ง ใช้แถบเพื่อซูม</span><div class="cpr"><button class="bt g" data-k="x">ยกเลิก</button><button class="bt" data-k="ok">ใช้รูปนี้</button></div></div>';
 const cv=m.querySelector('canvas'),draw=c=>{const S=c.width,sc=Math.max(S/b.width,S/b.height)*st.z,w=b.width*sc,h=b.height*sc,mx=(w-S)/2/S,my=(h-S)/2/S;st.x=Math.max(-mx,Math.min(mx,st.x));st.y=Math.max(-my,Math.min(my,st.y));const g=c.getContext('2d');g.clearRect(0,0,S,S);g.drawImage(b,(S-w)/2+st.x*S,(S-h)/2+st.y*S,w,h)};
 let dg=null;
 cv.addEventListener('pointerdown',e=>{dg=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!dg)return;const k=cv.clientWidth||260;st.x+=(e.clientX-dg[0])/k;st.y+=(e.clientY-dg[1])/k;dg=[e.clientX,e.clientY];draw(cv)});
 cv.addEventListener('pointerup',()=>{dg=null});cv.addEventListener('pointercancel',()=>{dg=null});
 m.querySelector('.cpz').addEventListener('input',e=>{st.z=+e.target.value;draw(cv)});
 m.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;let u=null;
  if(k==='ok'){const o=document.createElement('canvas');o.width=o.height=320;draw(o);u=o.toDataURL('image/jpeg',.88)}
  m.remove();b.close&&b.close();ok(u)});
 root.appendChild(m);draw(cv)});
/* ===== ลบตัวละคร: ต้องพิมพ์ Handle ให้ตรงก่อนปุ่มลบจะกดได้ (เซิร์ฟเวอร์ตรวจซ้ำอีกชั้น) ===== */
const sameH=(v,h)=>String(v).trim().replace(/^@/,'').toLowerCase()===String(h).toLowerCase();
function delDialog(id,h){const m=document.createElement('div');m.className='dlg';
 m.innerHTML=`<div class="dlb"><b class="t">ลบตัวละครถาวร</b><p class="mut">โพสต์ ผู้ติดตาม แชท และความจำทั้งหมดของ <b style="color:var(--fg,#fff)">@${esc(h)}</b> จะถูกลบ และกู้คืนไม่ได้</p><label>พิมพ์ <b>${esc(h)}</b> เพื่อยืนยัน</label><input id="dh" data-id="${esc(id)}" data-h="${esc(h)}" placeholder="${esc(h)}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><p class="err" id="derr"></p><div class="dlr"><button class="bt g" data-st="dx">ยกเลิก</button><button class="bt dg" id="dok" data-st="dok" disabled>ลบถาวร</button></div></div>`;
 root.appendChild(m);setTimeout(()=>m.querySelector('#dh')?.focus(),50)}
async function delChar(){const i=root.querySelector('#dh'),b=root.querySelector('#dok'),er=root.querySelector('#derr');if(!i||b.disabled)return;const id=i.dataset.id,h=i.dataset.h;
 if(!sameH(i.value,h)){er.textContent='Handle ไม่ตรงกัน';return}
 b.disabled=true;er.textContent='';
 try{await api('/characters/'+id,{method:'DELETE',body:{handle:i.value}});try{localStorage.removeItem(DK(id))}catch{}
  window.IGChat&&IGChat.forget&&IGChat.forget(h);stack=[];await go('list');stNote('ลบตัวละครแล้ว')}
 catch(x){er.textContent=x.message;b.disabled=!sameH(i.value,h)}}
const shell=(title,body,left='close',right='')=>{root.innerHTML=`<header><button data-go="${left}">‹</button><b>${esc(title)}</b>${right||'<span style="width:24px"></span>'}</header>${body}`};
async function go(v,a,push=true){if(push)stack.push([v,a]);await V[v](a).catch(e=>{shell('ผิดพลาด',`<main><p class="err">${esc(e.status===404?'ไม่พบตัวละคร':e.message)}</p></main>`,'back')})}
/* ===== Studio: สร้างตัวละครแบบแท็บ (ข้อมูลพื้นฐาน → ส่วนประกอบ → เนื้อเรื่อง → เผยแพร่) ===== */
const TAGS=['ขี้อ้อน','ใจเย็น','ตลก','เย็นชา','ขี้เล่น','อบอุ่น','มั่นใจ','ขี้อาย','ประชด','โรแมนติก'],TONES=['สุภาพ','กันเอง','วัยรุ่น','เป็นทางการ'],LENS=['สั้น','กลาง','ยาว'],EMO=['ไม่ใช้','บางครั้ง','บ่อย'],GENDERS=['หญิง','ชาย','นอนไบนารี','อื่นๆ'],STATUS=['โสด','มีแฟน','แต่งงานแล้ว','คบหาดูใจ','ซับซ้อน'],RELS=['เพื่อน','เพื่อนสนิท','เพื่อนร่วมงาน','รุ่นพี่','รุ่นน้อง','ครอบครัว','คนแปลกหน้า','แฟน'],ROM=['แฟน'],PSELF=['ฉัน','เรา','หนู','ผม','เค้า','ชื่อตัวเอง'],PUSER=['เธอ','คุณ','เตง','พี่','น้อง','{{user}}'];
const DK=id=>'cai_draft_'+(id||'new'),blank=()=>({name:'',handle:'',bio:'',avatar:'',fol:'0',fing:'0',tags:[],tone:'กันเอง',ending:'',len:'สั้น',emoji:'บางครั้ง',greet:'',ctx:'',gender:'',age:'',status:'',job:'',self:'',callu:'',rel:'',likes:'',dislikes:''});
let S=blank(),TAB=0,editId='',prevOn=0;
const md=t=>esc(String(t).replaceAll('{{user}}',me?.name||'คุณ')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/^- (.*)$/gm,'• $1');
const SV=p=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={ex:SV('<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>'),eye:SV('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),ul:SV('<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),info:SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),back:SV('<path d="m15 5-7 7 7 7"/>'),cam:SV('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')};
const minor=()=>{const n=parseInt(S.age,10);return n>0&&n<18};
const buildPersona=()=>[`คุณคือ "${S.name||'ตัวละคร'}"${S.bio?' — '+S.bio:''}`,S.gender?'เพศ: '+S.gender:'',S.age?'อายุ: '+S.age+' ปี':'',S.status?'สถานะ: '+S.status:'',S.job?'อาชีพ: '+S.job:'',minor()?'ตัวละครนี้เป็นผู้เยาว์ ห้ามมีเนื้อหาโรแมนติกหรือทางเพศทุกกรณี':'',S.tags.length?'บุคลิก: '+S.tags.join(', '):'',`น้ำเสียงการพูด: ${S.tone}`,S.ending?`คำลงท้ายที่ใช้บ่อย: ${S.ending}`:'',S.self?`เรียกตัวเองว่า: ${S.self}`:'',S.callu?`เรียกผู้ใช้ว่า: ${S.callu}`:'',S.rel?`ความสัมพันธ์กับผู้ใช้: ${S.rel}`:'',S.likes?`สิ่งที่ชอบ: ${S.likes}`:'',S.dislikes?`สิ่งที่ไม่ชอบ: ${S.dislikes}`:'',`ความยาวคำตอบ: ${S.len}`,`การใช้อีโมจิ: ${S.emoji}`,S.ctx?`\nบริบท:\n${S.ctx}`:''].filter(Boolean).join('\n').slice(0,4000);
const missing=()=>!S.name.trim()?'ใส่ชื่อตัวละครก่อน (แท็บข้อมูลพื้นฐาน)':!/^[a-z0-9_.]{3,30}$/.test(S.handle)?'Handle ต้อง 3-30 ตัว ใช้ a-z 0-9 _ . เท่านั้น':'';
const saveDraft=()=>{try{localStorage.setItem(DK(editId),JSON.stringify(S))}catch{}};
const draftRow=()=>{try{const d=JSON.parse(localStorage.getItem(DK('')));return d?`<button class="row" data-go="studio" data-a=""><div class="av" style="display:grid;place-items:center">✎</div><span><b>${esc(d.name||'ไม่มีชื่อ')}</b> <span class="mut">ฉบับร่าง</span><br><span class="mut">แตะเพื่อทำต่อ</span></span></button>`:''}catch{return''}};
function stNote(t){const n=Object.assign(document.createElement('div'),{className:'sdn',textContent:t});root.appendChild(n);setTimeout(()=>n.remove(),1800)}
function stRender(keep){const y=keep?root.querySelector('.sdm')?.scrollTop||0:0;
 const T=['ข้อมูลพื้นฐาน','ส่วนประกอบ','เนื้อเรื่อง','เผยแพร่'],f=(k,l,ph,x='')=>`<div class="fg"><label>${l}</label><input class="sdi" data-f="${k}" value="${esc(S[k])}" placeholder="${ph}" ${x}></div>`,
 seg=(k,o)=>`<div class="sg">${o.map(v=>`<button class="${S[k]===v?'on':''}" data-st="set" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div>`,
 tb=(a,l,k)=>`<button class="tbn" data-st="${a}" data-k="${k||''}">${l}</button>`,num=v=>(+v||0).toLocaleString(),mn=minor(),
 chp=(k,o)=>`<div class="chips">${o.map(v=>`<button class="${S[k]===v?'on':''}" data-st="pick" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`,
 qf=(k,l,ph,o,x='')=>`<div class="fg"><label>${l}</label><input class="sdi" data-f="${k}" value="${esc(S[k])}" placeholder="${ph}" ${x}><div class="chips qk">${o.map(v=>`<button class="${S[k]===v?'on':''}" data-st="pick" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`,
 sec=t=>`<div class="sct">${t}</div>`;let b='';
 if(TAB===0)b=`<div class="sda"><button class="sdc" data-st="avatar">${S.avatar?`<img src="${esc(S.avatar)}" alt="">`:IC.cam}</button><span class="mut">แตะเพื่อเลือกรูปโปรไฟล์</span></div>${f('name','ชื่อตัวละคร *','เช่น มินิ','maxlength="60"')}${f('handle','Handle * (a-z 0-9 _ .)','เช่น mini_official',`maxlength="30" autocapitalize="off" ${editId?'disabled':''}`)}<div class="fg"><label>Bio <span class="mut" id="c-bio">${S.bio.length}/150</span></label><textarea class="sdi" data-f="bio" rows="3" maxlength="150" placeholder="แนะนำตัวละครสั้นๆ">${esc(S.bio)}</textarea></div>${sec('ข้อมูลตัวละคร')}<div class="fg"><label>เพศ</label>${chp('gender',GENDERS)}</div><div class="fg"><label>สถานะ</label>${chp('status',STATUS)}</div><div class="two">${f('age','อายุ','เช่น 22','inputmode="numeric" maxlength="3"')}${f('job','อาชีพ','เช่น นักศึกษา','maxlength="40"')}</div>${sec('ตัวเลขบนโปรไฟล์')}<div class="two">${f('fol','ผู้ติดตามตั้งต้น','0','inputmode="numeric"')}${f('fing','กำลังติดตาม','0','inputmode="numeric"')}</div>`;
 else if(TAB===1)b=`<div class="fg"><label>แท็กบุคลิก <span class="mut" style="font-weight:400">เลือกได้ไม่เกิน 5</span></label><div class="chips">${[...new Set([...TAGS,...S.tags])].map(t=>`<button class="${S.tags.includes(t)?'on':''}" data-st="tag" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div><input class="sdi" id="ntag" placeholder="เพิ่มแท็กเอง แล้วกด Enter" maxlength="16" style="margin-top:12px"></div>${sec('สไตล์การพูด')}<div class="fg"><label>น้ำเสียงการพิมพ์</label>${seg('tone',TONES)}</div>${f('ending','คำลงท้ายที่ใช้บ่อย','เช่น ค่ะ / ครับ / นะ','maxlength="20"')}${qf('self','เรียกตัวเองว่า','เช่น ฉัน / หนู / ผม',PSELF,'maxlength="12"')}${qf('callu','เรียกผู้เล่นว่า','เช่น เธอ / คุณ / {{user}}',PUSER,'maxlength="20"')}<div class="fg"><label>ความยาวคำตอบ</label>${seg('len',LENS)}</div><div class="fg"><label>การใช้อีโมจิ</label>${seg('emoji',EMO)}</div>${sec('ความสัมพันธ์และความชอบ')}<div class="fg"><label>ความสัมพันธ์กับผู้เล่น</label>${chp('rel',RELS.filter(v=>!(mn&&ROM.includes(v))))}${mn?'<div class="hint">ตัวละครอายุต่ำกว่า 18 ปี ไม่มีตัวเลือกความสัมพันธ์แบบแฟน</div>':''}</div>${f('likes','สิ่งที่ชอบ','เช่น กาแฟ ดนตรี แมว','maxlength="100"')}${f('dislikes','สิ่งที่ไม่ชอบ','เช่น ที่แออัด ตื่นเช้า','maxlength="100"')}`;
 else if(TAB===2)b=`<div class="fg"><label>ข้อความแรกที่ผู้เล่นจะเห็นเมื่อเริ่มเรื่อง</label><div class="ed"><div class="tbr">${tb('b','<b>B</b>','greet')}${tb('i','<i style="font-family:serif">I</i>','greet')}${tb('ul',IC.ul,'greet')}<span class="sp"></span>${tb('usr','{{user}}','greet')}${tb('ex',IC.ex)}</div><textarea data-f="greet" maxlength="1000" placeholder="ข้อความแรกที่ผู้เล่นจะเห็นเมื่อเริ่มเรื่อง">${esc(S.greet)}</textarea></div></div>
 <div class="hd2"><b>พรอมต์บริบท</b><span class="bdg">สำหรับ AI</span><button data-st="info" style="opacity:.7">${IC.info}</button><span class="mut cnt" id="c-ctx">${S.ctx.length} ตัวอักษร</span></div><div class="mut" style="font-size:15px;margin-bottom:12px">โลก กติกา ความสัมพันธ์ โทนเรื่อง · ส่งให้ AI ไม่แสดงหน้าสาธารณะ</div><div class="info">พรอมต์นี้ถูกส่งให้ AI ทุกครั้งที่แชท ผู้ใช้คนอื่นมองไม่เห็น ใช้ {{user}} แทนชื่อผู้เล่น</div>
 <div class="ed ai"><div class="tbr">${tb('usr','{{user}}','ctx')}<span class="sp"></span>${tb('eye',IC.eye)}${tb('ex',IC.ex)}</div><textarea data-f="ctx" maxlength="3000" placeholder="ฉากหลัง กฎของโลก ความสัมพันธ์ หรือโทนเรื่องที่ AI ควรรู้">${esc(S.ctx)}</textarea></div>${prevOn?`<div class="pre">${esc(buildPersona())}</div>`:''}`;
 else{const m=missing();b=`<div class="pv"><div class="pvh">${S.avatar?`<img class="av" src="${esc(S.avatar)}" alt="">`:'<div class="av"></div>'}<div class="pvi"><b>${esc(S.name||'ชื่อตัวละคร')}</b><div class="mut">@${esc(S.handle||'handle')}</div><div class="mut">${num(S.fol)} ผู้ติดตาม · ${num(S.fing)} กำลังติดตาม</div></div></div>${S.bio?`<p>${esc(S.bio)}</p>`:''}<div class="chips ro">${[S.gender,S.age?S.age+' ปี':'',S.status,S.job].filter(Boolean).map(t=>`<span class="inf">${esc(t)}</span>`).join('')}${S.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>${S.greet?`<div class="m a" style="max-width:100%;margin-top:12px">${md(S.greet)}</div>`:''}</div><p class="err" id="sterr">${esc(m)}</p>${editId?'<button class="bt g" data-st="del">ลบตัวละคร</button>':''}`}
 root.innerHTML=`<div class="sdh"><button class="rb" data-st="back">${IC.back}</button></div><h1 class="sdt">${editId?'แก้ไขตัวละคร':'สร้างตัวละคร'}</h1><div class="sdtabs">${T.map((t,i)=>`<button class="${i===TAB?'on':''}" data-st="tab" data-v="${i}">${t}</button>`).join('')}<i style="left:calc(${TAB*25+12.5}% - 32px)"></i></div><div class="sdm">${b}</div><div class="sdb"><button class="out" data-st="draft">บันทึกฉบับร่าง</button><button class="fill" data-st="next">${TAB===3?(editId?'บันทึก':'เผยแพร่'):'ถัดไป'}</button></div>`;
 root.querySelector('.sdm').scrollTop=y}
function edit(k,fn){const ta=root.querySelector(`[data-f="${k}"]`),s=ta.selectionStart,e=ta.selectionEnd;ta.setRangeText(fn(ta.value.slice(s,e)),s,e,'end');S[k]=ta.value;ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}))}
function stInput(e){if(e.target.id==='dh'){const b=root.querySelector('#dok');b.disabled=!sameH(e.target.value,e.target.dataset.h);root.querySelector('#derr').textContent='';return}const ft=e.target.closest('footer');if(ft){ft.classList.toggle('has',!!e.target.value.trim());return}const t=e.target,k=t.dataset.f;if(!k)return;if(k==='handle')t.value=t.value.toLowerCase().replace(/[^a-z0-9_.]/g,'');if(k==='age')t.value=t.value.replace(/\D/g,'').slice(0,3);S[k]=t.value;if(k==='age'&&minor()&&ROM.includes(S.rel))S.rel='';const c=root.querySelector('#c-'+k);if(c)c.textContent=k==='bio'?t.value.length+'/150':t.value.length+' ตัวอักษร'}
async function publish(){const m=missing();if(m){TAB=3;stRender();return}
 const body={name:S.name.trim(),handle:S.handle,bio:S.bio,persona:buildPersona(),greeting:S.greet,followers:S.fol,following:S.fing,avatar:S.avatar,meta:JSON.stringify({tags:S.tags,tone:S.tone,ending:S.ending,len:S.len,emoji:S.emoji,ctx:S.ctx,gender:S.gender,age:S.age,status:S.status,job:S.job,self:S.self,callu:S.callu,rel:S.rel,likes:S.likes,dislikes:S.dislikes})};
 try{const r=editId?await api('/characters/'+editId,{method:'PUT',body}):await api('/characters',{method:'POST',body});localStorage.removeItem(DK(editId));stack.pop();go('prof',r.handle)}catch(x){TAB=3;stRender();root.querySelector('#sterr').textContent=x.message}}
async function stAct(el){const d=el.dataset,a=d.st;
 if(a==='toast')return stNote('เร็วๆ นี้');if(a==='menu')return profMenu(d.id,d.mine==='1',d.h);if(a==='copy'){try{navigator.clipboard.writeText(location.origin+'/#'+d.v)}catch{}return stNote('คัดลอกลิงก์แล้ว')}if(a==='x')return;if(a==='dn')return scrollEnd();if(a==='back'){saveDraft();return back()}
 if(a==='tab'){TAB=+d.v;return stRender()}
 if(a==='next')return TAB<3?(TAB++,stRender()):publish();
 if(a==='draft'){saveDraft();return stNote('บันทึกฉบับร่างแล้ว')}
 if(a==='avatar'){const f=await pickFile();if(!f)return;const u=await cropAvatar(f);if(u){S.avatar=u;stRender(1)}return}
 if(a==='tag'){const i=S.tags.indexOf(d.v);i<0?S.tags.length<5&&S.tags.push(d.v):S.tags.splice(i,1);return stRender(1)}
 if(a==='set'){S[d.k]=d.v;return stRender(1)}
 if(a==='pick'){S[d.k]=S[d.k]===d.v?'':d.v;if(d.k==='rel'&&minor()&&ROM.includes(S.rel))S.rel='';return stRender(1)}
 if(a==='b')return edit(d.k,s=>`**${s||'ข้อความ'}**`);if(a==='i')return edit(d.k,s=>`*${s||'ข้อความ'}*`);
 if(a==='ul')return edit(d.k,s=>s?s.split('\n').map(l=>'- '+l).join('\n'):'- ');if(a==='usr')return edit(d.k,()=>'{{user}}');
 if(a==='ex')return el.closest('.ed').classList.toggle('fs');
 if(a==='eye'){prevOn=!prevOn;return stRender(1)}
 if(a==='info')return root.querySelector('.info').classList.toggle('on');
 if(a==='del')return delDialog(editId,S.handle);
 if(a==='delchar')return delDialog(d.id,d.h);
 if(a==='dx')return root.querySelector('.dlg')?.remove();
 if(a==='dok')return delChar()}

/* ===== โปรไฟล์ตัวละคร (หน้าตาเหมือนโปรไฟล์ของเรา) ===== */
const PS=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const PI={back:PS('<path d="m15 5-7 7 7 7"/>'),grid:[4,10,16].map(x=>[4,10,16].map(y=>`<rect x="${x}" y="${y}" width="4" height="4" rx="1" fill="currentColor" stroke="none"/>`).join('')).join(''),rep:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',tag:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="10" r="3"/><path d="M6.500 19c.8-3 3-4.500 5.500-4.500s4.700 1.500 5.500 4.500"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'};
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`#cai .pfh{display:flex;align-items:center;gap:14px;padding:8px 28px 0 26px;height:48px}#cai .pfh b{flex:1;font-size:22px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cai .pfh button{display:grid;place-items:center}#cai .pfh .pfm{font-size:26px;line-height:1;letter-spacing:1px}
#cai main.pfmain{padding:0 0 30px}#cai .pft{display:flex;gap:23px;padding:13px 16px 0;align-items:flex-start}#cai .pft .av{width:86px;height:86px}#cai .pfn{margin-top:6px;font-size:17px;font-weight:600;line-height:20px}#cai .pfs{display:flex;gap:36px;margin-top:9px;font-size:15px;line-height:18px}#cai .pfs b{display:block;font-size:21px;font-weight:600;line-height:24px}
#cai .pfbio{padding:11px 16px 0;font-size:16px;white-space:pre-wrap;word-break:break-word}#cai .lk{color:#6b7bff}
#cai .pfbt{display:flex;gap:5px;padding:14px 16px 0}#cai .pfbt button{flex:1;height:32px;border-radius:10px;background:var(--sf,#262a31);font-weight:600;font-size:15px}#cai .pfbt .pr{background:#4a5cf5;color:#fff}#cai .pfbt .sm{flex:none;width:36px;font-size:20px}
#cai .pftb{display:flex;margin-top:16px}#cai .pftb button{flex:1;height:46px;display:grid;place-items:center;position:relative;color:var(--mut,#98a)}#cai .pftb .on{color:var(--fg,#fff)}#cai .pftb .on::after{content:"";position:absolute;bottom:0;left:50%;width:40px;margin-left:-20px;height:2px;background:var(--fg,#fff)}
#cai .pfe{display:flex;flex-direction:column;align-items:center;gap:16px;padding:64px 20px}#cai .pfe span{width:88px;height:88px;border-radius:50%;border:2px solid var(--fg,#fff);display:grid;place-items:center}#cai .pfe svg{width:42px;height:42px}#cai .pfe b{font-size:22px}
#cai .shm{position:absolute;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;z-index:8;animation:caiin2 .25s}@keyframes caiin2{from{opacity:0}}#cai .shm>div{width:100%;background:var(--bg,#0b0f14);border-radius:24px 24px 0 0;padding:14px 0 28px}#cai .shm button{display:block;width:100%;padding:15px 22px;text-align:left;font-size:17px}#cai .shm .rdl{color:#ff4d6d}#cai .shm i{display:block;width:32px;height:3px;border-radius:2px;background:var(--mut,#98a);opacity:.6;margin:0 auto 8px}`}));
function profMenu(id,mine,h){const m=document.createElement('div');m.className='shm';m.innerHTML=`<div><i></i>${me?`<button data-go="mem" data-a="${id}">ความจำของตัวละคร</button>`:''}<button data-st="copy" data-v="${h}">คัดลอกลิงก์โปรไฟล์</button>${mine?`<button data-go="studio" data-a="${h}">แก้ไขตัวละคร</button><button class="rdl" data-st="delchar" data-id="${id}" data-h="${h}">ลบตัวละคร</button>`:''}<button data-st="x">ยกเลิก</button></div>`;m.onclick=e=>{if(e.target===m||e.target.closest('button'))m.remove()};root.appendChild(m)}

const V={
async list(){const L=await api('/characters?mine=1');shell('Character AI',`<main>${draftRow()}${L.map(c=>`<button class="row" data-go="prof" data-a="${esc(c.handle)}">${av(c)}<span><b>${esc(c.name)}</b> <span class="mut">@${esc(c.handle)}</span><br><span class="mut">${esc(c.bio.slice(0,70))}</span></span></button>`).join('')||'<p class="mut">'+(me?'คุณยังไม่ได้สร้างตัวละคร กด + สร้าง ได้เลย':'เข้าสู่ระบบเพื่อดูตัวละครของคุณ')+'</p>'}${me?`<p><button class="bt g" data-go="out">ออกจากระบบ (${esc(me.name)})</button></p>`:''}</main>`,'close',me?'<button class="bt" data-go="studio">+ สร้าง</button>':'<button class="bt g" data-go="login">เข้าสู่ระบบ</button>')},
async login(){shell('เข้าสู่ระบบ',`<main><p class="mut">ใส่ชื่อผู้ใช้กับรหัสผ่านเพื่อแชทและสร้างตัวละคร ถ้ายังไม่มีบัญชีกด "สมัคร" ได้เลย</p><label>ชื่อผู้ใช้</label><input id="lu" autocapitalize="off" autocomplete="username" maxlength="20"><label>รหัสผ่าน</label><input id="lp" type="password" autocomplete="current-password" maxlength="72"><p class="err" id="lerr"></p><button class="bt" data-auth="login">เข้าสู่ระบบ</button> <button class="bt g" data-auth="register">สมัคร</button></main>`,'back')},
async prof(h){const c=await api('/characters/'+encodeURIComponent(h)),hh=esc(c.handle),n=v=>(+v||0).toLocaleString(),bio=esc(c.bio).replace(/@[\w.]+/g,t=>`<span class="lk">${t}</span>`);
 root.innerHTML=`<div class="pfh"><button data-go="back">${PS(PI.back)}</button><b>${hh}</b><button class="pfm" data-st="menu" data-id="${c.id}" data-h="${hh}" data-mine="${c.mine?1:0}">⋯</button></div>
<main class="pfmain"><div class="pft">${av(c)}<div><div class="pfn">${esc(c.name)}</div><div class="pfs"><div><b>${n(c.posts.length)}</b>โพสต์</div><div><b>${n(c.followers)}</b>ผู้ติดตาม</div><div><b>${n(c.following)}</b>กำลังติดตาม</div></div></div></div>
${bio?`<div class="pfbio">${bio}</div>`:''}
<div class="pfbt">${c.mine?`<button data-go="studio" data-a="${hh}">แก้ไขโปรไฟล์</button>`:`<button class="${c.following_me?'':'pr'}" data-follow="${c.id}">${c.following_me?'กำลังติดตาม':'ติดตาม'}</button>`}<button data-go="msg" data-a="${hh}">ส่งข้อความ</button>${c.mine?`<button class="sm" data-addpost="${c.id}">+</button>`:''}</div>
<div class="pftb"><button class="on">${PS(PI.grid)}</button><button>${PS(PI.rep)}</button><button>${PS(PI.tag)}</button></div>
${c.posts.length?`<div class="gr" style="margin:0">${c.posts.map(p=>`<img src="${esc(p.image)}" alt="" ${c.mine?`data-delpost="${p.id}"`:''}>`).join('')}</div>`:`<div class="pfe"><span>${PS(PI.cam)}</span><b>ยังไม่มีโพสต์</b></div>`}</main>`},
async chat(h){if(!me){stack.pop();return go('login')}const c=await api('/characters/'+encodeURIComponent(h)),H=await api(`/characters/${c.id}/chat`),hh=esc(c.handle);
 CH={ts:0,prev:null,av:`<button data-go="prof" data-a="${hh}">${av(c)}</button>`};
 root.innerHTML=`<div class="chh"><button class="cb" data-go="back">${CI.back}</button><button class="cp" data-go="prof" data-a="${hh}">${av(c)}<span class="cn"><b>${esc(c.name)}<i>${CI.chev}</i></b><small>กำลังใช้งาน</small></span></button><span class="cr"><button class="cb" data-st="toast">${CI.grp}</button><button class="cb" data-st="toast">${CI.tel}</button><button class="cb" data-st="toast">${CI.vid}</button></span></div><main class="cmain" id="ms"></main><button class="dn" data-st="dn">${CI.dn}</button><footer class="cf"><span class="cam">${CI.cam}</span><input placeholder="ส่งข้อความ..." maxlength="1000" autocomplete="off"><span class="ico">${CI.mic}${CI.img}${CI.stk}${CI.plus}</span><button class="bt" data-send="${c.id}">ส่ง</button></footer>`;
 ms().addEventListener('scroll',()=>root.querySelector('.dn').classList.toggle('on',!atEnd()),{passive:true});
 if(!H.length&&c.greeting)add('a',c.greeting,1);H.forEach(m=>add(m.role==='user'?'u':'a',m.content,0,m.created_at?new Date(m.created_at).getTime():Date.now()));scrollEnd()},
async studio(h){if(!me){stack.pop();return go('login')}editId='';TAB=0;prevOn=0;
 if(h){const c=await api('/characters/'+encodeURIComponent(h));editId=c.id;let m={};try{m=JSON.parse(c.meta||'{}')}catch{}
  S={...blank(),name:c.name,handle:c.handle,bio:c.bio,avatar:c.avatar,fol:String(c.followers_base??c.followers),fing:String(c.following),greet:c.greeting,ctx:c.meta?'':c.persona,...m};
  try{const d=localStorage.getItem(DK(c.id));if(d)S={...S,...JSON.parse(d)}}catch{}}
 else{let d={};try{d=JSON.parse(localStorage.getItem(DK(''))||'{}')}catch{}S={...blank(),...d}}
 stRender()},
async mem(id){const L=await api(`/characters/${id}/memories`);shell('ความจำ',`<main><p class="mut">สิ่งที่ตัวละครจำเกี่ยวกับคุณ จดอัตโนมัติทุกๆ 3 ข้อความ</p>${L.map(m=>`<div class="row"><span style="flex:1">${esc(m.content)}</span><button data-go="memdel" data-a="${m.id}:${id}">✕</button></div>`).join('')||'<p class="mut">ยังไม่มีความจำ</p>'}${L.length?`<button class="bt g" data-go="memclr" data-a="${id}">ลบทั้งหมด</button>`:''}</main>`,'back')},
async memdel(a){const [m,id]=a.split(':');await api('/memories/'+m,{method:'DELETE'});stack.pop();return V.mem(id)},
async memclr(id){if(confirm('ลบความจำทั้งหมด?'))await api(`/characters/${id}/memories`,{method:'DELETE'});stack.pop();return V.mem(id)}};
/* ===== หน้าแชทแบบ Instagram DM ===== */
const CIc=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const CI={back:CIc('<path d="m15 5-7 7 7 7"/>'),chev:CIc('<path d="m9 6 6 6-6 6"/>'),grp:CIc('<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 6v6M16 9h6"/>'),tel:CIc('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),vid:CIc('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/>'),dn:CIc('<path d="M12 5v14M5 12l7 7 7-7"/>'),cam:CIc('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),mic:CIc('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),img:CIc('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.500"/><path d="m21 16-5-5-9 9"/>'),stk:CIc('<path d="M20 12V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h5l8-8z"/><path d="M20 12h-4a2 2 0 0 0-2 2v4M8.500 10h.01M14.500 10h.01"/>'),plus:CIc('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>')};
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`#cai .chh{display:flex;align-items:center;gap:10px;padding:12px 16px 6px}#cai .cb{width:44px;height:44px;border-radius:50%;background:rgba(128,128,128,.22);display:grid;place-items:center;flex:none}#cai .cr{display:flex;gap:10px}
#cai .cp{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-align:left}#cai .ring{padding:3px;border-radius:50%;background:linear-gradient(45deg,#f9a825,#f3376f,#d6249f);display:grid;flex:none}#cai .ring .av{width:34px;height:34px;border:2px solid var(--bg,#0b0f14)}
#cai .cp>.av{width:40px;height:40px}#cai .cn{min-width:0}#cai .cn b{display:flex;align-items:center;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cai .cn b i{display:grid;opacity:.8}#cai .cn svg{width:16px;height:16px}#cai .cn small{display:block;color:var(--mut,#98a);font-size:14px}
#cai main.cmain{padding:8px 8px 12px 16px;display:flex;flex-direction:column}#cai .r{display:flex;align-items:flex-end;gap:12px;margin-top:2px}#cai .r.u{justify-content:flex-end}#cai .rl{width:28px;height:28px;flex:none}#cai .rl .av{width:28px;height:28px}#cai .rl button{display:block;border-radius:50%}
#cai .r .m{font-size:17px;max-width:76%}#cai .ts{text-align:center;color:var(--mut,#98a);font-size:15px;margin:26px 0 18px}
#cai .m.ty{display:flex;gap:5px;padding:16px 18px}#cai .m.ty i{width:7px;height:7px;border-radius:50%;background:var(--mut,#98a);animation:caity 1s infinite}#cai .m.ty i:nth-child(2){animation-delay:.15s}#cai .m.ty i:nth-child(3){animation-delay:.3s}@keyframes caity{40%{transform:translateY(-5px)}}
#cai .dn{position:absolute;right:20px;bottom:92px;width:44px;height:44px;border-radius:50%;background:#fff;color:#000;display:none;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.35)}#cai .dn.on{display:grid}
#cai footer.cf{margin:6px 12px 16px;padding:3px;gap:10px;border-radius:30px;align-items:center}#cai .cam{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#6a78ff,#4a5cf5);display:grid;place-items:center;color:#fff;flex:none}
#cai .cf .ico{display:flex;gap:14px;padding-right:12px}#cai .cf .bt{display:none}#cai .cf.has .ico{display:none}#cai .cf.has .bt{display:block}#cai .bdg{margin-left:6px}`}));
const MO=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],P2=n=>String(n).padStart(2,'0'),fmtT=t=>{const d=new Date(t);return`${d.getDate()} ${MO[d.getMonth()]} ${P2(d.getHours())}:${P2(d.getMinutes())}`};
let CH={ts:0,prev:null,av:''};
const ms=()=>root.querySelector('#ms'),atEnd=()=>{const m=ms();return m.scrollHeight-m.scrollTop-m.clientHeight<120},scrollEnd=()=>{const m=ms();m.scrollTop=m.scrollHeight};
function row(r,txt,rich){const d=document.createElement('div');d.className='r '+r;const b=document.createElement('div');b.className='m '+r;rich?b.innerHTML=md(txt):b.textContent=txt;
 if(r==='a'){d.innerHTML='<div class="rl">'+CH.av+'</div>';if(CH.prev)CH.prev.firstChild.innerHTML='';CH.prev=d}else CH.prev=null;
 d.appendChild(b);ms().appendChild(d);return b}
function add(r,t,rich,ts=Date.now()){if(ts-CH.ts>36e5){const s=document.createElement('div');s.className='ts';s.textContent=fmtT(ts);ms().appendChild(s);CH.prev=null}CH.ts=ts;
 const stick=atEnd();let b;if(r==='a'&&!rich)String(t).split(/\n+/).filter(Boolean).forEach(p=>b=row('a',p));b=b||row(r,t,rich);if(stick)scrollEnd();return b}
function setA(b,t){const p=String(t).split(/\n+/).filter(Boolean);b.classList.remove('ty');b.textContent=p[0]||t;p.slice(1).forEach(x=>row('a',x));scrollEnd()}
async function send(id){const i=root.querySelector('footer input'),t=i.value.trim();if(!t)return;i.value='';root.querySelector('footer').classList.remove('has');add('u',t);
 const b=add('a','');b.classList.add('ty');b.innerHTML='<i></i><i></i><i></i>';scrollEnd();
 try{const r=await fetch(`/api/characters/${id}/chat`,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({message:t})});
  if(r.status===401)return setA(b,'กรุณาเข้าสู่ระบบก่อน');if(r.status===429)return setA(b,'ใช้ครบโควตาวันนี้แล้ว ลองใหม่พรุ่งนี้');if(r.status===503)return setA(b,'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า AI');if(!r.ok)throw 0;
  const rd=r.body.getReader(),dc=new TextDecoder();let full='';b.classList.remove('ty');b.textContent='';
  for(;;){const {done,value}=await rd.read();if(done)break;full+=dc.decode(value,{stream:true});b.textContent=full;scrollEnd()}
  setA(b,full)}
 catch{if(b.classList.contains('ty'))setA(b,'เชื่อมต่อ AI ไม่ได้')}}
function msgBtn(h){if(!me)return go('login');if(window.IGChat){close();return IGChat.open(h)}const p=stack[stack.length-2];p&&p[0]==='chat'&&p[1]===h?back():go('chat',h)}

function back(){stack.pop();const p=stack[stack.length-1];p?go(p[0],p[1],false):close()}
function close(){root?.remove();root=null;stack=[];window.IGChat&&IGChat.refresh()}
async function open(v,a,direct){if(root)return;root=document.createElement('div');root.id='cai';document.body.appendChild(root);
 root.addEventListener('click',async e=>{const st=e.target.closest('[data-st]');if(st)return stAct(st);const t=e.target.closest('[data-auth],[data-go],[data-send],[data-save],[data-addpost],[data-delpost],[data-avatar],[data-follow]');if(!t)return;const d=t.dataset;
  if('go' in d){d.go==='msg'?msgBtn(d.a):d.go==='close'?close():d.go==='back'?back():d.go==='out'?(await api('/logout',{method:'POST'}),me=null,stack=[],go('list')):go(d.go,d.a)}
  else if(d.auth){try{me=await api('/'+d.auth,{method:'POST',body:{username:$('#lu').value,password:$('#lp').value}});stack.pop();back()}catch(x){$('#lerr').textContent=x.message}}
  else if(d.send)send(d.send);
  else if('avatar' in d){const f=await pickFile(),u=f&&await cropAvatar(f);if(u){root._av=u;$('#apv').innerHTML=`<img class="av" src="${u}" alt="">`}}
  else if('save' in d){try{const b={name:$('#s-name').value,handle:$('#s-handle').value,bio:$('#s-bio').value,persona:$('#s-persona').value,greeting:$('#s-greet').value,followers:$('#s-fol').value,following:$('#s-fing').value,avatar:root._av||''};
   const r=d.save?await api('/characters/'+d.save,{method:'PUT',body:b}):await api('/characters',{method:'POST',body:b});stack.pop();go('prof',r.handle)}catch(x){$('#serr').textContent=x.message}}
  else if(d.follow){if(!me)return go('login');await api(`/characters/${d.follow}/follow`,{method:'POST'});const p=stack.pop();go(p[0],p[1])}
  else if(d.addpost){const u=await pickImg(720,.8);if(!u)return;await api(`/characters/${d.addpost}/posts`,{method:'POST',body:{image:u,caption:prompt('คำบรรยาย (ไม่บังคับ)')||''}});const p=stack.pop();go(p[0],p[1])}
  else if(d.delpost){if(confirm('ลบโพสต์นี้?')){await api('/posts/'+d.delpost,{method:'DELETE'});const p=stack.pop();go(p[0],p[1])}}});
 root.addEventListener('input',stInput);root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='dh'){e.preventDefault();delChar();return}if(e.key==='Enter'&&e.target.id==='ntag'){e.preventDefault();const v=e.target.value.trim();if(v&&S.tags.length<5&&!S.tags.includes(v)){S.tags.push(v);stRender(1)}return}if(e.key==='Enter'&&e.target.closest('footer')){e.preventDefault();root.querySelector('[data-send]').click()}});
 try{me=(await api('/me')).user}catch{}
 if(direct&&v)await go(v,a);else{await go('list');if(v)await go(v,a)}}
window.CharAI={open};
})();
