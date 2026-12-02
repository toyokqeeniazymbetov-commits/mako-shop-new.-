import {q} from '@/lib/db';
import {del} from '@vercel/blob';
import {isAdmin,deny} from '@/lib/auth';
const F=['name','price','stock','weight','description','composition','images','active'];
async function rmBlob(u){try{if(u)await del(u)}catch{}}
export async function PUT(req,{params}){if(!isAdmin())return deny();const b=await req.json();
 const old=(await q('select images from products where id=$1',[params.id]))[0];if(!old)return Response.json({error:'Не найден'},{status:404});
 if('images' in b){b.images=(Array.isArray(b.images)?b.images:[]).filter(u=>typeof u==='string'&&u.startsWith('https://')).slice(0,4)}
 const k=F.filter(f=>f in b),v=k.map(f=>f==='price'||f==='stock'?Math.max(0,Math.floor(+b[f]||0)):f==='images'?JSON.stringify(b.images):b[f]);
 if(!k.length)return Response.json({error:'Пусто'},{status:400});
 const r=await q(`update products set ${k.map((f,i)=>f+'=$'+(i+2)).join(',')} where id=$1 returning *`,[params.id,...v]);
 if('images' in b)for(const u of old.images||[])if(!b.images.includes(u))await rmBlob(u);
 return Response.json(r[0])}
export async function DELETE(req,{params}){if(!isAdmin())return deny();
 const r=await q('delete from products where id=$1 returning images',[params.id]);for(const u of r[0]?.images||[])await rmBlob(u);return Response.json({ok:true})}
