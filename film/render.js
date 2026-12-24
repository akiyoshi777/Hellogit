// node render.js out/ [--still 14,25] [--w 1920 --h 804 --s 1] [--part 0/2]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]};
(async()=>{const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.goto('file://'+path.resolve(__dirname,'index.html')+`?w=${arg('w',1920)}&h=${arg('h',804)}&s=${arg('s',1)}`);await p.evaluate(()=>ready);
const st=arg('still'),[k,n]=arg('part','0/1').split('/').map(Number);
const fr=st?st.split(',').map(x=>Math.round(x*24)):[...Array(await p.evaluate(()=>DUR)*24).keys()].filter(i=>i%n==k);
for(const f of fr){const fn=path.join(out,String(f).padStart(5,'0')+'.jpg');if(!st&&fs.existsSync(fn))continue;const t0=Date.now();const d=await p.evaluate(([t,q])=>shot(t,q),[f/24,.97]);fs.writeFileSync(fn+'.tmp',Buffer.from(d,'base64'));fs.renameSync(fn+'.tmp',fn);if(st||f%100<n)console.log(f,(f/24).toFixed(2),Date.now()-t0,'ms')}
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
