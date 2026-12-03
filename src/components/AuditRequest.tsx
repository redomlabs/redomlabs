'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
type State='sending'|'done'|'form'|'error';
export function AuditRequest({ar,business,email,site,refCode}:{ar:boolean;business:string;email:string;site:string;refCode:string}){
 const valid=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
 const [state,setState]=useState<State>(valid(email)?'sending':'form');const [mail,setMail]=useState(email);const [biz,setBiz]=useState(business);const [url,setUrl]=useState(site);const sent=useRef(false);
 async function send(e?:string,b?:string,s?:string){setState('sending');
  try{const r=await fetch('/api/audit-request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:e??mail,business:b??biz,site:s??url,ref:refCode,locale:ar?'ar':'en'})});
   if(!r.ok)throw new Error();try{sessionStorage.setItem('audit-sent:'+(e??mail),'1')}catch{}setState('done')}catch{setState('error')}}
 useEffect(()=>{if(sent.current||!valid(email))return;sent.current=true;let done=false;try{done=sessionStorage.getItem('audit-sent:'+email)==='1'}catch{}
  if(done){setState('done');return}void send(email,business,site)},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const name=biz||(ar?'نشاطك':'your business');
 return <section className="section audit-request" aria-live="polite">
  {state==='sending'&&<div className="audit-card"><span className="audit-spinner" aria-hidden/><h1>{ar?'جارٍ تسجيل طلبك…':'Sending your request…'}</h1></div>}
  {state==='done'&&<div className="audit-card"><span className="audit-check" aria-hidden>✓</span><p className="eyebrow">{ar?'تم استلام الطلب':'Request received'}</p>
   <h1>{ar?`طلب المراجعة المجانية لـ ${name} وصلنا.`:`Your free audit for ${name} is on its way.`}</h1>
   <p>{ar?'سنراجع موقعك على الموبايل بأنفسنا ونرسل لك الملاحظات بالبريد الإلكتروني. لا التزام ولا مكالمة مطلوبة.':'We’ll review your site on a phone ourselves and email you the findings. No obligation and no call needed.'}</p>
   <ol className="audit-steps"><li>{ar?'مراجعة سرعة الصفحة وأول شاشة على الموبايل':'Speed and first screen on mobile'}</li><li>{ar?'أزرار الاتصال والحجز وطلب السعر':'Call, booking and quote buttons'}</li><li>{ar?'3 تحسينات عملية مرتبة حسب الأولوية':'3 practical fixes, in priority order'}</li></ol>
   {mail&&<p className="audit-note">{ar?'سنرسل المراجعة إلى':'We’ll send it to'} <strong dir="ltr">{mail}</strong></p>}
   <div className="audit-actions"><Link className="button button-secondary" href={`/${ar?'ar':'en'}/products`}>{ar?'منتجات بنيناها':'Products we built'}</Link><Link className="button button-secondary" href={`/${ar?'ar':'en'}/about`}>{ar?'من نحن':'About Redom Labs'}</Link></div></div>}
  {(state==='form'||state==='error')&&<form className="audit-card" onSubmit={e=>{e.preventDefault();if(valid(mail))void send()}}><p className="eyebrow">{ar?'مراجعة مجانية':'Free website audit'}</p>
   <h1>{ar?'أين نرسل المراجعة؟':'Where should we send your audit?'}</h1>
   {state==='error'&&<p className="audit-error" role="alert">{ar?'تعذر إرسال الطلب الآن. حاول مرة أخرى أو رد على رسالتنا مباشرة.':'We couldn’t send your request just now. Try again, or simply reply to our email.'}</p>}
   <label>{ar?'البريد الإلكتروني':'Email'}<input type="email" required dir="ltr" value={mail} onChange={e=>setMail(e.target.value)} autoComplete="email"/></label>
   <label>{ar?'اسم النشاط':'Business name'}<input value={biz} onChange={e=>setBiz(e.target.value)} maxLength={120}/></label>
   <label>{ar?'رابط الموقع':'Website'}<input dir="ltr" value={url} onChange={e=>setUrl(e.target.value)} maxLength={300} inputMode="url"/></label>
   <button className="button button-primary" type="submit">{ar?'أرسل لي المراجعة المجانية':'Send me my free audit'}</button></form>}
 </section>;
}
