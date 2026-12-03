// Kick League relay server — forwards messages between host and guest of a room.
// Start:  npm install && node relay.js           (port 3002, plain ws://)
// TLS:    CERT=/path/fullchain.pem KEY=/path/privkey.pem node relay.js   (wss://)
// Clients use it with ?server=wss://your-host:3002 (remembered per device).
'use strict';
const fs=require('fs');
const http=require('http');
const https=require('https');
const {WebSocketServer}=require('ws');

const PORT=+process.env.PORT||3002;
const GRACE_MS=120000;          // keep a room this long after a player drops (reconnect)
const MAX_MSG=64*1024;          // bytes
const LB_FILE=process.env.LB_FILE||__dirname+'/leaderboard.json';

const server=process.env.CERT&&process.env.KEY
  ?https.createServer({cert:fs.readFileSync(process.env.CERT),key:fs.readFileSync(process.env.KEY)})
  :http.createServer();
server.on('request',(req,res)=>{res.writeHead(200,{'content-type':'text/plain'});res.end('Kick League relay OK\n');});
const wss=new WebSocketServer({server,maxPayload:MAX_MSG});

const rooms=new Map(); // code -> {host, guest, hostGone, guestGone, timer}
let lb={};
try{lb=JSON.parse(fs.readFileSync(LB_FILE,'utf8'));}catch(e){}
let lbDirty=false;
setInterval(()=>{if(lbDirty){lbDirty=false;fs.writeFile(LB_FILE,JSON.stringify(lb),()=>{});}},10000);

const send=(ws,obj)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(obj));};
const validCode=c=>typeof c==='string'&&/^[A-Z0-9]{4,6}$/.test(c);
const cleanName=n=>String(n||'').replace(/[<>&"'`\\]/g,'').trim().slice(0,16);

function dropRoomLater(code){
  const r=rooms.get(code);if(!r)return;
  clearTimeout(r.timer);
  r.timer=setTimeout(()=>{
    const cur=rooms.get(code);
    if(cur&&(!cur.host||cur.host.readyState!==1)&&(!cur.guest||cur.guest.readyState!==1))rooms.delete(code);
  },GRACE_MS);
}

wss.on('connection',ws=>{
  ws.isAlive=true;
  ws.on('pong',()=>{ws.isAlive=true;});
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw);}catch(e){return;}
    if(!m||typeof m.type!=='string')return;
    switch(m.type){
      case 'ping':send(ws,{type:'pong'});break;
      case 'create':{
        if(!validCode(m.code))return send(ws,{type:'error',msg:'Ungültiger Code'});
        const r=rooms.get(m.code);
        if(r&&r.host&&r.host!==ws&&r.host.readyState===1)return send(ws,{type:'error',msg:'Code schon vergeben'});
        if(r){ // host reconnecting into its room
          r.host=ws;ws.room=m.code;ws.role='host';
          send(ws,{type:'rejoin'});
          if(r.guest&&r.guest.readyState===1){send(r.guest,{type:'opponent_rejoined'});send(ws,{type:'opponent_rejoined'});}
        } else {
          rooms.set(m.code,{host:ws,guest:null});ws.room=m.code;ws.role='host';
          send(ws,{type:'created',code:m.code});
        }
        break;
      }
      case 'join':{
        const code=String(m.code||'').toUpperCase();
        const r=rooms.get(code);
        if(!r||!r.host)return send(ws,{type:'error',msg:'Raum nicht gefunden'});
        if(r.guest&&r.guest!==ws&&r.guest.readyState===1)return send(ws,{type:'error',msg:'Raum ist voll'});
        const rejoin=!!r.guest;
        r.guest=ws;ws.room=code;ws.role='guest';
        send(ws,{type:'joined',code});
        if(r.host.readyState===1)send(r.host,{type:rejoin?'opponent_rejoined':'guest_joined'});
        break;
      }
      case 'relay':{
        const r=rooms.get(ws.room);if(!r)return;
        const other=ws.role==='host'?r.guest:r.host;
        send(other,{type:'relay',data:m.data});
        break;
      }
      case 'lb_record':{
        const upd=(name,won,g,og,conc,t)=>{
          name=cleanName(name);if(!name||name==='__bot__')return;
          const e=lb[name]||(lb[name]={name,games:0,wins:0,goals:0,ownGoals:0,conceded:0,playTime:0});
          e.games++;if(won)e.wins++;e.goals+=+g||0;e.ownGoals+=+og||0;e.conceded+=+conc||0;e.playTime+=+t||0;
        };
        upd(m.hostName,!!m.hostWon,m.hostGoals,m.hostOwnGoals,m.guestGoals,m.playTime);
        if(m.guestName!=='__bot__')upd(m.guestName,!m.hostWon,m.guestGoals,m.guestOwnGoals,m.hostGoals,m.playTime);
        lbDirty=true;send(ws,{type:'lb_ok'});
        break;
      }
      case 'lb_get':send(ws,{type:'lb_data',lb:Object.values(lb)});break;
    }
  });
  ws.on('close',()=>{
    const r=rooms.get(ws.room);if(!r)return;
    const other=ws.role==='host'?r.guest:r.host;
    if(other&&other.readyState===1)send(other,{type:'opponent_disconnected'});
    dropRoomLater(ws.room);
  });
});

// Drop dead sockets (phones that vanished without closing)
setInterval(()=>{wss.clients.forEach(ws=>{if(!ws.isAlive)return ws.terminate();ws.isAlive=false;try{ws.ping();}catch(e){}});},15000);

server.listen(PORT,()=>console.log('Kick League relay on port '+PORT));
