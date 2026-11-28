const base=import.meta.env.VITE_API_URL || 'http://localhost:5080';
export async function api<T=any>(path:string, method='GET', data?:unknown):Promise<T>{
 const token=sessionStorage.getItem('token'); const headers:Record<string,string>={}; if(token)headers.Authorization=`Bearer ${token}`;
 if(data!==undefined && !(data instanceof FormData))headers['Content-Type']='application/json';
 const r=await fetch(base+path,{method,headers,body:data===undefined?undefined:data instanceof FormData?data:JSON.stringify(data)});
 if(!r.ok)throw new Error(await r.text()||`HTTP ${r.status}`); return r.status===204?undefined as T:await r.json();
}
