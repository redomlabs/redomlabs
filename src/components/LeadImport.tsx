'use client';
import {useEffect,useRef,useState} from 'react';
import {countries,fields,safeUrl,stages,type HubRow} from '../lib/automation';
import {saveAutomation} from '../app/(admin)/admin/[locale]/automation-actions';

const MAX_ROWS=200,MAX_FILE=2_000_000;
type Status='new'|'duplicate'|'invalid'|'saved'|'failed';
type Item={key:string;file:string;row:Record<string,unknown>;company:string;domain:string;status:Status;reason:string};

export function domainOf(v:unknown){try{const u=new URL(String(v));return u.hostname.toLowerCase().replace(/^www\./,'')}catch{return ''}}
const countryAlias:Record<string,string>={UK:'GB',USA:'US','UNITED STATES':'US','UNITED KINGDOM':'GB'};

// Map common export shapes onto the lead fields; unknown keys are dropped by the server whitelist.
function clean(input:Record<string,unknown>){
 const row:Record<string,unknown>={};
 const pick=(...keys:string[])=>{for(const k of keys)if(input[k]!==undefined&&input[k]!==null&&input[k]!=='')return input[k];return undefined};
 for(const key of fields.leads)if(input[key]!==undefined&&input[key]!==null)row[key]=input[key];
 row.company=String(pick('company','name','business')??'').trim();
 row.website=String(pick('website','site','url')??'').trim();
 const c=String(pick('country')??'').trim().toUpperCase();row.country=countryAlias[c]||c;
 row.source_url=String(pick('source_url','evidence_url','website','site')??'').trim();
 if(!row.source)row.source='import';
 for(const k of ['fit','need','reach'])if(row[k]!==undefined)row[k]=Number(row[k]);
 if(typeof row.suppressed==='string')row.suppressed=row.suppressed==='true';
 if(row.stage&&!(stages as readonly string[]).includes(String(row.stage)))delete row.stage;
 for(const k of ['notes','needs'])if(typeof row[k]==='string'&&String(row[k]).length>6000)row[k]=String(row[k]).slice(0,5990)+'…';
 for(const [k,v] of Object.entries(row))if(typeof v==='string'&&!['notes','needs'].includes(k)&&v.length>500)row[k]=v.slice(0,500);
 return row;
}

