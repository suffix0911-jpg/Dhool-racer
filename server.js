const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const page=path.join(__dirname,'index.html');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});fs.createReadStream(page).pipe(r)});
const wss=new WebSocketServer({server:srv,maxPayload:2000});let next=1;
wss.on('connection',ws=>{ws.id=String(next++);ws.at=null;ws.p={};ws.on('error',()=>{});
ws.on('message',d=>{try{const m=JSON.parse(d);ws.at=/^s[0-2]-[0-3]$/.test(m.at)?m.at:null;ws.p=m.p&&typeof m.p=='object'?m.p:{}}catch(e){}})});
setInterval(()=>{const all=[...wss.clients],counts=all.map(c=>c.at).filter(Boolean);
for(const c of all){if(c.readyState!==1||c.bufferedAmount>1e5)continue;c.send(JSON.stringify({me:c.id,counts,m:c.at?all.filter(o=>o.at===c.at).map(o=>({id:o.id,p:o.p})):[]}))}},60);
srv.listen(process.env.PORT||3000,()=>console.log('Server chal raha hai'));
