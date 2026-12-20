import {catalogue} from '@/lib/catalogue';import {notFound} from 'next/navigation';import Detail from '@/components/detail';import type {Item} from '@/lib/item';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const designs:Item[]=await catalogue();const item=designs.find(d=>d._id===id);if(!item)notFound();return <Detail key={id} item={item}/>}
