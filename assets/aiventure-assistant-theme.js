/* AiVenture Assistant UI — shared look for existing and globally injected panels.
 * Free-text input is enabled on the Romanian homepage only.
 */
(() => {
  'use strict';
  if (window.__aivAssistantSkinApplied) return;
  window.__aivAssistantSkinApplied = true;

  function init() {
    const existing = document.getElementById('chat-panel');
    const panel = existing || document.getElementById('aiv-global-help-panel');
    if (!panel || panel.dataset.aivSkin === '1') return;
    panel.dataset.aivSkin = '1';
    const root = existing ? panel : document.getElementById('aiv-global-help');
    if (!root) return;

    const css = document.createElement('style');
    css.id = 'aiv-assistant-skin';
    css.textContent = `
      #chat-panel.aiv-assistant-box,#aiv-global-help-panel.aiv-assistant-box{
        --chat-bg:#111820;--chat-fg:#f2f7fa;--chat-secondary:#c2cbd4;
        --chat-in:#253340;--chat-out:#25D366;--chat-border:#455564;
        --chat-accent:#25D366;--chat-out-text:#062d1a;
        background:var(--chat-bg)!important;color:var(--chat-fg)!important;
        border:1px solid var(--chat-border)!important;
        font:16px/1.5 system-ui,-apple-system,Segoe UI,Arial,sans-serif!important;
        width:min(390px,calc(100vw - 26px))!important;
        max-height:min(76vh,700px)!important;
        min-width:280px;min-height:270px;
        resize:both;overflow:auto;
        box-shadow:0 18px 58px #0009!important;
      }
      #chat-panel.aiv-assistant-box[data-aiv-theme="light"],#aiv-global-help-panel.aiv-assistant-box[data-aiv-theme="light"]{
        --chat-bg:#fff;--chat-fg:#14251e;--chat-secondary:#44564f;--chat-accent:#07643d;
        --chat-in:#f4f7f5;--chat-out:#25D366;--chat-border:#cbd9d1;
      }
      .aiv-assistant-box .aiv-assistant-toolbar{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:-2px 0 16px;padding-bottom:12px;border-bottom:1px solid var(--chat-border)}
      .aiv-assistant-box .aiv-assistant-heading{font-size:15px;font-weight:800;color:var(--chat-accent);letter-spacing:.01em}
      .aiv-assistant-box .aiv-assistant-tools{display:flex;gap:7px}
      .aiv-assistant-box .aiv-assistant-tools button{color:var(--chat-fg);background:transparent;border:1px solid var(--chat-border);border-radius:8px;min-width:36px;min-height:36px;cursor:pointer;font-size:16px;padding:5px 9px}
      .aiv-assistant-box .aiv-assistant-tools button:hover,.aiv-assistant-box .aiv-assistant-tools button:focus-visible{background:var(--chat-in)}
      .aiv-assistant-box h2{color:var(--chat-fg)!important;font-size:20px!important;line-height:1.25!important}
      .aiv-assistant-box p{background:var(--chat-in)!important;border-radius:15px 15px 15px 4px!important;padding:12px 13px!important;color:var(--chat-fg)!important;font-size:16px!important;line-height:1.5!important}
      .aiv-assistant-box a{display:block!important;background:var(--chat-out)!important;border:1px solid var(--chat-accent)!important;border-radius:15px 15px 4px 15px!important;color:var(--chat-out-text)!important;font-size:16px!important;font-weight:650!important;line-height:1.4!important;margin:9px 0 0 28px!important;padding:12px!important;text-decoration:none!important}
      .aiv-assistant-box a:hover,.aiv-assistant-box a:focus-visible{filter:brightness(1.13);outline-offset:2px}
      .aiv-assistant-box small{display:block!important;color:var(--chat-secondary)!important;font-size:13px!important;line-height:1.4!important;margin-top:16px!important}

      .aiv-assistant-box .aiv-guidance{margin:8px 0 17px;padding:13px;border:1px solid var(--chat-border);border-radius:13px;background:var(--chat-in);color:var(--chat-fg)}
      .aiv-assistant-box .aiv-guidance strong{display:block;margin-bottom:8px;font-size:15px;color:var(--chat-accent)}
      .aiv-assistant-box .aiv-guide-choices{display:grid;grid-template-columns:1fr 1fr;gap:7px}
      .aiv-assistant-box .aiv-guide-choices button{border:1px solid var(--chat-border);border-radius:9px;background:var(--chat-bg);color:var(--chat-fg);padding:9px 7px;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer;text-align:left}
      .aiv-assistant-box .aiv-guide-choices button[aria-pressed="true"]{border-color:var(--chat-accent);box-shadow:inset 0 0 0 1px var(--chat-accent)}
      .aiv-assistant-box .aiv-guide-answer{margin-top:12px;padding:11px;background:var(--chat-bg);border-radius:10px;font-size:15px;line-height:1.5;white-space:pre-line}
      .aiv-assistant-box .aiv-guide-answer a{margin:10px 0 0!important;text-align:center}
      #chat-panel.aiv-home-chat.open{
        display:grid;grid-template-rows:auto minmax(0,1fr) auto;box-sizing:border-box;
        padding:0;resize:none;overflow:hidden;isolation:isolate;
        width:min(var(--av-w,420px),calc(100vw - 32px))!important;
        height:var(--av-h,620px);max-height:calc(100dvh - 106px - env(safe-area-inset-bottom,0px))!important;
        font:400 15px/1.5 "Segoe UI",Roboto,Arial,sans-serif!important;
      }
      #chat-panel.aiv-home-chat[data-aiv-theme=light]{box-shadow:0 12px 55px #03160d38!important}
      #chat-panel.aiv-home-chat[data-aiv-theme=light] .aiv-turn.user{background:#d9fdd3;border-color:#c3edbf}
      #chat-panel.aiv-home-chat[data-aiv-theme=light] .aiv-compose{border-color:#729581;background:white}
      #chat-panel.aiv-home-chat[data-aiv-theme=light] .aiv-compose:focus-within{border-color:#087a42;box-shadow:0 0 0 2px #25D36666}
      #chat-panel.aiv-home-chat .aiv-assistant-heading:before{content:"";display:inline-block;width:9px;height:9px;margin-right:7px;border-radius:50%;background:#25D366}
      #chat-launcher:after,#chat-launcher{background:#25D366!important;color:#062d1a!important}
      #chat-launcher .chat-dots i{background:#062d1a!important}
      #chat-panel.aiv-home-chat .aiv-assistant-toolbar{margin:0;padding:10px 15px 10px 21px}
      #chat-panel.aiv-home-chat .aiv-assistant-heading{font-size:16px;font-weight:500;letter-spacing:0}
      #chat-panel.aiv-home-chat .aiv-assistant-tools button{border:0;display:grid;place-items:center;padding:5px;font-size:19px}
      #chat-panel.aiv-home-chat :is(button,a,textarea):focus-visible{outline:2px solid var(--chat-accent);outline-offset:1px}
      #chat-panel.aiv-home-chat .aiv-stream{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:0 15px}
      #chat-panel.aiv-home-chat :is(.aiv-thread,.aiv-guidance,.aiv-more,.aiv-compose){max-width:760px;margin:0 auto;width:100%;box-sizing:border-box}
      #chat-panel.aiv-home-chat .aiv-guidance{background:transparent;padding:16px 0 0;border:0}
      #chat-panel.aiv-home-chat .aiv-guidance strong{font-weight:500}
      #chat-panel.aiv-home-chat .aiv-guide-choices button{font:400 14px/1.4 "Segoe UI",Roboto,Arial,sans-serif;background:var(--chat-in);padding:10px}
      #chat-panel.aiv-home-chat .aiv-guide-choices button:hover{border-color:var(--chat-accent)}
      #chat-panel.aiv-home-chat .aiv-guide-answer{margin:0;padding:0}
      #chat-panel.aiv-home-chat .aiv-more{margin-top:12px;font-size:14px;color:var(--chat-secondary)}
      #chat-panel.aiv-home-chat summary{cursor:pointer;padding:5px 0}
      #chat-panel.aiv-home-chat .aiv-more p{font-size:14px!important}
      #chat-panel.aiv-home-chat :is(.aiv-more,.aiv-actions) a{display:inline-block!important;padding:4px 0!important;margin:0!important;background:none!important;border:0!important;color:var(--chat-accent)!important;font:400 14px/1.4 "Segoe UI",Roboto,Arial,sans-serif!important}
      #chat-panel.aiv-home-chat .aiv-more a{display:block!important}
      .aiv-thread{padding-bottom:10px}
      .aiv-turn{margin:20px 0 0;overflow-wrap:anywhere;white-space:pre-wrap;user-select:text;line-height:1.55}
      .aiv-turn.user{width:fit-content;max-width:85%;margin-left:auto;background:var(--chat-in);border:1px solid var(--chat-border);border-radius:16px 16px 4px 16px;padding:9px 14px}
      .aiv-turn.assistant:before{content:"AiVenture";display:block;color:var(--chat-accent);font-size:13px;font-weight:500;margin-bottom:4px}
      .aiv-actions{display:flex;align-items:center;gap:4px 16px;flex-wrap:wrap;margin:5px 0 12px}
      .aiv-actions button{display:inline-flex;align-items:center;gap:6px;min-height:35px;font:400 14px "Segoe UI",Roboto,Arial,sans-serif;color:var(--chat-secondary);padding:0 3px;border:0;background:none;cursor:pointer}
      .aiv-actions button:hover{color:var(--chat-accent)}
      .aiv-dock{padding:10px 14px 12px;background:var(--chat-bg)}
      .aiv-compose{display:grid;gap:7px;grid-template-columns:minmax(0,1fr) auto;align-items:end;padding:9px;background:var(--chat-in);border:1px solid var(--chat-border);border-radius:19px}
      .aiv-compose:focus-within{border-color:var(--chat-accent)}
      .aiv-compose textarea{box-sizing:border-box;min-width:0;width:100%;background:transparent;color:var(--chat-fg);font:400 16px/22px "Segoe UI",Roboto,Arial,sans-serif;resize:none;border:none;padding:9px 5px;max-height:min(132px,22dvh);outline:none!important}
      .aiv-compose textarea::placeholder{color:var(--chat-secondary)}
      .aiv-compose button{display:grid;place-items:center;border:0;border-radius:50%;width:40px;height:40px;padding:0;color:var(--chat-out-text);background:var(--chat-out);cursor:pointer}
      .aiv-compose button:disabled{opacity:.55;cursor:wait}
      #aiv-notice{margin:6px auto 0;color:var(--chat-secondary);font-size:12px;text-align:center;line-height:1.3}
      .aiv-grip{position:absolute;left:2px;top:2px;width:19px;height:19px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 43%,var(--chat-border) 45% 49%,transparent 51%)}
      html.aiv-lock,html.aiv-lock body{overflow:hidden!important}
      #chat-panel.aiv-home-chat.open.aiv-full{
        inset:var(--av-top,0px) 0 auto 0!important;width:100%!important;height:var(--av-vh,100dvh)!important;
        max-height:none!important;min-height:0;max-width:none!important;z-index:2147483646!important;
        border:0!important;border-radius:0;box-shadow:none!important;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)
      }
      .aiv-full .aiv-grip{display:none}
      #chat-panel.aiv-full .aiv-stream{font-size:16px}
      #chat-panel.aiv-full .aiv-compose{padding:12px}
      @media(max-width:600px){
        #chat-panel.aiv-home-chat.open{width:calc(100vw - 26px)!important;min-height:0;bottom:calc(80px + env(safe-area-inset-bottom,0px))}
        .aiv-grip{display:none}
        #chat-panel.aiv-home-chat .aiv-assistant-toolbar{padding:8px 10px 8px 14px}
        #chat-panel.aiv-home-chat .aiv-assistant-tools{gap:1px}
      }
      @media(max-width:600px){
        #chat-panel.aiv-assistant-box,#aiv-global-help-panel.aiv-assistant-box{
          resize:none!important;width:calc(100vw - 26px)!important;
          min-width:0!important;max-height:min(70dvh,640px)!important;
          right:13px!important;left:auto!important;
        }
      }
    `;
    document.head.appendChild(css);
    panel.classList.add('aiv-assistant-box');

    const toolbar = document.createElement('div');
    toolbar.className = 'aiv-assistant-toolbar';
    const label = document.createElement('span');
    label.className = 'aiv-assistant-heading';
    label.textContent = 'AiVenture · Asistent';
    const controls = document.createElement('div');
    controls.className = 'aiv-assistant-tools';
    const theme = document.createElement('button');
    theme.type = 'button';
    theme.title = 'Comută Dark / Light';
    theme.setAttribute('aria-label', 'Comută tema asistentului');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.title = 'Închide asistentul';
    close.setAttribute('aria-label', 'Închide asistentul');
    controls.append(theme,close);
    toolbar.append(label,controls);
    panel.prepend(toolbar);

    // Ghid determinist: toate răspunsurile sunt trasee editoriale validate, nu AI generativ.
    const guide = document.createElement('section');
    guide.className = 'aiv-guidance';
    guide.setAttribute('aria-label', 'Ghidul de parcurs AiVenture');
    const heading = document.createElement('strong');
    heading.textContent = 'Cum te putem ajuta?';
    const choices = document.createElement('div');
    choices.className = 'aiv-guide-choices';
    const answer = document.createElement('div');
    answer.className = 'aiv-guide-answer';
    answer.setAttribute('role', 'status');
    answer.setAttribute('aria-live', 'polite');
    answer.textContent = 'Alege ce ai nevoie. Îți arăt următorul pas, fără promisiuni automate.';
    const paths = [
      {label:'Verificare gratuită',copy:'Introdu adresa site-ului și verifică semnalele publice și răspunsurile AI disponibile. Fără acces la conturi.',href:'/audit/?utm_source=assistant_ai&utm_medium=chat&utm_campaign=seo_chatgpt_geo&utm_content=geo00',cta:'Verifică gratuit'},
      {label:'Pe cine recomandă AI?',copy:'Verificarea preliminară arată semnalele publice și răspunsurile disponibile. Recomandările nu sunt garantate; răspunsurile din aplicații pot diferi.',href:'/audit/?utm_source=assistant_ai&utm_medium=chat&utm_campaign=seo_chatgpt_geo&utm_content=visibility',cta:'Începe verificarea gratuită'},
      {label:'Verificare profesională',copy:'GEO-01 costă 290 lei fără TVA. Testăm până la 20 de întrebări în ChatGPT, Gemini, Claude și Perplexity. Solicitarea nu este o plată.',href:'/servicii-geo/?serviciu=01&utm_source=assistant_ai&utm_medium=chat&utm_campaign=seo_chatgpt_geo&utm_content=geo01#cerere',cta:'Solicită GEO-01'},
      {label:'Discută cu specialistul',copy:'Pentru o ofertă personalizată, termene sau intervenții, discută direct cu Dan Ionescu. Nu trimite parole sau date confidențiale.',href:'https://wa.me/40737123540?text=Bun%C4%83%20ziua%21%20Doresc%20detalii%20despre%20GEO.%20Sursa%3A%20asistent%20AI',cta:'Discută pe WhatsApp'}
    ];
    paths.forEach((path,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = path.label;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click', () => {
        choices.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
        answer.replaceChildren();
        const msg = document.createElement('span');
        msg.textContent = path.copy;
        const link = document.createElement('a');
        link.href = path.href;
        link.textContent = path.cta;
        if(path.href.startsWith('/audit/')) link.dataset.clic='assistant_geo00_click';
        if(path.href.startsWith('/servicii-geo/')) link.dataset.clic='assistant_geo01_click';
        answer.append(msg,link);
      });
      choices.appendChild(button);
    });
    guide.append(heading,choices,answer);
    toolbar.after(guide);

    if (existing && location.hostname === 'aiventure.ro' && ['/', '/index.html'].includes(location.pathname)) {
      panel.classList.add('aiv-home-chat');
      const launcher=document.getElementById('chat-launcher');
      const make=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el};
      const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
      const expand=make('button','aiv-expand');
      expand.type='button';
      controls.insertBefore(expand,close);
      const grip=make('div','aiv-grip');
      grip.title='Trage pentru redimensionare';
      const stream=make('div','aiv-stream');
      const thread=make('div','aiv-thread');
      thread.setAttribute('role','log');
      thread.setAttribute('aria-label','Conversație');
      const more=make('details','aiv-more');
      const summary=make('summary','');
      summary.textContent=panel.querySelector('h2')?.textContent||'Alte opțiuni';
      more.append(summary,...panel.querySelectorAll(':scope > p,:scope > a'));
      panel.querySelector(':scope > h2')?.remove();
      panel.querySelector(':scope > small')?.remove();
      answer.textContent='';
      stream.append(guide,more,thread);
      const dock=make('div','aiv-dock');
      dock.innerHTML=`<form class="aiv-compose">
        <textarea id="aiv-question" aria-label="Scrie întrebarea ta" rows="1" maxlength="500" required placeholder="Scrie întrebarea ta…" aria-describedby="aiv-notice"></textarea>
        <button type="submit" title="Trimite" aria-label="Trimite">${icon('M12 20V4m-7 7 7-7 7 7')}</button>
      </form><div id="aiv-notice">Nu include date personale sau confidențiale.</div>`;
      panel.append(stream,dock,grip);
      const form=dock.querySelector('form'), input=form.querySelector('textarea'), send=form.querySelector('button');
      const size=()=>{input.style.height='auto';input.style.height=Math.max(40,input.scrollHeight)+'px'};
      const bottom=()=>{stream.scrollTop=stream.scrollHeight};
      function viewport(){
        panel.style.setProperty('--av-vh',(window.visualViewport?.height||innerHeight)+'px');
        panel.style.setProperty('--av-top',(window.visualViewport?.offsetTop||0)+'px');
      }
      function full(on){
        panel.classList.toggle('aiv-full',on);
        document.documentElement.classList.toggle('aiv-lock',on);
        expand.title=on?'Revino la fereastra compactă':'Ecran complet';
        expand.setAttribute('aria-label',expand.title);
        expand.setAttribute('aria-pressed',String(on));
        expand.innerHTML=icon(on?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6');
        viewport();size();
      }
      full(false);
      expand.onclick=()=>full(!panel.classList.contains('aiv-full'));
      window.visualViewport?.addEventListener('resize',viewport);
      window.visualViewport?.addEventListener('scroll',viewport);
      let drag;
      grip.onpointerdown=e=>{drag=panel.getBoundingClientRect();grip.setPointerCapture(e.pointerId)};
      grip.onpointermove=e=>{
        if(!drag||!grip.hasPointerCapture(e.pointerId))return;
        panel.style.setProperty('--av-w',Math.max(330,Math.min(innerWidth-34,drag.right-e.clientX+9))+'px');
        panel.style.setProperty('--av-h',Math.max(330,Math.min(innerHeight-106,drag.bottom-e.clientY+9))+'px');
        size();
      };
      grip.onlostpointercapture=()=>{drag=null};
      const reset=()=>{
        full(false);panel.setAttribute('aria-hidden','true');
        launcher?.setAttribute('aria-label','Deschide ajutorul AiVenture');
      };
      close.addEventListener('click',()=>{reset();launcher?.focus({preventScroll:true})});
      launcher?.addEventListener('click',()=>{
        if(!panel.classList.contains('open'))return reset();
        panel.removeAttribute('aria-hidden');size();
        if(thread.childElementCount)bottom();
      });
      document.addEventListener('keydown',e=>{
        if(!panel.classList.contains('open'))return;
        if(e.key==='Escape'){
          if(panel.classList.contains('aiv-full')){e.stopPropagation();full(false);expand.focus()}
          else reset();
        }
        if(e.key==='Tab'&&panel.classList.contains('aiv-full')){
          const last=send.disabled?input:send;
          if(e.shiftKey&&document.activeElement===theme){e.preventDefault();last.focus()}
          else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();theme.focus()}
        }
      },true);
      input.addEventListener('input',size);
      input.addEventListener('focus',()=>{if(matchMedia('(max-width:600px)').matches)full(true)});
      input.addEventListener('keydown',e=>{
        if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!send.disabled)form.requestSubmit()}
      });
      function copyButton(message){
        const copy=make('button','aiv-copy');
        copy.type='button';
        const normal=()=>{copy.innerHTML=icon('M9 9h11v12H9zM5 15H3V3h11v2')+'Copiază'};
        normal();
        copy.onclick=async()=>{
          try{await navigator.clipboard.writeText(message.textContent);copy.textContent='Copiat ✓'}
          catch{
            const range=document.createRange();range.selectNodeContents(message);
            const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
            let copied=false;try{copied=document.execCommand('copy')}catch{}
            copy.textContent=copied?'Copiat ✓':'Text selectat · Copiază manual';
          }
          setTimeout(normal,2300);
        };
        return copy;
      }
      choices.addEventListener('click',e=>{
        const msg=answer.querySelector('span');
        if(!msg||!e.target.closest('button'))return;
        const actions=make('div','aiv-actions');actions.append(copyButton(msg));answer.append(actions);
        stream.scrollTop=Math.max(0,answer.getBoundingClientRect().bottom-stream.getBoundingClientRect().bottom+stream.scrollTop+8);
      });
      form.addEventListener('submit',async e=>{
        e.preventDefault();
        const question=input.value.trim();
        if(!question||send.disabled)return;
        const user=make('div','aiv-turn user'),reply=make('div','aiv-turn assistant');
        user.textContent=question;reply.textContent='Caut răspunsul…';
        thread.append(user,reply);
        send.disabled=true;input.value='';size();input.focus({preventScroll:true});bottom();
        const actions=make('div','aiv-actions');
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),30000);
        try{
          const r=await fetch('/api/aiventure-chat',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({question}),signal:controller.signal});
          const data=await r.json();
          if(typeof data.answer!=='string'||!data.answer.trim())throw Error();
          reply.textContent=data.answer;
          actions.append(copyButton(reply));
          if(data.source){
            const url=new URL(data.source);
            if(url.origin===location.origin){
              const source=make('a','');source.href=url.href;source.textContent='Vezi sursa';actions.append(source);
            }
          }
        }catch{
          reply.textContent='Nu am putut obține răspunsul. Încearcă din nou.';
          if(!input.value){input.value=question;size()}
        }finally{
          clearTimeout(timer);send.disabled=false;
          const link=make('a','');link.href='/audit/?utm_source=assistant_ai&utm_medium=chat&utm_campaign=seo_chatgpt_geo&utm_content=answer';link.textContent='Verifică gratuit firma';link.dataset.clic='assistant_geo00_answer';
          const handoff=make('a','');handoff.href='https://wa.me/40737123540?text=Bun%C4%83%20ziua%21%20Doresc%20detalii%20despre%20GEO.%20Sursa%3A%20asistent%20AI';handoff.textContent='Discută cu specialistul';
          actions.append(link,handoff);thread.append(actions);
          stream.scrollTop+=Math.max(0,Math.min(reply.getBoundingClientRect().top-stream.getBoundingClientRect().top-10,actions.getBoundingClientRect().bottom-stream.getBoundingClientRect().bottom+12));
        }
      });

    }


    let mode = 'light';
    try { mode = localStorage.getItem('aiv-assistant-theme') === 'dark' ? 'dark' : 'light'; } catch (_) {}
    function applyTheme() { panel.dataset.aivTheme = mode; theme.textContent = mode === 'dark' ? '☀' : '☾'; theme.setAttribute('aria-pressed', String(mode === 'light')); }
    applyTheme();
    theme.addEventListener('click', () => {
      mode = mode === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('aiv-assistant-theme', mode); } catch (_) {}
      applyTheme();
    });
    close.addEventListener('click', () => {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      const button = document.getElementById(existing ? 'chat-launcher' : 'aiv-global-help-button');
      if (button) button.setAttribute('aria-expanded', 'false');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
