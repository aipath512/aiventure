import json,re,html,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
page=root/'intrebari-curente/index.html'
data=json.loads((root/'intrebari-curente/editions.json').read_text())
editions=[e for e in data['editions'] if e['status']=='approved']
items=[q for e in editions for q in e['items']]
assert items and [q['id'] for q in items]==list(range(1,len(items)+1))
assert len({q['question'].strip().casefold() for q in items})==len(items)
assert all(q['question'].strip() and q['answer'].strip() for q in items)
s=page.read_text()
esc=html.escape
def replace(pattern,value):
 global s
 s,n=re.subn(pattern,lambda m:value,s,count=1,flags=re.S)
 assert n==1,pattern
schema=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)[1])
schema['mainEntity']=[{'@type':'Question','@id':schema['url']+'#q'+str(q['id']),'name':q['question'],'acceptedAnswer':{'@type':'Answer','@id':schema['url']+'#q'+str(q['id'])+'-answer','text':q['answer']}} for q in items]
replace(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')+'</script>')
ticker=''.join(f'<a href="#q{q["id"]}" data-zoom>{esc(q["question"])} ◆ </a>' for q in items[-10:])
replace(r'<div class="track">.*?</div>','<div class="track">'+ticker*2+'</div>')
replace(r'<select id="number"[^>]*>.*?</select>','<select id="number" aria-label="Număr întrebare">'+''.join(f'<option value="{q["id"]}">{q["id"]}/{len(items)}</option>' for q in items)+'</select>')
replace(r'<nav aria-label="Întrebări">.*?</nav>','<nav aria-label="Întrebări">'+''.join(f'<a href="#q{q["id"]}">{q["id"]}. {esc(q["question"])}</a>' for q in items)+'</nav>')
sections=''.join(f'<section class="entry" id="q{q["id"]}"><h2>{q["id"]}. {esc(q["question"])}</h2>'+''.join('<p>'+esc(p)+'</p>' for p in q['answer'].split('\n\n'))+(f'<p class="faq-next"><a href="#q{q["id"]+1}">Vezi următoarea →</a></p>' if q["id"]<len(items) else '')+'</section>' for q in items)
replace(r'<article>.*?</article>','<article><small>Dan Ionescu &amp; AiVenture Team</small>'+sections+'</article>')
replace(r'<div class="meta">.*?</div>','<div class="meta"><span>EDIȚIA '+esc(editions[-1]['id'])+'</span><span>'+esc(editions[-1]['date'])+'</span></div>')
page.write_text(s)
print(f'Generated {len(items)} Q&A; Reuters {min(10,len(items))}')
