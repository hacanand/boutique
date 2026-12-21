import {isAdmin} from '@/lib/auth';import {db,Design} from '@/lib/db';import {v2 as cloudinary} from 'cloudinary';import {revalidateTag} from 'next/cache';import {z} from 'zod';
const schema=z.object({name:z.string().trim().min(1).max(100),category:z.string().trim().min(1).max(60),neck:z.string().max(100),sleeve:z.string().max(100),fabric:z.string().max(100),description:z.string().max(1000),work:z.string().trim().max(100),workHi:z.string().trim().max(100),categoryHi:z.string().max(1000),neckHi:z.string().max(1000),back:z.string().max(1000),backHi:z.string().max(1000),sleeveHi:z.string().max(1000),fabricHi:z.string().max(1000),descriptionHi:z.string().max(1000)});
import {minimumPhotos,validPhoto} from '@/lib/photos';
import type {Item} from '@/lib/item';

type Stored = Item & {imageId?:string;backImageId?:string;sleeveImageId?:string;extraImageIds?:string[]};
function assets(d:Stored|undefined|null){
  if(!d)return [];
  return [
    {url:d.image,id:d.imageId},
    {url:d.backImage,id:d.backImageId},
    {url:d.sleeveImage,id:d.sleeveImageId},
    ...(d.extraImages||[]).map((url,i)=>({url,id:d.extraImageIds?.[i]}))
  ].filter(p=>p.url);
}
async function cleanup(ids:(string|undefined)[]){
  for(const id of new Set(ids))if(id){
    try{await cloudinary.uploader.destroy(id)}
    catch{console.warn('Could not remove a Cloudinary asset')}
  }
}
const error=(message:string,status=400)=>Response.json({error:message},{status});

export async function POST(r:Request){
  if(!await isAdmin())return error('Unauthorized',401);
  const uploaded:string[]=[];
  try{
    const form=await r.formData();
    const fields=Object.fromEntries(Object.keys(schema.shape).map(k=>[k,form.get(k)??'']));
    const data=schema.safeParse(fields);
    if(!data.success)return error('Invalid design fields');
    const parts=form.getAll('photos');
    if(parts.length<minimumPhotos)return error('At least 3 photos are required',422);
    if(parts.some(f=>typeof f!=='string'&&!validPhoto(f)))return error('Invalid photo');
    const id=String(form.get('id')||'');
    await db();
    const old=id?await Design.findById(id):null;
    if(id&&!old)return error('Not found',404);
    const original=assets(old);
    const retained=new Map(original.map(p=>[p.url,p]));
    const urls=parts.filter((v):v is string=>typeof v==='string');
    if(new Set(urls).size!==urls.length||urls.some(url=>!retained.has(url)))
      return error('Reload this design and try again',409);

    const photos:{url:string;id?:string}[]=[];
    for(const part of parts){
      if(typeof part==='string'){
        photos.push({url:part,id:retained.get(part)?.id});
        continue;
      }
      const bytes=Buffer.from(await part.arrayBuffer()).toString('base64');
      const result=await cloudinary.uploader.upload('data:'+part.type+';base64,'+bytes,{
        folder:'boutique',resource_type:'image',allowed_formats:['png','jpeg','jpg','webp'],
        transformation:[{width:1600,height:1600,crop:'limit',quality:'auto'}]
      });
      uploaded.push(result.public_id);
      photos.push({url:result.secure_url,id:result.public_id});
    }
    const [front,back,detail,...extra]=photos;
    // Keep the legacy translation stored, but use a renamed design's new name in both languages.
    const record={...data.data,...(old?.nameHi && old.name!==data.data.name ? {sharedName:true} : {}),image:front.url,imageId:front.id||'',
      backImage:back.url,backImageId:back.id||'',sleeveImage:detail.url,sleeveImageId:detail.id||'',
      extraImages:extra.map(p=>p.url),extraImageIds:extra.map(p=>p.id||'')};
    if(old){
      const saved=await Design.updateOne({_id:old._id,updatedAt:old.updatedAt},{$set:record});
      if(!saved.matchedCount){await cleanup(uploaded);return error('Reload this design and try again',409)}
    }else await Design.create(record);
    uploaded.length=0;
    revalidateTag('designs');
    await cleanup(original.map(p=>p.id).filter(id=>!photos.some(p=>p.id===id)));
    return Response.json({ok:true});
  }catch{
    await cleanup(uploaded);
    return error('Could not save design',500);
  }
}

export async function DELETE(r:Request){
  if(!await isAdmin())return error('Unauthorized',401);
  const {id}=await r.json();
  await db();
  const old=await Design.findByIdAndDelete(id);
  revalidateTag('designs');
  await cleanup(assets(old).map(p=>p.id));
  return Response.json({ok:true});
}
