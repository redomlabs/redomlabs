import {notFound} from 'next/navigation';
import {AuditRequest} from '../../../components/AuditRequest';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return {title:locale==='ar'?'مراجعة مجانية لموقعك':'Your free website audit',robots:{index:false,follow:false}};}
const pick=(v:string|string[]|undefined,max:number)=>(Array.isArray(v)?v[0]:v||'').slice(0,max);
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const {locale}=await params;if(locale!=='ar'&&locale!=='en')notFound();const q=await searchParams;
 return <div className="inner-page"><AuditRequest ar={locale==='ar'} business={pick(q.b,120)} email={pick(q.e,254)} site={pick(q.s,300)} refCode={pick(q.ref,40)}/></div>;
}
