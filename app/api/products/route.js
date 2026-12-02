import {q} from '@/lib/db';
import {isAdmin,deny} from '@/lib/auth';
export const dynamic='force-dynamic';
export async function GET(){if(!isAdmin())return deny();return Response.json(await q('select * from products order by sort,id'))}
export async function POST(req){if(!isAdmin())return deny();const b=await req.json();
 const r=await q('insert into products(name,price,stock,weight,description,composition,active) values($1,$2,$3,$4,$5,$6,$7) returning *',[String(b.name||'Новый набор'),Math.max(0,+b.price||0),Math.max(0,+b.stock||0),b.weight||'',b.description||'',b.composition||'',b.active!==false]);
 return Response.json(r[0])}
