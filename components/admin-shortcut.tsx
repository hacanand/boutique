'use client';
import { ShieldCheck } from 'lucide-react';
import { useState,useEffect } from 'react';
import { useLanguage } from './language';

export function AdminShortcut(){
  const {t}=useLanguage();
  const [active,setActive]=useState(false);
  useEffect(()=>{
    let controller:AbortController;
    function check(){
      controller?.abort();
      controller=new AbortController();
      fetch('/api/admin/session',{cache:'no-store',signal:controller.signal})
        .then(r=>r.json()).then(data=>setActive(data.authorized===true))
        .catch(e=>{if(e.name!=='AbortError')setActive(false)});
    }
    check();
    window.addEventListener('focus',check);
    window.addEventListener('pageshow',check);
    return ()=>{controller.abort();window.removeEventListener('focus',check);window.removeEventListener('pageshow',check)};
  },[]);
  return active?<a href="/admin" className="admin-shortcut"><ShieldCheck size={17}/>{t('एडमिन','Admin')}</a>:null;
}
