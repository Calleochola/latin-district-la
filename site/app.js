const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const REAL=typeof SITE==='undefined'?null:SITE
const main=$('#main'),H=36e5
const at=(d,t)=>{const [y,m,k]=d.split('-'),[h,n]=t.split(':');return Date.UTC(y,m-1,k,h,n)}
const DEMOS={now:['Right now',0],nye:['After December 26',at('2026-12-28','12:00')],normal:['No special event coming',at('2027-01-12','12:00')],error:['Venues do not load',0],formfail:['A form that fails once',0]}
let demo='now',retried=false,failed=false,test=0
const now=()=>{if(test||DEMOS[demo][1])return test||DEMOS[demo][1];const p={};for(const x of new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()))p[x.type]=x.value;return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)}
const same=s=>s.normalize('NFD').replace(/[^a-z]/gi,'').toLowerCase(),filled=e=>Object.fromEntries(Object.entries(e).filter(x=>x[1]))
const NEW=typeof ADDED==='undefined'?[]:ADDED.events,twin=(a,b)=>a.date===b.date&&same(a.venue)===same(b.venue)
const ALL=[...SPECIAL.filter(e=>!NEW.some(x=>twin(x,e))),...NEW.map(x=>({note:'',entry:'',...SPECIAL.find(e=>twin(x,e)),h:0,...filled(x)}))]
const start=e=>at(e.date,e.time),coming=()=>ALL.filter(e=>start(e)+5*H>now()).sort((a,b)=>start(a)-start(b))
const fmt=(ms,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...o}).format(ms)
const when=e=>fmt(start(e),{weekday:'long',month:'long',day:'numeric'})+', '+fmt(start(e),new Date(start(e)).getUTCMinutes()?{hour:'numeric',minute:'2-digit'}:{hour:'numeric'})
const act=(url,label,c='btn')=>'<button class="'+c+'" data-go="'+esc(url)+'">'+label+'</button>'
const series=t=>SERIES.find(x=>same(t).includes(same(x.name)))||{label:'Special event',color:'k-gold'}
const tag=x=>'<span class="tagk '+x.color+'">'+x.label+'</span>'
const eventLink=(e,c)=>e.link?act(e.link,'Event details<span class="hide"> for '+esc(e.title)+'</span>',c):''
const poster=(e,first)=>e.img?'<img class="poster" src="'+(e.img.startsWith('live/')?'':'img/')+esc(e.img)+'" width="420"'+(e.h?' height="'+e.h+'"':'')+' alt="Flyer for '+esc(e.title)+'"'+(first?' fetchpriority="high"':' loading="lazy"')+'>':'<div class="poster drawn" aria-hidden="true"><span>Latin District LA</span><strong>'+esc(e.title)+'</strong><span>'+esc(e.venue)+'</span></div>'
const kicker=e=>start(e)<=now()?'Happening now':start(e)-now()<12*H&&fmt(start(e),{day:'numeric'})===fmt(now(),{day:'numeric'})?'Tonight':series(e.title).label
const film=document.createElement('video')
film.muted=film.loop=film.playsInline=true
film.preload='none'
film.setAttribute('aria-hidden','true')
film.tabIndex=-1
let stopped=true
const backdrop=()=>'<div class="film"><picture><source media="(max-width:700px)" srcset="img/home-phone.webp"><img src="img/home-wide.webp" alt="" fetchpriority="high"></picture></div><button class="pause" id="pause"></button>'
const label=()=>{const b=$('#pause');if(b)b.textContent=stopped?'Play video':'Pause video'}
function roll(){
 watch.disconnect()
 const f=main.querySelector('.film')
 if(!f)stopped=true
 label()
 if(!f||stopped){film.pause();return}
 if(!film.src)film.src='img/'+(matchMedia('(max-width:700px)').matches?'home-phone':'home-wide')+'.mp4'
 if(film.parentNode!==f)f.append(film)
 watch.observe(f)
}
function playLoop(){
 film.play().catch(e=>{
  if(e.name!=='AbortError'){stopped=true;film.classList.remove('on');label()}
 })
}
const watch=new IntersectionObserver(entries=>{
 for(const x of entries)if(x.target===film.parentNode){
  if(x.isIntersecting&&!stopped)playLoop()
  else film.pause()
 }
})
film.onplaying=()=>film.classList.add('on')
const eventHero=e=>'<section class="hero special filmed '+series(e.title).color+'">'+backdrop()+'<div class="in"><div class="say"><p class="kick">'+kicker(e)+'</p><h1>'+esc(e.title)+'</h1><p class="date">'+when(e)+'</p><p class="place">'+esc(e.venue)+', '+esc(e.address)+'</p>'+eventLink(e,'btn hot')+'<p class="fine">'+esc(e.note)+'</p></div>'+poster(e,true)+'</div></section>'
const fridayHero=home=>'<section class="hero friday'+(home?' filmed">'+backdrop()+'<div class="in">':'"><div class="in"><i class="moon"></i>')+'<p class="kick">Your guide to Downtown LA nightlife</p><h1><span>Friday Night</span> Latin District</h1><p class="lead">Every Friday we share what’s happening at bars, clubs and rooftops across Downtown LA. Pick your first stop, meet your friends there and go at your own pace.</p><p class="acts">'+act(INSTAGRAM,'Find Friday\'s map on Instagram','btn hot')+' '+(home?'<a class="btn" href="#/venues">Explore the venues</a>':'<button class="btn" id="skipGuide">Find a venue ↓</button>')+'</p></div></section>'
const also=l=>l.length?'<section class="also" aria-label="Also coming">'+l.map(e=>'<div class="'+series(e.title).color+'"><p>'+tag(series(e.title))+'</p><h2>'+esc(e.title)+'</h2><p>'+when(e)+'<br>'+esc(e.venue)+'</p>'+eventLink(e)+'</div>').join('')+'</section>':''
const fridayBand=(on,video=false)=>`
<section class="band ${SERIES[0].color}">
 <h2>${on?'How Friday works':'Plan your <em>Friday night</em>'}</h2>
 <p class="lead">Friday Night Latin District is a weekly guide to independent events. Each venue has its own hours, tickets and entry rules.</p>
 <ol class="steps">
  <li><h3>${act(INSTAGRAM,'Open Instagram','mapLink')}</h3><p>Find this Friday’s District Map post. Swipe through the flyers to see who’s playing and where.</p></li>
  <li><h3>Pick a first stop</h3><p>Tap the venue’s account to check tonight’s hours and address.</p></li>
  <li><h3>Make it your night</h3><p>Stay for the whole set or head somewhere nearby. Open a venue below to see what’s close.</p></li>
 </ol>
 ${on?'':'<p class="acts"><a class="btn hot" href="#/friday-night">Browse Friday venues</a></p>'}
 ${video?'<div hidden id="explainer"><video controls playsinline preload="none" poster="img/explainer.webp" src="img/explainer.mp4" aria-label="How Friday Night Latin District works"></video></div>':''}
</section>`
const before=()=>`<section class="big prep"><h2>Before you go</h2>
<p><a href="#/venues">Find the address</a> and check tonight’s hours with the venue.</p>
<p>Go with friends. Share your meeting time, first stop and any change of plan.</p>
<p>Plan the trip home together. Check the last Metro trip or agree on a pickup spot.</p></section>`
const nights=()=>'<section class="big"><h2>Big nights</h2>'+past()+'</section>'
const story=()=>`<article class="page slim story"><p class="kick">Our story</p><h1>Back to Downtown LA</h1>
<p class="lead">Bars, clubs and rooftops are working together to bring nightlife back to Downtown LA. That’s the Latin District.</p>
<section><img src="img/plaza.webp" width="900" height="676" alt="A full Downtown plaza at Benito Bowl, seen from above"><h2>Where should we meet?</h2>
<p>That’s the first question in the group chat. Our Friday guide puts the venues on one map. Find a place to catch up, then see where you can dance nearby.</p></section>
<section><h2>On game days</h2><p>Friends have met Downtown for a Super Bowl tailgate and World Cup watch parties. Take a look back below.</p></section>
<a class="btn hot" href="#/friday-night">Pick your Friday</a></article>`+nights()+before()
const what=()=>'<section class="what"><img src="img/crowd.webp" width="620" height="689" alt="People dancing with a Puerto Rican flag at a Downtown event" loading="lazy"><div><p class="kick">What is Latin District?</p><h2>Back to Downtown LA</h2><p>Bars, clubs and rooftops are working together to bring nightlife back Downtown. Pick a place to meet your friends. Use the map to see what’s nearby.</p><p><a href="#/about">About us</a> · <a href="#/story">Our story</a></p></div></section>'
const FLAG=[
 {id:'benito',name:'Benito Bowl',when:'February 2026',text:'A Super Bowl watch party and tailgate in Downtown LA.',img:'benito.webp',alt:'The full plaza at Benito Bowl, seen from above',w:640,h:512,clip:'benito-clip.mp4'},
 {id:'goalcity',name:'World Cup',when:'June 2026',text:'Goal City watch parties and an outdoor tailgate.',img:'goalcity.webp',alt:'Fans in yellow watching a match under a tent at Goal City',w:640,h:480},
 {id:'cliftons',name:'Clifton’s',when:'June 2026',text:'Clifton’s hosted watch parties in Downtown LA.',img:'cliftons.webp',alt:'Fans in green jerseys at a watch party inside Clifton’s',w:640,h:512}]
