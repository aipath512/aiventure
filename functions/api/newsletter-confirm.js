export async function onRequestPost({request,env}){
if(request.headers.get('Origin')!==new URL(request.url).origin||!env.DB)return new Response('Cerere invalidă.',{status:400});
const t=String((await request.formData()).get('token')||'');
if(!/^[a-f0-9-]{36}$/.test(t))return new Response('Link invalid.',{status:400});
const r=await env.DB.prepare('UPDATE newsletter_intent SET confirmed_at=COALESCE(confirmed_at,?) WHERE confirmation_token=? AND consent_requested=1').bind(new Date().toISOString(),t).run();
return new Response(r.meta.changes?'Abonarea a fost confirmată. Dezabonare: https://aiventure.ro/api/newsletter-unsubscribe?token='+t:'Link invalid.',{status:r.meta.changes?200:404,headers:{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}