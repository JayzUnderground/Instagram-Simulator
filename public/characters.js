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
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
const av=c=>c.avatar?`<img class="av" src="${esc(c.avatar)}" alt="">`:'<div class="av"></div>';
const shrink=(f,px,q)=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const s=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};im.onerror=no;im.src=u});
const pickImg=(px,q)=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>ok(i.files[0]?await shrink(i.files[0],px,q):null);i.click()});
const shell=(title,body,left='close',right='')=>{root.innerHTML=`<header><button data-go="${left}">‹</button><b>${esc(title)}</b>${right||'<span style="width:24px"></span>'}</header>${body}`};
async function go(v,a,push=true){if(push)stack.push([v,a]);await V[v](a).catch(e=>{shell('ผิดพลาด',`<main><p class="err">${esc(e.message)}</p></main>`,'back')})}
const V={
async list(){const L=await api('/characters');shell('Character AI',`<main>${L.map(c=>`<button class="row" data-go="prof" data-a="${esc(c.handle)}">${av(c)}<span><b>${esc(c.name)}</b> <span class="mut">@${esc(c.handle)}</span><br><span class="mut">${esc(c.bio.slice(0,70))}</span></span></button>`).join('')||'<p class="mut">ยังไม่มีตัวละคร</p>'}${me?`<p><button class="bt g" data-go="out">ออกจากระบบ (${esc(me.name)})</button></p>`:''}</main>`,'close',me?'<button class="bt" data-go="studio">+ สร้าง</button>':'<button class="bt g" data-go="login">เข้าสู่ระบบ</button>')},
async login(){shell('เข้าสู่ระบบ',`<main><p class="mut">ใส่ชื่อผู้ใช้กับรหัสผ่านเพื่อแชทและสร้างตัวละคร ถ้ายังไม่มีบัญชีกด "สมัคร" ได้เลย</p><label>ชื่อผู้ใช้</label><input id="lu" autocapitalize="off" autocomplete="username" maxlength="20"><label>รหัสผ่าน</label><input id="lp" type="password" autocomplete="current-password" maxlength="72"><p class="err" id="lerr"></p><button class="bt" data-auth="login">เข้าสู่ระบบ</button> <button class="bt g" data-auth="register">สมัคร</button></main>`,'back')},
async prof(h){const c=await api('/characters/'+encodeURIComponent(h));shell('@'+c.handle,`<main><div class="row big">${av(c)}<div><b>${esc(c.name)}</b><div class="st"><span><b>${c.posts.length}</b>โพสต์</span><span><b>${c.followers.toLocaleString()}</b>ผู้ติดตาม</span><span><b>${c.following.toLocaleString()}</b>กำลังติดตาม</span></div></div></div>
 <p style="white-space:pre-wrap">${esc(c.bio)}</p><button class="bt" data-go="chat" data-a="${esc(c.handle)}">แชท</button> ${c.mine?'':`<button class="bt g" data-follow="${c.id}">${c.following_me?'กำลังติดตาม':'ติดตาม'}</button>`} ${c.mine?`<button class="bt g" data-go="studio" data-a="${esc(c.handle)}">แก้ไข</button> <button class="bt g" data-addpost="${c.id}">+ โพสต์</button>`:''}
 <div class="gr">${c.posts.map(p=>`<img src="${esc(p.image)}" alt="" ${c.mine?`data-delpost="${p.id}"`:''}>`).join('')}</div>${c.mine&&c.posts.length?'<p class="mut">แตะรูปเพื่อลบ</p>':''}</main>`,'back')},
async chat(h){if(!me){stack.pop();return go('login')}const c=await api('/characters/'+encodeURIComponent(h)),H=await api(`/characters/${c.id}/chat`);
 shell(c.name,`<main><div class="ms" id="ms"></div></main><footer><input placeholder="ส่งข้อความ..." maxlength="1000"><button class="bt" data-send="${c.id}">ส่ง</button></footer>`,'back',`<button data-go="mem" data-a="${c.id}" style="font-size:20px">🧠</button>`);
 if(!H.length&&c.greeting)add('a',c.greeting);H.forEach(m=>add(m.role==='user'?'u':'a',m.content))},
async studio(h){const c=h?await api('/characters/'+encodeURIComponent(h)):{followers:0,following:0};if(!me){stack.pop();return go('login')}
 const f=(id,l,v,t='input')=>`<label>${l}</label><${t} id="${id}" ${t==='input'?`value="${esc(v)}"`:'rows="4"'}>${t==='input'?'':esc(v)}</${t}>`;
 shell(h?'แก้ไขตัวละคร':'สร้างตัวละคร',`<main><button class="bt g" data-avatar>เลือกรูปโปรไฟล์</button><div id="apv" class="row">${c.avatar?av(c):''}</div>${f('s-name','ชื่อ',c.name||'')}${f('s-handle','handle (a-z 0-9 _ .)',c.handle||'')}${f('s-bio','Bio',c.bio||'','textarea')}${f('s-persona','บุคลิก/คำสั่งให้ AI (ผู้ใช้อื่นไม่เห็น)',c.persona||'','textarea')}${f('s-greet','ข้อความทักทายแรก',c.greeting||'')}${f('s-fol','ผู้ติดตามตั้งต้น (บวกกับคนที่กดติดตามจริง)',c.followers_base??c.followers)}${f('s-fing','กำลังติดตาม',c.following)}<p class="err" id="serr"></p><button class="bt" data-save="${c.id||''}">บันทึก</button>${c.id?` <button class="bt g" data-delchar="${c.id}">ลบตัวละคร</button>`:''}</main>`,'back');
 if(h)$('#s-handle').disabled=true;root._av=c.avatar||''},
async mem(id){const L=await api(`/characters/${id}/memories`);shell('ความจำ',`<main><p class="mut">สิ่งที่ตัวละครจำเกี่ยวกับคุณ จดอัตโนมัติทุกๆ 3 ข้อความ</p>${L.map(m=>`<div class="row"><span style="flex:1">${esc(m.content)}</span><button data-go="memdel" data-a="${m.id}:${id}">✕</button></div>`).join('')||'<p class="mut">ยังไม่มีความจำ</p>'}${L.length?`<button class="bt g" data-go="memclr" data-a="${id}">ลบทั้งหมด</button>`:''}</main>`,'back')},
async memdel(a){const [m,id]=a.split(':');await api('/memories/'+m,{method:'DELETE'});stack.pop();return V.mem(id)},
async memclr(id){if(confirm('ลบความจำทั้งหมด?'))await api(`/characters/${id}/memories`,{method:'DELETE'});stack.pop();return V.mem(id)}};
function add(r,t){const b=document.createElement('div');b.className='m '+r;b.textContent=t;$('#ms').appendChild(b);b.scrollIntoView({block:'end'});return b}
async function send(id){const i=root.querySelector('footer input'),t=i.value.trim();if(!t)return;i.value='';add('u',t);const b=add('a','…');
 try{const r=await fetch(`/api/characters/${id}/chat`,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({message:t})});
  if(r.status===401)return b.textContent='กรุณาเข้าสู่ระบบก่อน';if(r.status===429)return b.textContent='ใช้ครบโควตาวันนี้แล้ว ลองใหม่พรุ่งนี้';if(r.status===503)return b.textContent='เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า AI';if(!r.ok)throw 0;
  const rd=r.body.getReader(),dc=new TextDecoder();let full='';b.textContent='';for(;;){const {done,value}=await rd.read();if(done)break;full+=dc.decode(value,{stream:true});b.textContent=full;b.scrollIntoView({block:'end'})}}
 catch{b.textContent=b.textContent==='…'?'เชื่อมต่อ AI ไม่ได้':b.textContent}}
