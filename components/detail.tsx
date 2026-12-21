'use client';

import {useRef,useState,useEffect} from 'react';
import Link from 'next/link';
import {ArrowLeft,ChevronLeft,ChevronRight,Maximize2,X,Share2,Settings} from 'lucide-react';
import {Button} from './ui/button';
import {useLanguage} from './language';
import type {Item} from '@/lib/item';

export default function Detail({item:d}:{item:Item}){
  const {hi,t}=useLanguage();
  const [idx,I]=useState(0),[zoom,Z]=useState(false),[shared,S]=useState(false);
  const start=useRef(0);
  const views=[{src:d.image,label:t('सामने','Front')},{src:d.backImage,label:t('पीछे','Back')},{src:d.sleeveImage,label:t('डिज़ाइन की बारीकी','Detail view')} ,...(d.extraImages||[]).map((src,i)=>({src,label:t('फ़ोटो ','Photo ')+(i+4)}))].filter(v=>v.src);
  const strip=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const bar=strip.current,thumb=bar?.children[idx] as HTMLElement|undefined;
    if(bar&&thumb)bar.scrollLeft=thumb.offsetLeft-(bar.clientWidth-thumb.offsetWidth)/2;
  },[idx]);
  const move=(n:number)=>I(i=>(i+n+views.length)%views.length);
  const val=(k:'category'|'name'|'neck'|'back'|'sleeve'|'fabric'|'work'|'description')=>hi?d[`${k}Hi`]||d[k]||'—':d[k]||'—';
  const labels={category:t('श्रेणी','Category'),neck:t('सामने का गला','Front neck'),back:t('पीछे का गला','Back neck'),sleeve:t('आस्तीन','Sleeve'),fabric:t('कपड़ा','Fabric'),work:t('सजावट','Decoration')};
  async function share(){
    try {
      if(navigator.share)await navigator.share({title:val('name'),url:location.href});
      else {await navigator.clipboard.writeText(location.href);S(true);}
    }catch{}
  }
  return <main className="app-shell detail-shell">
    <header className="app-header">
      <Button asChild variant="ghost" className="icon-button"><Link href="/" aria-label={t('वापस','Back')}><ArrowLeft/></Link></Button>
      <strong>{t('डिज़ाइन विवरण','Design details')}</strong>
      <Button asChild variant="ghost" className="icon-button"><Link href="/settings" aria-label={t('सेटिंग्स','Settings')}><Settings/></Link></Button>
    </header>
    <div className="detail-grid">
      <section>
        <div className="photo-stage" tabIndex={0} aria-label={t('डिज़ाइन की तस्वीरें','Design photo gallery')} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}} onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const delta=e.changedTouches[0].clientX-start.current;if(Math.abs(delta)>45)move(delta<0?1:-1)}}>
          <img key={views[idx].src} src={views[idx].src} alt={val('name')+' — '+views[idx].label} className="detail-photo"/>
          {views.length>1&&<>
            <button className="photo-control left-3" aria-label={t('पिछला','Previous')} onClick={()=>move(-1)}><ChevronLeft/></button>
            <button className="photo-control right-3" aria-label={t('अगला','Next')} onClick={()=>move(1)}><ChevronRight/></button>
          </>}
          <button className="absolute bottom-3 right-3 icon-button bg-card shadow-sm" aria-label={t('बड़ा देखें','Enlarge')} onClick={()=>Z(true)}><Maximize2 size={20}/></button>
          <span className="absolute bottom-3 left-3 rounded-full bg-black/70 text-white px-3 py-1 text-sm" aria-live="polite">{idx+1} / {views.length}</span>
        </div>
        <p className="text-center text-sm py-3 text-muted-foreground">{views[idx].label}{views.length>1&&' · '+t('अन्य फोटो देखें','Explore other views')}</p>
        <div ref={strip} className="photo-strip">
          {views.map((v,i)=><button key={i} aria-pressed={idx===i} onClick={()=>I(i)} className={'view-thumb '+(idx===i?'active-thumb':'')}><img loading="lazy" src={v.src} alt=""/><span>{v.label}</span></button>)}
        </div>
      </section>
      <section className="p-5 sm:p-7">
        <span className="detail-category">{val('category')}</span>
        <div className="flex items-start justify-between gap-3 mt-3"><h1 className="text-3xl font-bold tracking-tight">{val('name')}</h1><Button variant="outline" className="icon-button" aria-label={t('शेयर','Share')} onClick={share}><Share2 size={20}/></Button></div>
        {shared&&<p role="status" className="text-sm text-primary mt-2">{t('लिंक कॉपी हुआ','Link copied')}</p>}
        <p className="text-sm text-muted-foreground mt-2 break-all">{t('डिज़ाइन नंबर','Design ID')}: {d._id}</p>
        { (d.description||d.descriptionHi) && <><h2 className="font-semibold mt-7">{t('डिज़ाइन के बारे में','About this design')}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{val('description')}</p></>}
        <dl className="mt-6">
          {(['category','neck','back','sleeve','fabric','work'] as const).filter(k=>d[k]||(hi&&d[`${k}Hi`])).map(k=><div key={k} className="flex justify-between items-start gap-4 border-b py-3 last:border-b-0"><dt className="text-muted-foreground">{labels[k]}</dt><dd className="font-semibold text-right">{val(k)}</dd></div>)}
        </dl>
      </section>
    </div>
    {zoom&&<div role="dialog" aria-modal="true" aria-label={t('बड़ी तस्वीर','Enlarged photo')} className="fixed inset-0 z-[70] bg-black flex flex-col" onKeyDown={e=>{if(e.key==='Escape')Z(false)}}>
      <button autoFocus className="self-end text-white p-5" aria-label={t('बंद करें','Close')} onClick={()=>Z(false)}><X/></button>
      <div className="flex-1 overflow-auto"><img src={views[idx].src} alt={views[idx].label} className="min-w-full w-[150%] max-w-none object-contain"/></div>
    </div>}
  </main>;
}
