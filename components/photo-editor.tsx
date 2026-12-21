'use client';
import {useEffect,useState,useRef} from 'react';
import {ArrowLeft,ArrowRight,ImagePlus,Trash2} from 'lucide-react';
import {minimumPhotos,validPhoto} from '@/lib/photos';
import {useLanguage} from './language';
import {Card} from './ui/card';
import {Button} from './ui/button';

type Photo=string|File;
function Preview({photo}:{photo:Photo}){
  const [url,setUrl]=useState('');
  useEffect(()=>{
    if(typeof photo==='string')return;
    const src=URL.createObjectURL(photo);
    setUrl(src);
    return ()=>URL.revokeObjectURL(src);
  },[photo]);
  return <img src={typeof photo==='string'?photo:url||undefined} alt=""/>;
}
export function PhotoEditor({photos,change,busy}:{photos:Photo[];change:(p:Photo[])=>void;busy:boolean}){
  const {t}=useLanguage();
  const input=useRef<HTMLInputElement>(null);
  const [warning,setWarning]=useState('');
  function add(files:File[]){
    const next=[...photos];
    let skipped=0;
    for(const file of files){
      if(!validPhoto(file)||next.some(p=>typeof p!=='string'&&p.name===file.name&&p.lastModified===file.lastModified&&p.size===file.size)){
        skipped++;continue;
      }
      next.push(file);
    }
    setWarning(skipped?t('अमान्य या दोबारा चुनी गई फ़ोटो छोड़ी गईं।','Skipped invalid or duplicate photos.'):'');
    change(next);
  }
  function move(i:number,j:number){
    const next=[...photos];
    [next[i],next[j]]=[next[j],next[i]];
    change(next);
  }
  return <Card className="editor-photos">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2>{t('फ़ोटो','Photos')} · {photos.length}</h2>
      <input ref={input} className="hidden" type="file" multiple accept="image/jpeg,image/png,image/webp"
        onChange={e=>{add(Array.from(e.target.files||[]));e.target.value=''}}/>
      <Button disabled={busy} variant="outline" type="button" onClick={()=>input.current?.click()}><ImagePlus size={18}/>{t('फ़ोटो जोड़ें','Add photos')}</Button>
    </div>
    <div>
      <p className="text-sm">{t('कम से कम 3 फ़ोटो जोड़ें। पहली तीन फ़ोटो का क्रम रखें: सामने, पीछे और बारीकी।','Add at least 3 photos. Put the front, back and detail views first.')}</p>
      <small>{t('हर फ़ोटो 5 MB तक','Up to 5 MB per photo')} · JPEG, PNG, WebP</small>
    </div>
    {warning&&<p role="alert" className="text-sm text-primary">{warning}</p>}
    <div className="photo-tiles">
      {photos.map((p,i)=><div key={typeof p==='string'?p:p.name+p.size+p.lastModified}>
        <Preview photo={p}/>
        <strong>{i+1} · {[t('सामने','Front'),t('पीछे','Back'),t('बारीकी','Detail')][i]||t('अन्य','Extra')}</strong>
        <div className="flex justify-center">
          <Button className="icon-button" variant="ghost" type="button" disabled={busy||i===0} aria-label={t('पहले रखें ','Move earlier ')+(i+1)} onClick={()=>move(i,i-1)}><ArrowLeft size={17}/></Button>
          <Button className="icon-button text-rose-600 dark:text-rose-300" variant="ghost" type="button" disabled={busy} aria-label={t('फ़ोटो हटाएँ ','Remove photo ')+(i+1)} onClick={()=>change(photos.filter((_,j)=>j!==i))}><Trash2 size={17}/></Button>
          <Button className="icon-button" variant="ghost" type="button" disabled={busy||i===photos.length-1} aria-label={t('बाद में रखें ','Move later ')+(i+1)} onClick={()=>move(i,i+1)}><ArrowRight size={17}/></Button>
        </div>
      </div>)}
    </div>
    <small aria-live="polite">{photos.length<minimumPhotos?t('सेव करने के लिए और फ़ोटो जोड़ें','More photos needed to save')+' · '+(minimumPhotos-photos.length):t('आप और फ़ोटो जोड़ सकते हैं।','You can add more photos.')}</small>
  </Card>
}
