/* buybar.js: sticky "buy now" bar. Shows after the first screen, hides while
   the page's own prices are on screen, closes for the visit with ×.
   Offer text lives in OFFER() below. One script tag per page:
   <script src="/buybar.js" defer></script> */
(function(){
  var d=document,w=window;
  try{if(sessionStorage.getItem('bb-x'))return}catch(e){}
  function es(){return (d.documentElement.lang||'').slice(0,2)==='es'}
  var HIDE='#pricing .plans,.plans,footer';
  function OFFER(){return es()?
    {id:'ai-plan',name:'Plan de Negocio con IA',price:'$149 pago único',sub:'De una firma pequeña e independiente, no de una gran consultora. Listo en 48 horas.',cta:'Quiero Mi Plan',href:'https://buy.stripe.com/28E00k3Bp8Wt1fQb3n9IQ00'}:
    {id:'ai-plan',name:'AI Business Plan',price:'$149 one-time',sub:'From a small, independent firm, not a big one. Ready in 48 hours.',cta:'Get My Plan',href:'https://buy.stripe.com/28E00k3Bp8Wt1fQb3n9IQ00'}}
  var css='.bbar{position:fixed;z-index:9990;left:50%;bottom:14px;transform:translate(-50%,140%);width:min(760px,calc(100vw - 24px));display:flex;align-items:center;gap:14px;padding:10px 10px 10px 18px;background:#1F1A17;color:#F6EFE3;border-radius:999px;box-shadow:0 10px 30px rgba(31,26,23,.28);transition:transform .3s ease;font-family:Inter,system-ui,sans-serif}.bbar.on{transform:translate(-50%,0)}.bb-t{margin:0;flex:1;min-width:0;font-size:15px;line-height:1.3}.bb-t b{font-family:Sora,Inter,sans-serif;color:#fff}.bb-p{color:#FFB27A;font-weight:700;margin-left:6px}.bb-s{display:block;font-size:13px;color:#CFC3B2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bb-b{flex:none;background:#E8651A;color:#fff!important;font-weight:700;text-decoration:none;border-radius:999px;padding:12px 22px;min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center;border:0}.bb-b:hover{background:#B8470C}.bb-x{flex:none;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#CFC3B2;font-size:20px;line-height:1;cursor:pointer}.bb-x:hover{color:#fff;background:rgba(255,255,255,.1)}body.bb-on{padding-bottom:84px}body.bb-on .ovc-btn{bottom:96px}@media(max-width:600px){body.bb-on .ovc-btn{bottom:82px}}@media(max-width:600px){.bbar{bottom:0;border-radius:16px 16px 0 0;width:100vw;padding:10px 6px 10px 14px;gap:8px}.bb-s{display:none}.bb-t{font-size:14px}.bb-p{display:block;margin:0}.bb-b{padding:10px 16px}}@media(prefers-reduced-motion:reduce){.bbar{transition:none}}';
  var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
  var bar=d.createElement('div');bar.className='bbar';bar.setAttribute('role','region');
  function paint(){var o=OFFER(),e=es();
    bar.setAttribute('aria-label',e?'Oferta':'Offer');
    bar.innerHTML='<p class="bb-t"><b>'+o.name+'</b> <span class="bb-p">'+o.price+'</span><span class="bb-s">'+o.sub+'</span></p>'+
      '<a class="bb-b" href="'+o.href+'" rel="noopener">'+o.cta+'</a>'+
      '<button class="bb-x" type="button" aria-label="'+(e?'Cerrar':'Close')+'">×</button>';
    bar.querySelector('.bb-x').onclick=function(){bar.classList.remove('on');d.body.classList.remove('bb-on');try{sessionStorage.setItem('bb-x','1')}catch(e){}setTimeout(function(){bar.remove()},300)};
    bar.querySelector('.bb-b').onclick=function(){try{w.gtag&&gtag('event','buybar_click',{offer:o.id,page:location.pathname})}catch(e){}};
  }
  function start(){
    paint();d.body.appendChild(bar);
    new MutationObserver(paint).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
    var hide=0,hs=d.querySelectorAll(HIDE);
    if(hs.length&&w.IntersectionObserver){var vis=new Set();var io=new IntersectionObserver(function(es){es.forEach(function(x){x.isIntersecting?vis.add(x.target):vis.delete(x.target)});hide=vis.size;tick()});hs.forEach(function(h){io.observe(h)})}
    function tick(){var ok=1;try{ok=!!localStorage.getItem('ovel-consent')}catch(e){}var on=ok&&!hide&&w.scrollY>w.innerHeight*0.7&&(w.innerHeight+w.scrollY)<d.documentElement.scrollHeight-260;
      var ob=d.querySelector('.obar'),oh=ob&&getComputedStyle(ob).display!=='none'&&getComputedStyle(ob).position==='fixed';if(oh)on=false;bar.classList.toggle('on',on);d.body.classList.toggle('bb-on',on)}
    w.addEventListener('scroll',tick,{passive:true});w.addEventListener('resize',tick);tick();setInterval(tick,1500);
  }
  d.readyState==='loading'?d.addEventListener('DOMContentLoaded',start):start();
})();
