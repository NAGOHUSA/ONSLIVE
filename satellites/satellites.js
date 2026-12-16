// Live satellite tracker. Orbit data (TLE sets) come from data/sats.json, refreshed twice a day by a GitHub Action; every position is worked out here.
'use strict';
const $=id=>document.getElementById(id),rad=Math.PI/180,DAY=864e5,ISS=25544;
const SATS=[
 {id:ISS,key:'iss',n:'Space station',c:'#ffd27f',see:1,f:'The International Space Station. People have lived and worked here, without a break, since November 2000.'},
 {id:48274,key:'tiangong',n:'Tiangong',c:'#ff8f8f',see:1,f:"China's space station. Its first piece launched in April 2021."},
 {id:20580,key:'hubble',n:'Hubble',c:'#c8a6ff',see:1,f:'The famous space telescope, launched by space shuttle Discovery in April 1990.'},
 {id:49260,key:'landsat',n:'Landsat 9',c:'#8fe08a',f:'Photographs farms, forests, cities and coasts for NASA and the U.S. Geological Survey. Launched in 2021.'},
 {id:43013,key:'noaa20',n:'NOAA-20',c:'#7fc4ff',f:'A weather satellite that crosses near both poles about 14 times a day. Launched in 2017.'},
 {id:54754,key:'swot',n:'SWOT',c:'#5fe3d8',f:'Measures the height of water in oceans, lakes and rivers. Built by NASA and the French space agency. Launched in 2022.'},
 {id:58928,key:'pace',n:'PACE',c:'#ff9fd6',f:'A NASA mission that studies tiny ocean life, clouds and haze by their colors. Launched in 2024.'},
 {id:60133,key:'goes19',n:'GOES-19',c:'#ffffff',f:'Watches storms over the Americas. It circles once a day, just as fast as Earth turns, so it seems to hover over one spot.'}];
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const T0=new Date(new URLSearchParams(location.search).get('now')||NaN),shift=isNaN(T0)?0:T0-Date.now(),now=()=>new Date(Date.now()+shift);   // ?now=2026-12-20T23:00:00Z for testing
let sel=SATS.find(s=>s.key===new URLSearchParams(location.search).get('sat'))||SATS[0],mode='globe',follow=true,rot=[0,0],land=null,town=store.get('ons_town'),passSat=SATS[0],passes=[],pick=0;

// --- orbits ---
const epoch=l=>Date.UTC(2000+ +l[0].slice(18,20),0,1)+(+l[0].slice(20,32)-1)*DAY;
const fresh=l=>{const a=now()-epoch(l);return a>-DAY&&a<14*DAY};   // no forecasts for later days, nothing older than two weeks
function use(id,l){const s=SATS.find(x=>x.id===+id);if(!s||!l||+l[0].slice(2,7)!==s.id||!fresh(l)||(s.ep&&s.ep>=epoch(l)))return;try{const r=satellite.twoline2satrec(l[0],l[1]);if(!r.error){s.rec=r;s.ep=epoch(l)}}catch(e){}}
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
const all=d=>Object.entries(d.sats).forEach(([k,l])=>use(k,l));
function pos(s,d){if(!s.rec)return null;const pv=satellite.propagate(s.rec,d);if(!pv||!pv.position||!isFinite(pv.position.x))return null;const g=satellite.eciToGeodetic(pv.position,satellite.gstime(d)),v=pv.velocity;
  return {lon:satellite.degreesLong(g.longitude),lat:satellite.degreesLat(g.latitude),km:g.height,v:Math.hypot(v.x,v.y,v.z),p:pv.position}}
// the Sun, good to about a hundredth of a degree (Astronomical Almanac's short formula)
function sun(d){const n=d/DAY+2440587.5-2451545,L=280.46+.9856474*n,g=(357.528+.9856003*n)*rad,la=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=23.439*rad,u=[Math.cos(la),Math.cos(e)*Math.sin(la),Math.sin(e)*Math.sin(la)];
  return {u,lon:((Math.atan2(u[1],u[0])-satellite.gstime(d))/rad%360+540)%360-180,lat:Math.asin(u[2])/rad}}
