const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const card=(a,color,d,title,text)=>`<button class="card" data-a="${a}" style="--k:${color}">${icon(d)}<span><b>${title}</b><small>${text}</small></span></button>`;
menu=()=>{
  stop();
  show('menu',`<div><h1>FOURIX</h1><p class="tag">CONNECT. THINK. WIN.</p><div class="four"><i></i><i></i><i></i><i></i></div><div class="cards">
  ${card('ai','#22D3EE','M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4','Single player','Challenge the AI on four levels')}
  ${card('local','#FF3D81','M6 8h12a4 4 0 0 1 3 7c-1 3-3 2-5-1H8c-2 3-4 4-5 1a4 4 0 0 1 3-7zM8 10v3M6.500 11.500h3M16 11h.01','Local multiplayer','Two players on this device')}
  ${card('online','#FACC15','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18','Online multiplayer','Play a friend with a room code')}
  </div><div class="row">${btn('stats','Statistics')}${btn('settings','Settings')}</div></div>`);
};
const baseOverlay=overlay;
overlay=(head,buttons)=>{
  baseOverlay(head,buttons);
  if(!head.includes('🏆')||!cfg.anim)return;
  for(let i=0;i<60;i++){
    const c=document.createElement('i');c.className='confetti';
    c.style.cssText=`left:${Math.random()*100}%;background:${['#FF3D81','#FACC15','#22D3EE','#8B5CF6'][i%4]};animation-delay:${Math.random()}s`;
    $('.ov').append(c);setTimeout(()=>c.remove(),4000);
  }
};
if(typeof lobby==='function'){
  const baseLobby=lobby;
  lobby=()=>{baseLobby();if(load('fx-room',null))$('[data-a="create"]').insertAdjacentHTML('beforebegin',btn('rejoin','Return to my last match'))};
}
const mapSettings=settings;
settings=()=>{
  mapSettings();$('[data-a="pad"]').remove();
  $('[data-a="swap"]').insertAdjacentHTML('beforebegin',['drop','left','right','back','pause'].map(k=>btn('map:'+k,`Controller ${k}: button ${k==='drop'?cfg.drop:cfg.pad[k]}`)).join(''));
};
// Wait for a newly pressed button, save it, then wait for release so it triggers nothing.
function watchPad(){
  if(!mapping)return;
  if(screen!=='settings'){mapping=null;return}
  const down=[...(navigator.getGamepads?.()||[])].filter(Boolean).flatMap(g=>g.buttons.map((b,i)=>b.pressed?i:-1).filter(i=>i>=0));
  if(mapping.wait){if(!down.length)mapping.wait=false}
  else if(mapping.got===undefined){
    if(down.length){mapping.got=down[0];if(mapping.key==='drop')cfg.drop=down[0];else cfg.pad[mapping.key]=down[0];apply()}
  }else if(!down.length){requestAnimationFrame(()=>{mapping=null;settings()});return}
  requestAnimationFrame(watchPad);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a^="map:"]');
  if(!el||mapping)return;
  mapping={key:el.dataset.a.slice(4),wait:true};
  el.textContent='Press a controller button…';
  requestAnimationFrame(watchPad);
});
// Quick settings inside the pause menu, without leaving the match.
const quickOverlay=overlay;
overlay=(head,buttons)=>{
  if(head.includes('Paused'))buttons+=`<button data-a="quick:music">Music: ${cfg.music?'on':'off'}</button><button data-a="quick:anim">Animations: ${cfg.anim?'on':'off'}</button>`;
  quickOverlay(head,buttons);
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a^="quick:"]');if(!el)return;
  const key=el.dataset.a.slice(6);cfg[key]=!cfg[key];apply();
  el.textContent=(key==='music'?'Music: ':'Animations: ')+(cfg[key]?'on':'off');
});
// Screen name on <body> for layout rules.
const baseShow=show;
show=(name,html)=>{document.body.dataset.s=name;baseShow(name,html)};
// Match clock: stands still while paused or finished.
setInterval(()=>{
  if(screen!=='game'||!G)return;
  let el=$('#clock');
  if(!el){$('#hud').insertAdjacentHTML('afterend','<div id="clock" role="timer"></div>');el=$('#clock')}
  if(G.wasOver&&!G.over)G.t=Date.now();
  G.wasOver=G.over;
  if(G.over)return;
  if(G.paused)G.t+=250;
  const s=Math.max(0,(Date.now()-G.t)/1000|0);
  el.textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');
},250);
stats=()=>{
  const rate=a=>a.length?Math.round(a.filter(h=>h.w===1).length/a.length*100)+'%':'–';
  const tile=(v,l)=>`<div class="tile"><b>${v}</b>${l}</div>`;
  const ai=hist.filter(h=>h.mode==='ai'),n=w=>ai.filter(h=>h.w===w).length;
  show('stats',`<div><h2>Statistics</h2><div class="tiles">${tile(hist.length,'All matches')}${tile(hist.filter(h=>h.mode==='local').length,'Local')}${tile(hist.filter(h=>h.mode==='online').length,'Online')}</div>
  <h2>Against the AI</h2><div class="tiles">${tile(n(1),'Wins')}${tile(n(2),'Losses')}${tile(n(0),'Draws')}${tile(rate(ai),'Win rate')}</div>
  <div class="tiles">${['easy','medium','hard','impossible'].map(l=>{const a=ai.filter(h=>h.level===l);return tile(rate(a),`${l} (${a.length})`)}).join('')}</div>
  <h2>Recent matches</h2>${hist.slice(0,8).map(h=>`<p class="match">${esc(h.names[0])} vs ${esc(h.names[1])}<b>${h.w?esc(h.names[h.w-1])+' won':'Draw'}</b></p>`).join('')||'<p>No matches yet. Play one to see it here.</p>'}
  <div class="row">${btn('clear','Clear history')}${btn('menu','Back')}</div></div>`);
};
