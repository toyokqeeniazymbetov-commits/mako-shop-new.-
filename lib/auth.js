import crypto from 'crypto';
import {cookies} from 'next/headers';
const S=process.env.AUTH_SECRET||'';
const sign=v=>crypto.createHmac('sha256',S).update(v).digest('hex');
export const h=v=>crypto.createHash('sha256').update(String(v)).digest();
export function makeToken(){const e=Date.now()+7*864e5;return e+'.'+sign(''+e)}
export function isAdmin(){try{const t=cookies().get('mako_admin')?.value;if(!t||!S)return false;const[e,s]=t.split('.');return +e>Date.now()&&crypto.timingSafeEqual(Buffer.from(s),Buffer.from(sign(e)))}catch{return false}}
export const deny=()=>Response.json({error:'Нет доступа'},{status:401});
