// Shares ONLY the game file with phones on your own Wi-Fi. Close the window to stop.
const http=require('http'),fs=require('fs'),p=require('path'),os=require('os'),zlib=require('zlib');
const f=p.join(__dirname,'Langan Simulator.html'),gz=zlib.gzipSync(fs.readFileSync(f),{level:6}),PORT=8080;
const s=http.createServer((q,r)=>{if(q.url.split('?')[0]!=='/'){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Encoding':'gzip','Content-Length':gz.length,'Cache-Control':'no-cache'});r.end(gz)});
s.on('error',e=>{console.log(e.code==='EADDRINUSE'?'It is already running in another window.':e.message)});
s.listen(PORT,()=>{console.log('\n  On your phone (same Wi-Fi), open one of these in the browser:\n');for(const n of Object.values(os.networkInterfaces()))for(const a of n)if(a.family==='IPv4'&&!a.internal&&!a.address.startsWith('169.254'))console.log('     http://'+a.address+':'+PORT);console.log('\n  If Windows asks, allow it on PRIVATE networks. Close this window to stop sharing.\n')});
