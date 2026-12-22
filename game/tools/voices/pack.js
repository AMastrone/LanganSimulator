// node pack.js lines.json mp3dir outdir : names each clip by the hash the game looks up
const fs=require('fs'),c=require('crypto'),[L,M,O]=process.argv.slice(2);
const src=fs.readFileSync(__dirname+'/../../src/06b_voices.js','utf8'),h=eval('(function '+/  (h\(s\)\{.*\}),\r?\n/.exec(src)[1]+')');
const seen={};let n=0,miss=[];for(const f of fs.readdirSync(O))if(f.endsWith('.mp3'))fs.unlinkSync(O+'/'+f);
for(const q of JSON.parse(fs.readFileSync(L,'utf8'))){const m=M+'/'+c.createHash('md5').update(q.k).digest('hex').slice(0,12)+'.mp3';if(!fs.existsSync(m)){miss.push(q.w);continue}const k=h(q.k);if(seen[k])throw'collision '+q.k;seen[k]=1;fs.copyFileSync(m,O+'/'+k+'.mp3');n++}
console.log(n,'packed; missing',[...new Set(miss)].join());