export function LeadImport({ar,open,onClose,existing,markets,onImported}:{ar:boolean;open:boolean;onClose:()=>void;existing:HubRow[];markets:HubRow[];onImported:()=>Promise<void>}){
 const t=(a:string,b:string)=>ar?a:b;
 const dialog=useRef<HTMLDialogElement>(null),fileInput=useRef<HTMLInputElement>(null);
 const [items,setItems]=useState<Item[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0),[drag,setDrag]=useState(false),[paste,setPaste]=useState(''),[showPaste,setShowPaste]=useState(false),[done,setDone]=useState(false);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal();else if(!open)dialog.current?.close()},[open]);

 function reset(){setItems([]);setError('');setProgress(0);setPaste('');setShowPaste(false);setDone(false)}
 function close(){if(busy)return;reset();onClose()}

 function analyse(sources:{name:string;text:string}[]){
  setError('');setDone(false);
  const taken=new Set(existing.map(r=>String(r.domain||domainOf(r.website))).filter(Boolean));
  const enabled=new Set(markets.filter(m=>m.enabled).map(m=>m.id));
  const next:Item[]=[...items];const seen=new Set(next.filter(i=>i.status==='new').map(i=>i.domain));
  for(const s of sources){
   let list:unknown;
   try{list=JSON.parse(s.text)}catch{setError(t(`الملف ${s.name} مش JSON صالح.`,`${s.name} is not valid JSON.`));continue}
   if(list&&typeof list==='object'&&!Array.isArray(list)&&Array.isArray((list as {leads?:unknown}).leads))list=(list as {leads:unknown[]}).leads;
   if(!Array.isArray(list)){setError(t(`الملف ${s.name} لازم يكون قائمة (Array) من العملاء.`,`${s.name} must contain an array of leads.`));continue}
   list.forEach((raw,n)=>{
    const key=`${s.name}-${n}-${next.length}`;
    if(!raw||typeof raw!=='object'||Array.isArray(raw)){next.push({key,file:s.name,row:{},company:`#${n+1}`,domain:'',status:'invalid',reason:t('سجل غير صالح','Not an object')});return}
    const row=clean(raw as Record<string,unknown>),domain=domainOf(row.website);let status:Status='new',reason='';
    if(!row.company)[status,reason]=['invalid',t('اسم الشركة ناقص','Company missing')];
    else if(!safeUrl(String(row.website)))[status,reason]=['invalid',t('الموقع لازم يكون https','Website must be an https:// URL')];
    else if(!countries[String(row.country)])[status,reason]=['invalid',t(`دولة غير مدعومة (${row.country||'—'})`,`Unsupported country (${row.country||'—'})`)];
    else if(!enabled.has(String(row.country)))[status,reason]=['invalid',t(`سوق ${countries[String(row.country)][0]} متوقف. فعّله من التكاملات والأسواق.`,`${countries[String(row.country)][1]} market is off. Enable it in Integrations & markets.`)];
    else if(!safeUrl(String(row.source_url)))[status,reason]=['invalid',t('رابط المصدر لازم يكون https','Source URL must be https://')];
    else if(row.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(row.email)))[status,reason]=['invalid',t('البريد غير صالح','Invalid email')];
    else if(taken.has(domain))[status,reason]=['duplicate',t('موجود بالفعل','Already in leads')];
    else if(seen.has(domain))[status,reason]=['duplicate',t('مكرر في الملف','Repeated in file')];
    if(status==='new')seen.add(domain);
    next.push({key,file:s.name,row,company:String(row.company||`#${n+1}`),domain,status,reason});
   });
  }
  if(next.length>MAX_ROWS){setError(t(`الحد الأقصى ${MAX_ROWS} سجل في المرة.`,`Up to ${MAX_ROWS} records per import.`));next.length=MAX_ROWS}
  setItems(next);
 }

 async function readFiles(list:FileList|null){
  if(!list?.length)return;
  const sources:{name:string;text:string}[]=[];
  for(const f of Array.from(list)){
   if(!/\.json$/i.test(f.name)&&f.type!=='application/json'){setError(t(`${f.name}: ارفع ملفات JSON فقط.`,`${f.name}: only JSON files are supported.`));continue}
   if(f.size>MAX_FILE){setError(t(`${f.name} أكبر من 2 ميجا.`,`${f.name} is larger than 2 MB.`));continue}
   sources.push({name:f.name,text:await f.text()});
  }
  if(sources.length)analyse(sources);
  if(fileInput.current)fileInput.current.value='';
 }

 async function run(){
  const queue=items.filter(i=>i.status==='new');if(!queue.length)return;
  setBusy(true);setProgress(0);setError('');
  const update=(key:string,patch:Partial<Item>)=>setItems(list=>list.map(i=>i.key===key?{...i,...patch}:i));
  let n=0;
  for(const item of queue){
   try{const r=await saveAutomation('leads',{...item.row,id:crypto.randomUUID(),revision:0});
    update(item.key,r.ok?{status:'saved',reason:''}:{status:r.reason==='duplicate'?'duplicate':'failed',reason:r.reason==='duplicate'?t('موجود بالفعل','Already in leads'):t('رفضه الخادم. راجع الحقول.','Rejected by the server. Check the fields.')});
   }catch{update(item.key,{status:'failed',reason:t('انقطع الاتصال','Connection failed')})}
   setProgress(++n);
  }
  await onImported();setBusy(false);setDone(true);
 }

 const count=(s:Status)=>items.filter(i=>i.status===s).length;
 const pending=count('new'),label:Record<Status,string>={new:t('جديد','New'),duplicate:t('مكرر','Duplicate'),invalid:t('غير صالح','Invalid'),saved:t('تم','Imported'),failed:t('فشل','Failed')};

 return <dialog ref={dialog} className="hub-dialog lead-import" onCancel={e=>{e.preventDefault();close()}}>
  <header><h2>{t('استيراد عملاء','Import leads')}</h2><button type="button" disabled={busy} onClick={close}>{t('إغلاق','Close')}</button></header>
  {!items.length&&<>
   <div className={`import-drop${drag?' is-drag':''}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void readFiles(e.dataTransfer.files)}}>
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
    <p><strong>{t('اسحب ملفات JSON هنا','Drop JSON files here')}</strong><br/>{t('أو اختارها من جهازك. ينفع أكتر من ملف مرة واحدة.','or choose them from your device. Several files at once are fine.')}</p>
    <button type="button" className="button" onClick={()=>fileInput.current?.click()}>{t('اختيار ملفات','Choose files')}</button>
    <input ref={fileInput} type="file" accept=".json,application/json" multiple hidden onChange={e=>void readFiles(e.target.files)}/>
   </div>
   <p className="hub-caption">{t('المطلوب لكل عميل: اسم الشركة، والموقع بـ https، والدولة (US أو GB، وUK بتتحول GB تلقائي). باقي الحقول اختيارية. أي شركة موجودة بالفعل بتتخطى ومش بتتعدل.','Required: company, website (https) and country (US or GB; UK is converted to GB). Other fields are optional. Companies that already exist are skipped, never overwritten.')}</p>
   <button type="button" className="import-link" onClick={()=>setShowPaste(v=>!v)} aria-expanded={showPaste}>{showPaste?t('إخفاء اللصق','Hide paste'):t('أو الصق JSON بدل الملف','Or paste JSON instead')}</button>
   {showPaste&&<div className="import-paste"><textarea aria-label="JSON" rows={7} value={paste} onChange={e=>setPaste(e.target.value)} placeholder='[{"company":"…","website":"https://…","country":"US"}]'/><button type="button" disabled={!paste.trim()} onClick={()=>analyse([{name:t('نص ملصوق','Pasted text'),text:paste}])}>{t('مراجعة','Review')}</button></div>}
  </>}
  {items.length>0&&<>
   <div className="import-summary" role="status">
    {(['new','saved','duplicate','invalid','failed'] as Status[]).filter(s=>count(s)).map(s=><span key={s} className={`import-chip is-${s}`}>{label[s]} {count(s)}</span>)}
    {busy&&<span className="import-progress">{progress}/{items.filter(i=>i.status==='new').length+progress}</span>}
   </div>
   {busy&&<progress className="import-bar" max={progress+pending} value={progress}/>}
   <ul className="import-rows">{items.map(i=><li key={i.key} className={`is-${i.status}`}>
    <div><strong>{i.company}</strong><span>{[i.domain,String(i.row.country||''),String(i.row.email||'')].filter(Boolean).join(' · ')}</span></div>
    <span className={`import-chip is-${i.status}`} title={i.reason||undefined}>{i.reason||label[i.status]}</span>
   </li>)}</ul>
   <footer className="import-actions">
    {!done&&<button type="button" disabled={busy} onClick={()=>fileInput.current?.click()}>{t('إضافة ملف تاني','Add another file')}</button>}
    {!done&&<button type="button" disabled={busy} onClick={reset}>{t('مسح','Clear')}</button>}
    {done?<button type="button" className="button" onClick={close}>{t('تم','Done')}</button>:<button type="button" className="button" disabled={busy||!pending} onClick={()=>void run()}>{busy?t('جارٍ الاستيراد…','Importing…'):t(`استيراد ${pending} عميل`,`Import ${pending} leads`)}</button>}
    <input ref={fileInput} type="file" accept=".json,application/json" multiple hidden onChange={e=>void readFiles(e.target.files)}/>
   </footer>
  </>}
  {error&&<p className="hub-notice import-error" role="alert">{error}</p>}
 </dialog>;
}
