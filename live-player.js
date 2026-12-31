// The 24/7 stream's player, by broadcast id (2026-12-31). YouTube's channel-wide player says "This video is unavailable" as soon as a
// second broadcast waits as Upcoming, so the stream server tells the ons-play Worker which broadcast is the main show and this file
// loads that one. No answer in 3 seconds: the channel-wide player, as before. Use: <iframe data-live="rel=0&playsinline=1">.
// Broadcasts change three times a day: a new id is picked up by itself, but never under someone who is still watching the old one.
(()=>{
  const q=new URLSearchParams(location.search),API=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&q.get('api')||'https://ons-play.round-surf-f7de.workers.dev')+'/api/live',CH='UCSkspmJPDddA9Hjt60BsWgg';
  const F=[...document.querySelectorAll('iframe[data-live]')].map(f=>({f,id:null,state:-1}));if(!F.length)return;
  let fast=0;
  const ask=async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),3000);
    try{const d=await(await fetch(API,{signal:c.signal,cache:'no-store'})).json();return/^[\w-]{11}$/.test(d.id||'')?d.id:''}catch(e){return''}finally{clearTimeout(t)}};
  const show=(x,id,go)=>{x.id=id;x.state=-1;x.f.src='https://www.youtube.com/embed/'+(id?id+'?':'live_stream?channel='+CH+'&')+'enablejsapi=1&'+x.f.dataset.live+(go?'&autoplay=1':'')};
  const check=async()=>{const id=await ask();if(id)window.ONS_LIVE_ID=id;
    for(const x of F){if(x.id===null)show(x,id);
      else if(id&&id!==x.id&&x.state!==1&&x.state!==3){const was=x.state===0;show(x,id,was);if(was)fast=0}}}; // it ended while they watched: carry on with the new one
  F.forEach(x=>x.f.addEventListener('load',()=>[0,900,2500].forEach(ms=>setTimeout(()=>{try{x.f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}','*')}catch(e){}},ms))));
  addEventListener('message',e=>{if(!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;const x=F.find(x=>x.f.contentWindow===e.source);if(!x)return;
    let d;try{d=JSON.parse(e.data)}catch(_){return}const s=d.event==='onStateChange'?d.info:d.info&&d.info.playerState;if(typeof s!=='number')return;
    if(s===0&&x.state!==0)fast=Date.now()+10*6e4;x.state=s}); // ended: look every 20 seconds for up to 10 minutes
  check();let last=Date.now();
  setInterval(()=>{if(document.hidden)return;const now=Date.now();if(now-last>(now<fast?19e3:18e4)){last=now;check()}},5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>6e4){last=Date.now();check()}});
})();
