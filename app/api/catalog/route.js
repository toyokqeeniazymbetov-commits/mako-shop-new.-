import {q} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){
 const products=await q('select * from products where active order by sort,id');
 const s=await q("select value from settings where key='logo'");
 return Response.json({products,logo:s[0]?.value||null})}