const sunlit=(p,u)=>{const a=p.x*u[0]+p.y*u[1]+p.z*u[2];return a>0||Math.hypot(p.x-a*u[0],p.y-a*u[1],p.z-a*u[2])>6378};
function look(s,d,t){const pv=satellite.propagate(s.rec,d);if(!pv||!pv.position)return null;const a=satellite.ecfToLookAngles({longitude:t.lon*rad,latitude:t.lat*rad,height:.1},satellite.eciToEcf(pv.position,satellite.gstime(d)));return {el:a.elevation/rad,az:(a.azimuth/rad+360)%360,p:pv.position}}
const sunAlt=(d,t)=>{const s=sun(d);return Math.asin(Math.sin(s.lat*rad)*Math.sin(t.lat*rad)+Math.cos(s.lat*rad)*Math.cos(t.lat*rad)*Math.cos((s.lon-t.lon)*rad))/rad};
function over(lon,lat){const inR=r=>{let c=false;for(let i=0,k=r.length-1;i<r.length;k=i++){const a=r[i],b=r[k];if((a[1]>lat)!==(b[1]>lat)&&lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])c=!c}return c},P=window.ONS_PLACES;
  if(P)for(const k of['land','sea'])for(const[n,g]of P[k])if(g.some(p=>inR(p[0])&&!p.slice(1).some(inR)))return n;
  return lat<-60?'the Southern Ocean':lat>70?'the Arctic Ocean':lon>-70&&lon<-15?`the ${lat<0?'South':'North'} Atlantic Ocean`:lon>165||lon<-130?`the ${lat<0?'South':'North'} Pacific Ocean`:'the ocean'}
const DIR=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'],dir=a=>DIR[Math.round(a/22.5)%16],dirL=a=>['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(a/45)%8];
const mi=km=>Math.round(km*.621371).toLocaleString('en-US');

// --- picture ---
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,pr=null,dots=[];
function size(){const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*q;cv.height=H*q;cx.setTransform(q,0,0,q,0,0);draw()}
function track(s,d,a,b,n){const L=[];for(let i=0;i<=n;i++){const o=pos(s,new Date(+d+(a+(b-a)*i/n)*6e4));if(o)L.push([o.lon,o.lat])}return {type:'LineString',coordinates:L}}
function station(x,y,k){cx.save();cx.translate(x,y);cx.rotate(-.35);cx.scale(k,k);cx.fillStyle='#eef3fb';cx.fillRect(-30,-1.6,60,3.2);cx.fillRect(-4,-11,8,22);cx.fillRect(-10,-3.5,20,7);cx.fillStyle='#ffb347';for(const X of[-30,-21,15,24]){cx.fillRect(X,-17,6.5,14);cx.fillRect(X,3,6.5,14)}cx.restore()}
function draw(){if(!W||!window.d3)return;const d=now(),s=sun(d),me=pos(sel,d),globe=mode==='globe';if(globe&&follow&&me)rot=[-me.lon,-me.lat*.75];
  cx.clearRect(0,0,W,H);const R=Math.min(W,H-40)*.43;
  if(globe){pr=d3.geoOrthographic().rotate(rot).translate([W/2,H/2+10]).scale(R).clipAngle(90);for(let i=0;i<120;i++){cx.fillStyle=`rgba(220,232,255,${.2+(i*37%60)/100})`;cx.fillRect((i*197.3)%W,(i*131.7+i*i*.7)%H,1.5,1.5)}
    const g=cx.createRadialGradient(W/2,H/2+10,R*.96,W/2,H/2+10,R*1.12);g.addColorStop(0,'rgba(110,180,255,.5)');g.addColorStop(1,'rgba(110,180,255,0)');cx.fillStyle=g;cx.beginPath();cx.arc(W/2,H/2+10,R*1.12,0,7);cx.fill()}
  else pr=d3.geoNaturalEarth1().fitExtent([[8,70],[W-8,H-36]],{type:'Sphere'});
  const pa=d3.geoPath(pr,cx),path=(o,f,st,w)=>{cx.beginPath();pa(o);if(f){cx.fillStyle=f;cx.fill()}if(st){cx.strokeStyle=st;cx.lineWidth=w||1;cx.stroke()}};
  path({type:'Sphere'},'#14386e');if(land)path(land,'#4f8f6a','rgba(220,245,230,.5)');path(d3.geoGraticule10(),null,'rgba(200,220,255,.08)');
  for(const[r,a]of[[90,.24],[84,.2],[78,.16]])path(d3.geoCircle().center([s.lon+180,-s.lat]).radius(r)(),`rgba(2,5,18,${a})`);path({type:'Sphere'},null,'rgba(159,195,255,.4)',1.5);
  if(me){const per=2*Math.PI/sel.rec.no,far=per>600;
    if(!far){path(d3.geoCircle().center([me.lon,me.lat]).radius(Math.acos(6371/(6371+me.km))/rad)(),'rgba(255,255,255,.07)','rgba(255,255,255,.35)');path(track(sel,d,-per/2,0,60),null,sel.c,3);cx.setLineDash([3,7]);path(track(sel,d,0,per/2,60),null,'rgba(255,255,255,.8)',2);cx.setLineDash([])}}
  let home=null;if(town){const q=home=vis([town.lon,town.lat]);if(q){cx.fillStyle='#e5484d';cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(q[0],q[1],5,0,7);cx.fill();cx.stroke()}}
  dots=[];const P=SATS.map(x=>({x,o:pos(x,d)})).filter(e=>e.o).sort((a,b)=>(a.x===sel)-(b.x===sel));
  for(const{x,o}of P){const q=vis([o.lon,o.lat]);if(!q)continue;dots.push([x,q]);if(x.id===ISS)station(q[0],q[1],x===sel?1:.7);else{cx.beginPath();cx.arc(q[0],q[1],x===sel?9:6.5,0,7);cx.fillStyle=x.c;cx.fill();cx.lineWidth=2;cx.strokeStyle='#050a18';cx.stroke()}}
  boxes=dots.map(([x,q])=>x.id===ISS?[q[0]-20,q[1]-14,40,28]:[q[0]-8,q[1]-8,16,16]);if(home)boxes.push([home[0]-7,home[1]-7,14,14]);
  [...dots].reverse().forEach(([x,q],i)=>{if(!i&&x!==sel&&home){tag(town.name,home,'#fff');}if(x===sel||W>560)tag(x.n,q,x.c,x===sel);if(x===sel&&home)tag(town.name,home,'#fff')})}
