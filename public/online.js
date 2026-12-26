let net=null,sb=null;
const api=async body=>{
  const r=await fetch('/api/game',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(j.error||'Server unavailable. Check your connection and setup.');
  return j;
};
const leave=()=>{if(!net)return;clearInterval(net.timer);if(net.ch)sb.removeChannel(net.ch);net=null};
const baseStop=stop,basePlay=play,basePause=pause;
stop=()=>{leave();baseStop()};
pause=()=>{if(G?.mode!=='online')basePause()};
play=(c,fromAI)=>{
  if(G?.mode!=='online')return basePlay(c,fromAI);
  if(G.over||G.busy||G.turn!==net.you)return;
  const game=G;game.busy=true;
  api({action:'move',code:net.code,token:net.token,col:c}).then(sync).catch(e=>toast(e.message)).finally(()=>game.busy=false);
};
function lobby(){
  stop();
  show('lobby',`<h2>Online multiplayer</h2><div class="col">
  <input id="nm" maxlength="14" aria-label="Your name" value="${esc(cfg.names[0])}">
  ${btn('create','Create room')}<input id="code" maxlength="6" placeholder="Room code" aria-label="Room code">
  ${btn('join','Join room')}${btn('menu','Back')}</div>`);
}
async function enter(action){
  const name=$('#nm').value.trim()||'Player',code=$('#code').value.trim().toUpperCase();
  try{
    const old=action==='rejoin'&&JSON.parse(localStorage.getItem('fx-room'));
    const j=await api(old?{action:'state',code:old.code,token:old.token}:{action,name,code});
    if(old)j.token=old.token;
    try{localStorage.setItem('fx-room',JSON.stringify({code:j.code,token:j.token}))}catch{}
    const me=net={code:j.code,token:j.token,you:j.you,v:-1,status:old?j.status:''};
    const {url,key}=await (await fetch('/api/game')).json();
    if(net!==me)return;
    sb??=supabase.createClient(url,key);
    const ch=me.ch=sb.channel('room:'+me.code,{config:{presence:{key:String(me.you)}}});
    ch.on('broadcast',{event:'u'},refresh)
      .on('presence',{event:'leave'},({key})=>{if(key!==String(me.you)){toast('Opponent disconnected');beep(300,220)}})
      .subscribe(s=>{if(s==='SUBSCRIBED'){ch.track({});refresh()}});
    me.timer=setInterval(refresh,4000);
    sync(j);
  }catch(e){toast(e.message)}
}
function refresh(){if(net)api({action:'state',code:net.code,token:net.token}).then(sync).catch(e=>toast(e.message))}
function sync(j){
  if(!net||j.code!==net.code||j.version<=net.v)return;
  net.v=j.version;
  const before=net.status;net.status=j.status;
  if(j.status==='waiting'){
    show('wait',`<h2>Room code</h2><h1>${j.code}</h1><p>Waiting for your opponent…</p><div class="row">${btn('copy','Copy code')}${btn('menu','Cancel')}</div>`);
    return;
  }
  if(screen!=='game'){
    G={mode:'online',b:Array(42).fill(0),sel:3,line:[],last:-1,t:Date.now()};
    show('game',`<div class="row" id="hud"></div><p id="status" aria-live="polite"></p><div class="prev" id="prev"></div>
    <div class="board" id="board">${Array.from({length:42},(_,i)=>`<div class="cell" data-c="${i%7}"></div>`).join('')}</div>
    <div class="row">${btn('menu','Leave match')}</div><div id="ov"></div>`);
    toast('Opponent connected');beep(523,784);
  }
  const changed=j.board.findIndex((v,i)=>v&&!G.b[i]);
  if(changed>=0){G.last=changed;beep(j.board[changed]===1?330:440)}
  Object.assign(G,{b:j.board,turn:j.turn,names:j.names,scores:j.scores,line:j.line,over:j.status==='done'});
  draw();
  if(!G.over){$('#ov').innerHTML='';$('#status').textContent=j.turn===j.you?'Your turn':j.names[j.turn-1]+'’s turn';return}
  if(before!=='done'){
    hist.unshift({mode:'online',names:j.names,w:j.winner,sec:(Date.now()-G.t)/1000|0,at:Date.now()});
    save('fx-hist',hist);
    beep(...(!j.winner?[300,300]:j.winner===j.you?[523,659,784]:[392,294,196]));
    G.t=Date.now();
  }
  overlay(`<h2>${!j.winner?'It’s a draw':j.winner===j.you?'You win 🏆':'You lose'}</h2><p>Score ${j.scores[0]} : ${j.scores[1]}</p>`,
    (j.rematch[j.you-1]?'<p>Waiting for your opponent to accept…</p>':btn('rematch',j.rematch[2-j.you]?'Accept rematch':'Ask for rematch'))+btn('menu','Main menu'));
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]')?.dataset.a;
  if(a==='online')lobby();
  if(a==='create'||a==='join'||a==='rejoin')enter(a);
  if(a==='copy')navigator.clipboard.writeText(net.code).then(()=>toast('Code copied'));
  if(a==='rematch')api({action:'rematch',code:net.code,token:net.token}).then(sync).catch(e=>toast(e.message));
});
