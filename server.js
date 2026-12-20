import express from 'express';import pg from 'pg';import jwt from 'jsonwebtoken';import cookieParser from 'cookie-parser';
import crypto from 'crypto';import path from 'path';import {fileURLToPath} from 'url';
const {DATABASE_URL,SESSION_SECRET,ANTHROPIC_API_KEY,LLM_BASE_URL='https://api.anthropic.com',LLM_MODEL='claude-sonnet-5-5',DAILY_LIMIT='50',PORT=3000,NODE_ENV}=process.env;
if(!SESSION_SECRET||!DATABASE_URL)throw new Error('ต้องตั้ง SESSION_SECRET และ DATABASE_URL');
const prod=NODE_ENV==='production',db=new pg.Pool({connectionString:DATABASE_URL,ssl:prod?{rejectUnauthorized:false}:false});
const q=(s,p)=>db.query(s,p).then(r=>r.rows);
await db.query(`
create table if not exists users(id serial primary key,google_sub text unique,email text,name text,picture text,created_at timestamptz default now());
alter table users add column if not exists username text;
alter table users add column if not exists pass_hash text;
alter table users alter column google_sub drop not null;
create unique index if not exists users_username on users(lower(username));
create table if not exists characters(id serial primary key,owner_id int not null references users(id) on delete cascade,handle text unique not null,name text not null,avatar text default '',bio text default '',persona text default '',greeting text default '',followers int default 0,following int default 0,created_at timestamptz default now());
alter table characters add column if not exists meta text default '';
create table if not exists character_posts(id serial primary key,character_id int not null references characters(id) on delete cascade,image text not null,caption text default '',created_at timestamptz default now());
create table if not exists chats(id serial primary key,user_id int not null references users(id) on delete cascade,character_id int not null references characters(id) on delete cascade,role text not null,content text not null,created_at timestamptz default now());
create index if not exists chats_idx on chats(user_id,character_id,id);
create table if not exists follows(user_id int not null references users(id) on delete cascade,character_id int not null references characters(id) on delete cascade,primary key(user_id,character_id));
create table if not exists usage(user_id int not null,day date not null,n int default 0,primary key(user_id,day));
create table if not exists memories(id serial primary key,user_id int not null references users(id) on delete cascade,character_id int not null references characters(id) on delete cascade,content text not null,created_at timestamptz default now());
create index if not exists mem_idx on memories(user_id,character_id,id);`);
const llm=async(system,messages,max=300)=>{const r=await fetch(LLM_BASE_URL.replace(/\/+$/,'')+'/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:LLM_MODEL,max_tokens:max,system,messages})});if(!r.ok)throw new Error('llm '+r.status);return(await r.json()).content.map(x=>x.text||'').join('')};
const remember=async(uid,cid)=>{const [{n}]=await q("select count(*)::int n from chats where user_id=$1 and character_id=$2 and role='user'",[uid,cid]);if(n%3)return;
 const old=await q('select content from memories where user_id=$1 and character_id=$2 order by id desc limit 40',[uid,cid]),rc=(await q('select role,content from chats where user_id=$1 and character_id=$2 order by id desc limit 6',[uid,cid])).reverse().map(x=>(x.role==='user'?'ผู้ใช้: ':'ตัวละคร: ')+x.content).join('\n');
 const out=await llm('คุณคือระบบจดความจำระยะยาวของตัวละครแชท สกัดข้อเท็จจริงถาวรเกี่ยวกับ "ผู้ใช้" เท่านั้น (ชื่อ ความชอบ ครอบครัว งาน แผน เรื่องสำคัญ) ข้อละ 1 ประโยคสั้นๆ ภาษาไทย ห้ามจดเรื่องชั่วคราวหรือคำพูดของตัวละคร ตอบเป็น JSON array ของสตริงเท่านั้น ถ้าไม่มีข้อใหม่ตอบ []',[{role:'user',content:'ความจำเดิม:\n'+(old.map(x=>'- '+x.content).join('\n')||'(ไม่มี)')+'\n\nบทสนทนาล่าสุด:\n'+rc+'\n\nข้อใหม่ที่ยังไม่มีในความจำเดิม (JSON array):'}]);
 let j;try{j=JSON.parse(out.slice(out.indexOf('['),out.lastIndexOf(']')+1))}catch{return}
 for(const t of j.filter(x=>typeof x==='string'&&x.trim()).slice(0,5).map(x=>x.trim().slice(0,160)))if(!old.some(o=>o.content===t))await q('insert into memories(user_id,character_id,content) values($1,$2,$3)',[uid,cid,t]);
 await q('delete from memories where user_id=$1 and character_id=$2 and id not in (select id from memories where user_id=$1 and character_id=$2 order by id desc limit 40)',[uid,cid])};
const app=express();app.set('trust proxy',1);app.use(express.json({limit:'2mb'}),cookieParser());
app.get('/healthz',(q,r)=>r.send('ok'));
app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'strict-origin-when-cross-origin'});next()});
const hits=new Map();setInterval(()=>hits.clear(),60000).unref();
app.use('/api',(req,res,next)=>{const n=(hits.get(req.ip)||0)+1;hits.set(req.ip,n);n>120?res.status(429).json({error:'เรียกถี่เกินไป รอสักครู่'}):next()});
app.use((req,res,next)=>{try{req.uid=jwt.verify(req.cookies.sid,SESSION_SECRET).uid}catch{}next()});
const need=(req,res,next)=>req.uid?next():res.status(401).json({error:'login'});
const authHits=new Map();setInterval(()=>authHits.clear(),600000).unref();
const authLimit=(req,res,next)=>{const n=(authHits.get(req.ip)||0)+1;authHits.set(req.ip,n);n>20?res.status(429).json({error:'ลองบ่อยเกินไป รอสักครู่'}):next()};
const scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,64,(e,k)=>e?no(e):ok(k)));
const hashPw=async pw=>{const s=crypto.randomBytes(16);return s.toString('hex')+':'+(await scrypt(pw,s)).toString('hex')};
const checkPw=async(pw,st)=>{const [s,h]=String(st||'').split(':');if(!s||!h)return false;const k=await scrypt(pw,Buffer.from(s,'hex')),b=Buffer.from(h,'hex');return b.length===k.length&&crypto.timingSafeEqual(b,k)};
const setSession=(res,u)=>{res.cookie('sid',jwt.sign({uid:u.id},SESSION_SECRET,{expiresIn:'30d'}),{httpOnly:true,secure:prod,sameSite:'lax',maxAge:30*864e5});res.json({id:u.id,name:u.name,picture:u.picture})};
app.post('/api/register',authLimit,async(req,res)=>{const un=String(req.body.username||'').trim(),pw=String(req.body.password||'');
 if(!/^[A-Za-z0-9_.]{3,20}$/.test(un))return res.status(400).json({error:'ชื่อผู้ใช้ 3–20 ตัว ใช้ a-z 0-9 _ . เท่านั้น'});
 if(pw.length<6||pw.length>72)return res.status(400).json({error:'รหัสผ่านต้องยาว 6–72 ตัวอักษร'});
 try{const [u]=await q('insert into users(username,pass_hash,name) values($1,$2,$1) returning id,name,picture',[un,await hashPw(pw)]);setSession(res,u)}
 catch(e){if(e.code==='23505')return res.status(409).json({error:'ชื่อผู้ใช้นี้ถูกใช้แล้ว'});throw e}});