function back(){stack.pop();const p=stack[stack.length-1];p?go(p[0],p[1],false):close()}
function close(){root?.remove();root=null;stack=[]}
async function open(){if(root)return;root=document.createElement('div');root.id='cai';document.body.appendChild(root);
 root.addEventListener('click',async e=>{const t=e.target.closest('[data-auth],[data-go],[data-send],[data-save],[data-addpost],[data-delpost],[data-delchar],[data-avatar],[data-follow]');if(!t)return;const d=t.dataset;
  if('go' in d){d.go==='close'?close():d.go==='back'?back():d.go==='out'?(await api('/logout',{method:'POST'}),me=null,stack=[],go('list')):go(d.go,d.a)}
  else if(d.auth){try{me=await api('/'+d.auth,{method:'POST',body:{username:$('#lu').value,password:$('#lp').value}});stack.pop();back()}catch(x){$('#lerr').textContent=x.message}}
  else if(d.send)send(d.send);
  else if('avatar' in d){const u=await pickImg(256,.85);if(u){root._av=u;$('#apv').innerHTML=`<img class="av" src="${u}" alt="">`}}
  else if('save' in d){try{const b={name:$('#s-name').value,handle:$('#s-handle').value,bio:$('#s-bio').value,persona:$('#s-persona').value,greeting:$('#s-greet').value,followers:$('#s-fol').value,following:$('#s-fing').value,avatar:root._av||''};
   const r=d.save?await api('/characters/'+d.save,{method:'PUT',body:b}):await api('/characters',{method:'POST',body:b});stack.pop();go('prof',r.handle)}catch(x){$('#serr').textContent=x.message}}
  else if(d.follow){if(!me)return go('login');await api(`/characters/${d.follow}/follow`,{method:'POST'});const p=stack.pop();go(p[0],p[1])}
  else if(d.addpost){const u=await pickImg(720,.8);if(!u)return;await api(`/characters/${d.addpost}/posts`,{method:'POST',body:{image:u,caption:prompt('คำบรรยาย (ไม่บังคับ)')||''}});const p=stack.pop();go(p[0],p[1])}
  else if(d.delpost){if(confirm('ลบโพสต์นี้?')){await api('/posts/'+d.delpost,{method:'DELETE'});const p=stack.pop();go(p[0],p[1])}}
  else if(d.delchar){if(confirm('ลบตัวละครนี้ถาวร?')){await api('/characters/'+d.delchar,{method:'DELETE'});stack=[];go('list')}}});
 root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('footer')){e.preventDefault();root.querySelector('[data-send]').click()}});
 try{me=(await api('/me')).user}catch{}
 go('list')}
window.CharAI={open};
})();
