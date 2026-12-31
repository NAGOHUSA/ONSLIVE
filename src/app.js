const API='https://ons-play.round-surf-f7de.workers.dev',CH='UCSkspmJPDddA9Hjt60BsWgg';
const $=id=>document.getElementById(id),qs=new URLSearchParams(location.search);
const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const NOW=()=>qs.get('now')?new Date(Date.parse(qs.get('now'))+(Date.now()-T0)):new Date(),T0=Date.now();
const etNow=()=>new Date(NOW().toLocaleString('en-US',{timeZone:'America/New_York'}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// shuffled deck, so lines don't repeat until all are used
const decks={};function deal(k,L){let d=decks[k];if(!d||!d.length){d=decks[k]=L.map((_,i)=>i);for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}}return L[d.pop()]}
let toastT;function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),5200)}
const whenSeen=(id,fn,m='500px')=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:m});o.observe($(id))};
const visible=id=>{const r=$(id).getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});

/* ---------- season: same hats and hours as the stream ---------- */
function samHat(d){const y=d.getFullYear(),m=d.getMonth()+1,dd=d.getDate(),md=`${String(m).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
  if(SAM_BDAY===md)return 'bday';if((m===12&&dd>25)||md==='01-01')return 'ny';if(m===2&&dd>=10&&dd<=14)return 'val';if(m===3&&dd>=14&&dd<=17)return 'pat';
  const a=y%19,b=Math.floor(y/100),c=y%100,e=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,f=(32+2*(b%4)+2*Math.floor(c/4)-e-c%4)%7,mm=Math.floor((a+11*e+22*f)/451);
  const east=new Date(y,Math.floor((e+f-7*mm+114)/31)-1,(e+f-7*mm+114)%31+1),dE=Math.round((east-new Date(y,m-1,dd))/864e5);if(dE>=0&&dE<=6)return 'easter';
  if(m===7&&dd<=4)return 'jul4';if(m===10&&dd>=20)return 'fall';
  if(m===11){const t=new Date(y,10,1),th=1+((4-t.getDay()+7)%7)+21,dT=dd-th;if(dT>=-3&&dT<=1)return 'thx'}return ''}
const hat=samHat(etNow()),xmas=(()=>{const d=etNow(),m=d.getMonth();return m===11&&d.getDate()<=25&&hat!=='bday'})();
const asleep=()=>{const d=etNow(),h=d.getHours()+d.getMinutes()/60;return !qs.get('awake')&&(h>=23.5||h<5)};
if(hat)document.body.classList.add('hat-'+hat);if(hat==='ny')$('nyLink').hidden=false;document.body.classList.toggle('xmas',xmas);
if($('quadParty')&&NOW()<Date.parse('2027-01-05T05:00:00Z'))$('quadParty').hidden=false;
const cam=document.querySelector('#camBtn svg');if(hat)cam.classList.add('hat-'+hat);cam.classList.toggle('xmas',xmas);cam.classList.toggle('sleep',asleep());
if(xmas){const C=['#ff5d5d','#ffd27f','#7fe3d0','#8ab8ff'],n=Math.ceil(innerWidth/46);for(let i=0;i<=n;i++){const b=el('i');const x=i/n;b.style.cssText=`left:${x*100}%;top:${5+14*Math.abs(Math.sin(x*n*Math.PI/6))}px;background:${C[i%4]};animation-delay:${i%5*.4}s`;$('garland').append(b)}}

/* ---------- stars behind the drive-in ---------- */
(()=>{const c=$('stars'),x=c.getContext('2d');let S=[],met=null,W,H,on=true;
 const size=()=>{const d=Math.min(2,devicePixelRatio||1),r=c.parentElement.getBoundingClientRect();W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
  const R=gameRng(77);S=Array.from({length:Math.min(340,W*H/3600)},()=>({x:R()*W,y:R()*H*.86,r:R()**3*1.5+.45,p:R()*7,s:.4+R()*1.3,c:R()>.86?'#ffe2b0':R()>.8?'#b8d2ff':'#fff'}));draw(0)};
 const draw=t=>{x.clearRect(0,0,W,H);for(const s of S){x.globalAlpha=(.55+.4*Math.sin(t/1000*s.s+s.p))*(1-.6*s.y/H);x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill()}
  if(met){const k=(t-met.t)/900;if(k>1)met=null;else{const mx=met.x+k*met.l,my=met.y+k*met.l*.42,g=x.createLinearGradient(mx,my,mx-120,my-50);g.addColorStop(0,'#fff');g.addColorStop(1,'transparent');x.globalAlpha=1-k;x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.moveTo(mx,my);x.lineTo(mx-120,my-50);x.stroke()}}x.globalAlpha=1};
 size();let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;size()}});
 new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(c);if(still)return;let last=0;
 const loop=t=>{if(on&&t-last>45){last=t;if(!met&&Math.random()<.004)met={t,x:Math.random()*W*.7,y:Math.random()*H*.3,l:240+Math.random()*200};draw(t)}requestAnimationFrame(loop)};requestAnimationFrame(loop)})();

/* ---------- what's on (src/stream/sched-data.js, the same schedule as the stream) ---------- */
function schedDraw(){const t=+NOW(),et=o=>new Date(o.at).toLocaleString('en-US',{timeZone:'America/New_York',weekday:'long',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).replace(':00','').replace(/, [^,]*$/,m=>/meteors: peak/.test(o.t)?', all night':m);
  $('sdH').textContent='On the stream today, '+new Date(t).toLocaleDateString('en-US',{timeZone:'America/New_York',weekday:'long',month:'long',day:'numeric'});
  $('sdL').replaceChildren(...schedDay(t).map(x=>{const li=el('li',x.on?'on':x.past?'past':''),d=el('div'),b=el('b',null,x.i+' '+x.t);if(x.on)b.append(el('i',null,'On now'));d.append(b,el('small',null,x.s));li.append(el('time',null,x.when),d);return li}));
  $('sdS').replaceChildren(...schedSoon(t,14).slice(0,5).map(x=>{const li=el('li');li.append(el('time',null,x.on?'On now':et(x)),el('b',null,x.i+' '+x.t),el('small',null,x.s));return li}));
  if(!$('sdS').children.length){const li=el('li');li.append(el('b',null,'☄️ Meteor Watch on clear nights'),el('small',null,'From dark until 5 AM Eastern'));$('sdS').append(li)}}
schedDraw();setInterval(schedDraw,60000);

/* ---------- Greg and Sam talk ---------- */
const CLEAN=l=>!/chat|scan the code|type |leaderboard|stream!|sneak off/i.test(l),ISMS=SAM_ISMS.filter(l=>xmas||!/Sam-ta|Santa|Christmas/.test(l)),JOKES=CAM_JOKES.filter(j=>xmas||!/Sam-ta|Santa|sleigh|Rudolph|nice list|Christmas/.test(j[1]));
function say(w,t){$('sayW').textContent=w==='s'?'Sam':'Greg';$('sayT').textContent=t;$('say').classList.toggle('s',w==='s')}
let talkT;const again=()=>{clearTimeout(talkT);talkT=setTimeout(idle,15000)};
function idle(){if(document.hidden||!visible('say')){again();return}
 if(asleep()&&Math.random()<.6)say(...deal('zz',CAM_SLEEP));
 else if(near('Samta')&&Math.random()<.15)say('s','I ride in the sleigh on Christmas Eve. The Sam-ta Tracker countdown is right below! 🛷');
 else if(Math.random()<.4)say('g',deal('f',CAM_FACTS));else if(Math.random()<.7)say(...deal('j',JOKES));else say('s',deal('i',ISMS));again()}
const near=()=>!$('samta').hidden;
$('greg').onclick=()=>{Math.random()<.5?say('g',deal('f',CAM_FACTS)):say(...deal('jg',JOKES.filter(j=>j[0]==='g')));again()};
let pets=+ls.g('ons_pets')||0;const PET=['Boop! Right on the nose. 👃','*happy wiggle* Do that again!','That\'s the spot. Behind the ear. Yes.','Is there a treat attached to that hand?','Woof! You\'re my favorite stargazer today.','Tail speed: maximum. 🐾'];
$('sam').onclick=()=>{pets++;ls.s('ons_pets',pets);$('sam').classList.remove('spin');if(pets%5===0&&!still){void $('sam').offsetWidth;$('sam').classList.add('spin');say('s',`Happy spin! That's ${pets} pets from you. 🌀`)}else say('s',deal('p',PET));again()};
again();

/* ---------- live player and chat ---------- */
let LIB={videos:[],shorts:[],streams:[]},liveId='';
const listen=f=>{const s=()=>{try{f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}','*')}catch(e){}};f.addEventListener('load',()=>{s();setTimeout(s,900);setTimeout(s,2500)})};listen($('liveF'));
addEventListener('message',e=>{if(!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;let d;try{d=JSON.parse(e.data)}catch(x){return}const i=d&&d.info;if(!i)return;
 if(e.source===$('liveF').contentWindow){if(i.videoData&&/^[\w-]{11}$/.test(i.videoData.video_id||''))liveId=i.videoData.video_id}
 else if(cur&&cur.L&&!cur.pic&&(i.playerState===0||i===0)&&!cur.done){cur.done=true;if(cur.auto)step(1)}});
$('chatB').onclick=()=>{const id=window.ONS_LIVE_ID||liveId||(LIB.streams[0]||{}).id;if(innerWidth<1080||!id){open('https://www.youtube.com/@OurNightSkyUs/live','_blank','noopener');return}
 const on=$('show').classList.toggle('chatting');$('chatB').textContent=on?'Close live chat':'Open live chat';$('chat').textContent='';
 if(on){const f=el('iframe');f.title='YouTube live chat';f.src=`https://www.youtube.com/live_chat?v=${id}&embed_domain=${location.hostname}&dark_theme=1`;$('chat').append(f)}};
if(innerWidth<1080)$('chatB').textContent='Join the live chat';

/* ---------- Sam-ta Tracker ---------- */
const ROUTE=[[178.4,"Fiji"],[174.8,"Auckland, New Zealand"],[166.7,"McMurdo Station, Antarctica"],[151.2,"Sydney, Australia"],[147.2,"Port Moresby, Papua New Guinea"],[144.8,"Guam"],[139.7,"Tokyo, Japan"],[127,"Seoul, South Korea"],[121,"Manila, Philippines"],[116.4,"Beijing, China"],[115.9,"Perth, Australia"],[106.8,"Jakarta, Indonesia"],[103.8,"Singapore"],[100.5,"Bangkok, Thailand"],[90.4,"Dhaka, Bangladesh"],[85.3,"Kathmandu, Nepal"],[77.2,"New Delhi, India"],[72.9,"Mumbai, India"],[67,"Karachi, Pakistan"],[55.3,"Dubai, UAE"],[47.5,"Antananarivo, Madagascar"],[44.8,"Tbilisi, Georgia"],[37.6,"Moscow, Russia"],[36.8,"Nairobi, Kenya"],[35.2,"Bethlehem"],[31.2,"Cairo, Egypt"],[30.5,"Kyiv, Ukraine"],[28,"Johannesburg, South Africa"],[23.7,"Athens, Greece"],[18.1,"Stockholm, Sweden"],[13.4,"Berlin, Germany"],[12.5,"Rome, Italy"],[3.4,"Lagos, Nigeria"],[2.35,"Paris, France"],[-0.13,"London, England"],[-0.2,"Accra, Ghana"],[-3.7,"Madrid, Spain"],[-6.3,"Dublin, Ireland"],[-17.4,"Dakar, Senegal"],[-21.9,"Reykjavik, Iceland"],[-43.2,"Rio de Janeiro, Brazil"],[-51.7,"Nuuk, Greenland"],[-58.4,"Buenos Aires, Argentina"],[-63.6,"Halifax, Canada"],[-66.1,"San Juan, Puerto Rico"],[-70.7,"Santiago, Chile"],[-71.1,"Boston, Massachusetts"],[-74,"New York City"],[-74.1,"Bogot\u00e1, Colombia"],[-75.2,"Philadelphia, Pennsylvania"],[-77,"Washington, D.C."],[-77.1,"Lima, Peru"],[-79.4,"Toronto, Canada"],[-80.2,"Miami, Florida"],[-80.8,"Charlotte, North Carolina"],[-83.05,"Detroit, Michigan"],[-83.7,"Middle Georgia, Greg and Sam's house"],[-86.8,"Nashville, Tennessee"],[-87.6,"Chicago, Illinois"],[-90.1,"New Orleans, Louisiana"],[-90.2,"St. Louis, Missouri"],[-93.3,"Minneapolis, Minnesota"],[-94.6,"Kansas City, Missouri"],[-96.8,"Dallas, Texas"],[-97.1,"Winnipeg, Canada"],[-99.1,"Mexico City, Mexico"],[-105,"Denver, Colorado"],[-106.6,"Albuquerque, New Mexico"],[-111.9,"Salt Lake City, Utah"],[-112.1,"Phoenix, Arizona"],[-114.1,"Calgary, Canada"],[-115.1,"Las Vegas, Nevada"],[-116.2,"Boise, Idaho"],[-118.2,"Los Angeles, California"],[-122.3,"Seattle, Washington"],[-122.4,"San Francisco, California"],[-123.1,"Vancouver, Canada"],[-149.9,"Anchorage, Alaska"],[-157.9,"Honolulu, Hawaii"],[-171.8,"Samoa"]];
(()=>{const y=etNow().getFullYear(),t0=Date.UTC(y,11,24,11),t1=Date.UTC(y,11,25,12);if(etNow().getMonth()!==11||NOW()>t1)return;$('samta').hidden=$('samtaF').hidden=false;
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Our Night Sky//Sam-ta Tracker//EN','BEGIN:VEVENT',`UID:samta-${y}@ournightsky.us`,`DTSTAMP:${y}1201T000000Z`,`DTSTART:${y}1224T110000Z`,`DTEND:${y}1225T050000Z`,"SUMMARY:Greg & Sam's Sam-ta Tracker LIVE",'DESCRIPTION:Follow Sam the puppy and the sleigh around the world: https://www.youtube.com/@OurNightSkyUs/live','URL:https://www.youtube.com/@OurNightSkyUs/live','BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Sam-ta Tracker takes off soon','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 $('cal').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);
 const tick=()=>{const n=NOW(),ms=t0-n;if(ms>0){const s=Math.floor(ms/1000);$('cD').textContent=Math.floor(s/86400);$('cH').textContent=Math.floor(s/3600)%24;$('cM').textContent=Math.floor(s/60)%60;$('cS').textContent=s%60}
  else if(n>t1)$('samta').hidden=$('samtaF').hidden=true;
  else{const h=n.getUTCHours()+n.getUTCMinutes()/60,lon=((((24-h)*15+180)%360)+360)%360-180;let i=ROUTE.findIndex(r=>r[0]<lon);if(i<0)i=ROUTE.length;const at=ROUTE[Math.max(0,i-1)],nx=ROUTE[i];
   $('count').hidden=true;$('stP').textContent=`Sam-ta is flying now! Last stop: ${at[1]}.${nx?` Next up: ${nx[1]}.`:''} Watch the sleigh on the live stream.`;$('cal').textContent='Watch the sleigh live';$('cal').removeAttribute('download');$('cal').href='#top'}};
 tick();setInterval(tick,1000)})();

/* ---------- play along: same rounds as the stream ---------- */
let voter=ls.g('ons_voter');if(!voter){voter=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);ls.s('ons_voter',voter)}
$('nm').value=ls.g('ons_name')||'';$('nmB').onclick=()=>{const n=$('nm').value.trim();ls.s('ons_name',n);toast(n?`Hi ${n}! Your name now goes with everything you tap.`:'Name cleared. You will show as a stargazer.')};$('nm').onkeydown=e=>{if(e.key==='Enter')$('nmB').click()};
const post=(p,b)=>fetch(API+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...b,name:$('nm').value.trim()})}).then(r=>r.json());
let round=null,skew=0,picked={},busy=false,retry=0;
function showRound(r){round=r;const t=Date.now()+skew,open=r.k!=='board'&&t<r.close,mine=picked[r.n];$('gO').textContent='';$('gK').textContent='';
 $('gT').textContent=r.k==='vote'?'You pick what\'s next':r.k==='trivia'?'Sky trivia':'Leaderboard break';
 $('gQ').textContent=r.k==='vote'?(open?'What should the stream show next?':'Votes are in. Watch the stream!'):r.k==='trivia'?r.q:'The top stargazers are on the stream right now. The next game starts in a few minutes.';
 (r.opts||[]).forEach((o,i)=>{const b=el('button',(mine===i||r.a===i)?'on':'',`${'ABC'[i]}.  ${o}`);b.disabled=!open||(r.k==='trivia'&&mine!=null);
  b.onclick=async()=>{const x=await post('/api/answer',{n:r.n,choice:i,voter}).catch(()=>({error:'net'}));if(x.ok){picked[r.n]=i;showRound(r);$('gK').textContent=r.k==='vote'?'Vote counted! You can change it until the round closes.':'Locked in! The answer shows when the round closes.'}else $('gK').textContent=x.error==='closed'?'This round just closed. A new one starts soon.':'Could not reach the stream. Try again.'};$('gO').append(b)});
 if(r.k==='trivia'&&r.a!=null)$('gK').textContent=(mine===r.a?'You got it! ':mine!=null?'Not this time. ':'')+r.fact}