app.post('/api/login',authLimit,async(req,res)=>{const [u]=await q('select id,name,picture,pass_hash from users where lower(username)=lower($1)',[String(req.body.username||'')]);
 if(!u||!await checkPw(String(req.body.password||''),u.pass_hash))return res.status(401).json({error:'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'});setSession(res,u)});
app.post('/api/logout',(req,res)=>{res.clearCookie('sid');res.json({ok:1})});
app.get('/api/me',async(req,res)=>{const [u]=req.uid?await q('select id,name,picture from users where id=$1',[req.uid]):[];res.json({user:u||null})});
const num=v=>Math.min(Math.max(parseInt(v)||0,0),1e9),IMG=/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/;
const clean=b=>({handle:String(b.handle||'').toLowerCase().replace(/[^a-z0-9_.]/g,'').slice(0,30),name:String(b.name||'').trim().slice(0,60),bio:String(b.bio||'').slice(0,300),persona:String(b.persona||'').slice(0,4000),greeting:String(b.greeting||'').slice(0,1000),meta:String(b.meta||'').slice(0,6000),avatar:IMG.test(b.avatar||'')?String(b.avatar).slice(0,400000):'',followers:num(b.followers),following:num(b.following)});
const PUB='id,owner_id,handle,name,avatar,bio,following',FOL='followers+(select count(*)::int from follows where character_id=characters.id) as followers';
app.get('/api/characters',async(req,res)=>{const mine=req.query.mine==='1';
 res.json((await q(`select ${PUB},${FOL} from characters ${mine?'where owner_id=$1 ':''}order by id desc limit 100`,mine?[req.uid||0]:[])).map(c=>({...c,mine:c.owner_id===req.uid})))});
