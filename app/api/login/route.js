import crypto from 'crypto';
import {makeToken,isAdmin,h} from '@/lib/auth';
export const dynamic='force-dynamic';
export async function GET(){return Response.json({ok:isAdmin()})}
export async function POST(req){
 const {login,password}=await req.json().catch(()=>({}));
 const L=process.env.ADMIN_LOGIN,P=process.env.ADMIN_PASSWORD;
 if(!L||!P||!process.env.AUTH_SECRET)return Response.json({error:'Не заданы ADMIN_LOGIN, ADMIN_PASSWORD, AUTH_SECRET'},{status:500});
 const ok=crypto.timingSafeEqual(h(login),h(L))&crypto.timingSafeEqual(h(password),h(P));
 if(!ok)return Response.json({error:'Неверный логин или пароль'},{status:401});
 const r=Response.json({ok:true});
 r.headers.append('Set-Cookie',`mako_admin=${makeToken()}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`);return r}
export async function DELETE(){const r=Response.json({ok:true});r.headers.append('Set-Cookie','mako_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return r}
