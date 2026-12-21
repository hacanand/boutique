import {SignJWT,jwtVerify} from 'jose';
import {cookies} from 'next/headers';
function key(){const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw Error('Configure SESSION_SECRET');return new TextEncoder().encode(s)}
export async function token(seconds:number){return new SignJWT({role:'admin'}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime(Math.floor(Date.now()/1000)+seconds).sign(key())}
export async function isAdmin(){try{const t=(await cookies()).get('boutique_session')?.value;if(!t)return false;return (await jwtVerify(t,key(),{algorithms:['HS256']})).payload.role==='admin'}catch{return false}}
