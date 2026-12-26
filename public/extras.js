// Controller assignment and generated background music.
const padList=()=>[...(navigator.getGamepads?.()||[])].filter(Boolean);
const slotOf=p=>Object.values(owner).includes(p);
function renderPads(){
  const el=$('#pads');if(!el)return;
  el.innerHTML=[1,2].map(p=>`<p class="p${p}">Player ${p}: ${slotOf(p)?'controller ready ✓':'press ✕ on your controller, or use keyboard and mouse'}</p>`).join('');
}
function joinPad(index){
  const free=[1,2].find(p=>!slotOf(p));
  if(free){owner[index]=free;beep(523,784);renderPads()}
}
const baseSetup=setup,baseStart=start,baseSettings=settings;
setup=mode=>{
  owner={};baseSetup(mode);
  if(mode==='local'){$('[data-a="start:local"]').insertAdjacentHTML('beforebegin','<div id="pads"></div>');renderPads()}
};
start=mode=>{
  if(mode==='local'&&padList().length>1&&Object.keys(owner).length<2)return toast('Both controllers need to press ✕ to join.');
  baseStart(mode);
};
addEventListener('gamepaddisconnected',e=>{delete owner[e.gamepad.index];beep(300,220);renderPads()});
// A controller that reconnects mid-match takes the empty seat.
addEventListener('gamepadconnected',e=>{if(screen==='game'&&G?.mode==='local'&&Object.keys(owner).length===1)joinPad(e.gamepad.index)});
let step=0;
setInterval(()=>{
  if(!cfg.music||!cfg.volume||!ac||document.hidden)return;
  try{
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.frequency.value=[110,165,220,165,98,147,196,147][step++%8];
    g.gain.setValueAtTime(cfg.volume/900,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.4);
  }catch{}
},400);
settings=()=>{
  baseSettings();
  $('[data-a="sound"]').insertAdjacentHTML('afterend',`<button data-a="music">Music: ${cfg.music?'on':'off'}</button>`);
};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-a="music"]')){cfg.music=!cfg.music;apply();beep(440);settings()}
});
