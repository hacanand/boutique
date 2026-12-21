'use client';

import Link from 'next/link';
import {useTheme} from 'next-themes';
import {useEffect,useState} from 'react';
import {ArrowLeft,Languages,Palette,BookOpen,Download,Sun,Moon,Monitor,ShieldCheck,ChevronRight} from 'lucide-react';
import {useLanguage} from './language';
import {Card} from './ui/card';
import {Button} from './ui/button';
import {RadioGroup,RadioGroupItem} from './ui/radio-group';
export default function SettingsPage(){
  const {hi,t,setLanguage}=useLanguage();
  const {theme,setTheme}=useTheme();
  const [mounted,M]=useState(false);
  useEffect(()=>M(true),[]);
  return <main className="app-shell">
    <header className="app-header"><Button asChild variant="ghost" className="icon-button"><Link href="/" aria-label={t('वापस','Back')}><ArrowLeft/></Link></Button><h1 className="text-xl font-semibold">{t('सेटिंग्स','Settings')}</h1><span className="w-11"/></header>
    <div className="max-w-4xl mx-auto p-4 md:p-8 grid gap-5 md:grid-cols-2">
      <Card className="p-5 space-y-4">
        <h2 className="flex items-center gap-3 font-bold text-lg"><span className="settings-icon"><Languages size={21}/></span>{t('भाषा','Language')}</h2>
        <RadioGroup value={hi?'hi':'en'} onValueChange={v=>setLanguage(v==='hi')}>
          {[['hi','हिंदी'],['en','English']].map(([v,l])=><label key={v} className={'setting-choice '+((hi?'hi':'en')===v?'chosen':'')}>{l}<RadioGroupItem value={v}/></label>)}
        </RadioGroup>
      </Card>
      <Card className="p-5 space-y-4">
        <h2 className="flex items-center gap-3 font-bold text-lg"><span className="settings-icon"><Palette size={21}/></span>{t('थीम','Appearance')}</h2>
        {mounted&&<RadioGroup value={theme||'system'} onValueChange={setTheme}>
          {[{v:'light',label:t('लाइट मोड','Light'),Icon:Sun},{v:'dark',label:t('डार्क मोड','Dark'),Icon:Moon},{v:'system',label:t('सिस्टम थीम','System'),Icon:Monitor}].map(({v,label,Icon})=><label key={v} className={'setting-choice '+((theme||'system')===v?'chosen':'')}><span className="flex items-center gap-3"><Icon size={19}/>{label}</span><RadioGroupItem value={v}/></label>)}
        </RadioGroup>}
      </Card>
      <Card className="p-4 space-y-2 md:col-span-2">
        <Button variant="ghost" className="w-full justify-start" onClick={()=>window.dispatchEvent(new Event('boutique-onboarding'))}><BookOpen size={20}/>{t('ऐप उपयोग गाइड','App introduction')}<ChevronRight className="ml-auto" size={18}/></Button>
        <Button variant="ghost" className="w-full justify-start" onClick={()=>window.dispatchEvent(new Event('boutique-install'))}><Download size={20}/>{t('ऐप इंस्टॉल करें','Install app')}<ChevronRight className="ml-auto" size={18}/></Button>
        <Button asChild variant="ghost" className="w-full justify-start">
          <Link href="/admin" prefetch={false}>
            <ShieldCheck size={20} aria-hidden="true"/>{t("एडमिन डैशबोर्ड","Admin Dashboard")}<ChevronRight className="ml-auto" size={18} aria-hidden="true"/>
          </Link>
        </Button>
      </Card>
    </div>
  </main>;
}
