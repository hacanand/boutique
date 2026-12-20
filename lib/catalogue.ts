import {samples} from './samples';
import {unstable_cache} from 'next/cache';import {db,Design} from './db';
export const catalogue=unstable_cache(async()=>{if(!process.env.MONGODB_URI)return samples;await db();return JSON.parse(JSON.stringify(await Design.find({category:"Blouse"},'-imageId -backImageId -sleeveImageId').sort({createdAt:-1}).lean()))},['catalogue-v6'],{tags:['designs'],revalidate:300});