const vis=ll=>mode==='globe'&&d3.geoDistance(ll,[-rot[0],-rot[1]])>Math.PI/2?null:pr(ll);
let boxes=[];
// labels try right, left, above, below; a label with no free spot is left out, except the chosen satellite's
function tag(t,q,c,big){cx.font=`${big?800:600} ${big?17:14}px Outfit,sans-serif`;const w=cx.measureText(t).width+12,g=big?26:14,o=[[q[0]+g,q[1]-13],[q[0]-g-w,q[1]-13],[q[0]-w/2,q[1]-g-26],[q[0]-w/2,q[1]+g]].filter(b=>b[0]>4&&b[0]+w<W-4&&b[1]>64&&b[1]+26<H-32);
  const b=o.find(b=>!boxes.some(h=>b[0]<h[0]+h[2]&&b[0]+w>h[0]&&b[1]<h[1]+h[3]&&b[1]+26>h[1]))||(big?o[0]:null);if(!b)return;boxes.push([b[0],b[1],w,26]);cx.fillStyle='rgba(4,8,20,.75)';cx.fillRect(b[0],b[1],w,26);cx.fillStyle=c;cx.fillText(t,b[0]+6,b[1]+18)}
let dn=null,raf=0;const again=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
cv.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,r:[...rot],m:false};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dn||mode!=='globe')return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(!dn.m&&Math.hypot(dx,dy)<6)return;dn.m=true;follow=false;$('bF').hidden=false;cv.classList.add('drag');rot=[dn.r[0]+dx*.35,Math.max(-80,Math.min(80,dn.r[1]-dy*.35))];again()};
cv.onpointercancel=()=>{dn=null;cv.classList.remove('drag')};
cv.onpointerup=e=>{const m=dn&&dn.m;dn=null;cv.classList.remove('drag');if(m)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,h=dots.map(([s,q])=>[s,Math.hypot(q[0]-x,q[1]-y)]).sort((a,b)=>a[1]-b[1])[0];if(h&&h[1]<32)choose(h[0])};
function setMode(m){mode=m;for(const[b,k]of[['bG','globe'],['bM','map']]){$(b).classList.toggle('on',m===k);$(b).setAttribute('aria-pressed',m===k)}$('bF').hidden=m!=='globe'||follow;$('hint').textContent=m==='globe'?'Drag to spin the Earth. Tap a satellite to follow it.':'The dark part is night. Tap a satellite to pick it.';draw()}
$('bG').onclick=()=>setMode('globe');$('bM').onclick=()=>setMode('map');$('bF').onclick=()=>{follow=true;$('bF').hidden=true;draw()};

