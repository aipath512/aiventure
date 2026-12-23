import catalog from '../../newsletter/catalog.json';
import {trimiteEmail,cutiaFirmei} from '../_lib/email.js';
const J=(message,status=200)=>new Response(JSON.stringify({ok:status<400,message}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function onRequestPost({request,env}){
if(request.headers.get('Origin')!==new URL(request.url).origin)return J('Origine invalidă.',403);
let d;try{const raw=await request.text();if(raw.length>8192)return J('Cerere prea mare.',413);d=JSON.parse(raw)}catch{return J('Cerere invalidă.',400)}
if(!d||typeof d!=='object')return J('Cerere invalidă.',400);
if(d.companie_website)return J('Mulțumim.');
const email=String(d.email||'').trim().toLowerCase(),role=String(d.role||'').trim().slice(0,100),study=catalog.find(x=>x.id===d.study),consent=d.consent===true;
let u;try{u=new URL(d.url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error()}catch{return J('Introduceți site-ul firmei.',400)}
const domain=u.hostname.toLowerCase().replace(/^www\./,''),ed=email.split('@').pop();
if(email.length>200||!/^\S+@[^\s@]+\.[a-z]{2,}$/i.test(email)||!(ed===domain||domain.endsWith('.'+ed)||ed.endsWith('.'+domain)))return J('Introduceți un email profesional asociat domeniului firmei.',400);
if((d.study&&!study)||(!study&&!consent))return J('Selectați un studiu sau acceptați abonarea.',400);
if(!env.DB)return J('Serviciu indisponibil temporar.',503);
const ts=new Date().toISOString(),id=crypto.randomUUID(),token=crypto.randomUUID(),url=u.origin;
try{
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_company (domain TEXT PRIMARY KEY, website TEXT NOT NULL, created_at TEXT NOT NULL)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_contact (email TEXT PRIMARY KEY, domain TEXT NOT NULL, role TEXT, created_at TEXT NOT NULL)').run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS newsletter_intent (id TEXT PRIMARY KEY, email TEXT NOT NULL, study TEXT NOT NULL, ts TEXT NOT NULL, consent_requested INTEGER NOT NULL, confirmation_token TEXT UNIQUE, confirmed_at TEXT)').run();
const since=new Date(Date.now()-86400000).toISOString();
const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM newsletter_intent WHERE ts>? AND email=?').bind(since,email).first();
const total=await env.DB.prepare('SELECT COUNT(*) AS n FROM newsletter_intent WHERE ts>?').bind(since).first();
if(count.n>=3||total.n>=200)return J('Limita zilnică a solicitărilor a fost atinsă.',429);
await env.DB.batch([
env.DB.prepare('INSERT OR IGNORE INTO newsletter_company VALUES (?,?,?)').bind(domain,url,ts),
env.DB.prepare('INSERT OR IGNORE INTO newsletter_contact VALUES (?,?,?,?)').bind(email,domain,role,ts),
env.DB.prepare('INSERT INTO newsletter_intent VALUES (?,?,?,?,?,?,NULL)').bind(id,email,study?.id||'general',ts,consent?1:0,consent?token:null)
]);
}catch{return J('Nu am putut salva solicitarea.',503)}
const base='https://aiventure.ro',html='<p>Vă mulțumim pentru interesul acordat cercetărilor AiVenture.</p>'+(study?'<p><a href="'+base+esc(study.url)+'">'+esc(study.title)+'</a></p>':'')+(consent?'<p>Confirmați abonarea: <a href="'+base+'/api/newsletter?confirm='+token+'">Confirmare Newsletter</a>. Fără confirmare nu veți fi înscris.</p>':'')+'<p>AiVenture · contact@aiventure.ro</p>';
const mail=await trimiteEmail(env,{catre:email,subiect:'AiVenture — solicitarea dumneavoastră',html});
await trimiteEmail(env,{catre:cutiaFirmei(env),subiect:'Newsletter · '+email,html:'<p>Firmă: '+esc(domain)+'<br>Contact: '+esc(email)+'<br>Funcție: '+esc(role)+'<br>Interes: '+esc(study?.title||'general')+'<br>Consimțământ solicitat: '+(consent?'da, neconfirmat':'nu')+'</p>',raspuns_la:email});
return J(mail?.ok?'Solicitarea a fost înregistrată. Verificați emailul.':'Solicitarea a fost salvată, dar emailul nu a putut fi trimis.');
}
export async function onRequestGet({request,env}){
const t=new URL(request.url).searchParams.get('confirm')||'';
if(!/^[a-f0-9-]{36}$/.test(t)||!env.DB)return J('Link invalid.',400);
const row=await env.DB.prepare('SELECT id FROM newsletter_intent WHERE confirmation_token=? AND consent_requested=1').bind(t).first();
if(!row)return J('Link invalid.',404);
return new Response('<!doctype html><html lang="ro"><meta charset="utf-8"><title>Confirmare Newsletter</title><form method="post" action="/api/newsletter-confirm"><input type="hidden" name="token" value="'+t+'"><button>Confirm abonarea la Newsletter</button></form></html>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}