setInterval(async()=>{if(document.hidden)return;const t=Date.now()+skew;if(round){const s=Math.max(0,Math.round(((t<round.close&&round.k!=='board'?round.close:round.end)-t)/1000));$('gC').textContent=`${t<round.close&&round.k!=='board'?'Closes':'Next game'} in ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
 if(!busy&&Date.now()>retry&&(!round||t>round.end||(round.k==='trivia'&&t>round.close&&round.a==null)||(round.k==='vote'&&t>round.close&&!round.shut))){busy=true;try{const r=await get(API+'/api/round');skew=r.now-Date.now();if(Date.now()+skew>r.close)r.shut=true;showRound(r)}catch(e){retry=Date.now()+15000;if(!round)$('gQ').textContent='The game is taking a nap. Trying again in a moment.'}busy=false}},1000);

const board=()=>get(API+'/api/samboard').then(d=>{if(!d.week||!d.week.length)return;$('board').textContent='';d.week.slice(0,6).forEach((x,i)=>{const li=el('li');li.append(el('span','',`${['🏆','🥈','🥉'][i]||i+1+'.'} ${x.name}`),el('b','',`${x.pts} ⭐`));$('board').append(li)})}).catch(()=>{});
let spotWait=0;async function spot(){if(Date.now()<spotWait)return;spotWait=Date.now()+5000;const B=$('spotB');B.disabled=true;let t;
 if(qs.get('sam')){t='Test mode: that one doesn\'t count.'}else try{const r=await post('/api/sam',{voter});if(r.hit){t=r.rank===1?'You got him FIRST! +'+5*(r.x||1)+' stars'+(r.x>1?' (sleigh, DOUBLE!)':'')+'. Watch for your name on the stream!':`You spotted Sam! You were number ${r.rank}. +${3*(r.x||1)} stars`;spotWait=Date.now()+30000;setTimeout(board,1500)}else{t=r.wait?'Too many guesses! Take a breather and watch for him.':'Not yet! Sam is hiding. Keep watching.';spotWait=Date.now()+(r.wait?60000:15000)}}catch(e){t='Could not reach the stream. Try again.'}
 $('spotK').textContent=t;toast(t);setTimeout(()=>B.disabled=false,Math.max(0,spotWait-Date.now()))}
$('spotB').onclick=spot;

/* Sam visits this page on the same clock as the stream (samAt in games-data.js) */
let seen=-1;const V=$('visit');function visit(a,left){seen=a.n;V.className='on '+a.act;V.style.setProperty('--d',left+'ms');say('s',asleep()?deal('n',SAM_NIGHT):'Catch me if you can! 🐾');again();setTimeout(()=>V.className='',left)}
V.onclick=()=>{V.className='';spot()};
if(qs.get('sam'))setTimeout(()=>visit({n:0,act:qs.get('sam')},26000),1500);
else setInterval(()=>{const t=Date.now()+skew,n=Math.floor((t-GAME_EPOCH)/SAM_SLOT);for(const k of[n,n-1]){const a=samAt(k);if(a&&a.n!==seen&&t>=a.start&&t<a.end-4000&&!document.hidden&&!$('dlg').open)visit(a,a.end-t)}},1000);

$('rep').querySelectorAll('button').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await post('/api/report',{k:b.dataset.k}).catch(()=>({}));$('repK').textContent=!r.ok?'Could not reach the stream. Try again in a moment.':b.dataset.k==='meteor'?'Wow! Counted. Keep watching!':b.dataset.k==='iss'?'Awesome! Wave at the crew!':'Thanks! Shared with everyone watching.';setTimeout(()=>b.disabled=false,r.ok?180000:4000)});

/* ---------- viewer map ---------- */
let here=null,land=null,pins=[],lastPin=0;const lab=l=>l.city+(l.region?', '+l.region:'');
const hello=get(API+'/api/hello').then(h=>{skew=h.round.now-Date.now();showRound(h.round);if(h.city){here=h;$('pinW').textContent='Looks like '+lab(h)}else{$('pinB').disabled=true;$('pinF').hidden=false}return h}).catch(()=>null);
$('pinC').onclick=()=>{$('pinF').hidden=false;$('cityI').focus()};
let ct;$('cityI').oninput=()=>{clearTimeout(ct);ct=setTimeout(async()=>{const q=$('cityI').value.trim();if(q.length<2)return;const r=await get('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name='+encodeURIComponent(q)).catch(()=>({}));$('cityR').textContent='';
 if(!(r.results||[]).length)$('cityR').append(el('p','','No match yet. Try just the city name.'));
 (r.results||[]).forEach(g=>{const l={city:g.name,region:g.country_code==='US'?(g.admin1||''):(g.country||''),cc:g.country_code||'',lat:g.latitude,lon:g.longitude,chosen:1},b=el('button','',lab(l));b.onclick=()=>{here=l;$('pinW').textContent=lab(l);$('pinF').hidden=true;$('pinB').disabled=false;tonight()};$('cityR').append(b)})},350)};
$('pinB').onclick=async()=>{$('pinB').disabled=true;const r=await post('/api/pin',here&&here.chosen?here:{}).catch(()=>({}));if(r.ok){$('pinB').textContent='You\'re on the map!';$('pinK').textContent=r.dup?'Your light is already glowing tonight.':'Your light is on here and on the stream.';setTimeout(feed,800)}else{$('pinB').disabled=false;$('pinK').textContent='That didn\'t work. Try again or change your city.'}};
function drawMap(){if(!window.d3)return;const cv=$('map'),c=cv.getContext('2d'),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);const pr=d3.geoNaturalEarth1().fitExtent([[6,6],[W-6,H-6]],{type:'Sphere'}),pa=d3.geoPath(pr,c);
 c.beginPath();pa({type:'Sphere'});c.fillStyle='#0a1430';c.fill();if(land){c.beginPath();pa(land);c.fillStyle='#2b4180';c.fill()}
 const t=Date.now()/500;pins.forEach((p,i)=>{const q=pr([p.lon,p.lat]);if(!q)return;const g=c.createRadialGradient(q[0],q[1],0,q[0],q[1],20);g.addColorStop(0,'rgba(255,210,127,.85)');g.addColorStop(1,'rgba(255,210,127,0)');c.globalAlpha=still?.9:.7+.3*Math.sin(t+i);c.fillStyle=g;c.beginPath();c.arc(q[0],q[1],20,0,7);c.fill();c.globalAlpha=1;c.fillStyle='#fff';c.beginPath();c.arc(q[0],q[1],4,0,7);c.fill()})}
// lights: phones (the last 24 h, /api/feed) plus the stream's own lights from live chat (the last 14 days, /api/spins), one per place, like the map on the stream
const pinKey=e=>(e.city+'|'+(e.region||'')).toLowerCase();let spinAt=0;
function addLight(e){if(e.lat==null||!e.city)return;const k=pinKey(e),i=pins.findIndex(p=>pinKey(p)===k);if(i<0)pins.push(e);else if(e.t>pins[i].t)pins[i]=e}
async function feed(){const [d,sp]=await Promise.all([get(`${API}/api/feed?since=${lastPin||Date.now()-864e5}&n=0&ss=${Date.now()}`).catch(()=>null),Date.now()-spinAt>5*6e4?get(`${API}/api/spins`).catch(()=>null):null]);
 if(d)d.ev.forEach(e=>{lastPin=Math.max(lastPin,e.t);if(e.k==='pin')addLight(e)});if(sp&&sp.list){spinAt=Date.now();sp.list.forEach(addLight)}
 pins.sort((x,y)=>x.t-y.t);if(pins.length&&$('pinW').dataset.n!=pins.length){$('pinW').dataset.n=pins.length;const last=pins[pins.length-1];$('mapC').querySelector('h3').textContent=`Who's watching with us: ${pins.length} place${pins.length>1?'s':''} lit up`;if(!$('pinK').textContent)$('pinK').textContent=`Newest light: ${lab(last)}`}drawMap()}
whenSeen('mapC',async()=>{board();setInterval(()=>{if(!document.hidden)board()},60000);try{await script('https://cdn.jsdelivr.net/npm/d3-array@3');await script('https://cdn.jsdelivr.net/npm/d3-geo@3');await script('https://cdn.jsdelivr.net/npm/topojson-client@3');const w=await get('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json');land=topojson.feature(w,w.objects.land)}catch(e){}
 feed();setInterval(()=>{if(!document.hidden&&visible('map'))feed()},20000);if(!still)setInterval(()=>{if(!document.hidden&&visible('map'))drawMap()},90)});

/* ---------- the player: Shorts and movies run one after another ---------- */
let cur=null;const D=$('dlg');
function showItem(){const it=cur.L[cur.i],P=$('pl');cur.done=false;$('box').textContent='';P.className='pl'+(cur.pic?' pic':cur.tall?' tall':'');$('pT').textContent=it.t;
 if(cur.pic){const m=el('img');m.src=it.src;m.alt=it.t;$('box').append(m);$('pY').hidden=true}
 else{const f=el('iframe');f.title=it.t;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';listen(f);f.src=`https://www.youtube.com/embed/${it.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;$('box').append(f);$('pY').hidden=false;$('pY').href=cur.tall?`https://www.youtube.com/shorts/${it.id}`:`https://www.youtube.com/watch?v=${it.id}`}
 $('pP').disabled=cur.i===0;$('pN').disabled=cur.i===cur.L.length-1}
function play(L,i,o={}){cur={L,i,...o};if(!cur.pic&&$('liveF').contentWindow)$('liveF').contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}','*');showItem();if(!D.open)D.showModal()}
function step(n){if(!cur)return;const j=cur.i+n;if(j<0||j>=cur.L.length)return;cur.i=j;showItem()}
$('pP').onclick=()=>step(-1);$('pN').onclick=()=>step(1);$('pX').onclick=()=>D.close();D.onclose=()=>{$('box').textContent='';cur=null};D.onclick=e=>{if(e.target===D)D.close()};D.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};

const dur=s=>s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const when=d=>{if(!d)return '';const n=Math.floor((Date.now()-Date.parse(d+'T12:00:00Z'))/864e5);return n<1?'Today':n<2?'Yesterday':n<14?`${n} days ago`:new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
function tile(x,tall,fn){const b=el('button','tile'),h=el('div','th'),m=el('img');m.loading='lazy';m.alt='';m.src=tall?`https://i.ytimg.com/vi/${x.id}/oardefault.jpg`:`https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`;if(tall)m.onerror=()=>{m.onerror=null;m.src=`https://i.ytimg.com/vi/${x.id}/hqdefault.jpg`};h.append(m);if(x.s)h.append(el('em','',dur(x.s)));b.append(h,el('div','n',x.t));
 const i=[when(x.d),x.v?`${x.v>=10000?Math.round(x.v/1000)+'K':x.v.toLocaleString()} views`:''].filter(Boolean).join(', ');if(i)b.append(el('div','m',i));b.onclick=fn;return b}
const CATS=[['all','All'],['guide','Sky guides'],['sky','Caught on camera'],['faith','Devotionals and podcast'],['backyard','Backyard wonders'],['live','Past live streams']];let cat='all',shown=0,list=[];
function page(){const n=list.slice(shown,shown+12);n.forEach((x,k)=>{const i=shown+k;$('grid').append(tile(x,false,()=>play(list,i,{auto:true})))});shown+=n.length;$('more').hidden=shown>=list.length}
function filter(){const q=$('find').value.trim().toLowerCase();list=(cat==='live'?LIB.streams.slice(LIB.streams[0]&&LIB.streams[0].s?0:1):LIB.videos.filter(x=>cat==='all'||x.k===cat)).filter(x=>!q||x.t.toLowerCase().includes(q));shown=0;$('grid').textContent='';page();if(!list.length)$('grid').append(el('p','lead','Sam sniffed everywhere and found nothing. Try another word.'))}
CATS.forEach(([k,n])=>{const b=el('button','',n);b.setAttribute('aria-pressed',k===cat);b.onclick=()=>{cat=k;[...$('chips').children].forEach(c=>c.setAttribute('aria-pressed',c===b));filter()};$('chips').append(b)});
$('more').onclick=page;$('find').oninput=filter;
function shelf(){const S=LIB.shorts;$('shelf').textContent='';let n=0;const add=()=>{S.slice(n,n+18).forEach((x,k)=>{const i=n+k;$('shelf').append(tile(x,true,()=>play(S,i,{tall:true,auto:true})))});n=Math.min(S.length,n+18)};add();$('shelf').onscroll=()=>{const e=$('shelf');if(n<S.length&&e.scrollLeft+e.clientWidth>e.scrollWidth-900)add()}}
$('shuf').onclick=()=>{const S=LIB.shorts;if(!S.length)return;play(S,Math.floor(Math.random()*S.length),{tall:true,auto:true})};
function useLib(d){if(!d||!d.shorts)return;LIB=d;shelf();filter();$('movL').textContent=`All ${d.videos.length} videos from the channel, plus the past live streams.`}
// the copy shipped with the page first, then the newest one from GitHub (refreshed every 30 minutes)
get('data/videos.json').then(d=>{useLib(d);return get('https://raw.githubusercontent.com/NAGOHUSA/ONSLIVE/main/data/videos.json').then(n=>{if(n.updated>d.updated)useLib(n)})}).catch(()=>{if(!LIB.shorts.length)$('shelf').append(el('p','lead','The projector is warming up. Reload the page, or watch on YouTube.'))});

/* ---------- tonight, Sam's sky report ---------- */
const DIR=a=>['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(a/45)%8];
const SHOWERS=[['Quadrantids','01-03'],['Lyrids','04-22'],['Eta Aquariids','05-06'],['Perseids','08-12'],['Orionids','10-21'],['Leonids','11-17'],['Geminids','12-13'],['Ursids','12-22']];
function fact(k,v){const d=el('div');d.append(el('dt','',k),el('dd','',v));$('facts').append(d)}
function moonArt(ph){const k=(1-Math.cos(ph*Math.PI/180))/2,w=ph<180,rx=44*Math.abs(2*k-1),s=w?1:0,b=k>.5?s:1-s;$('moon').innerHTML=`<circle r="44" fill="#26345f"/><path d="M0 -44 A44 44 0 0 ${s} 0 44 A${rx} 44 0 0 ${b} 0 -44Z" fill="#f5efdc"/><g fill="#d9d0b6" opacity=".55" style="mix-blend-mode:multiply"><circle cx="-14" cy="-12" r="9"/><circle cx="12" cy="-18" r="6"/><circle cx="16" cy="10" r="10"/><circle cx="-8" cy="18" r="6"/></g>`;return k}
const PHASE=p=>p<8||p>352?'New Moon':p<82?'Waxing crescent':p<98?'First quarter':p<172?'Waxing gibbous':p<188?'Full Moon':p<262?'Waning gibbous':p<278?'Last quarter':'Waning crescent';
let nightN=0;async function tonight(){const run=++nightN,loc=here&&here.lat!=null?here:{lat:32.5,lon:-83.7,city:'Middle Georgia',cc:'US'},us=loc.cc==='US',F=[];
 const [A,w,kp]=await Promise.all([(window.Astronomy?Promise.resolve():script('https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js')).then(()=>window.Astronomy).catch(()=>null),
  get(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&hourly=cloud_cover,temperature_2m&daily=sunset&timezone=auto&timeformat=unixtime&forecast_days=2&past_days=1${us?'&temperature_unit=fahrenheit':''}`).catch(()=>null),
  get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json').then(k=>{const l=k[k.length-1];return parseFloat(Array.isArray(l)?l[1]:l.Kp)}).catch(()=>null)]);
 if(run!==nightN)return;const n=Date.now(),day=w?w.daily.sunset.map(x=>x*1000):[];
 let set=day.find(x=>n<x+11*36e5)||null,cl=null,tp=null;if(w&&set){const a=Math.max(n-36e5,set+36e5),b=Math.max(a+3*36e5,set+5*36e5),H=w.hourly.time.map((t,i)=>[t*1000,w.hourly.cloud_cover[i],w.hourly.temperature_2m[i]]).filter(x=>x[0]>=a&&x[0]<=b&&x[1]!=null);if(H.length){cl=Math.round(H.reduce((s,x)=>s+x[1],0)/H.length);tp=Math.round(H.reduce((s,x)=>s+x[2],0)/H.length)}}
 const clock=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:w?w.timezone:undefined});
 if(cl!=null){F.push(['Clouds tonight',`${cl}% over ${loc.city}`],['Bring a jacket?',`About ${tp}°${us?'F':'C'} while you're out`])}
 if(set)F.push(['Sunset',clock(set)]);
 if(A){const O=new A.Observer(loc.lat,loc.lon,0),at=new Date(Math.max(n,(set||n)+5400e3)),ph=A.MoonPhase(at),k=moonArt(ph);F.push(['The Moon',`${PHASE(ph)}, ${Math.round(k*100)}% lit`]);
  const fm=A.SearchMoonPhase(180,new Date(n-432e5),35);if(fm)F.push(['Next full Moon',fm.date.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',timeZone:w?w.timezone:undefined})]);
  const P=['Venus','Jupiter','Saturn','Mars'].map(b=>{const e=A.Equator(b,at,O,true,true),h=A.Horizon(at,O,e.ra,e.dec,'normal');return[b,h.altitude,h.azimuth]}).filter(x=>x[1]>8);
  F.push([`Planets at ${clock(at)}`,P.length?P.map(x=>`${x[0]} in the ${DIR(x[2])}`).join(', '):'None up yet. Try before sunrise.'])}
 const y=new Date().getFullYear(),sh=SHOWERS.flatMap(([a,d])=>[y,y+1].map(z=>[a,Date.parse(`${z}-${d}T23:59:00-05:00`)])).filter(x=>x[1]>n).sort((a,b)=>a[1]-b[1])[0];
 F.push(['Next meteor shower',`${sh[0]}, peaking around ${new Date(sh[1]).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'})}`]);
 if(kp!=null&&isFinite(kp))F.push(['Northern lights',kp>=7?`Big storm (Kp ${kp.toFixed(0)})! Look north.`:kp>=5?`Storm (Kp ${kp.toFixed(0)}). Northern states, look up.`:`Quiet (Kp ${kp.toFixed(0)}). Far north only.`]);
 $('facts').textContent='';F.forEach(f=>fact(...f));
 const s=cl==null?3:cl<=15?5:cl<=35?4:cl<=60?3:cl<=85?2:1,T=[['Couch night','Clouds everywhere. Good news: the stream has all the stars, and the couch has me on it.'],['Mostly clouds','You might catch a gap. I\'ll guard the snacks while you check.'],['Worth a peek','Some clouds, some stars. Step out for five minutes and look up.'],['Good night for stars','Mostly clear! Grab a blanket. I call the warm spot.'],['Go outside!','Clear skies! This is not a drill. Leash, blanket, telescope, go go go!']];
 $('vT').textContent=cl==null?'Tonight':T[s-1][0];$('vP').textContent=cl==null?'I couldn\'t smell the clouds tonight. Stick your head out and check for me?':`Sam says: ${T[s-1][1]}`;$('paws').innerHTML=cl==null?'':'🦴'.repeat(s)+'<i>'+'🦴'.repeat(5-s)+'</i>'}
whenSeen('tonight',()=>hello.then(tonight));

/* ---------- photos, with Sam's nightly Telescope Pick (same pick as the stream) ---------- */
whenSeen('photos',async()=>{const B='https://cdn.jsdelivr.net/gh/NAGOHUSA/OurNightSky_IMAGES@live-stream/';let L;try{L=await get(B+'gallery/seestar.json')}catch(e){$('photos').hidden=true;return}
 const S=L.filter(x=>x.by==='seestar'),d=new Date(Date.now()-17*36e5),k=d.getUTCFullYear()*400+d.getUTCMonth()*32+d.getUTCDate(),pick=S[(k*2654435761>>>0)%S.length];
 const R=gameRng(k),rest=L.filter(x=>x!==pick).map(x=>[R(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),all=[pick,...rest].map(x=>({...x,src:B+x.file,t:x.title+(x.frames?`. ${x.frames} frames of ${x.exp} seconds, ${x.date}`:'')}));
 all.forEach((x,i)=>{const b=el('button','tile'+(i?'':' pick')),h=el('div','th'),m=el('img');m.loading='lazy';m.alt=x.title;m.src=x.src;h.append(m);b.append(h,el('div','n',x.title));if(!i)b.append(el('div','m',"Sam's Telescope Pick tonight"));b.onclick=()=>play(all,i,{pic:true});$('strip').append(b)})});

/* ---------- verse and the cam bubble ---------- */
const VERSES=[['The heavens declare the glory of God, and the sky above proclaims his handiwork.','Psalm 19:1'],['He determines the number of the stars; he gives to all of them their names.','Psalm 147:4'],['Lift up your eyes on high and see: who created these?','Isaiah 40:26'],['He made the moon to mark the seasons; the sun knows its time for setting.','Psalm 104:19'],['Can you bind the chains of the Pleiades or loose the cords of Orion?','Job 38:31']];
{const v=xmas&&etNow().getDate()>=18&&etNow().getMonth()===11?['For unto you is born this day in the city of David a Savior, who is Christ the Lord.','Luke 2:11']:VERSES[Math.floor(Date.now()/864e5)%VERSES.length];$('verse').append('“'+v[0]+'”',el('cite','',v[1]))}
const ACTS=[['coffee','☕ Cocoa'],['bone','🦴 Treat'],['scope','🔭 Telescope'],['shades','😎 Shades'],['map','🗺️ Star map'],['spin','🌀 Spin'],['meteor','☄️ Meteor'],['boop','👃 Boop'],['love','💕 Love']];let camT;
function act(k){cam.classList.remove('sleep',...ACTS.map(a=>a[0]),'wave');void cam.getBoundingClientRect();cam.classList.add(k);const g=CAM_GAGS.filter(x=>x[0]===k),l=g.length?deal('g'+k,g):null;$('camK').textContent=l?`${l[1]==='s'?'Sam':'Greg'}: ${l[2].replace(/ Say hi in chat and t/,' T')}`:'';clearTimeout(camT);camT=setTimeout(()=>{cam.classList.remove(k);cam.classList.toggle('sleep',asleep())},5200)}
ACTS.forEach(([k,n])=>{const b=el('button','',n);b.onclick=()=>act(k);$('props').append(b)});$('camBtn').onclick=()=>act(deal('cam',ACTS)[0]);

// The app section always shows the iPhone app. Its Android button waits for data/apps.json: the "Check for the Android app" Action switches it on once Google Play shows the app.
function appsOn(d){if(!d||d.android!==true)return;$('andBtn').hidden=false;$('andBtn').href='https://play.google.com/store/apps/details?id=com.nagohcreative.ournightsky';$('appNew').textContent='New · free on iPhone and Android';const l=$('appLink');if(l){l.href='app/';l.removeAttribute('target');l.innerHTML='Play-along app<span>Catch Sam, vote and play trivia. Free on iPhone and Android</span>'}}
get('https://raw.githubusercontent.com/NAGOHUSA/ONSLIVE/main/data/apps.json?t='+Math.floor(Date.now()/3e5)).then(appsOn).catch(()=>get('data/apps.json').then(appsOn).catch(()=>{}));
if(qs.has('appson'))appsOn({android:true});

/* ---------- the comet hunt: one live line; the text on the page stays when the numbers can't load ---------- */
whenSeen('hunt',()=>get('https://comets.ournightsky.us/data/public/stream.json').then(s=>{const c=s.comets,n=c&&c.leads?c.leads.length:0;if(c&&c.checked)$('huntN').textContent=`${c.checked.toLocaleString('en-US')} comet detections sorted this month. ${n?`${n} possible ${n===1?'comet needs':'comets need'} a closer look right now.`:'Nothing new to check right now, and the search keeps going.'}`}).catch(()=>{}));
// Greg & Sam Explain: the newest lesson on the home page (same list as /lessons/; the plain card stays if it cannot load)
fetch('https://raw.githubusercontent.com/NAGOHUSA/OurNightSky_IMAGES/live-stream/lessons/feed.json').then(r=>r.json()).then(j=>{const n=new URLSearchParams(location.search).get('now'),x=(j.lessons||[]).find(l=>l.yt&&l.at<=(n?Date.parse(n):Date.now()));if(!x)return;const g=i=>document.getElementById(i);g('lsnI').src=`https://i.ytimg.com/vi/${x.yt}/hq720.jpg`;g('lsnP').hidden=false;g('lsnK').textContent='Greg & Sam Explain · new every morning';g('lsnT').textContent=x.title;g('lsnA').textContent=x.about}).catch(()=>{});
