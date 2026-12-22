/* dev: one-call setup after a reload */
(async()=>{for(const f of['test','look','scene'])await new Promise(r=>{const s=document.createElement('script');s.src='tools/'+f+'.js?'+Date.now();s.onload=r;document.head.append(s)});window.DEV=1})()