// --- details ---
function choose(s){sel=s;follow=true;$('bF').hidden=true;chips();panel();draw()}
function chips(){const c=$('chips');c.textContent='';SATS.filter(s=>s.rec).forEach(s=>{const b=document.createElement('button'),i=document.createElement('i');i.style.background=s.c;b.append(i,s.n);b.className=s===sel?'on':'';b.setAttribute('aria-pressed',s===sel);b.onclick=()=>choose(s);c.append(b)})}
function panel(){const d=now(),o=pos(sel,d);$('dN').textContent=sel.n;$('dF').textContent=sel.f;if(!o){$('dK').textContent='Not available right now';$('dO').textContent='No fresh orbit data. Please try again later.';return}
  $('dK').textContent='Right now';$('dO').textContent='Over '+over(o.lon,o.lat);$('dA').textContent=mi(o.km);$('dS').textContent=(Math.round(o.v*223.6936)*10).toLocaleString('en-US');const l=sunlit(o.p,sun(d).u);$('dL').textContent=l?'☀️ Sunlight':'🌙 Night';$('dLk').textContent=l?'the Sun is shining on it':"it is in Earth's shadow";
  const m=Math.round(2*Math.PI/sel.rec.no);$('dR').textContent=m>600?'1 day':m+' minutes';
  if(town){const a=look(sel,d,town);$('dT').textContent=a&&a.el>0?`From ${town.name} it is above the horizon now: look ${dirL(a.az)}, ${Math.round(a.el)}° up.${a.el>10&&sel.see?(sunAlt(d,town)>-6?' The sky is too bright to see it.':l?' Go outside and look!':' It is in shadow, so you cannot see it.'):''}`:`From ${town.name} it is below the horizon now.`}else $('dT').textContent=''}

// --- passes ---
// a pass counts when the satellite is at least 10 degrees up, the Sun is at least 6 degrees down and the satellite is still in sunlight
function find(s,t,days){const out=[],t0=+now(),end=t0+days*DAY;let a=t0-6*6e4;
  while(a<end&&out.length<14){const q=look(s,new Date(a),t);if(!q)break;if(q.el<5){a+=q.el<-25?12e4:3e4;continue}
    let b=a-12e4,c=null;for(;;b+=5e3){const d=new Date(b),k=look(s,d,t);if(!k||(b>a&&k.el<5))break;
      if(k.el>=10&&sunAlt(d,t)<-6&&sunlit(k.p,sun(d).u)){if(!c)c={a:b,az0:k.az,el0:k.el,max:-1,pts:[]};if(k.el>c.max){c.max=k.el;c.azm=k.az;c.top=b}c.b=b;c.az1=k.az;c.el1=k.el;c.pts.push([k.az,k.el])}}
    if(c&&c.b>t0&&c.b-c.a>=3e4)out.push(c);a=b+6e4}
  return out}
const fmt=(d,o)=>new Date(d).toLocaleString('en-US',{timeZone:town.tz,...o}),dayOf=d=>{const k=x=>fmt(x,{year:'numeric',month:'numeric',day:'numeric'});return k(d)===k(+now())?(+fmt(d,{hour:'numeric',hourCycle:'h23'})>=17?'Tonight':'Today'):k(d)===k(+now()+DAY)?'Tomorrow':fmt(d,{weekday:'long',month:'short',day:'numeric'})},clock=d=>fmt(d,{hour:'numeric',minute:'2-digit'});
const rate=p=>p.max>=50?'Excellent: high in the sky':p.max>=28?'Good':'Low: needs a clear view',mins=p=>{const m=Math.round((p.b-p.a)/6e4);return m<1?'under a minute':m===1?'1 minute':m+' minutes'},fists=e=>{const n=Math.max(1,Math.round(e/10));return e>=75?'nearly straight up':`${Math.round(e)}° up, about ${n} fist${n>1?'s':''} at arm's length`};
function calc(){if(!town)return;$('sel').hidden=false;const c=$('sel');c.textContent='';SATS.filter(s=>s.see&&s.rec).forEach(s=>{const b=document.createElement('button');b.textContent=s.n;b.className=s===passSat?'on':'';b.setAttribute('aria-pressed',s===passSat);b.onclick=()=>{passSat=s;calc()};c.append(b)});
  if(!passSat.rec){$('nx').textContent='Pass times are not available right now. Please try again later.';$('pass').hidden=$('note').hidden=true;$('list').textContent='';return}
  $('nx').textContent='Working it out…';setTimeout(()=>{passes=find(passSat,town,7);pick=0;showPass()},30)}
