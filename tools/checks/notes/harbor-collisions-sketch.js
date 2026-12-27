const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const root='/tmp/rb/out'; const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]); if(f.endsWith('/'))f+='index.html'; const ok=fs.existsSync(f)&&fs.statSync(f).isFile(); r.setHeader('Content-Type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':'text/html'); r.end(ok?fs.readFileSync(f):'');}).listen(5521);
const animals=['manta','octopus','turtle','jellyfish','dumbo','squid','seahorse','sailfish','narwhal','anglerfish'];
const visitors=['seadragon','sunfish','whaleshark','humpback','puffer'];
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1260,height:960}});
 for (const frame of ['tall','wide']) for (const a of animals) for (const v of visitors) {
  await p.goto(`http://localhost:5521/?harbor=${a},nautilus&visitor=${v}&frame=${frame}`); await p.waitForTimeout(300);
  const hit = await p.evaluate(([a,v])=>{const box=k=>{const e=document.querySelector('.harbor-scene .animal--'+k); return e&&e.getBoundingClientRect();};
    const out=[]; for (let t=0;t<=90000;t+=500){ document.getAnimations().forEach(x=>{x.pause(); x.currentTime=t;});
      const S=document.querySelector('.harbor-scene svg').getBoundingClientRect(); const n=box('nautilus'), o=[box(a),box(v)]; if(!n||n.right<S.left||n.left>S.right) continue; for (const [i,q] of o.entries()) if(n&&q&&q.width&&q.left<S.right&&q.right>S.left&&!(q.right<n.left||q.left>n.right||q.bottom<n.top||q.top>n.bottom)) out.push((i?'visitor':'animal')+'@'+t/1000);}
    return out.slice(0,3);},[a,v]);
  if (hit.length) console.log(frame,a,v,hit.join(' '));
 }
 await b.close(); srv.close();})();
