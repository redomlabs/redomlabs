const {chromium}=require('playwright');const {spawn}=require('child_process');
const [lang,kind,out]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const mob=kind==='mob';
const p=await b.newPage({viewport:mob?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:mob?2:1});
await p.goto('http://localhost:3100/'+lang,{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(6000);
await p.addStyleTag({content:'nextjs-portal{display:none!important}html{scroll-behavior:auto!important}'});
const max=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);const end=Math.min(max,mob?3200:2300);
const fps=30,frames=210;const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','slow',out]);
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
for(let i=0;i<frames;i++){const x=Math.max(0,Math.min(1,(i-15)/(frames-40)));await p.evaluate(y=>window.scrollTo(0,y),Math.round(ease(x)*end));await p.waitForTimeout(20);
const buf=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('ok',out)})();
