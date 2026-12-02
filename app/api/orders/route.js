import {q,tx} from '@/lib/db';
import {isAdmin,deny} from '@/lib/auth';
import {OCC} from '@/lib/occasions';
export const dynamic='force-dynamic';
export async function GET(){if(!isAdmin())return deny();return Response.json(await q('select * from orders order by id desc'))}
export async function POST(req){
 const b=await req.json().catch(()=>({}));const name=String(b.name||'').trim().slice(0,100),phone=String(b.phone||'').trim().slice(0,30);
 const want=(Array.isArray(b.items)?b.items:[]).map(i=>({id:+i.id,qty:Math.floor(+i.qty)})).filter(i=>i.id&&i.qty>0);
 if(!name||phone.replace(/\D/g,'').length<10||!want.length)return Response.json({error:'Укажите имя, телефон (не меньше 10 цифр) и товары'},{status:400});
 try{const o=await tx(async c=>{const items=[];let total=0;
  for(const w of want.sort((a,b)=>a.id-b.id)){
   const p=(await c.query('select * from products where id=$1 and active for update',[w.id])).rows[0];
   if(!p)throw {user:'Один из наборов больше недоступен'};
   if(p.stock<w.qty)throw {user:`«${p.name}»: доступно только ${p.stock} шт.`};
   await c.query('update products set stock=stock-$2 where id=$1 and stock>=$2',[p.id,w.qty]);
   items.push({id:p.id,name:p.name,qty:w.qty,price:p.price});total+=p.price*w.qty}
  const cin=Array.isArray(b.cards)?b.cards:[],cards=[];let n=0;
  for(const it of items)for(let k=1;k<=it.qty;k++){const c=cin.find(x=>+x.pid===it.id&&+x.k===k)||{};const oc=OCC.includes(c.occasion)?c.occasion:'';cards.push({number:++n,product_id:it.id,product_name:it.name,occasion:oc,custom:oc==='Свой вариант'?String(c.custom||'').trim().slice(0,100):'',wish:String(c.wish||'').trim().slice(0,500)})}
  const hist=JSON.stringify([{status:'new',at:new Date().toISOString()}]);
  return (await c.query('insert into orders(name,phone,total,items,history,cards) values($1,$2,$3,$4,$5,$6) returning id,total',[name,phone,total,JSON.stringify(items),hist,JSON.stringify(cards)])).rows[0]});
  return Response.json(o)}
 catch(e){if(e.user)return Response.json({error:e.user},{status:409});console.error(e);return Response.json({error:'Не удалось сохранить заказ'},{status:500})}}
