const fs=require('fs'),A=require('internal/deps/acorn/acorn/dist/acorn');const D=process.argv[2];const L=new Map(),odd=[];
const W=(n,f)=>{if(!n||typeof n.type!=='string')return;f(n);for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(q=>q&&W(q,f));else if(v&&typeof v.type==='string')W(v,f)}};
const DR=/DRUG:\[(.*?)\],\n/.exec(fs.readFileSync(D+'/09_quests.js','utf8'))[1];const drug=eval('['+DR+']');let decl={};
const U=a=>a.some(x=>!x)?null:a.flat();
const str=(n,s)=>{if(!n)return null;const T=n.type;if(T==='Literal')return typeof n.value==='string'?[n.value]:null;
 if(T==='TemplateLiteral'){let o=[n.quasis[0].value.cooked];for(let i=0;i<n.expressions.length;i++){const e=s.slice(n.expressions[i].start,n.expressions[i].end),v=e==='d.toUpperCase()'?drug.map(x=>x.toUpperCase()):e==='c.d'?drug:str(n.expressions[i],s);if(!v)return null;o=o.flatMap(a=>v.map(b=>a+b+n.quasis[i+1].value.cooked))}return o}
 if(T==='ConditionalExpression')return U([str(n.consequent,s),str(n.alternate,s)]);if(T==='LogicalExpression'){return U([str(n.left,s),str(n.right,s)].filter(x=>x).concat(n.operator==='&&'?[]:[]))}
 if(T==='BinaryExpression'&&n.operator==='+'){const a=str(n.left,s),b=str(n.right,s);return a&&b?a.flatMap(x=>b.map(y=>x+y)):null}
 if(T==='CallExpression'&&n.callee.name==='pick'&&n.arguments[0].type==='ArrayExpression')return U(n.arguments[0].elements.map(e=>str(e,s)));
 if(T==='ArrayExpression')return U(n.elements.map(e=>str(e,s)));if(T==='ObjectExpression')return U(n.properties.map(e=>str(e.value,s)));
 if(T==='MemberExpression'&&n.computed){if(n.object.type==='Identifier'){const d=decl[n.object.name];return d?d.map(x=>str(x,s)).filter(x=>x&&x[0]&&/ /.test(x[0])).flat():null}return str(n.object,s)}return null};
