/* AiVenture Assistant UI — shared look for existing and globally injected panels.
 * 20.12.2026: the conversational assistant runs on EVERY page of aiventure.ro (RO / EN / FR).
 * Each question is sent with the current page path: the answer is quoted from the page the visitor
 * is reading (its section, with a link), and only then from the rest of the site.
 */
(() => {
  'use strict';
  if (window.__aivAssistantSkinApplied) return;
  window.__aivAssistantSkinApplied = true;


  const LANG = /^\/en(\/|$)/.test(location.pathname) ? 'en' : /^\/fr(\/|$)/.test(location.pathname) ? 'fr' : 'ro';
  const L = {
    ro:{h2:'Cum te poate ajuta AiVenture?',intro:'Întreabă orice despre pagina pe care o citești. Răspunsul vine din textul ei, cu trimitere la secțiune.',l1:['https://firmsfinder.eu/','Caută potențiali clienți'],l2:['/audit/','Verifică dacă ești găsit'],head:'AiVenture · Asistent',themeT:'Comută Dark / Light',themeA:'Comută tema asistentului',close:'Închide asistentul',guide:'Cum continuăm? · SCARA v2.1',guideA:'Ghidul de parcurs AiVenture',guideIntro:'Alege ce ai nevoie. Îți arăt următorul pas, fără promisiuni automate.',
      paths:[['Vreau să fiu găsit','Începem prin verificarea vizibilității și a mesajului firmei în raport cu nevoile clienților.','/audit/','Verifică firma'],['Cum funcționează SCARA?','SCARA este proiectat să memoreze semnalele pieței, să anticipeze cererea și să alinieze oferta, paginile și asistentul AI. Implementarea completă este în dezvoltare.','/arhitectura/#memorie','Vezi arhitectura'],['Vreau o ofertă','Putem continua cu o solicitare de ofertă. Prețul, disponibilitatea și condițiile concrete trebuie confirmate de AiVenture.','/contact/','Contactează AiVenture'],['Ce urmează după contact?','Parcursul urmărit este: nevoie → descoperire → clarificare → dovezi → ofertă → tranzacție → livrare. Clientul decide liber fiecare pas.','/arhitectura/#parcurs','Vezi parcursul complet']],
      grip:'Trage pentru redimensionare',log:'Conversație',more:'Alte opțiuni',ask:'Scrie întrebarea ta…',askA:'Scrie întrebarea ta',send:'Trimite',notice:'Nu include date personale sau confidențiale.',wait:'Caut răspunsul în pagină…',err:'Nu am putut obține răspunsul. Încearcă din nou.',src:'Vezi pasajul în pagină',contact:'Contactează AiVenture',contactUrl:'/contact/',copy:'Copiază',copied:'Copiat ✓',manual:'Text selectat · Copiază manual',full:'Ecran complet',compact:'Revino la fereastra compactă',open:'Deschide asistentul AiVenture',shut:'Închide asistentul AiVenture',me:'Dumneavoastră'},
    en:{h2:'How can AiVenture help?',intro:'Ask anything about the page you are reading. The answer is quoted from its text, with a link to the section.',l1:['https://firmsfinder.eu/','Find potential customers'],l2:['/en/geo-services/?service=00#request','Check whether you are found'],head:'AiVenture · Assistant',themeT:'Switch Dark / Light',themeA:'Switch assistant theme',close:'Close the assistant',guide:'How do we continue?',guideA:'AiVenture guide',guideIntro:'Choose what you need. I show you the next step, with no automatic promises.',
      paths:[['I want to be found','We start by checking your visibility and your company message against what customers need.','/en/geo-services/?service=00#request','Check your company'],['I want an offer','We can continue with a quote request. Price, availability and terms must be confirmed by AiVenture.','/en/contact/','Contact AiVenture']],
      grip:'Drag to resize',log:'Conversation',more:'More options',ask:'Type your question…',askA:'Type your question',send:'Send',notice:'Do not include personal or confidential data.',wait:'Looking for the answer on this page…',err:'I could not get the answer. Please try again.',src:'See the passage on the page',contact:'Contact AiVenture',contactUrl:'/en/contact/',copy:'Copy',copied:'Copied ✓',manual:'Text selected · copy manually',full:'Full screen',compact:'Back to compact window',open:'Open the AiVenture assistant',shut:'Close the AiVenture assistant',me:'You'},
    fr:{h2:'Comment AiVenture peut-elle vous aider ?',intro:'Posez une question sur la page que vous lisez. La réponse est citée de son texte, avec un lien vers la section.',l1:['https://firmsfinder.eu/','Trouver des clients potentiels'],l2:['/fr/audit/','Vérifier si vous êtes trouvé'],head:'AiVenture · Assistant',themeT:'Basculer Sombre / Clair',themeA:'Changer le thème de l’assistant',close:'Fermer l’assistant',guide:'Comment continuer ?',guideA:'Guide AiVenture',guideIntro:'Choisissez ce dont vous avez besoin. Je vous montre l’étape suivante, sans promesse automatique.',
      paths:[['Je veux être trouvé','Nous commençons par vérifier la visibilité et le message de l’entreprise face aux besoins des clients.','/fr/audit/','Vérifier l’entreprise'],['Je veux une offre','Nous pouvons continuer par une demande de devis. Le prix, la disponibilité et les conditions doivent être confirmés par AiVenture.','/contact/','Contacter AiVenture']],
      grip:'Faire glisser pour redimensionner',log:'Conversation',more:'Autres options',ask:'Écrivez votre question…',askA:'Écrivez votre question',send:'Envoyer',notice:'N’incluez pas de données personnelles ou confidentielles.',wait:'Je cherche la réponse dans la page…',err:'Je n’ai pas pu obtenir la réponse. Réessayez.',src:'Voir le passage dans la page',contact:'Contacter AiVenture',contactUrl:'/contact/',copy:'Copier',copied:'Copié ✓',manual:'Texte sélectionné · copiez manuellement',full:'Plein écran',compact:'Revenir à la fenêtre compacte',open:'Ouvrir l’assistant AiVenture',shut:'Fermer l’assistant AiVenture',me:'Vous'}
  }[LANG];

  // Pages without their own chat panel get the same panel + launcher as the homepage.
  function ensurePanel(){
    if (document.getElementById('chat-panel')) return;
    document.getElementById('aiv-global-help')?.remove();
    if (!document.getElementById('aiv-chat-base')){
      const st=document.createElement('style');st.id='aiv-chat-base';
      st.textContent='.chat-launcher{position:fixed;right:22px;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:9998;width:55px;height:55px;border-radius:50%;border:1px solid #b7b8bd;background:#f7f7f7;color:#16171a;display:grid;place-items:center;box-shadow:0 9px 30px #0008;cursor:pointer;padding:0;opacity:.6;transition:opacity .15s}.chat-launcher:hover,.chat-launcher:focus-visible,.chat-launcher[aria-expanded="true"]{opacity:1}.chat-launcher:after{content:"";position:absolute;width:13px;height:13px;background:#f7f7f7;right:6px;bottom:1px;transform:rotate(35deg);border-radius:1px 1px 3px 1px}.chat-dots{display:inline-flex;align-items:center;justify-content:center;gap:4px;line-height:1;position:relative;z-index:1}.chat-dots i{display:block;width:7px;height:7px;border-radius:50%;background:currentColor}.chat-panel{position:fixed;right:22px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:9999;width:min(340px,calc(100vw - 36px));padding:22px;border-radius:19px;display:none;text-align:left}.chat-panel.open{display:block}.chat-panel h2{font-size:20px;margin:0 0 9px}.chat-panel p{margin:0 0 12px}.chat-panel a{display:block;padding:12px 13px;margin-top:8px;border-radius:10px;font-weight:700;text-decoration:none}@media(max-width:600px){.chat-launcher{right:15px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:49px;height:49px}.chat-panel{right:15px;bottom:calc(80px + env(safe-area-inset-bottom,0px))}}@media print{.chat-panel,.chat-launcher{display:none!important}}';
      document.head.appendChild(st);
    }
    const aside=document.createElement('aside');
    aside.className='chat-panel';aside.id='chat-panel';aside.setAttribute('aria-label',L.head);
    const h2=document.createElement('h2');h2.textContent=L.h2;
    const p=document.createElement('p');p.textContent=L.intro;
    aside.append(h2,p);
    [L.l1,L.l2].forEach(([u,t])=>{const a=document.createElement('a');a.href=u;a.textContent=t;aside.append(a)});
    const btn=document.createElement('button');
    btn.className='chat-launcher';btn.id='chat-launcher';btn.type='button';
    btn.setAttribute('aria-label',L.open);btn.setAttribute('aria-controls','chat-panel');btn.setAttribute('aria-expanded','false');
    btn.innerHTML='<span class="chat-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    btn.addEventListener('click',()=>{const open=aside.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?L.shut:L.open)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){aside.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
    document.body.append(aside,btn);
  }

  function init() {
    ensurePanel();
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
        display:grid!important;grid-template-rows:auto minmax(0,1fr) auto;box-sizing:border-box;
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
      #chat-panel.aiv-home-chat .aiv-stream{display:block!important;min-height:0;min-width:0;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-width:thin;padding:0 15px}
      #chat-panel.aiv-home-chat :is(.aiv-thread,.aiv-guidance,.aiv-more,.aiv-compose){max-width:760px;margin:0 auto;width:100%;box-sizing:border-box}
      #chat-panel.aiv-home-chat .aiv-guidance{background:transparent;padding:16px 0 0;border:0}
      #chat-panel.aiv-home-chat .aiv-guidance strong{font-weight:500}
      #chat-panel.aiv-home-chat .aiv-guide-choices button{font:400 14px/1.4 "Segoe UI",Roboto,Arial,sans-serif;background:var(--chat-in);padding:10px}
      #chat-panel.aiv-home-chat .aiv-guide-choices button:hover{border-color:var(--chat-accent)}
      #chat-panel.aiv-home-chat .aiv-guide-answer{margin:0;padding:0}
      #chat-panel.aiv-home-chat .aiv-more{margin-top:12px;font-size:14px;color:var(--chat-secondary)}
      #chat-panel.aiv-home-chat summary{cursor:pointer;padding:5px 0!important;margin:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--chat-secondary)!important;font:400 14px/1.4 "Segoe UI",Roboto,Arial,sans-serif!important;list-style:revert!important}
      #chat-panel.aiv-home-chat summary::after{content:none!important}
      #chat-panel.aiv-home-chat .aiv-more p{font-size:14px!important}
      #chat-panel.aiv-home-chat :is(.aiv-more,.aiv-actions) a{display:inline-block!important;padding:4px 0!important;margin:0!important;background:none!important;border:0!important;color:var(--chat-accent)!important;font:400 14px/1.4 "Segoe UI",Roboto,Arial,sans-serif!important}
      #chat-panel.aiv-home-chat .aiv-more a{display:block!important}
      .aiv-thread{display:block!important;visibility:visible!important;padding-bottom:10px;color:var(--chat-fg)}
      .aiv-turn{display:block!important;visibility:visible!important;opacity:1!important;color:var(--chat-fg)!important;margin:20px 0 0;overflow-wrap:anywhere;white-space:pre-wrap;user-select:text;line-height:1.55}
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
      /* 20.12.2026 — iMessage-style conversation: the visitor on the right (blue), AiVenture on the left (grey) */
      #chat-panel.aiv-home-chat{--ios-blue:#0a84ff;--ios-grey:#e9e9eb;--ios-grey-fg:#000;--ios-bg:#fff;--ios-sep:#d1d1d6;--ios-sub:#8e8e93;
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif!important;background:var(--ios-bg)!important;border:0!important;border-radius:22px!important;box-shadow:0 20px 60px rgba(0,0,0,.35)!important}
      #chat-panel.aiv-home-chat[data-aiv-theme=dark]{--ios-grey:#26252a;--ios-grey-fg:#fff;--ios-bg:#000;--ios-sep:#38383a;--ios-sub:#98989d}
      #chat-panel.aiv-home-chat .aiv-assistant-toolbar{background:var(--ios-bg)!important;border-bottom:.5px solid var(--ios-sep)!important;padding:12px 14px!important}
      #chat-panel.aiv-home-chat .aiv-assistant-heading{color:var(--ios-grey-fg)!important;font-size:17px!important;font-weight:600!important;letter-spacing:-.2px!important}
      #chat-panel.aiv-home-chat .aiv-assistant-heading:before{width:28px!important;height:28px!important;margin-right:9px!important;vertical-align:middle;background:linear-gradient(135deg,#34c759,#0a84ff)!important}
      #chat-panel.aiv-home-chat .aiv-assistant-tools button{color:var(--ios-blue)!important}
      #chat-panel.aiv-home-chat .aiv-stream{background:var(--ios-bg)!important;padding:0 12px!important}
      #chat-panel.aiv-home-chat .aiv-guidance strong{color:var(--ios-sub)!important;font-size:13px!important;font-weight:400!important;text-align:center;display:block}
      #chat-panel.aiv-home-chat .aiv-guide-choices button{background:transparent!important;color:var(--ios-blue)!important;border:1px solid var(--ios-blue)!important;border-radius:18px!important;padding:8px 12px!important;font:400 15px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text",Arial,sans-serif!important;text-align:center!important}
      #chat-panel.aiv-home-chat .aiv-guide-choices button[aria-pressed=true]{background:var(--ios-blue)!important;color:#fff!important}
      #chat-panel.aiv-home-chat .aiv-thread{display:flex!important;flex-direction:column;gap:2px;padding:6px 0 12px}
      #chat-panel.aiv-home-chat .aiv-turn{position:relative;max-width:78%!important;width:fit-content!important;margin:10px 0 0!important;padding:8px 13px!important;border-radius:19px!important;font:400 16px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text",Arial,sans-serif!important;border:0!important;white-space:pre-wrap}
      #chat-panel.aiv-home-chat .aiv-turn.user{align-self:flex-end;margin-left:auto!important;background:var(--ios-blue)!important;color:#fff!important;border-bottom-right-radius:5px!important}
      #chat-panel.aiv-home-chat .aiv-turn.assistant{align-self:flex-start;margin-right:auto!important;background:var(--ios-grey)!important;color:var(--ios-grey-fg)!important;border-bottom-left-radius:5px!important;margin-top:22px!important}
      #chat-panel.aiv-home-chat .aiv-turn.assistant:before{content:"AiVenture"!important;position:absolute;top:-17px;left:12px;margin:0!important;color:var(--ios-sub)!important;font-size:12px!important;font-weight:400!important}
      #chat-panel.aiv-home-chat .aiv-turn.user:after{content:attr(data-me);position:absolute;top:-17px;right:12px;color:var(--ios-sub);font-size:12px}
      #chat-panel.aiv-home-chat .aiv-turn.user{margin-top:22px!important}
      #chat-panel.aiv-home-chat .aiv-actions{align-self:flex-start;margin:4px 0 6px 6px!important;gap:2px 14px!important}
      #chat-panel.aiv-home-chat .aiv-actions a,#chat-panel.aiv-home-chat .aiv-actions button{color:var(--ios-blue)!important;font-size:13px!important}
      #chat-panel.aiv-home-chat .aiv-dock{background:var(--ios-bg)!important;border-top:.5px solid var(--ios-sep)}
      #chat-panel.aiv-home-chat .aiv-compose{background:var(--ios-bg)!important;border:1px solid var(--ios-sep)!important;border-radius:22px!important;padding:4px 4px 4px 12px!important}
      #chat-panel.aiv-home-chat .aiv-compose textarea{color:var(--ios-grey-fg)!important;font:400 16px/22px -apple-system,BlinkMacSystemFont,"SF Pro Text",Arial,sans-serif!important;padding:6px 0!important}
      #chat-panel.aiv-home-chat .aiv-compose button{width:32px!important;height:32px!important;background:var(--ios-blue)!important;color:#fff!important}
      #chat-panel.aiv-home-chat #aiv-notice{color:var(--ios-sub)!important}
      #chat-panel.aiv-home-chat details.aiv-more{background:none!important;border:0!important;border-radius:0!important;padding:0!important;box-shadow:none!important;margin-top:10px!important}
      #chat-panel.aiv-home-chat .aiv-compose:focus-within{border-color:var(--ios-blue)!important;box-shadow:0 0 0 2px rgba(10,132,255,.25)!important}
      #chat-launcher:after,#chat-launcher{background:var(--ios-blue,#0a84ff)!important;color:#fff!important}
      #chat-launcher .chat-dots i{background:#fff!important}
    `;
    document.head.appendChild(css);
    panel.classList.add('aiv-assistant-box');

    const toolbar = document.createElement('div');
    toolbar.className = 'aiv-assistant-toolbar';
    const label = document.createElement('span');
    label.className = 'aiv-assistant-heading';
    label.textContent = L.head;
    const controls = document.createElement('div');
    controls.className = 'aiv-assistant-tools';
    const theme = document.createElement('button');
    theme.type = 'button';
    theme.title = L.themeT;
    theme.setAttribute('aria-label', L.themeA);
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.title = L.close;
    close.setAttribute('aria-label', L.close);
    controls.append(theme,close);
    toolbar.append(label,controls);
    panel.prepend(toolbar);

    // Ghid determinist: toate răspunsurile sunt trasee editoriale validate, nu AI generativ.
    const guide = document.createElement('section');
    guide.className = 'aiv-guidance';
    guide.setAttribute('aria-label', L.guideA);
    const heading = document.createElement('strong');
    heading.textContent = L.guide;
    const choices = document.createElement('div');
    choices.className = 'aiv-guide-choices';
    const answer = document.createElement('div');
    answer.className = 'aiv-guide-answer';
    answer.setAttribute('role', 'status');
    answer.setAttribute('aria-live', 'polite');
    answer.textContent = L.guideIntro;
    const paths = L.paths.map(([label,copy,href,cta])=>({label,copy,href,cta}));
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
        answer.append(msg,link);
      });
      choices.appendChild(button);
    });
    guide.append(heading,choices,answer);
    toolbar.after(guide);

    if (existing && location.hostname === 'aiventure.ro') {
      panel.classList.add('aiv-home-chat');
      const launcher=document.getElementById('chat-launcher');
      const make=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el};
      const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
      const expand=make('button','aiv-expand');
      expand.type='button';
      controls.insertBefore(expand,close);
      const grip=make('div','aiv-grip');
      grip.title=L.grip;
      const stream=make('div','aiv-stream');
      const thread=make('div','aiv-thread');
      thread.setAttribute('role','log');
      thread.setAttribute('aria-label',L.log);
      const more=make('details','aiv-more');
      const summary=make('summary','');
      summary.textContent=L.h2||panel.querySelector('h2')?.textContent||L.more;
      more.append(summary,...panel.querySelectorAll(':scope > p,:scope > a'));
      panel.querySelector(':scope > h2')?.remove();
      panel.querySelector(':scope > small')?.remove();
      answer.textContent='';
      stream.append(guide,more,thread);
      const dock=make('div','aiv-dock');
      dock.innerHTML=`<form class="aiv-compose">
        <textarea id="aiv-question" aria-label="${L.askA}" rows="1" maxlength="500" required placeholder="${L.ask}" aria-describedby="aiv-notice"></textarea>
        <button type="submit" title="${L.send}" aria-label="${L.send}">${icon('M12 20V4m-7 7 7-7 7 7')}</button>
      </form><div id="aiv-notice">${L.notice}</div>`;
      panel.append(stream,dock,grip);
      const form=dock.querySelector('form'), input=form.querySelector('textarea'), send=form.querySelector('button');
      const size=()=>{input.style.height='auto';input.style.height=Math.max(40,input.scrollHeight)+'px'};
      const bottom=()=>{requestAnimationFrame(()=>{stream.scrollTop=stream.scrollHeight})};
      function viewport(){
        panel.style.setProperty('--av-vh',(window.visualViewport?.height||innerHeight)+'px');
        panel.style.setProperty('--av-top',(window.visualViewport?.offsetTop||0)+'px');
      }
      function full(on){
        panel.classList.toggle('aiv-full',on);
        document.documentElement.classList.toggle('aiv-lock',on);
        expand.title=on?L.compact:L.full;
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
        launcher?.setAttribute('aria-label',L.open);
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
        const normal=()=>{copy.innerHTML=icon('M9 9h11v12H9zM5 15H3V3h11v2')+L.copy};
        normal();
        copy.onclick=async()=>{
          try{await navigator.clipboard.writeText(message.textContent);copy.textContent=L.copied}
          catch{
            const range=document.createRange();range.selectNodeContents(message);
            const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
            let copied=false;try{copied=document.execCommand('copy')}catch{}
            copy.textContent=copied?L.copied:L.manual;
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
        user.textContent=question;user.dataset.me=L.me;reply.textContent=L.wait;
        thread.append(user,reply);
        send.disabled=true;input.value='';size();input.focus({preventScroll:true});bottom();
        const actions=make('div','aiv-actions');
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),30000);
        try{
          const r=await fetch('/api/aiventure-chat',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({question,page:location.pathname}),signal:controller.signal});
          const data=await r.json();
          if(typeof data.answer!=='string'||!data.answer.trim())throw Error();
          reply.textContent=data.answer;
          actions.append(copyButton(reply));
          if(data.source){
            const url=new URL(data.source);
            if(url.origin===location.origin){
              const source=make('a','');source.href=url.href;source.textContent=L.src;actions.append(source);
            }
          }
        }catch{
          reply.textContent=L.err;
          if(!input.value){input.value=question;size()}
        }finally{
          clearTimeout(timer);send.disabled=false;
          const link=make('a','');link.href=L.contactUrl;link.textContent=L.contact;
          actions.append(link);thread.append(actions);
          bottom();
        }
      });
      // 20.12.2026: linkurile „Întreabă asistentul AI” de pe celelalte pagini deschid chatul direct
      const openFromHash=()=>{if(location.hash==='#asistent'&&!panel.classList.contains('open')){launcher?.click();setTimeout(()=>input.focus({preventScroll:true}),150)}};
      setTimeout(openFromHash,400);
      window.addEventListener('hashchange',openFromHash);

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