const past=()=>'<div class="past">'+FLAG.map(f=>'<article id="'+f.id+'"><div class="pic">'+(f.img?'<img src="img/'+f.img+'" width="'+f.w+'" height="'+f.h+'" alt="'+f.alt+'" loading="lazy">':'<div class="missing">Photo placeholder · Clifton’s</div>')+(f.clip?'<button class="btn play" data-clip="'+f.clip+'">Play an 8 second clip</button>':'')+'</div><h3>'+f.name+'</h3><p class="date">'+f.when+'</p><p>'+f.text+'</p></article>').join('')+'</div>'
const broken=()=>demo==='error'&&!retried
const oops=()=>'<div class="note"><h3>The venue list did not load</h3><p>Try again in a moment.</p><button class="btn hot" id="again">Try again</button></div>'
const wall=()=>'<section class="wall"><p class="kick">The venues</p><h2>'+VENUES.length+' places, one district</h2>'+(broken()?oops():'<ul>'+VENUES.map(v=>'<li><a href="#/venues/'+INFO[v.name].id+'">'+esc(v.name)+'</a></li>').join('')+'</ul>')+'<p class="acts"><a class="btn" href="#/venues">Find them on the map</a></p></section>'
const partner=()=>'<section class="join"><p class="kick">Work with us</p><h2>Build the district with us</h2><div><article><h3>Venues</h3><p>Run a Downtown bar or club? Tell us about your Friday nights and how guests can attend.</p><a href="#/contact?role=venue">Add my venue</a></article><article><h3>Brands</h3><p>Sponsor a watch party, host a giveaway or introduce your brand at a partner venue.</p><a href="#/contact?role=brand">Support an event</a></article><article><h3>Partners</h3><p>Have a space, a community project or an idea for a Downtown event? Tell us what you have in mind.</p><a href="#/contact?role=partner">Start a conversation</a></article></div></section>'
function home(){
 const l=coming()
 return (l.length?'<div class="intro">Downtown LA venues working together &nbsp; / &nbsp; <a href="#/friday-night">Friday nightlife guide ↗</a></div>':'')+(l.length?eventHero(l[0])+also(l.slice(1,3))+(l.length>3?'<div class="intro"><a href="#/events">All upcoming events ↗</a></div>':''):fridayHero(true))+what()+nights()+before()+guideTiles()+fridayBand(false,!!REAL?.explainer)+previewPhotos()+partner()}
