'use client';
import {AdminShortcut} from './admin-shortcut';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Flower2, Search, Settings, SlidersHorizontal, X } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { useLanguage } from './language';
import type { Item } from '@/lib/item';

export default function Gallery({ designs }: { designs: Item[] }) {
  const { hi, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [work, setWork] = useState('');
  const categoryName = (d: Item) => hi ? d.categoryHi || d.category : d.category;
  const designName = (d: Item) => hi ? d.nameHi || d.name : d.name;
  const categories = [...new Set(designs.map(d => d.category))];
  const works = [...new Set(designs.filter(d => (!category || d.category === category) && d.work).map(d => d.work!))];
  const filtered = designs.filter(d =>
    (!category || d.category === category) && (!work || d.work === work) &&
    Object.values(d).join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );
  const featured = designs.slice(0, 2);
  const reset = () => { setQuery(''); setCategory(''); setWork(''); };

  return (
    <main className="app-shell catalogue-shell">
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-mark lg:hidden"><Flower2 size={23}/></span>
          <h1 className="text-xl font-bold">{t('डिज़ाइनर बुटीक', 'Designer Boutique')}</h1>
        </div>
        <AdminShortcut/>
        <Button asChild variant="ghost" className="icon-button" aria-label={t('सेटिंग्स', 'Settings')}>
          <Link href="/settings"><Settings size={21}/></Link>
        </Button>
      </header>

      <div className="catalogue-content">
        <section className="hero">
          <div className="hero-copy">
            <h2>{t('हर पसंद के लिए खूबसूरत डिज़ाइन', 'Discover your next favourite design')}</h2>
            <p>{t('गले, आस्तीन और कढ़ाई के खूबसूरत डिज़ाइन देखें।', 'Explore beautiful necklines, sleeves and embroidery for your next outfit.')}</p>
            <Button asChild className="hero-button">
              <Link href="#collection">{t('कलेक्शन देखें', 'Explore collection')}<ArrowDown size={16}/></Link>
            </Button>
          </div>
          {featured.length > 0 && <div className="hero-visual">
            {featured.map((d, i) => <Link key={d._id} href={'/designs/' + encodeURIComponent(d._id)} className={'hero-photo hero-photo-' + i} aria-label={designName(d)}>
              <img src={d.backImage || d.image} alt={designName(d)} fetchPriority={i===0?'high':'auto'}/>
            </Link>)}
          </div>}
        </section>

        <section className="filter-panel" aria-label={t('डिज़ाइन खोजें और फ़िल्टर करें', 'Search and filter designs')}>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-muted-foreground" size={20}/>
            <Input id="search" className="search-input" aria-label={t('खोजें', 'Search')} placeholder={t('नाम, कढ़ाई या डिज़ाइन खोजें…', 'Search name, embroidery or design…')} value={query} onChange={e => setQuery(e.target.value)}/>
            {query && <button className="search-clear icon-button" aria-label={t('खोज हटाएँ', 'Clear search')} onClick={() => setQuery('')}><X size={18}/></button>}
          </div>
          <div className="filter-row">
            <span className="filter-icon"><SlidersHorizontal size={17}/></span>
            <div className="filter-scroll" aria-label={t('कपड़ों की श्रेणी', 'Garment category')}>
              {['', ...categories].map(c => <Button key={c} variant={category===c?'default':'outline'} className="filter-chip" aria-pressed={category===c} onClick={() => {setCategory(c); setWork('');}}>{!c?t('सभी डिज़ाइन', 'All designs'):categoryName(designs.find(d=>d.category===c)!)}</Button>)}
            </div>
          </div>
          {works.length > 0 && <div className="filter-scroll work-filters" aria-label={t('सजावट', 'Decoration')}>
            {['', ...works].map(w => <Button key={w} variant={work===w?'default':'ghost'} className="filter-chip work-chip" aria-pressed={work===w} onClick={() => setWork(w)}>{!w?t('सभी सजावट', 'All work'):hi?designs.find(d=>d.work===w)?.workHi||w:w}</Button>)}
          </div>}
        </section>

        <section id="collection" className="collection-section">
          <div className="collection-heading">
            <h2>{t('डिज़ाइन कलेक्शन', 'Design collection')}</h2>
            <span className="collection-count" aria-live="polite">{filtered.length} {t('डिज़ाइन', 'designs')}</span>
          </div>
          <div className="catalogue-grid">
            {filtered.map(d => <Link key={d._id} href={'/designs/' + encodeURIComponent(d._id)} className="design-link">
              <Card className="design-card h-full">
                <div className="card-media">
                  <img src={d.backImage||d.image} loading="lazy" decoding="async" alt={designName(d)} className="catalogue-photo"/>
                  <span className="category-tag">{categoryName(d)}</span>
                </div>
                <div className="design-card-body">
                  <h3>{designName(d)}</h3>
                  <p className="card-description">{[hi?d.workHi||d.work:d.work,hi?d.fabricHi||d.fabric:d.fabric].filter(Boolean).join(' · ') || categoryName(d)}</p>
                  <div className="card-action">
                    <span>{t('डिज़ाइन देखें', 'View details')}</span>
                    <span className="card-arrow"><ArrowUpRight size={18}/></span>
                  </div>
                </div>
              </Card>
            </Link>)}
          </div>
          {!filtered.length && <Card className="empty-state"><Search size={30}/><h3>{t('कोई डिज़ाइन नहीं मिला', 'No designs found')}</h3><Button variant="outline" onClick={reset}>{t('सभी डिज़ाइन देखें', 'Show all designs')}</Button></Card>}
        </section>
      </div>
    </main>
  );
}