function showPass(){const L=$('list');L.textContent='';$('note').hidden=false;const p=passes[pick];$('pass').hidden=!p;
  if(!p){const far=passSat.id!==ISS&&Math.abs(town.lat)>passSat.rec.inclo/rad+14;$('nx').textContent=far?`${passSat.n} never climbs high enough to see well from ${town.name}.`:(()=>{const l=find(passSat,town,14)[0],n=passSat.id===ISS?'the space station':passSat.n;return `You can't see ${n} from ${town.name} in the next 7 days. Passes come and go in bunches. `+(l?`The next one looks like ${fmt(l.a,{weekday:'long',month:'long',day:'numeric'})}. Check back closer to that day for the exact time.`:'Check back in a week or two.')})();return}
  count();$('how').textContent='';[['Start',`${clock(p.a)}, look ${dirL(p.az0)}`],['Highest',`${clock(p.top)}, ${fists(p.max)}, in the ${dirL(p.azm)}`],['End',`${clock(p.b)}, in the ${dirL(p.az1)}${p.el1>15?", where it fades into Earth's shadow or the dawn":''}`],['Lasts',mins(p)]].forEach(([k,v])=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=k+': ';li.append(b,v);$('how').append(li)});
  dome(p);passes.forEach((x,i)=>{const b=document.createElement('button');b.className=i===pick?'on':'';b.setAttribute('aria-pressed',i===pick);const t=document.createElement('b'),e=document.createElement('em'),s=document.createElement('span');t.textContent=`${dayOf(x.a)}, ${clock(x.a)}`;e.textContent=rate(x);s.textContent=`${dir(x.az0)} to ${dir(x.az1)}, up to ${Math.round(x.max)}°, ${mins(x)}`;b.append(t,e,s);b.onclick=()=>{pick=i;showPass()};L.append(b)})}
function count(){const p=passes[pick];if(!p||!town)return;const m=p.a-now(),e=$('nx');e.textContent='';const c=document.createElement('span');c.className='cd';
  if(p.b<now()){if(pick===0)calc();return}
  if(m<=0){c.textContent='Look up now! ';e.append(c,`${passSat.id===ISS?'The space station':passSat.n} is crossing the sky over ${town.name}.`);return}
  const h=Math.floor(m/36e5),mm=Math.floor(m%36e5/6e4),ss=Math.floor(m%6e4/1e3);c.textContent=h>=24?`in ${Math.floor(h/24)} day${h>=48?'s':''} ${h%24} h`:h?`in ${h} h ${mm} min`:mm?`in ${mm} min ${ss} s`:`in ${ss} seconds`;
  e.append(`${passSat.n} over ${town.name}: ${dayOf(p.a)} at ${clock(p.a)}, `,c)}
// the sky as you see it looking up: edge = horizon, middle = straight up; east is on the left, as on every star map
function dome(p){const xy=([az,el])=>{const r=(90-el)/90*88;return [-r*Math.sin(az*rad),-r*Math.cos(az*rad)]},P=p.pts.map(xy).map(q=>q.map(v=>v.toFixed(1)).join(' ')),a=xy(p.pts[0]),b=xy(p.pts[p.pts.length-1]),t=(x,y,s)=>`<text x="${x}" y="${y}" fill="#a9b7d1" font-size="14" font-weight="800" text-anchor="middle" font-family="Outfit,sans-serif">${s}</text>`,z=xy(p.pts[Math.max(0,p.pts.length-4)]),an=Math.atan2(b[1]-z[1],b[0]-z[0])/rad;
  $('dome').innerHTML=`<circle r="88" fill="#0a1330" stroke="#2a3d6f" stroke-width="2"/><circle r="58.7" fill="none" stroke="#2a3d6f"/><circle r="29.3" fill="none" stroke="#2a3d6f"/>${t(0,-94,'N')}${t(0,105,'S')}${t(-99,5,'E')}${t(99,5,'W')}<path d="M${P.join('L')}" fill="none" stroke="#ffd27f" stroke-width="4" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="5" fill="#7fe3d0"/><path d="M-5 -7L9 0L-5 7Z" fill="#ffd27f" transform="translate(${b[0]} ${b[1]}) rotate(${an})"/>`;
  $('dome').setAttribute('aria-label',`Sky map: starts in the ${dirL(p.az0)}, reaches ${Math.round(p.max)} degrees in the ${dirL(p.azm)}, ends in the ${dirL(p.az1)}`)}
