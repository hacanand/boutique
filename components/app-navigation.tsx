'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {Flower2,House,LayoutGrid,Search,Settings,Download} from 'lucide-react';
import {useLanguage} from './language';
import {Button} from './ui/button';
export function AppNavigation(){
  const path=usePathname();
  const {t}=useLanguage();
  const [hash,setHash]=useState('');
  useEffect(()=>{
    const update=()=>setHash(window.location.hash);
    update();
    window.addEventListener('hashchange',update);
    window.addEventListener('popstate',update);
    return()=>{window.removeEventListener('hashchange',update);window.removeEventListener('popstate',update)};
  },[path]);
  if(path.startsWith('/admin'))return null;
  const links=[
    {href:'/',anchor:'',icon:House,label:t('होम','Home'),active:path==='/'&&!hash},
    {href:'/#collection',anchor:'#collection',icon:LayoutGrid,label:t('कलेक्शन','Collection'),active:path.startsWith('/designs/')||(path==='/'&&hash==='#collection')},
    {href:'/#search',anchor:'#search',icon:Search,label:t('खोजें','Search'),active:path==='/'&&hash==='#search'},
    {href:'/settings',anchor:'',icon:Settings,label:t('सेटिंग्स','Settings'),active:path==='/settings'}
  ];
  const navigate=(anchor:string)=>{setHash(anchor);if(anchor==='#search'&&path==='/')document.getElementById('search')?.focus({preventScroll:true});};
  return <>
    <aside className="desktop-sidebar">
      <Link href="/" className="brand" onClick={()=>setHash('')}><span className="brand-mark"><Flower2 size={25}/></span><span>{t('डिज़ाइनर बुटीक','Designer Boutique')}</span></Link>
      <nav aria-label={t('मुख्य मेनू','Main menu')}>
        {links.map(({href,anchor,icon:Icon,label,active})=><Button key={href} asChild variant="ghost" className={'side-link '+(active?'selected':'')}><Link href={href} aria-current={active?'page':undefined} onClick={()=>navigate(anchor)}><Icon size={20}/>{label}</Link></Button>)}
      </nav>
      <div className="sidebar-footer"><Button variant="outline" className="w-full sidebar-install" onClick={()=>window.dispatchEvent(new Event('boutique-install'))}><Download size={18}/>{t('ऐप इंस्टॉल करें','Install app')}</Button></div>
    </aside>
    <nav className="mobile-navigation" aria-label={t('मुख्य मेनू','Main menu')}>
      {links.map(({href,anchor,icon:Icon,label,active})=><Link key={href} href={href} aria-current={active?'page':undefined} className={active?'selected':''} onClick={()=>navigate(anchor)}><span className="mobile-nav-icon"><Icon size={21}/></span><span>{label}</span></Link>)}
    </nav>
  </>;
}