app.get('/api/characters/:handle',async(req,res)=>{
 const [c]=await q(`select ${PUB},${FOL},followers as followers_base,greeting,persona,meta from characters where handle=$1`,[req.params.handle.toLowerCase()]);if(!c)return res.sendStatus(404);
 c.mine=c.owner_id===req.uid;if(!c.mine){delete c.persona;delete c.followers_base;delete c.meta}
 c.following_me=req.uid?(await q('select 1 from follows where user_id=$1 and character_id=$2',[req.uid,c.id])).length>0:false;
 c.posts=await q('select id,image,caption,created_at from character_posts where character_id=$1 order by id desc',[c.id]);res.json(c)});
app.post('/api/characters',need,async(req,res)=>{
 const c=clean(req.body);if(!c.handle||!c.name)return res.status(400).json({error:'ต้องมี handle และชื่อ'});
 if((await q('select 1 from characters where owner_id=$1',[req.uid])).length>=10)return res.status(400).json({error:'สร้างได้สูงสุด 10 ตัวละคร'});
 try{res.json((await q('insert into characters(owner_id,handle,name,avatar,bio,persona,greeting,followers,following,meta) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id,handle',[req.uid,c.handle,c.name,c.avatar,c.bio,c.persona,c.greeting,c.followers,c.following,c.meta]))[0])}
 catch(e){if(e.code==='23505')return res.status(409).json({error:'handle นี้ถูกใช้แล้ว'});throw e}});
app.put('/api/characters/:id',need,async(req,res)=>{
 const c=clean(req.body),[r]=await q('update characters set name=$3,avatar=$4,bio=$5,persona=$6,greeting=$7,followers=$8,following=$9,meta=$10 where id=$1 and owner_id=$2 returning handle',[req.params.id,req.uid,c.name,c.avatar,c.bio,c.persona,c.greeting,c.followers,c.following,c.meta]);
 r?res.json(r):res.sendStatus(404)});
app.delete('/api/characters/:id',need,async(req,res)=>{
 if(!/^\d{1,9}$/.test(req.params.id))return res.sendStatus(404);
 const [c]=await q('select handle from characters where id=$1 and owner_id=$2',[req.params.id,req.uid]);if(!c)return res.sendStatus(404);
 if(String(req.body?.handle||'').trim().replace(/^@/,'').toLowerCase()!==c.handle)return res.status(400).json({error:'Handle ไม่ตรงกัน ยังไม่ได้ลบตัวละคร'});
 await q('delete from characters where id=$1 and owner_id=$2',[req.params.id,req.uid]);res.json({ok:1})});
app.post('/api/characters/:id/posts',need,async(req,res)=>{
 if(!IMG.test(req.body.image||''))return res.status(400).json({error:'รูปไม่ถูกต้อง'});
 const [r]=await q('insert into character_posts(character_id,image,caption) select id,$2,$3 from characters where id=$1 and owner_id=$4 returning id',[req.params.id,String(req.body.image).slice(0,900000),String(req.body.caption||'').slice(0,500),req.uid]);
 r?res.json(r):res.sendStatus(404)});
app.delete('/api/posts/:id',need,async(req,res)=>{await q('delete from character_posts p using characters c where p.id=$1 and p.character_id=c.id and c.owner_id=$2',[req.params.id,req.uid]);res.json({ok:1})});
app.get('/api/feed',async(req,res)=>{const hs=String(req.query.h||'').toLowerCase().split(',').filter(x=>/^[a-z0-9_.]{1,30}$/.test(x)).slice(0,100);
 res.json(await q('select p.id,p.caption,p.created_at,c.id cid,c.handle,c.name from character_posts p join characters c on c.id=p.character_id where c.handle=any($1) or c.owner_id=$2 or c.id in (select character_id from follows where user_id=$2) order by p.id desc limit 40',[hs,req.uid||0]))});
app.get('/media/posts/:id',async(req,res)=>{const [p]=/^\d{1,9}$/.test(req.params.id)?await q('select image from character_posts where id=$1',[req.params.id]):[],m=p&&/^data:(image\/[a-z]+);base64,(.+)$/s.exec(p.image);
 if(!m)return res.sendStatus(404);res.set({'content-type':m[1],'cache-control':'public,max-age=86400'}).send(Buffer.from(m[2],'base64'))});
