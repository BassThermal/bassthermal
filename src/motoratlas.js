// Restricted proxy for public DOE/EPA data. No arbitrary upstream URLs or credentials.
export async function motoratlas(request) {
  const u=new URL(request.url);
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':status===200?'public, max-age=3600':'no-store','X-Content-Type-Options':'nosniff'}});
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  const route=u.pathname.slice('/api/motoratlas/'.length);
  const p=u.searchParams;
  const year=p.get('year')||'',make=p.get('make')||'',model=p.get('model')||'',id=p.get('id')||'';
  const valid=s=>s.length>0&&s.length<=120&&!/[\x00-\x1f]/.test(s);
  let path,params={};
  if(route==='year')path='menu/year';
  else if(route==='make'&&/^\d{4}$/.test(year)){path='menu/make';params={year}}
  else if(route==='model'&&/^\d{4}$/.test(year)&&valid(make)){path='menu/model';params={year,make}}
  else if(route==='options'&&/^\d{4}$/.test(year)&&valid(make)&&valid(model)){path='menu/options';params={year,make,model}}
  else if(route==='vehicle'&&/^\d{1,9}$/.test(id))path='vehicle/'+id;
  else return json({error:'Invalid route or parameters'},400);
  const upstream='https://www.fueleconomy.gov/ws/rest/'+(path.startsWith('vehicle/')?path:'vehicle/'+path)+'?'+new URLSearchParams(params);
  try {
    const r=await fetch(upstream,{headers:{Accept:'application/json'},cf:{cacheEverything:true,cacheTtl:3600},signal:AbortSignal.timeout(12000)});
    if(!r.ok)return json({error:'Vehicle data provider unavailable'},502);
    return json(await r.json());
  } catch {return json({error:'Vehicle data provider unavailable'},502)}
}
