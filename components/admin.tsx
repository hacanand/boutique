'use client';

import {useEffect,useState} from 'react';
import {ArrowLeft,Flower2,Store,LogOut,Plus,Search,Pencil,Trash2,Eye,EyeOff,LockKeyhole,Images,Layers,Shirt} from 'lucide-react';
import type {Item} from '@/lib/item';
import {PhotoEditor} from './photo-editor';
import {photoList, minimumPhotos} from '@/lib/photos';
import {useLanguage} from './language';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {Card} from './ui/card';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from './ui/dialog';

const fields=[
  ['category','श्रेणी','Category'],['fabric','कपड़ा','Fabric'],
  ['work','सजावट','Decoration'],['neck','सामने का गला','Neckline'],['back','पीछे का गला','Back'],
  ['sleeve','आस्तीन','Sleeves'],['description','विवरण','Description']
] as const;

export default function Admin({authorized,designs,writable}:{authorized:boolean;designs:Item[];writable:boolean}){
  const {hi,t,setLanguage}=useLanguage();
  const [show,setShow]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('');
  const [photos,setPhotos]=useState<(File|string)[]>([]);
  const [editor,setEditor]=useState<Item|'new'|null>(null);
  const [remove,setRemove]=useState<Item|null>(null);
  const edit=editor==='new'?null:editor;
  const categories=Array.from(new Set(designs.map(d=>d.category)));
  const name=(d:Item)=>hi?d.nameHi||d.name:d.name;
  const group=(d:Item)=>hi?d.categoryHi||d.category:d.category;
  const results=designs.filter(d=>(!category||category===d.category)&&
    [d.name,d.nameHi,d.category,d.categoryHi,d._id,d.fabric,d.fabricHi,d.work,d.workHi].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(()=>{
    if(!authorized)return;
    async function check(){
      try {
        const res=await fetch('/api/admin/session',{cache:'no-store'});
        if(res.ok && !(await res.json()).authorized)window.location.replace('/admin');
      } catch {}
    }
    const timer=setInterval(check,60000);
    window.addEventListener('pageshow',check);
    window.addEventListener('focus',check);
    return ()=>{clearInterval(timer);window.removeEventListener('pageshow',check);window.removeEventListener('focus',check)};
  },[authorized]);

  async function send(action:'login'|'logout'|'designs',options:RequestInit){
    setBusy(true);setMessage('');
    try{
      const res=await fetch('/api/admin/'+action,{method:'POST',...options});
      if(res.status===401 && authorized){window.location.replace('/admin');return}
      if(!res.ok){
        setMessage(res.status===413?t('अपलोड बहुत बड़ा है। फ़ोटो का आकार कम करें।','Upload too large. Reduce the photo sizes.'):
          res.status===409?t('डिज़ाइन फिर से खोलें।','Reopen the design before editing.'):
          res.status===422?t('कम से कम 3 फ़ोटो जोड़ें।','Add at least 3 photos.'):
          res.status===401?t('पासवर्ड सही नहीं है।','Incorrect password.'):
          res.status===503?t('एडमिन लॉगिन कॉन्फ़िगर नहीं है।','Admin login is not configured.'):
          t('बदलाव सेव नहीं हुआ। जानकारी और फ़ोटो जाँचें।','Could not save changes. Check the fields and photos.'));
        return;
      }
      window.location.replace('/admin');
    }catch{setMessage(t('कनेक्शन जाँचें और फिर कोशिश करें।','Check your connection and try again.'))}
    finally{setBusy(false)}
  }

  const status=message&&<p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{message}</p>;
  const language=<Button variant="ghost" type="button" onClick={()=>setLanguage(!hi)}>{t('English','हिंदी')}</Button>;
  const brand=<a href="/" className="flex items-center gap-3 font-bold"><span className="brand-mark"><Flower2/></span>{t('डिज़ाइनर बुटीक','Designer Boutique')}</a>;
  const home=<a href="/" className="admin-home"><Store size={18}/>{t('कैटलॉग देखें','View catalogue')}</a>;

  if(!authorized)return <main className="studio login-page">
    <header>{brand}{language}</header>
    <div className="login-wrap">
      <Card className="login-card">
        <div className="login-art"><img src="/designs/BL-001-back.png" alt=""/></div>
        <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);
          void send('login',{headers:{'Content-Type':'application/json'},body:JSON.stringify({password:data.get('password'),remember:data.has('remember')})})}}>
          <span className="settings-icon"><LockKeyhole size={20}/></span>
          <h1>{t('एडमिन लॉगिन','Admin sign in')}</h1>
          <label htmlFor="admin-password">{t('पासवर्ड','Password')}</label>
          <div className="relative">
            <Input id="admin-password" name="password" className="pr-12" autoComplete="current-password" required type={show?'text':'password'}/>
            <button type="button" className="absolute right-0 top-0 icon-button" aria-label={show?t('पासवर्ड छिपाएँ','Hide password'):t('पासवर्ड दिखाएँ','Show password')} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
          </div>
          <label className="remember"><input type="checkbox" name="remember"/>{t('इस डिवाइस पर 30 दिन तक लॉगिन रखें','Stay signed in for 30 days on this device')}</label>
          <small>{t('साझा डिवाइस पर इसे न चुनें।','Leave unchecked on shared devices.')}</small>
          {status}
          <Button className="w-full" disabled={busy}>{busy?'…':t('लॉगिन करें','Sign in')}</Button>
          <a href="/" className="admin-home"><ArrowLeft size={17}/>{t('कैटलॉग पर लौटें','Back to catalogue')}</a>
        </form>
      </Card>
    </div>
  </main>;

  return <main className="studio">
    <header>{brand}<div className="studio-tools">{home}{language}<Button variant="outline" disabled={busy} onClick={()=>send('logout',{})}><LogOut size={16}/>{t('लॉगआउट','Sign out')}</Button></div></header>
    <div className="studio-body">
      {editor?<form className="editor" onSubmit={e=>{
        e.preventDefault();const data=new FormData(e.currentTarget);
        if(photos.length<minimumPhotos)return;
        photos.forEach(p=>data.append('photos',p));
        if(edit)data.set('id',edit._id);void send('designs',{body:data});
      }}>
        <button type="button" className="admin-home" disabled={busy} onClick={()=>{setEditor(null);setMessage('')}}><ArrowLeft size={18}/>{t('सभी डिज़ाइन','All designs')}</button>
        <h1>{edit?t('डिज़ाइन बदलें','Edit design'):t('नया डिज़ाइन','New design')}</h1>
        <Card className="editor-fields">
          <label>{t('डिज़ाइन का नाम','Design name')} *
            <Input name="name" defaultValue={edit?.name||edit?.nameHi||''} maxLength={100} required pattern=".*\S.*"
              placeholder={t('हिंदी या अंग्रेज़ी में लिखें','Enter in Hindi or English')}/>
          </label>
          {fields.map(([key,h,e])=><div key={key}>
            <label>{e}{(key==='category')?' *':''}<Input name={key} list={key==='category'?'categories':undefined} defaultValue={edit?.[key]} required={key==='category'}/></label>
            <label>{h} (हिंदी)<Input name={key+'Hi'} defaultValue={edit?.[`${key}Hi`]}/></label>
          </div>)}
          <datalist id="categories">{Array.from(new Set(['Blouse','Kurti','Suit','Lehenga','Dress','Saree',...categories])).map(c=><option key={c} value={c}/>)}</datalist>
        </Card>
        <PhotoEditor photos={photos} change={setPhotos} busy={busy}/>
        {status}<Button disabled={busy||photos.length<minimumPhotos}>{busy?'…':t('सेव करें','Save design')}</Button>
      </form>:<>
        <div className="studio-title"><h1>{t('एडमिन डैशबोर्ड','Admin dashboard')}</h1>
          {writable&&<Button onClick={()=>{setPhotos([]);setEditor('new');setMessage('')}}><Plus size={18}/>{t('नया डिज़ाइन','Add design')}</Button>}
        </div>
        <div className="stats">
          {[{Icon:Shirt,n:designs.length,label:t('डिज़ाइन','Designs')},{Icon:Layers,n:categories.length,label:t('श्रेणियाँ','Categories')},
            {Icon:Images,n:designs.reduce((n,d)=>n+photoList(d).length,0),label:t('फ़ोटो','Photos')}].map(({Icon,n,label})=>
              <Card key={label}><span><Icon size={22}/></span><div><strong>{n}</strong><small>{label}</small></div></Card>)}
        </div>
        {!writable&&<p className="demo">{t('केवल देखने का मोड। डिज़ाइन जोड़ने या बदलने के लिए MongoDB और Cloudinary कनेक्ट करें।','Read-only mode. Connect MongoDB and Cloudinary to add or edit designs.')}</p>}
        {!remove&&status}
        <Card className="inventory">
          <div className="inventory-tools">
            <h2>{t('कलेक्शन','Collection')}</h2>
            <div className="relative"><Search size={17} className="absolute left-3 top-3.5 text-muted-foreground"/><Input type="search" value={query} className="pl-10" aria-label={t('डिज़ाइन खोजें','Search designs')} placeholder={t('डिज़ाइन खोजें','Search designs')} onChange={e=>setQuery(e.target.value)}/></div>
            <select aria-label={t('श्रेणी','Category')} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t('सभी श्रेणियाँ','All categories')}</option>{categories.map(c=><option value={c} key={c}>{group(designs.find(d=>d.category===c)!)}</option>)}</select>
          </div>
          {results.map(d=><article key={d._id}>
            <a className="design-name" href={'/designs/'+encodeURIComponent(d._id)}><img src={d.backImage||d.image} alt=""/><div><strong>{name(d)}</strong><small>{group(d)} · {d._id}</small></div></a>
            <span className="work">{hi?d.workHi||d.work:d.work}</span>
            {writable&&<div className="flex"><Button variant="ghost" className="icon-button" aria-label={t('बदलें ','Edit ')+name(d)} onClick={()=>{setPhotos(photoList(d));setEditor(d);setMessage('');window.scrollTo(0,0)}}><Pencil size={17}/></Button>
              <Button variant="ghost" className="icon-button text-rose-600 dark:text-rose-300" aria-label={t('हटाएँ ','Delete ')+name(d)} onClick={()=>{setRemove(d);setMessage('')}}><Trash2 size={17}/></Button></div>}
          </article>)}
          {!results.length&&<p className="p-10 text-center">{t('कोई डिज़ाइन नहीं मिला','No designs found')}</p>}
        </Card>
      </>}
      <Dialog open={!!remove} onOpenChange={open=>{if(!open&&!busy){setRemove(null);setMessage('')}}}>
        <DialogContent closeLabel={t('बंद करें','Close')}>
          <DialogTitle className="font-bold text-lg">{t('डिज़ाइन हटाएँ?','Delete design?')}</DialogTitle>
          <DialogDescription className="my-4">{remove&&name(remove)} — {t('इसे वापस नहीं ला सकेंगे।','This cannot be undone.')}</DialogDescription>
          {status}
          <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>{setRemove(null);setMessage('')}}>{t('रद्द करें','Cancel')}</Button>
            <Button disabled={busy} className="bg-rose-700 text-white" onClick={()=>send('designs',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:remove?._id})})}>{t('हटाएँ','Delete')}</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  </main>
}