app.post('/api/characters/:id/follow',need,async(req,res)=>{const d=await q('delete from follows where user_id=$1 and character_id=$2 returning 1',[req.uid,req.params.id]);if(!d.length)await q('insert into follows(user_id,character_id) select $1,id from characters where id=$2 on conflict do nothing',[req.uid,req.params.id]);res.json({following:!d.length})});
app.get('/api/characters/:id/chat',need,async(req,res)=>res.json((await q('select role,content,created_at from chats where user_id=$1 and character_id=$2 order by id desc limit 50',[req.uid,req.params.id])).reverse()));
app.delete('/api/characters/:id/chat',need,async(req,res)=>{
 const role=req.body?.role==='user'?'user':req.body?.role==='assistant'?'assistant':'',content=String(req.body?.content??'').trim();
 if(!role||!content||!/^\d{1,9}$/.test(req.params.id))return res.status(400).json({error:'bad'});
 const r=await q("delete from chats where id=(select id from chats where user_id=$1 and character_id=$2 and role=$3 and btrim(content,E' \\t\\r\\n')=$4 order by id desc limit 1) returning id",[req.uid,req.params.id,role,role==='user'?content.slice(0,1000):content]);
 res.json({deleted:r.length})});
app.post('/api/characters/:id/chat',need,async(req,res)=>{
 const msg=String(req.body.message||'').trim().slice(0,1000);if(!msg)return res.status(400).json({error:'empty'});
 if(!ANTHROPIC_API_KEY)return res.status(503).json({error:'no-key'});
 const [c]=await q('select id,name,persona from characters where id=$1',[req.params.id]);if(!c)return res.sendStatus(404);
 const [u]=await q('insert into usage(user_id,day,n) values($1,current_date,1) on conflict(user_id,day) do update set n=usage.n+1 returning n',[req.uid]);
 if(u.n>+DAILY_LIMIT)return res.status(429).json({error:'quota'});
 const [un]=await q('select name from users where id=$1',[req.uid]);
 const hist=(await q('select role,content from chats where user_id=$1 and character_id=$2 order by id desc limit 20',[req.uid,c.id])).reverse();while(hist[0]?.role==='assistant')hist.shift();
 await q("insert into chats(user_id,character_id,role,content) values($1,$2,'user',$3)",[req.uid,c.id,msg]);
 const mem=await q('select content from memories where user_id=$1 and character_id=$2 order by id desc limit 30',[req.uid,c.id]);
 const system=`${(c.persona||'').replaceAll('{{user}}',un?.name||'ผู้ใช้')}\n\nคุณคือ "${c.name}" กำลังแชทกับผู้ใช้ในแอปโซเชียล ตอบสั้นและเป็นธรรมชาติ อยู่ในบทบาทเสมอ`+(mem.length?'\n\nสิ่งที่คุณจำเกี่ยวกับผู้ใช้ได้ (ใช้อย่างเป็นธรรมชาติ ไม่ต้องท่องทุกข้อ):\n'+mem.map(m=>'- '+m.content).join('\n'):'');
 const r=await fetch(LLM_BASE_URL.replace(/\/+$/,'')+'/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:LLM_MODEL,max_tokens:600,stream:true,system,messages:[...hist,{role:'user',content:msg}]})});
 if(!r.ok){console.error('LLM',r.status,await r.text());return res.status(502).json({error:'llm'})}
 res.setHeader('content-type','text/plain; charset=utf-8');res.setHeader('cache-control','no-cache');res.flushHeaders();
 let full='',buf='';const dec=new TextDecoder();
 for await(const ch of r.body){buf+=dec.decode(ch,{stream:true});const ls=buf.split('\n');buf=ls.pop();
  for(const l of ls){if(!l.startsWith('data:'))continue;try{const j=JSON.parse(l.slice(5));if(j.type==='content_block_delta'&&j.delta?.text){full+=j.delta.text;res.write(j.delta.text)}}catch{}}}
 if(full)await q("insert into chats(user_id,character_id,role,content) values($1,$2,'assistant',$3)",[req.uid,c.id,full]);res.end();if(full)remember(req.uid,c.id).catch(e=>console.error('mem',e.message))});
app.get('/api/characters/:id/memories',need,async(req,res)=>res.json(await q('select id,content from memories where user_id=$1 and character_id=$2 order by id desc',[req.uid,req.params.id])));
app.delete('/api/memories/:id',need,async(req,res)=>{await q('delete from memories where id=$1 and user_id=$2',[req.params.id,req.uid]);res.json({ok:1})});
app.delete('/api/characters/:id/memories',need,async(req,res)=>{await q('delete from memories where character_id=$1 and user_id=$2',[req.params.id,req.uid]);res.json({ok:1})});
app.use(express.static(path.join(path.dirname(fileURLToPath(import.meta.url)),'public')));
app.use((e,req,res,next)=>{console.error(e);res.status(500).json({error:'server'})});
app.listen(PORT,()=>console.log('listening',PORT));
