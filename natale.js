/* Natale: musica con tasto per zittirla. Il tema si spegne da solo dal 7 gennaio 2027.
   Per toglierlo prima: rimuovere le righe natale.css e natale.js dalle pagine. */
(function(){
  if(new Date() >= new Date(2027,0,7)){
    document.querySelectorAll('link[href^="natale.css"],.addobbi').forEach(function(x){ x.remove(); });
    return;
  }
  var testa=document.querySelector('header');
  if(testa){ var au=document.createElement('p'); au.className='natale-auguri'; au.textContent='Buon Natale'; testa.after(au); }
  var audio=new Audio('natale-musica.m4a'); audio.preload='auto'; audio.volume=.7;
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
    riquadro.innerHTML='<p>\uD83C\uDF84 <b>Buon Natale!</b> Vuoi la musica?</p><button type="button" class="si">\u266A Sì, avvia</button><button type="button" class="no">No, grazie</button>';
    document.body.appendChild(riquadro);
    riquadro.querySelector('.si').addEventListener('click',function(){ parti().catch(function(){}); togli(); });
    riquadro.querySelector('.no').addEventListener('click',function(){ scrivi(); togli(); });
  });
})();
