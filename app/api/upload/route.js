import {put} from '@vercel/blob';
import {isAdmin,deny} from '@/lib/auth';
export async function POST(req){if(!isAdmin())return deny();
 const f=(await req.formData()).get('file');
 if(!f||!String(f.type).startsWith('image/'))return Response.json({error:'Нужен файл-изображение'},{status:400});
 if(f.size>4e6)return Response.json({error:'Файл больше 4 МБ'},{status:400});
 try{const r=await put('mako/'+f.name.replace(/[^\w.-]/g,'_'),f,{access:'public',addRandomSuffix:true});return Response.json({url:r.url})}
 catch(e){return Response.json({error:'Хранилище Blob не подключено'},{status:500})}}