const G={civ:['m0','m1','m2','f0','f1'],flee:['m0','m1','m2','f0','f1'],fight:['m0','m1','m2'],copf:['m0','m1','m2'],bass:['m0','m1','m2'],lang:['m0','m1','m2'],mblf:['m0','m1'],mafia:['m0','m1','m2'],ally:['m0','m1','m2']};
const PLACE=new Set(['ship','circlej','cj_door','church','aquarium','little']),add=(w,t,es,f,it)=>{if(/[a-zA-Z]/.test(t)&&!PLACE.has(w))L.set(w+'|'+t,{w,t,es:es?1:0,f,it:it?1:0})};
for(const f of fs.readdirSync(D).sort()){if(!f.endsWith('.js')||f==='09d_phone.js')continue;const s=fs.readFileSync(D+'/'+f,'utf8'),T=A.parse(s,{ecmaVersion:'latest'});decl={};W(T,n=>{if(n.type==='VariableDeclarator'&&n.id.name&&n.init)(decl[n.id.name]=decl[n.id.name]||[]).push(n.init)});
 const one=(n)=>{if(n.elements.length<2||n.elements.length>3||!n.elements[0]||!n.elements[1])return;const w=str(n.elements[0],s);if(!w||!w.every(x=>/^[a-z_0-9]+$/.test(x)))return;const o=n.elements[2];if(o&&o.type!=='ObjectExpression')return;const t=str(n.elements[1],s);if(!t){odd.push(f+' '+s.slice(n.start,n.end).slice(0,150));return}if(!t.some(x=>/\s|[.!?]/.test(x)))return;const es=o&&o.properties.some(p=>p.key.name==='en');for(const a of w)for(const b of t)add(a,b,es,f,o&&o.properties.some(p=>p.key.name==='it'))};
 W(T,n=>{if(n.type==='ArrayExpression')one(n);
  if(n.type==='VariableDeclarator'&&n.id.name==='BARKS')for(const p of n.init.properties)for(const t of str(p.value,s))for(const g of G[p.key.name]||['m0','f0'])add(g,t,0,f,p.key.name==='mafia'&&2);
  if(n.type==='VariableDeclarator'&&n.id.name==='LASTW')for(const p of n.init.properties)for(const t of str(p.value,s))add(p.key.name,t,p.key.name==='abuela',f);
  if(n.type==='VariableDeclarator'&&n.id.name==='BUDDY')for(const p of n.init.properties)add(p.key.name,str(p.value.elements[1],s)[0],0,f);
  const BV={BK:'gary',JB:'johnny',ML:'matteo'};if(n.type==='VariableDeclarator'&&BV[n.id.name]&&f.startsWith('09')&&n.init.type==='ArrayExpression')for(const t of str(n.init,s)||[])add(BV[n.id.name],t,0,f);
  if(n.type==='VariableDeclarator'&&n.id.name==='L'&&f==='09j_end.js'&&n.init.type==='ArrayExpression'&&n.init.elements[0]?.elements?.length===2&&s.slice(n.start,n.start+30).includes("That's one"))n.init.elements.forEach((e,i)=>{const[a,b]=str(e,s);add('gary',a,0,f);add(i<2?'gary':'you',b,0,f)});
  if(n.type==='CallExpression'&&n.callee.name==='P'&&f==='09j_end.js'&&n.arguments.length>=3){const t=str(n.arguments[2],s);if(t)for(const x of t)add('titi',x,0,f);else odd.push('SLIDE '+s.slice(n.start,n.start+160))}
  if(n.type==='CallExpression'&&s.slice(n.callee.start,n.callee.end)==='UI.bark'&&n.arguments[0].name==='j')for(const x of str(n.arguments[1],s)||[])add('jose',x,0,f);
  if(n.type==='VariableDeclarator'&&n.id.name==='JL')for(const t of str(n.init,s))add('jose',t,0,f);if(n.type==='VariableDeclarator'&&n.id.name==='TL')for(const t of str(n.init,s))add('titi',t,0,f);
  if(n.type==='CallExpression'&&s.slice(n.callee.start,n.callee.end)==='UI.bark'&&n.arguments[1]){const t=str(n.arguments[1],s);if(t)for(const x of t)for(const g of ['m0','m1','m2'])add(g,x,0,f)}})}
for(const n of ['the car wash','PORKER','COLEMAN'])add('bigbass',`Get over to ${n}. There's money layin' on the ground and it ain't gonna launder itself.`,0,'x');
add('noel','Hmm. But I like your confidence. We\'ll go with yours.',0,'x');
/* expand: you -> two voices, {name} -> Thomas/Joseph/other */
const O=[],sp=t=>t.replace(/^\*[^*]*\*\s*/,'');for(const q of L.values()){const V=q.w==='you'?['youm','youf']:[q.w];for(const w of V){if(q.t.includes('{name}'))for(const[k,n]of[['T','Thomas'],['J','Joseph'],['','Langan']]){if(w==='youf'&&k)continue;if(w==='youm'&&!k)continue;O.push({k:w+k+'|'+q.t,w,s:sp(q.t).replace(/\{name\}/g,n),es:q.es,it:q.it})}else O.push({k:w+'|'+q.t,w,s:sp(q.t),es:q.es,it:q.it})}}
fs.writeFileSync(process.argv[3],JSON.stringify(O));const c={};let n=0;O.forEach(o=>{c[o.w]=(c[o.w]||0)+1;n+=o.s.length});console.log(O.length,n,JSON.stringify(c));console.log(odd.filter(o=>!/,\s*-?\d+\]|S\./.test(o)).join('\n'));
