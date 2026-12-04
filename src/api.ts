import { filterQuery, type Filters, type Game, type GameInput, type Stats } from './model'
export function api(base: string) {
  async function request<T>(path:string, init:RequestInit={}):Promise<T> {
    const url = new URL(`${base}${path}`)
    const loopback = ['localhost','127.0.0.1','[::1]'].includes(url.hostname)
    const options: RequestInit & {targetAddressSpace?:'loopback'} = {...init, headers:{...(init.body?{'Content-Type':'application/json'}:{}),...init.headers},signal:init.signal??AbortSignal.timeout(12000)}
    if(loopback) options.targetAddressSpace='loopback'
    let res: Response
    try {res=await fetch(url.href,options)} catch {throw new Error('Сервер недоступен. Проверь Docker, адрес и разрешение браузера на доступ к локальной сети.')}
    if(!res.ok){const body=await res.json().catch(()=>null); const detail=typeof body?.detail==='string'?body.detail:Array.isArray(body?.detail)?body.detail.map((x:{msg?:string})=>x.msg).join('; '):''; throw new Error(`HTTP ${res.status}${detail?`: ${detail}`:''}`)}
    if(res.status===204)return undefined as T
    return res.json() as Promise<T>
  }
  return {health:()=>request<{status:string}>('/api/health'),games:(filters:Filters)=>request<Game[]>(`/api/games${filterQuery(filters)}`),stats:()=>request<Stats>('/api/stats'),create:(game:GameInput)=>request<Game>('/api/games',{method:'POST',body:JSON.stringify(game)}),update:(id:number,game:Partial<GameInput>)=>request<Game>(`/api/games/${id}`,{method:'PATCH',body:JSON.stringify(game)}),remove:(id:number)=>request<void>(`/api/games/${id}`,{method:'DELETE'})}
}
