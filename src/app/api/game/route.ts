// @ts-nocheck
import {applyMove} from '../../../engine/game-engine';
import {randomUUID,randomInt} from 'node:crypto';
const URL_=process.env.SUPABASE_URL;
const SECRET=process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY;
const ANON=process.env.SUPABASE_ANON_KEY||process.env.SUPABASE_PUBLISHABLE_KEY;
const headers={apikey:SECRET,authorization:`Bearer ${SECRET}`,'content-type':'application/json',prefer:'return=representation'};
async function db(path,method='GET',body){
  const r=await fetch(`${URL_}/rest/v1/${path}`,{method,headers,body:body&&JSON.stringify(body)});
  if(!r.ok)throw Error(await r.text());
  const t=await r.text();return t?JSON.parse(t):[];
}
const fail=(msg,status=400)=>{throw Object.assign(Error(msg),{status})};
const view=(g,you)=>({code:g.code,board:g.board,turn:g.turn,status:g.status,winner:g.winner,line:g.line,names:[g.p1,g.p2],scores:g.scores,rematch:g.rematch,version:g.version,you});
async function update(g,changes){
  const [next]=await db(`rooms?code=eq.${g.code}&version=eq.${g.version}`,'PATCH',{...changes,version:g.version+1,updated_at:new Date().toISOString()});
  if(!next)fail('The match changed. Try again.',409);
  await fetch(`${URL_}/realtime/v1/api/broadcast`,{method:'POST',headers,body:JSON.stringify({messages:[{topic:'room:'+g.code,event:'u',payload:{}}]})}).catch(()=>{});
  return next;
}
const json=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
// Signed-in players send their Supabase token; guests send none.
async function userId(req){
  const authorization=req.headers.get('authorization');
  if(!authorization)return null;
  const r=await fetch(`${URL_}/auth/v1/user`,{headers:{apikey:ANON,authorization}});
  return r.ok?(await r.json()).id:null;
}
async function handle(req){
  try{
    // Without Supabase, the pages just get an empty config and stay in guest mode.
    if(req.method==='GET'&&(!URL_||!ANON))return json({});
    if(!URL_||!SECRET||!ANON)fail('Server is missing its Supabase settings.',500);
    if(req.method==='GET')return json({url:URL_,key:ANON});
    if(req.method!=='POST')fail('Method not allowed',405);
    const {action,code,token,col,name}=await req.json().catch(()=>({}));
    const nm=String(name||'Player').trim().slice(0,14)||'Player';
    if(action==='create'){
      await db(`rooms?updated_at=lt.${new Date(Date.now()-864e5).toISOString()}`,'DELETE');
      const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',t=randomUUID();
      const [g]=await db('rooms','POST',{code:Array.from({length:6},()=>A[randomInt(A.length)]).join(''),p1:nm,t1:t,u1:await userId(req)});
      return json({...view(g,1),token:t});
    }
    if(!/^[A-Z0-9]{6}$/.test(code))fail('Enter the 6-character room code.');
    let [g]=await db(`rooms?code=eq.${code}`);
    if(!g)fail('No room has that code. Check it and try again.',404);
    if(action==='join'){
      if(g.status!=='waiting')fail('That room is already full.');
      const t=randomUUID();
      g=await update(g,{p2:nm,t2:t,u2:await userId(req),status:'playing',started_at:new Date().toISOString()});
      return json({...view(g,2),token:t});
    }
    const you=token&&token===g.t1?1:token&&token===g.t2?2:0;
    if(!you)fail('You are not a player in this room.',403);
    if(action==='move'){
      if(g.status!=='playing')fail('The match is not active.');
      if(g.turn!==you)fail('Wait for your turn.');
      if(!Number.isInteger(col)||col<0||col>6)fail('Invalid column.');
      const m=applyMove(g.board,col,you);
      if(!m)fail('That column is full.');
      const {board,line,winner,done}=m,moves=[...g.moves,col];
      const scores=[...g.scores];if(winner)scores[winner-1]++;
      g=await update(g,{board,moves,turn:3-you,line,winner,scores,status:done?'done':'playing'});
      await db('moves','POST',{room_code:code,game:g.games,move_number:moves.length,player:you,player_id:(you===1?g.u1:g.u2)??null,selected_column:col}).catch(console.error);
      const seconds=Math.round((Date.now()-Date.parse(g.started_at))/1000)||0;
      if(done)for(const [user_id,seat] of [[g.u1,1],[g.u2,2]])
        if(user_id)await db('results','POST',{user_id,seat,mode:'online',names:[g.p1,g.p2],winner,seconds}).catch(console.error);
      if(done)await db('matches','POST',{room_code:code,player1:g.p1,player2:g.p2,player1_id:g.u1??null,player2_id:g.u2??null,winner,board,moves,started_at:g.started_at});
    }else if(action==='rematch'){
      if(g.status!=='done')fail('The match is still running.');
      const rematch=[...g.rematch];rematch[you-1]=true;
      const go=rematch[0]&&rematch[1],games=g.games+1;
      g=await update(g,go?{board:Array(42).fill(0),moves:[],line:[],winner:0,status:'playing',rematch:[false,false],games,turn:games%2+1,started_at:new Date().toISOString()}:{rematch});
    }else if(action!=='state')fail('Unknown action.');
    return json(view(g,you));
  }catch(e){
    if(!e.status)console.error(e);
    return json({error:e.status?e.message:'Server error. Try again.'},e.status||500);
  }
}
export const GET=handle,POST=handle;
export const dynamic='force-dynamic';
