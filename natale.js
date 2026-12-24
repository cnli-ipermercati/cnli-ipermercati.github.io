/* Natale: musica con tasto per zittirla. Il tema si spegne da solo dal 7 gennaio 2027.
   Per toglierlo prima: rimuovere le righe natale.css e natale.js dalle pagine. */
(function(){
  if(new Date() >= new Date(2027,0,7)){
    document.querySelectorAll('link[href^="natale.css"],.addobbi').forEach(function(x){ x.remove(); });
    return;
  }
  /* stella cometa: scrive la scritta, poi ripassa e lascia scintille */
  function cometa(box){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var s=box.querySelector('span'), c=box.querySelector('canvas'), g=c.getContext('2d');
    var W,H,t0=null,prima=null,polvere=[],vista=true,attivo=false;
    function misura(){ var d=Math.min(devicePixelRatio||1,2); W=box.clientWidth; H=box.clientHeight; c.width=W*d; c.height=H*d; g.setTransform(d,0,0,d,0,0); }
    function bagliore(x,y,r,a,giro){
      if(a<=0) return;
      g.save(); g.translate(x,y); g.rotate(giro||0); g.globalAlpha=Math.min(1,a);
      [[r,r*.05,0],[r*.05,r,0],[r*.5,r*.035,Math.PI/4],[r*.035,r*.5,Math.PI/4],[r*.28,r*.28,0]].forEach(function(q){
        g.save(); g.rotate(q[2]); g.scale(q[0],q[1]);
        var gr=g.createRadialGradient(0,0,0,0,0,1); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.3,'rgba(255,231,160,.8)'); gr.addColorStop(1,'rgba(255,190,80,0)');
        g.fillStyle=gr; g.beginPath(); g.arc(0,0,1,0,6.29); g.fill(); g.restore(); });
      g.restore();
    }
    function frame(ms){
      if(!vista){ attivo=false; return; }
      if(t0===null){ t0=ms; } var t=(ms-t0)/1000, dt=prima===null?.016:Math.min(.05,(ms-prima)/1000); prima=ms;
      var r=s.getBoundingClientRect(), b=box.getBoundingClientRect(), x0=r.left-b.left, w=r.width, cy=r.top-b.top+r.height*.5;
      var fase=t%8, volo=fase<3.2, u=Math.min(1,fase/3.2), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      var x=x0-30+(w+60)*e, y=cy-Math.sin(u*Math.PI*2)*r.height*.28;
      if(t<3.2) s.style.clipPath='inset(-30% '+Math.max(-10,100-(x-x0)/w*100)+'% -30% -10%)'; else s.style.clipPath='none';
      g.globalCompositeOperation='source-over'; g.clearRect(0,0,W,H); g.globalCompositeOperation='lighter';
      if(volo) for(var i=0;i<3;i++) polvere.push({x:x-Math.random()*14,y:y+(Math.random()-.5)*16,vx:-10-Math.random()*30,vy:(Math.random()-.3)*26,v:1,r:2+Math.random()*7});
      else if(Math.random()<.09) polvere.push({x:x0+Math.random()*w,y:cy+(Math.random()-.5)*r.height*.9,vx:0,vy:4,v:1,r:5+Math.random()*9});
      for(var k=polvere.length-1;k>=0;k--){ var p=polvere[k]; p.v-=dt*.8; if(p.v<=0){ polvere.splice(k,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt;
        bagliore(p.x,p.y,p.r,Math.sin(Math.PI*p.v),0); }
      var grande=Math.max(26,Math.min(52,H*.32));
      if(volo) bagliore(x,y,grande,1,t*.8);
      else { /* la stella resta accesa alla fine della scritta e respira */
        bagliore(Math.min(W-grande*.7,x0+w+8),r.top-b.top+r.height*.12,grande*(.85+.18*Math.sin(t*3)),Math.min(1,(fase-3.2)*2),Math.sin(t*.7)*.25); }
      requestAnimationFrame(frame);
    }
    function via(){ if(!attivo){ attivo=true; prima=null; requestAnimationFrame(frame); } }
    misura(); addEventListener('resize',misura);
    new IntersectionObserver(function(v){ vista=v[0].isIntersecting; if(vista) via(); }).observe(box);
    via();
  }
  var testa=document.querySelector('header');
  if(testa){ var au=document.createElement('p'); au.className='natale-auguri'; au.innerHTML='<span>Buon Natale</span><canvas aria-hidden="true"></canvas>'; testa.after(au); cometa(au); }
  var audio=new Audio('natale-musica.m4a?v=2'); audio.preload='auto'; audio.volume=.7;
  function leggi(){ try{ return sessionStorage.getItem('nataleSentita'); }catch(e){ return null; } }
  function scrivi(){ try{ sessionStorage.setItem('nataleSentita','1'); }catch(e){} }
  var b=document.createElement('button'); b.type='button'; b.className='natale-musica';
  var casa=document.querySelector('.bar>strong'); (casa||document.body).appendChild(b);
  var riquadro=null;
  function togli(){ if(riquadro){ riquadro.remove(); riquadro=null; } }
  function scritta(){
    var suona=!audio.paused, t=!suona?'Ascolta la musica di Natale':(audio.muted?'Riattiva la musica':'Disattiva la musica');
    b.textContent=!suona?'\u266A':(audio.muted?'\uD83D\uDD07':'\uD83D\uDD0A');
    b.title=t; b.setAttribute('aria-label',t);
  }
  function parti(){ return audio.play().then(function(){ scrivi(); scritta(); }); }
  b.addEventListener('click',function(){
    if(audio.paused){ audio.muted=false; audio.currentTime=0; parti().catch(function(){}); }
    else { audio.muted=!audio.muted; scritta(); }
  });
  ['play','pause','ended'].forEach(function(e){ audio.addEventListener(e,scritta); });
  audio.addEventListener('play',togli);
  /* se parte un video, la musica si ferma */
  document.addEventListener('play',function(e){ if(e.target.tagName==='VIDEO'){ audio.pause(); togli(); } },true);
  scritta();
  if(!leggi()) parti().catch(function(){
    riquadro=document.createElement('div'); riquadro.className='natale-scelta';
    riquadro.setAttribute('role','dialog'); riquadro.setAttribute('aria-label','Musica di Natale');
    riquadro.innerHTML='<p><b>Buon Natale!</b> Vuoi la musica?</p><button type="button" class="si">\u266A Sì, avvia</button><button type="button" class="no">No, grazie</button>';
    document.body.appendChild(riquadro);
    riquadro.querySelector('.si').addEventListener('click',function(){ parti().catch(function(){}); togli(); });
    riquadro.querySelector('.no').addEventListener('click',function(){ scrivi(); togli(); });
  });
})();