$('ics').onclick=()=>{const p=passes[pick];if(!p)return;const z=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,''),q=s=>s.replace(/[\\,;]/g,m=>'\\'+m),txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Our Night Sky//Satellites//EN','BEGIN:VEVENT',`UID:${passSat.id}-${p.a}@live.ournightsky.us`,`DTSTAMP:${z(Date.now())}`,`DTSTART:${z(p.a)}`,`DTEND:${z(p.b)}`,`SUMMARY:${q(`Look up! ${passSat.n} over ${town.name}`)}`,`DESCRIPTION:${q(`Look ${dirL(p.az0)} at ${clock(p.a)}. Up to ${Math.round(p.max)} degrees high. Check the time again that day: https://live.ournightsky.us/satellites/`)}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Look up soon!','TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='look-up.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};

// --- town ---
function setTown(t){town=t;store.set('ons_town',t);$('city').value=t.label||'';$('res').textContent='';calc();panel();draw()}
let ct,seq=0;$('city').oninput=()=>{clearTimeout(ct);const me=++seq;ct=setTimeout(async()=>{const q=$('city').value.trim().split(',')[0].trim();$('res').textContent='';if(q.length<2)return;let r=null;try{r=await get('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name='+encodeURIComponent(q))}catch(e){}
  if(me!==seq)return;if(!r||!(r.results||[]).length){const p=document.createElement('p');p.className='small';p.textContent=r?'No match yet. Try just the town name.':'Town search is not answering. Try again, or use your location.';$('res').append(p);return}
  r.results.forEach(g=>{const l=[g.name,g.admin1,g.country_code==='US'?'':g.country].filter(Boolean).join(', '),b=document.createElement('button');b.type='button';b.textContent=l;b.onclick=()=>setTown({name:g.name,label:l,lat:g.latitude,lon:g.longitude,tz:g.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone});$('res').append(b)})},350)};
$('geo').onclick=()=>{if(!navigator.geolocation){$('gK').textContent='This browser cannot share a location. Type your town instead.';return}$('gK').textContent='Asking your browser…';
  navigator.geolocation.getCurrentPosition(p=>{$('gK').textContent='';setTown({name:'your location',label:'',lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})},()=>{$('gK').textContent='No location shared. Type your town instead.'},{timeout:12e3,maximumAge:6e5})};

// --- start ---
if(!(town&&isFinite(town.lat)&&isFinite(town.lon)&&town.name&&town.tz))town=null;else $('city').value=town.label||'';
(async()=>{if(!window.satellite||!window.d3){$('dK').textContent='Could not load';$('dO').textContent='Part of this page did not load. Please reload it.';return}
  const ready=()=>{chips();panel();draw()};
  await get('../data/sats.json').then(all).catch(()=>{});ready();
  get('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json').then(w=>{land=topojson.feature(w,w.objects.land);draw()}).catch(()=>{});
  // bot commits do not redeploy Pages, so the newest orbits come straight from the repository; the space station also from its own API
  await Promise.allSettled([get('https://raw.githubusercontent.com/NAGOHUSA/ONSLIVE/main/data/sats.json').then(all),get('https://api.wheretheiss.at/v1/satellites/25544/tles').then(t=>use(ISS,[t.line1,t.line2]))]);
  ready();calc();setInterval(()=>{if(document.hidden)return;panel();if(!dn)draw();count()},1000)})();
new ResizeObserver(size).observe(cv);if(document.fonts)document.fonts.ready.then(()=>draw());
