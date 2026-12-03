import {NextResponse} from 'next/server';
import {contactClient} from '../../../lib/contact-service';
import {createHash} from 'node:crypto';
// Records a free-audit request coming from an outreach email link (/[locale]/free-audit).
const attempts=new Map<string,{count:number;until:number}>();
const clean=(v:unknown,max:number)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
export async function POST(request:Request){
 let origin:URL;try{origin=new URL(request.headers.get('origin')||'')}catch{return NextResponse.json({error:'origin'},{status:403})}
 if(origin.host!==request.headers.get('host')||!['https:','http:'].includes(origin.protocol))return NextResponse.json({error:'origin'},{status:403});
 if(Number(request.headers.get('content-length')||0)>4000)return NextResponse.json({error:'size'},{status:413});
 const now=Date.now();for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);
 const key=createHash('sha256').update(request.headers.get('x-forwarded-for')||'unknown').digest('hex');const v=attempts.get(key)||{count:0,until:now+600000};
 if(v.count>=4)return NextResponse.json({error:'rate'},{status:429});v.count++;attempts.set(key,v);
 let body;try{const raw=await request.text();if(raw.length>4000)return NextResponse.json({error:'size'},{status:413});body=JSON.parse(raw)}catch{return NextResponse.json({error:'invalid'},{status:400})}
 if(!body||typeof body!=='object'||body.hp)return NextResponse.json({error:'invalid'},{status:400});
 const email=clean(body.email,254).toLowerCase(),business=clean(body.business,120),site=clean(body.site,300),ref=clean(body.ref,40),note=clean(body.note,1000),locale=body.locale==='ar'?'ar':'en';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:'email'},{status:400});
 const message=['Free website audit request (outreach email link).',business&&`Business: ${business}`,site&&`Website: ${site}`,ref&&`Ref: ${ref}`,note&&`Note: ${note}`].filter(Boolean).join('\n');
 try{const {error}=await contactClient().from('contact_inquiries').insert({name:business||'Free audit request',email,project_type:'website',message,locale});if(error)throw error;return NextResponse.json({success:true})}catch{return NextResponse.json({error:'unavailable'},{status:503})}
}
