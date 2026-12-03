import {NextResponse} from 'next/server';
import {timingSafeEqual,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
// Server-only outreach sender (Hostinger SMTP). Sends links unchanged, unlike the Gmail connector.
// Requires OUTREACH_KEY, SMTP_HOST, SMTP_PORT, SMTP_PASS in the host environment; none are committed.
export const runtime='nodejs';
const FROM_NAME='Tony from Redom Labs';
// The sender mailbox is fixed (not secret); only the password comes from the environment.
const SMTP_USER='support@redomlabs.com';
const banners:Record<string,string>={xmas:'xmas-banner.png',plain:'banner.png'};
const digest=(v:string)=>createHash('sha256').update(v).digest();
function authorized(req:Request){const key=process.env.OUTREACH_KEY||'';const got=req.headers.get('x-outreach-key')||'';return key.length>=32&&timingSafeEqual(digest(key),digest(got));}
async function bannerFile(name:string){for(const base of [process.cwd(),path.join(process.cwd(),'.next/standalone')]){try{return await readFile(path.join(base,'public/email',name))}catch{}}return null;}
let last=0;
// Configuration check without revealing secrets: username, host/port and password length only.
export async function GET(req:Request){
 if(!authorized(req))return NextResponse.json({error:'unauthorized'},{status:401});
 const {SMTP_HOST,SMTP_PORT,SMTP_PASS}=process.env;const pass=SMTP_PASS||'';
 return NextResponse.json({host:SMTP_HOST||null,port:SMTP_PORT||null,user:SMTP_USER,envUser:process.env.SMTP_USER||null,passLength:pass.length,passHasEdgeSpace:pass!==pass.trim(),passHasQuotes:/^["'].*["']$/.test(pass)});
}
export async function POST(req:Request){
 if(!authorized(req))return NextResponse.json({error:'unauthorized'},{status:401});
 const {SMTP_HOST,SMTP_PORT,SMTP_PASS}=process.env;
 if(!SMTP_HOST||!SMTP_PASS)return NextResponse.json({error:'smtp_not_configured'},{status:503});
 if(Number(req.headers.get('content-length')||0)>200000)return NextResponse.json({error:'size'},{status:413});
 let b;try{b=await req.json()}catch{return NextResponse.json({error:'invalid'},{status:400})}
 const to=typeof b?.to==='string'?b.to.trim():'',subject=typeof b?.subject==='string'?b.subject.trim():'',html=typeof b?.html==='string'?b.html:'',text=typeof b?.text==='string'?b.text:'';
 if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)||!subject||subject.length>200||/[\r\n]/.test(subject)||!text||text.length>20000||html.length>150000)return NextResponse.json({error:'invalid'},{status:400});
 const now=Date.now();if(now-last<4000)return NextResponse.json({error:'rate'},{status:429});last=now;
 const attachments=[];if(b.banner&&banners[b.banner]){const file=await bannerFile(banners[b.banner]);if(!file)return NextResponse.json({error:'banner_missing'},{status:500});attachments.push({filename:'redom-labs.png',content:file,cid:'att0',contentType:'image/png'});}
 const port=Number(SMTP_PORT||465);
 const tx=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,auth:{user:SMTP_USER,pass:SMTP_PASS}});
 try{const info=await tx.sendMail({from:{name:FROM_NAME,address:SMTP_USER},to,subject,text,html:html||undefined,attachments,
   headers:{'List-Unsubscribe':`<mailto:${SMTP_USER}?subject=unsubscribe>`}});
  return NextResponse.json({success:true,messageId:info.messageId,accepted:info.accepted,rejected:info.rejected})}
 catch(e){const err=e as {code?:string;responseCode?:number;response?:string};return NextResponse.json({error:'send_failed',code:err.code,responseCode:err.responseCode,response:String(err.response||'').slice(0,300)},{status:502})}
}
