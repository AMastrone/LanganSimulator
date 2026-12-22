// node tools/build.js : packs everything into one double-clickable HTML file
const fs=require('fs'),p=require('path'),R=p.join(__dirname,'..'),rd=f=>fs.readFileSync(p.join(R,f));
const A={};for(const f of fs.readdirSync(p.join(R,'assets')))if(f.endsWith('.jpg'))A[f.slice(0,-4)]='data:image/jpeg;base64,'+rd('assets/'+f).toString('base64');
const data='const ASSETS='+JSON.stringify(A)+';\nconst MAPDATA='+rd('assets/map.json')+';\nconst FACEN='+rd('assets/facenames.json')+';\n';
fs.mkdirSync(p.join(R,'build'),{recursive:true});fs.writeFileSync(p.join(R,'build/data.js'),data);
const V={},vd=p.join(R,'assets/voices');if(fs.existsSync(vd))for(const f of fs.readdirSync(vd))if(f.endsWith('.mp3'))V[f.slice(0,-4)]=fs.readFileSync(p.join(vd,f)).toString('base64');fs.writeFileSync(p.join(R,'build/vox.js'),'const VOXD='+JSON.stringify(V)+';\n');
const s=c=>c.replace(/<\/script/gi,'<\\/script');let h=rd('index.html').toString();
h=h.replace(/<link rel="stylesheet" href="([^"]+)">/g,(m,f)=>'<style>'+rd(f)+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(m,f)=>'<script>'+s(rd(f).toString())+'</script>');
fs.writeFileSync(p.join(R,'..','Langan Simulator.html'),h);console.log((h.length/1e6).toFixed(1)+' MB');
