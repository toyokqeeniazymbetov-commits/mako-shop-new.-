import {q} from '@/lib/db';
import {del} from '@vercel/blob';
import {isAdmin,deny} from '@/lib/auth';
export async function PUT(req){if(!isAdmin())return deny();const {logo}=await req.json();
 const o=(await q("select value from settings where key='logo'"))[0]?.value;
 await q("insert into settings(key,value) values('logo',$1) on conflict(key) do update set value=$1",[logo||null]);
 if(o&&o!==logo)try{await del(o)}catch{}
 return Response.json({ok:true})}
