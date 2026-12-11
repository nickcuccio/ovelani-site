/* "See Ovel work" demo video block. Click-to-load: no YouTube request until tapped. */
(function(){
  var ID='yJYXP6AbEYw';
  var es=(document.documentElement.lang||'').toLowerCase().indexOf('es')===0;
  var T=es?{k:'MIRA A OVEL TRABAJAR',h:'Un lunes de correos, ordenado en un minuto.',p:'Ovel ordena 6 correos, escribe cada respuesta (una en español) y prepara el seguimiento. Negocio de muestra, respuestas reales de Ovel. Video en inglés.',b:'Ver el video',c:'Ver los planes',u:'/es/#pricing',f:'Trabajas con Nick, el fundador. Ovel hace el trabajo pesado.',fu:'/es/fundador.html',a:'Reproducir la demo de Ovel'}
         :{k:'SEE OVEL WORK',h:'A Monday inbox, sorted in one minute.',p:'Ovel sorts 6 emails, drafts each reply (one in Spanish) and writes the follow-up. Sample business, real Ovel answers.',b:'Watch the demo',c:'See the plans',u:'/#pricing',f:'You work with Nick, the founder. Ovel does the busywork.',fu:'/founder.html',a:'Play the Ovel demo'};
  var css='.ovdemo{max-width:960px;margin:48px auto;padding:0 20px;text-align:center}'+
  '.ovdemo .k{font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;color:#E8651A;margin:0 0 10px}'+
  '.ovdemo h2{margin:0 0 10px}.ovdemo p.d{color:#6B5F55;max-width:640px;margin:0 auto 20px}'+
  '.ovdemo .v{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;border:1px solid #E0D2BA;background:#1F1A17;box-shadow:0 10px 30px rgba(31,26,23,.12)}'+
  '.ovdemo .v button{all:unset;cursor:pointer;position:absolute;inset:0;display:block}'+
  '.ovdemo .v img,.ovdemo .v iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}'+
  '.ovdemo .pl{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);white-space:nowrap;background:#E8651A;color:#FFFDF9;border-radius:999px;padding:14px 24px;font:700 16px/1 Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25)}@media(max-width:600px){.ovdemo .pl{padding:8px 14px;font-size:13px;bottom:5%}}'+
  '.ovdemo .v button:hover .pl,.ovdemo .v button:focus-visible .pl{background:#B8470C}'+
  '.ovdemo .f{margin:18px 0 0;font-weight:600;color:#1F1A17}.ovdemo .f a{color:inherit}.ovdemo .cta{display:inline-block;margin-top:8px;color:#B8470C;font-weight:700}';
  function mount(el){
    if(el.dataset.done)return;el.dataset.done=1;el.className='ovdemo';
    el.innerHTML='<p class="k">'+T.k+'</p><h2>'+T.h+'</h2><p class="d">'+T.p+'</p>'+
      '<div class="v"><button type="button" aria-label="'+T.a+'"><img src="/brand/ovel-demo-thumb.jpg" alt="" loading="lazy" width="1280" height="720"><span class="pl">&#9654; '+T.b+'</span></button></div>'+
      '<p class="f"><a href="'+T.fu+'">'+T.f+'</a></p><a class="cta" href="'+T.u+'">'+T.c+' &rarr;</a>';
    var b=el.querySelector('button');
    b.addEventListener('click',function(){
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+ID+'?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      f.title=T.a;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
      b.replaceWith(f);
    });
  }
  function go(){
    if(!document.getElementById('ovdemo-css')){var s=document.createElement('style');s.id='ovdemo-css';s.textContent=css;document.head.appendChild(s);}
    var n=document.querySelectorAll('[data-ovel-demo]');for(var i=0;i<n.length;i++)mount(n[i]);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