function map(){
 const av=['Flower','Hope','Grand','Olive','Hill','Broadway','Spring','Main'],st=[3,4,5,6,7,8,9,10,11,12]
 return '<svg class="map" viewBox="-70 -6 950 1112" role="group" aria-label="Open a venue by number">'+av.map((a,i)=>'<path class="st" d="M'+(i*100+70)+' 40V1096"/><text class="sn mid" x="'+(i*100+70)+'" y="26">'+a+'</text>').join('')+st.map(s=>'<path class="st" d="M36 '+((s-2)*100+60)+'H850"/><text class="sn end" x="28" y="'+((s-2)*100+69)+'">'+(s===10?'Olymp.':s+(s===3?'rd':'th'))+'</text>').join('')+
  VENUES.map((v,i)=>v.p?'<g class="dot" tabindex="0" role="link" aria-label="'+(i+1)+' · '+esc(v.name)+'" data-n="'+i+'"><circle cx="'+v.p[0]+'" cy="'+v.p[1]+'" r="25"/><text x="'+v.p[0]+'" y="'+(v.p[1]+11)+'">'+(i+1)+'</text></g>':'').join('')+'</svg>'}
const foldVenue=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
const venueSearch=()=>`<div class="lookup"><input type="search" aria-label="Find a venue, street or music style" placeholder="Venue, street or music style" maxlength="80"><button type="button">Reset</button></div><p id="count" role="status">${VENUES.length} venues</p>`
const venueList=()=>broken()?oops():venueSearch()+'<button id="mapToggle" aria-expanded="false" aria-controls="venueMap">Show map</button><div class="find"><div id="venueMap">'+map()+'<p class="fine">Tap a number for venue details. Map not to scale. '+VENUES.map((v,i)=>v.p?'':(i+1)+' is in the Arts District, east of this map.').join('')+'</p></div><ol class="venues">'+VENUES.map((v,i)=>'<li data-n="'+i+'"><b class="n">'+(i+1)+'</b><div><h3><a href="#/venues/'+INFO[v.name].id+'">'+esc(v.name)+'</a></h3><p class="kind">'+esc(v.tag)+'</p><p>'+esc(v.address)+'</p>'+saveStop(INFO[v.name].id)+act('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.name+' '+v.address),'Directions ↗<span class="hide"> to '+esc(v.name)+'</span>','link directions')+(v.ig?act('https://www.instagram.com/'+v.ig+'/','@'+esc(v.ig),'link'):'')+'</div></li>').join('')+'</ol></div>'
const place=(v,x)=>x.pic&&(!REAL||REAL.photos.includes(x.pic))?'<figure class="shot"><img src="img/venues/'+x.pic+'.webp" width="900" height="600" alt="'+esc(v.name)+'">'+(REAL?'':'<figcaption>Photo from the venue\'s website. Example only until they say yes.</figcaption>')+'</figure>':'<div class="shot sign" aria-hidden="true"><span>'+esc(v.tag)+'</span><strong>'+esc(v.name)+'</strong><span>Downtown LA</span></div>'
const near=v=>VENUES.filter(o=>o!==v&&o.p).map(o=>[Math.hypot(o.p[0]-v.p[0],o.p[1]-v.p[1]),o]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(o=>o[1])
function venue(v){
 const x=INFO[v.name],line=(k,b)=>b?'<dt>'+k+'</dt><dd>'+b+'</dd>':''
 return '<div class="page one"><p><a href="#/venues">All venues</a></p><div class="split">'+place(v,x)+'<div><p class="kind">'+esc(v.tag)+'</p><h1>'+esc(v.name)+'</h1><p class="lead">'+esc(x.about)+'</p>'+saveStop(x.id)+'<p class="acts">'+act('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.name+', '+v.address),'Get directions','btn hot')+act('https://www.instagram.com/'+v.ig+'/','Instagram')+(x.site?act(x.site,'Website'):'')+'</p><dl>'+line('Address',esc(v.address))+line('Hours',esc(x.hours||'Check their Instagram'))+line('Phone',x.phone?'<a href="tel:+1'+x.phone.replace(/\D/g,'')+'">'+x.phone+'</a>':'')+'</dl><p class="fine">Hours change on holidays and event nights, so check with the venue first.</p></div></div><h2>Close by</h2><ul class="close">'+near(v).map(o=>'<li><a href="#/venues/'+INFO[o.name].id+'"><strong>'+esc(o.name)+'</strong><span>'+esc(o.tag)+'</span></a></li>').join('')+'</ul></div>'}
const venues=(q,id)=>id?(v=>v?venue(v):lost(q))(VENUES.find(v=>INFO[v.name].id===id)):'<div class="page"><h1>Venues</h1><p class="lead">Tap + My night to save your stops. Check each venue’s Instagram for what’s on.</p>'+venueList()+'</div>'
const filters={'All':/.*/,Rooftop:/Rooftop/,Dance:/Dance Floor|Nightclub|DJ Sets/,'Live music':/Live Music/,Cocktails:/Cocktail/,'Latin roots':/Latin Roots|Cumbia/}
const friday=()=>fridayHero()+fridayBand(true)+`<div class="page"><h2 id="guideStart" tabindex="-1">Find your next stop</h2>
 <p>Tap + My night to save a stop. The music changes by night. Check the Friday guide on Instagram for this week’s lineup.</p>
 ${broken()?'':`<div class="chips" role="group" aria-label="Venue style">${Object.keys(filters).map(k=>`<button aria-pressed="${k==='All'}">${k}</button>`).join('')}</div>
 `}
 ${venueList()}</div>`
function wireFinder(){
 const input=main.querySelector('.lookup input')
 if(!input)return
 const toggle=$('#mapToggle')
 toggle.onclick=()=>{
  const open=toggle.getAttribute('aria-expanded')!=='true'
  toggle.setAttribute('aria-expanded',String(open))
  toggle.textContent=open?'Hide map':'Show map'
 }
 if($('#skipGuide'))$('#skipGuide').onclick=()=>{
  const heading=$('#guideStart')
  heading.focus({preventScroll:true})
  heading.scrollIntoView({block:'start'})
 }
 const chips=[...main.querySelectorAll('.chips button')]
 const params=where()[1]
 let style=chips.find(c=>c.textContent===params.get('style'))?.textContent||'All'
 input.value=(params.get('find')||'').slice(0,80)
 function apply(update=true){
  for(const chip of chips)chip.setAttribute('aria-pressed',chip.textContent===style)
  const words=input.value.split(/\s+/).map(foldVenue).filter(Boolean)
  const hits=VENUES.map(v=>{
   const text=foldVenue([v.name,v.address,v.tag,v.ig].join(' '))
   return filters[style].test(v.tag)&&words.every(w=>text.includes(w))
  })
  for(const el of main.querySelectorAll('.find [data-n]'))el.classList.toggle('excluded',!hits[el.dataset.n])
  const n=hits.filter(Boolean).length
  $('#count').textContent=n?n+(n===1?' venue':' venues'):'No matches. Reset or try another street.'
  if(!update)return
  style==='All'?params.delete('style'):params.set('style',style)
  input.value?params.set('find',input.value):params.delete('find')
  const hash='#/'+where()[0]+(params.toString()?'?'+params:'')
  history.replaceState(null,'',hash)
 }
 for(const chip of chips)chip.onclick=()=>{style=chip.textContent;apply()}
 input.oninput=()=>apply()
 main.querySelector('.lookup button').onclick=()=>{style='All';input.value='';apply();input.focus()}
 apply(false)
}
function events(q=new URLSearchParams()){
 const list=coming(), selected=q.get('view')
 const section=['weekly','past','upcoming'].includes(selected)?selected:list.length?'upcoming':'weekly'
 const choices=[['upcoming','Upcoming'],['weekly','Fridays'],['past','Past events']]
 const menu=choices.map(([value,label])=>`<a href="#/events?view=${value}" ${value===section?'aria-current="page"':''}>${label}</a>`).join('')
 const noDates='<p class="lead">No special events are listed right now. Our Friday guide is still updated every week.</p>'
 let content
 if(section==='past')content='<h2>Watch parties</h2>'+past()+'<a class="btn" href="#/photos">Browse photos ↗</a>'
 else if(section==='weekly'){
  const friday=now()+((5-new Date(now()).getUTCDay()+7)%7)*24*H
  content=(list.length?'':noDates)+`<section class="weekly ${SERIES[0].color}"><p class="date">${fmt(friday,{weekday:'long',month:'long',day:'numeric'})}</p><h2>Friday Night Latin District</h2><p class="lead">Pick your first stop from our Downtown guide. Each venue sets its own lineup and entry rules.</p><div class="acts"><a class="btn hot" href="#/friday-night">Plan your Friday</a>${act(INSTAGRAM,'Check Instagram')}</div></section>`
 }else content=list.length?'<p class="fine">All times are local to Los Angeles.</p><div class="next">'+list.map((e,i)=>`
 <article class="event ${series(e.title).color}">${poster(e,!i)}<div>
 <p class="date">${when(e)}</p><h2>${esc(e.title)}</h2>
 <p>${esc([e.venue,e.address].filter(Boolean).join(', '))}</p>
 <p>${esc(e.note)}</p>
 <div class="acts">${eventLink(e,'btn hot')}${e.address?act('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([e.venue,e.address,'Los Angeles'].filter(Boolean).join(', ')),'Directions ↗','link'):''}</div>
 </div></article>`).join('')+'</div>':noDates+'<a class="btn hot" href="#/friday-night">Find a Friday stop</a>'
 return `<div class="page eventGuide"><h1>Events</h1><nav aria-label="Event categories">${menu}</nav>${content}</div>`
}
const about=()=>'<div class="page"><h1>About the district</h1><p class="lead">Downtown venues work together on a Friday guide and events to bring nightlife back to Downtown LA.</p><a href="#/story">Our story</a></div>'+fridayBand(false)+partner()
const field=(n,l,t,x='')=>'<label>'+l+'<input name="'+n+'" type="'+t+'" '+x+'><small class="bad" id="e-'+n+'"></small></label>'
const ROLES={venue:'Venue',promoter:'Promoter',brand:'Brand or sponsor',partner:'Partner',other:'Other'}
const role=q=>{const r=q.get('role')||'';return r&&!ROLES[r]&&/^invest/.test(r)?'partner':r}
const pitches={
 venue:['Join the Friday guide','Run a Downtown bar, club or rooftop? Tell us about a Friday you’re hosting. We can explore including your flyer in the weekly District Map.','Friday Night Latin District','story-4.webp','A full room at Las Perlas','Your venue, address, Friday dates, music and hours'],
 brand:['Sponsor a watch party','Picture a halftime giveaway at a party like Benito Bowl. Tell us who you want to reach and what you’d like fans to take home.','Benito Bowl','benito.webp','An overhead view of the plaza at Benito Bowl','Your brand, audience, timing and proposed support'],
 partner:['Bring a project Downtown','Have a space, a food concept or a community group? A match screening like Goal City could bring your neighbors and local vendors together.','Goal City','goalcity.webp','Fans watching a match at Goal City','What you can bring, what you need and when']
}
const exampleCard=k=>{
 const [title,copy,caption,img,alt]=pitches[k]
 return `<img src="img/${img}" alt="${alt}" width="640" height="480"><div><p class="kick">Example / ${caption}</p><h2>${title}</h2><p>${copy}</p><button class="btn hot" type="button" id="pitchStart">Discuss this idea ↓</button></div>`
}
function wirePartner(f){
 const roleField=f.elements.role, buttons=main.querySelectorAll('[data-pitch]')
 function choose(key){
  const active=Object.hasOwn(pitches,key)?key:'venue'
  for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.pitch===active)
  $('#exampleCard').innerHTML=exampleCard(active)
  f.elements.message.placeholder=active===key?pitches[active][5]:'Your idea, timing and how we can help'
  $('#pitchStart').onclick=()=>{
   roleField.value=active
   f.elements.message.placeholder=pitches[active][5]
   $('#e-role').textContent=''
   roleField.removeAttribute('aria-invalid')
   roleField.focus({preventScroll:true})
   f.scrollIntoView({block:'start'})
  }
 }
 for(const b of buttons)b.onclick=()=>choose(b.dataset.pitch)
 roleField.addEventListener('change',()=>choose(roleField.value))
 choose(roleField.value)
}
const contact=q=>`<div class="page collab"><p class="kick">Downtown Los Angeles</p><h1>Partner with us</h1>
 <p class="lead">Explore a few ways to work together, or <button type="button" class="link" id="directPitch">go straight to the form ↓</button></p>
 <div class="chips" role="group" aria-label="Partnership examples"><button data-pitch="venue">Venues</button><button data-pitch="brand">Sponsors</button><button data-pitch="partner">Community</button></div>
 <section id="exampleCard" aria-live="polite"></section>
 <a href="#/photos">See past events and venues ↗</a>
 <div class="slim"><h2>Tell us your idea</h2><p>Share any dates you have in mind.</p>
 `+'<form novalidate><label>I am a<select name="role" required><option value="">Choose one</option>'+Object.entries(ROLES).map(([k,v])=>'<option value="'+k+'"'+(role(q)===k?' selected':'')+'>'+v+'</option>').join('')+'</select><small class="bad" id="e-role"></small></label>'+field('name','Your name','text','required autocomplete="name" maxlength="100"')+field('email','Email','email','required autocomplete="email" maxlength="150"')+field('company','Company or venue (optional)','text','autocomplete="organization" maxlength="150"')+field('subject','Subject','text','required maxlength="150"')+'<label>Message<textarea name="message" rows="5" required maxlength="3000"></textarea><small class="bad" id="e-message"></small></label><label class="hide" aria-hidden="true">Leave this empty<input name="bot-field" tabindex="-1" autocomplete="off"></label><button class="btn hot">Send message</button><p class="state" role="status"></p></form></div></div>'
const plain=(h,p)=>()=>'<div class="page slim"><h1>'+h+'</h1><p class="lead">'+p+'</p><p class="acts"><a class="btn" href="#/">Go to the home page</a></p></div>'
const lost=plain('That page moved','The home page is a good place to start.')
const streetPhotos=[
 ['Downtown at night','The Downtown skyline at night'],
 ['The Association','A DJ under red lights at The Association'],
 ['Sixth Street','People walking on 6th Street at night'],
 ['Las Perlas','A full room at Las Perlas']
].map(([title,alt],i)=>({title,alt,src:'story-'+(i+1)+'.webp',group:'Nightlife',sub:'Friday Night Latin District',to:'story'}))
const collection=()=>[
 ...FLAG.filter(f=>f.img).map(f=>({src:f.img,title:f.name,alt:f.alt,sub:f.when,group:'Events',to:'events?view=past'})),
 ...streetPhotos,
 ...VENUES.flatMap(v=>{
  const x=INFO[v.name]
  return x.pic&&(!REAL||REAL.photos.includes(x.pic))?[{src:'venues/'+x.pic+'.webp',title:v.name,alt:v.name,sub:v.tag,group:'Venues',to:'venues/'+x.id}]:[]
 })
]
const frame=(p,i)=>`<button type="button" class="frame" aria-haspopup="dialog" data-frame="${i}"><img loading="lazy" decoding="async" src="img/${esc(p.src)}" alt="${esc(p.alt)}"><span><small>${esc(p.sub)}</small><strong>${esc(p.title)}</strong></span><b aria-hidden="true">↗</b></button>`
const gallery=()=>`<div class="page album"><p class="kick">Downtown Los Angeles / Photo archive</p><h1>District nights</h1><div class="chips" aria-label="Filter photos" role="group">${['All','Events','Nightlife','Venues'].map((v,i)=>`<button data-category="${v}" aria-pressed="${!i}">${v}</button>`).join('')}</div><div class="frames">${collection().map(frame).join('')}</div>${REAL?'':'<p class="fine">Preview only. Venue photos come from their websites and need permission before publication.</p>'}</div>`
const previewPhotos=()=>`<section class="big album"><div class="spread"><h2>District nights</h2><a href="#/photos">All photos ↗</a></div><div class="frames">${collection().slice(0,3).map(frame).join('')}</div></section>`
const guideTiles=()=>`<section class="paths" aria-label="Explore Downtown">${[['friday-night','This Friday','Find the weekly lineup'],['venues','Venue map','Browse by music or street'],['night','My night','Build a list of stops']].map(([url,label,detail],i)=>`<a href="#/${url}"><small>0${i} / DTLA</small><strong>${label} ↗</strong><span>${detail}</span></a>`).join('')}</section>`
function wirePhotos(){
 const photos=collection(),frames=[...main.querySelectorAll('[data-frame]')]
 if(!frames.length)return
 const cats=main.querySelectorAll('[data-category]')
 function selectCategory(b){
  for(const c of cats)c.setAttribute('aria-pressed',c===b)
  frames.forEach((f,i)=>f.hidden=b.dataset.category!=='All'&&photos[i].group!==b.dataset.category)
 }
 if(cats.length){
  const category=where()[1].get('category')
  selectCategory([...cats].find(b=>b.dataset.category===category)||cats[0])
  for(const b of cats)b.onclick=()=>{
   selectCategory(b)
   history.replaceState(null,'',b.dataset.category==='All'?'#/photos':'#/photos?category='+b.dataset.category)
  }
 }
 for(const f of frames)f.onclick=()=>{
  const pool=photos.filter((p,i)=>!frames[i]?.hidden)
  let index=pool.indexOf(photos[+f.dataset.frame])
  const d=document.createElement('dialog')
  d.className='viewer';d.setAttribute('aria-label','Photo viewer')
  d.innerHTML='<button class="dismiss" aria-label="Close photo">×</button><img><div><button aria-label="Previous photo">←</button><div aria-live="polite"><small></small><a></a></div><button aria-label="Next photo">→</button></div>'
  const [close,prev,next]=d.querySelectorAll('button'),img=d.querySelector('img'),a=d.querySelector('a')
  const paint=n=>{
   index=(index+n+pool.length)%pool.length
   const p=pool[index]
   img.src='img/'+p.src;img.alt=p.alt
   a.href='#/'+p.to;a.textContent=p.title+' ↗'
   d.querySelector('small').textContent=(index+1)+' / '+pool.length+' · '+p.sub
  }
  close.onclick=a.onclick=()=>d.close()
  d.onclose=()=>d.remove()
  prev.onclick=()=>paint(-1);next.onclick=()=>paint(1)
  d.onkeydown=e=>{if(e.key==='ArrowLeft')paint(-1);if(e.key==='ArrowRight')paint(1)}
  let touch
  img.ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null
  img.ontouchcancel=()=>touch=null
  img.ontouchend=e=>{
   if(!touch)return
   const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY
   touch=null
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))paint(dx<0?1:-1)
  }
  main.append(d);paint(0);d.showModal()
 }
}
const venuesById=new Map(VENUES.map(v=>[INFO[v.name].id,v]))
let removedStop=null
function stopDirections(i){
 const address=n=>{const v=venuesById.get(stops[n]);return v.name+' '+v.address}
 if(!i)return act('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address(i)),'Directions ↗','link')
 const params=new URLSearchParams({api:'1',origin:address(i-1),destination:address(i),travelmode:'walking'})
 return act('https://www.google.com/maps/dir/?'+params,'Walk from stop '+i+' ↗','link')
}
let stops=[]
try{stops=[...new Set(JSON.parse(sessionStorage.getItem('ld-stops')||'[]'))].filter(id=>venuesById.has(id))}catch{}
const saveStop=id=>`<button class="saveStop" data-stop="${esc(id)}" aria-label="My night · ${esc(venuesById.get(id).name)}" aria-pressed="${stops.includes(id)}">${stops.includes(id)?'✓ Saved':'+ My night'}</button>`
function night(){
 const head='<div class="page itinerary"><p class="kick">Your Downtown plan</p><h1>My night</h1>'+(removedStop?'<div class="undoStop"><span role="status">'+esc(venuesById.get(removedStop.id).name)+' removed</span><button id="undoStop">Undo</button></div>':'')
 if(!stops.length)return head+'<p class="lead">Pick a bar, club or rooftop on the venue map. Tap <b>+ My night</b> to save it here, then put your stops in order.</p><a class="btn hot" href="#/venues">Explore venues ↗</a></div>'+previewPhotos()
 return head+`<p class="lead">These are your picks for this tab. Check each venue’s Instagram for tonight’s hours and entry rules.</p>
 <ol>${stops.map((id,i)=>{
  const v=venuesById.get(id)
  return `<li><div><h3><a href="#/venues/${id}">${esc(v.name)}</a></h3><p>${esc(v.address)}</p><div class="stopLinks">${stopDirections(i)}${v.ig?act('https://www.instagram.com/'+v.ig+'/','Instagram ↗','link'):''}</div></div><div class="sort"><button data-shift="-1" aria-label="Move ${esc(v.name)} earlier" ${i===0?'disabled':''}>↑</button><button data-shift="1" aria-label="Move ${esc(v.name)} later" ${i===stops.length-1?'disabled':''}>↓</button><button data-remove="${id}" aria-label="Remove ${esc(v.name)}">Remove</button></div></li>`
 }).join('')}</ol><div class="acts"><a class="btn" href="#/venues">Add stops</a><button id="copyNight" class="btn hot">Copy plan</button></div><p role="status" id="copied"></p></div>`
}
function wireNight(){
 const sync=()=>{
  try{sessionStorage.setItem('ld-stops',JSON.stringify(stops))}catch{}
  $('#nightCount').setAttribute('aria-live','polite')
  $('#nightCount').textContent=stops.length?' ('+stops.length+')':''
 }
 sync()
 if(!$('.itinerary'))removedStop=null
 if($('#undoStop'))$('#undoStop').onclick=()=>{
  const {id,i}=removedStop
  removedStop=null
  stops.splice(i,0,id)
  show();main.querySelectorAll('.itinerary h3 a')[i].focus()
 }
 for(const b of main.querySelectorAll('[data-stop]'))b.onclick=()=>{
  const id=b.dataset.stop,add=!stops.includes(id)
  stops=add?[...stops,id]:stops.filter(x=>x!==id)
  b.setAttribute('aria-pressed',add);b.textContent=add?'✓ Saved':'+ My night';sync()
 }
 for(const [i,row] of [...main.querySelectorAll('.itinerary li')].entries()){
  for(const b of row.querySelectorAll('[data-shift]'))b.onclick=()=>{
   const j=i+Number(b.dataset.shift)
   if(!stops[j])return
   removedStop=null
   ;[stops[i],stops[j]]=[stops[j],stops[i]]
   show();main.querySelectorAll('.itinerary h3 a')[j].focus()
  }
  row.querySelector('[data-remove]').onclick=()=>{removedStop={id:stops[i],i};stops.splice(i,1);show();$("#undoStop").focus()}
 }
 if($('#copyNight'))$('#copyNight').onclick=async()=>{
  const text='Our night in Downtown LA\n'+stops.map((id,i)=>{const v=venuesById.get(id);return (i+1)+'. '+v.name+' — '+v.address+(v.ig?' @'+v.ig:'')}).join('\n')
  const msg=$('#copied')
  try{await navigator.clipboard.writeText(text);msg.textContent='Copied. Paste it in your group chat.'}
  catch{const t=document.createElement('textarea');t.value=text;t.readOnly=true;t.setAttribute('aria-label','Copy this plan');msg.replaceChildren(t);t.select()}
 }
}

const PAGES={photos:gallery,night,'':home,venues,'friday-night':friday,events,about,story,contact,...REAL?{}:{'submit-event':plain('Submit an event','This page is for the team. ')},calendar:events,watchfest:events,'bar-crawl':plain('Bar crawl','The next crawl is announced on Instagram.'),resources:about}
const NAMES={photos:'Photos',night:'My night','':'Downtown LA nightlife',venues:'Venues','friday-night':'Friday Night Latin District',events:'Special events',calendar:'Special events',watchfest:'Special events',about:'About',story:'Our story',resources:'About',contact:'Partner with us','submit-event':'Submit an event','bar-crawl':'Bar crawl'}
const where=()=>{const [p,q='']=location.hash.replace(/^#\/?/,'').split('?');return [p.replace(/\/$/,''),new URLSearchParams(q)]}
function show(move){
 const [full,q]=where(),[p,id]=full.split('/'),f=!id||p==='venues'?PAGES[p]||lost:lost,v=id&&p==='venues'&&VENUES.find(v=>INFO[v.name].id===id)
 main.innerHTML=f(q,id);document.title=(f===lost||(id&&!v)?'Not found':v?v.name:NAMES[p])+' | Latin District LA'
 for(const a of document.querySelectorAll('.bar nav a'))a.getAttribute('href')==='#/'+p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')
 if(move){scrollTo(0,0);main.focus({preventScroll:true})}
 wire()}
function wire(){
 if($('#again')&&$('#skipGuide'))$('#skipGuide').onclick=()=>$('#again').focus()
 wireFinder();wireNight();wirePhotos()
 for(const dot of main.querySelectorAll('.map .dot')){
  dot.onclick=()=>{location.hash='/venues/'+INFO[VENUES[dot.dataset.n].name].id}
  dot.onkeydown=e=>{if(e.key==='Enter')dot.onclick()}
 }
 const clip=$('#explainer video')
 if(clip){
  clip.onerror=()=>{clip.parentNode.hidden=true}
  fetch(clip.src,{method:'HEAD'}).then(r=>{
   if(r.ok&&!r.headers.get('content-type')?.includes('text/html')&&!clip.error)clip.parentNode.hidden=false
  }).catch(()=>{})
 }
 for(const b of main.querySelectorAll('[data-go]'))b.onclick=()=>{if(REAL){window.open(b.dataset.go,'_blank','noopener');return}$('#boxtext').innerHTML='On the real site this opens:<br><b>'+esc(b.dataset.go)+'</b><br>Nothing opens in this preview.';$('#box').showModal()}
 for(const b of main.querySelectorAll('[data-clip]'))b.onclick=()=>{const v=document.createElement('video');v.src='img/'+b.dataset.clip;v.controls=v.muted=v.playsInline=true;v.setAttribute('aria-label','Clip from the event, no sound');b.parentNode.replaceChildren(v);v.focus();v.play().catch(()=>{})}
 for(const l of main.querySelectorAll('.venues li'))for(const [ev,on] of [['pointerenter',1],['pointerleave',0],['focusin',1],['focusout',0]])l.addEventListener(ev,()=>main.querySelector('.dot[data-n="'+l.dataset.n+'"]')?.classList.toggle('on',!!on))
 const s=$('#pause');if(s)s.onclick=()=>{stopped=!stopped;roll();if(!stopped)playLoop()}
 roll()
 const r=$('#again');if(r)r.onclick=()=>{const y=scrollY;retried=true;show();scrollTo(0,y);main.focus({preventScroll:true})}
 const f=main.querySelector('form');if(f){
  wirePartner(f)
  $('#directPitch').onclick=()=>{f.elements.role.focus({preventScroll:true});f.scrollIntoView({block:'start'})}
  f.onsubmit=e=>{e.preventDefault();send(f)}
 }}
const NEED={role:'Choose one.',name:'Add your name.',email:'Add your email.',subject:'Add a subject.',message:'Write a message.'}
async function send(f){
 const st=f.querySelector('.state');let first
 for(const i of f.querySelectorAll('[required]')){const v=i.value.trim(),r=!v?NEED[i.name]:i.name==='email'&&!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(v)?'Check the email address.':'',m=$('#e-'+i.name);m.textContent=r;i.setAttribute('aria-invalid',!!r);i.setAttribute('aria-describedby',m.id);if(r)first=first||i}
 if(first){st.textContent='';first.focus();return}
 if(demo==='formfail'&&!failed){failed=true;st.className='state bad';st.textContent='That did not go through. Your answers are still here, so press the button again.';return}
if(REAL){
  const v=k=>f.elements[k]?.value.trim()||'',b=f.querySelector('button')
  if(b.disabled)return
  b.disabled=true;st.className='state';st.textContent='Sending…'
  try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'form-name':'contact',role:ROLES[v('role')]||'',name:v('name'),email:v('email'),company:v('company'),topic:v('subject'),message:v('message'),'bot-field':v('bot-field')}).toString(),signal:AbortSignal.timeout(20000)});if(!r.ok)throw 0}
  catch{b.disabled=false;st.className='state bad';st.textContent='That did not go through. Your answers are still here, so press the button again, or message @latindistrictla on Instagram.';return}
  if(!f.isConnected)return}
 main.innerHTML='<div class="page slim"><h1 tabindex="-1">Thank you</h1><p class="lead">We have your message.</p>'+(REAL?'':'<p class="date">Preview only. Nothing was sent.</p>')+'<p class="acts"><a class="btn" href="#/">Go to the home page</a></p></div>';main.querySelector('h1').focus()}
const state=()=>Math.floor(now()/(24*H))+'|'+coming().map(e=>e.title+kicker(e)).join();let seen='',timer
function fresh(){
 clearTimeout(timer);const s=state();if(s!==seen&&!$('#box')?.open){seen=s;if(['','events','calendar','watchfest'].includes(where()[0])){const y=scrollY;show();scrollTo(0,y)}}
 timer=setTimeout(fresh,6e4)}
addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()})
$('.skip').onclick=e=>{
 e.preventDefault()
 main.focus({preventScroll:true})
 main.scrollIntoView({block:'start'})
}
addEventListener('hashchange',()=>show(true))
if(!REAL){$('#demo').innerHTML=Object.entries(DEMOS).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')
$('#demo').onchange=e=>{demo=e.target.value;failed=retried=false;show();seen=state()}}
show();seen=state();fresh()
