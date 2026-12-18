// MotorAtlas historical data snapshot; no external API dependency.
const prefix='/api/motoratlas/';
export async function motoratlas(request,env) {
 const u=new URL(request.url), p=u.searchParams, route=u.pathname.slice(prefix.length);
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':status===200?'public, max-age=3600':'no-store','X-Content-Type-Options':'nosniff'}});
 if(request.method!=='GET')return json({error:'Method not allowed'},405);
 const get=async name=>{const res=await env.ASSETS.fetch(new Request(new URL('/motoratlas/data/'+name+'.json',u)));if(!res.ok)throw Error('Snapshot unavailable');return res.json()};
 const menu=values=>({menuItem:values.map(v=>({text:String(v),value:String(v)}))});
 const unique=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b));
 try{
  const meta=await get('index');
  if(route==='year')return json(menu(meta.years));
  if(route==='metadata')return json(meta);
  const year=p.get('year')||'';
  if(!/^\d{4}$/.test(year)||!meta.years.includes(Number(year)))return json({error:'Unknown model year'},400);
  const rows=await get(year), make=p.get('make'), model=p.get('model'),id=p.get('id');
  if(route==='make')return json(menu(unique(rows.map(r=>r[2]))));
  const matching=rows.filter(r=>r[2]===make);
  if(route==='model')return json(menu(unique(matching.map(r=>r[3]))));
  if(route==='options')return json({menuItem:matching.filter(r=>r[3]===model).map(r=>({value:String(r[0]),text:[r[4]?r[4]+' L':null,r[5]?r[5]+' cyl':null,r[6],r[7],r[8],'#'+r[0]].filter(Boolean).join(' · ')}))});
  if(route==='vehicle'&&/^\d{1,9}$/.test(id||'')){const row=rows.find(r=>String(r[0])===id);return row?json(Object.fromEntries(meta.fields.map((f,i)=>[f,row[i]]))):json({error:'Record not found'},404)}
  return json({error:'Invalid route'},400);
 }catch{return json({error:'Vehicle snapshot unavailable'},502)}
}
