import {catalogue} from '@/lib/catalogue';export async function GET(){return Response.json(await catalogue())}
