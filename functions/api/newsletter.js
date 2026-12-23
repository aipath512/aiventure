import catalog from '../../newsletter/catalog.json';
import {trimiteEmail,cutiaFirmei} from '../_lib/email.js';
const J=(message,status=200,extra={})=>new Response(JSON.stringify({ok:status<400,message,...extra}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function onRequestPost({request,env}){
if(request.headers.get('Origin')!==new URL(request.url).origin)return J('Origine invalidă.',403);
let d;try{const raw=await request.text();if(raw.length>8192)return J('Cerere prea mare.',413);d=request.headers.get('content-type')?.includes('application/x-www-form-urlencoded')?Object.fromEntries(new URLSearchParams(raw)):JSON.parse(raw);if(d.consent==='on')d.consent=true}catch{return J('Cerere invalidă.',400)}
if(!d||typeof d!=='object')return J('Cerere invalidă.',400);
if(d.companie_website)return J('Mulțumim.');
if(d.action==='profile'){
 if(!env.DB||!/^[a-f0-9-]{36}$/.test(String(d.profile_token||'')))return J('Cerere invalidă.',400);
 const allowed=['visibility','clients','sales','cost','productivity','profit','competition','decisions','markets','ai'];
 const interests=Array.isArray(d.interests)?[...new Set(d.interests.filter(x=>allowed.includes(x)))]:[];
 const other=String(d.intent||'').slice(0,1000);
 const result=await env.DB.prepare('UPDATE newsletter_attribution SET declared_intent=? WHERE intent_id=(SELECT id FROM newsletter_intent WHERE id=? AND ts>?)').bind(JSON.stringify({interests,other}),d.profile_token,new Date(Date.now()-86400000).toISOString()).run();
 return result.meta?.changes?J('Preferințe salvate.'):J('Sesiune expirată.',404);
}
const email=String(d.email||'').trim().toLowerCase(),role=String(d.role||'').trim().slice(0,100),study=catalog.find(x=>x.id===d.study),consent=d.consent===true;
let u;try{u=new URL(d.url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error()}catch{return J('Introduceți site-ul firmei.',400)}
const domain=u.hostname.toLowerCase().replace(/^www\./,''),ed=email.split('@').pop();
if(email.length>200||!/^\S+@[^\s@]+\.[a-z]{2,}$/i.test(email)||!(ed===domain||domain.endsWith('.'+ed)||ed.endsWith('.'+domain)))return J('Introduceți un email profesional asociat domeniului firmei.',400);
if((d.study&&!study)||(!study&&!consent))return J('Selectați un studiu sau acceptați abonarea.',400);
if(!env.DB)return J('Serviciu indisponibil temporar.',503);
const intent=String(d.intent||'').trim().slice(0,1000),utm=Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].map(k=>[k,String(d[k]||'').slice(0,200)]));
const ts=new Date().toISOString(),id=crypto.randomUUID(),token=crypto.randomUUID(),url=u.origin;
try{
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_company (domain TEXT PRIMARY KEY, website TEXT NOT NULL, created_at TEXT NOT NULL)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_contact (email TEXT PRIMARY KEY, domain TEXT NOT NULL, role TEXT, created_at TEXT NOT NULL)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_intent (id TEXT PRIMARY KEY, email TEXT NOT NULL, study TEXT NOT NULL, ts TEXT NOT NULL, consent_requested INTEGER NOT NULL, confirmation_token TEXT UNIQUE, confirmed_at TEXT)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_attribution (intent_id TEXT PRIMARY KEY, declared_intent TEXT NOT NULL, utm_json TEXT NOT NULL)').run();
const since=new Date(Date.now()-86400000).toISOString();
const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM newsletter_intent WHERE ts>? AND email=?').bind(since,email).first();
const total=await env.DB.prepare('SELECT COUNT(*) AS n FROM newsletter_intent WHERE ts>?').bind(since).first();
if(count.n>=3||total.n>=200)return J('Limita zilnică a solicitărilor a fost atinsă.',429);
await env.DB.batch([
env.DB.prepare('INSERT OR IGNORE INTO newsletter_company VALUES (?,?,?)').bind(domain,url,ts),
env.DB.prepare('INSERT OR IGNORE INTO newsletter_contact VALUES (?,?,?,?)').bind(email,domain,role,ts),
env.DB.prepare('INSERT INTO newsletter_intent VALUES (?,?,?,?,?,?,NULL)').bind(id,email,study?.id||'general',ts,consent?1:0,consent?token:null),
env.DB.prepare('INSERT INTO newsletter_attribution VALUES (?,?,?)').bind(id,intent,JSON.stringify(utm)),
env.DB.prepare('INSERT INTO lead (website,email,tip,obiectiv,mesaj,ua,country,ts,lead_uid,landing_page) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(url,email,'newsletter',study?.title||'Newsletter general',JSON.stringify({intent,utm,consent}),String(request.headers.get('user-agent')||'').slice(0,300),request.headers.get('cf-ipcountry')||'',ts,id,'/newsletter/')
]);
}catch{return J('Nu am putut salva solicitarea.',503)}
const base='https://aiventure.ro',html='<p>Vă mulțumim pentru interesul acordat cercetărilor AiVenture.</p>'+(study?'<p><a href="'+base+esc(study.url)+'">'+esc(study.title)+'</a></p>':'')+(consent?'<p>Confirmați abonarea: <a href="'+base+'/api/newsletter?confirm='+token+'">Confirmare Newsletter</a>. Fără confirmare nu veți fi înscris.</p>':'')+'<p>AiVenture · contact@aiventure.ro</p>';
const mail=await trimiteEmail(env,{catre:email,fara_copie:true,expeditor:'contact@5thelement.ai',raspuns_la:'contact@aiventure.ro',subiect:'AiVenture — solicitarea dumneavoastră',html});
const notified=await trimiteEmail(env,{catre:cutiaFirmei(env),expeditor:'contact@5thelement.ai',subiect:'Newsletter · '+email,html:'<p>Firmă: '+esc(domain)+'<br>Contact: '+esc(email)+'<br>Funcție: '+esc(role)+'<br>Interes: '+esc(study?.title||'general')+'<br>Intenție: '+esc(intent)+'<br>Lead UID: '+esc(id)+'<br>UTM: '+esc(JSON.stringify(utm))+'<br>Consimțământ solicitat: '+(consent?'da, neconfirmat':'nu')+'</p><hr><p>Mesaj client: '+(mail?.ok?'acceptat de serviciul email':'NETRIMIS')+'</p>'+html,raspuns_la:email});
return J(mail?.ok?'Solicitarea a fost înregistrată. Verificați emailul.':'Solicitarea a fost salvată, dar emailul nu a putut fi trimis.',200,{profile_token:id,trimis_client:!!mail?.ok,notified:!!notified?.ok});
}
export async function onRequestGet({request,env}){
const t=new URL(request.url).searchParams.get('confirm')||'';
if(!/^[a-f0-9-]{36}$/.test(t)||!env.DB)return J('Link invalid.',400);
const row=await env.DB.prepare('SELECT id FROM newsletter_intent WHERE confirmation_token=? AND consent_requested=1').bind(t).first();
if(!row)return J('Link invalid.',404);
return new Response('<!doctype html><html lang="ro"><meta charset="utf-8"><title>Confirmare Newsletter</title><form method="post" action="/api/newsletter-confirm"><input type="hidden" name="token" value="'+t+'"><button>Confirm abonarea la Newsletter</button></form></html>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}