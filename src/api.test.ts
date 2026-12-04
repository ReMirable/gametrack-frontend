import {afterEach,describe,it,expect,vi} from 'vitest'
import {api} from './api'
import {emptyFilters,emptyGame} from './model'
const service=api('http://127.0.0.1:8001')
afterEach(()=>vi.unstubAllGlobals())
describe('API client',()=>{
 it('checks server health',async()=>{const fetchMock=vi.fn().mockResolvedValue(new Response('{"status":"ok"}'));vi.stubGlobal('fetch',fetchMock);expect(await service.health()).toEqual({status:'ok'});expect(fetchMock.mock.calls[0][0]).toBe('http://127.0.0.1:8001/api/health')})
 it('sends search query',async()=>{const f=vi.fn().mockResolvedValue(new Response('[]'));vi.stubGlobal('fetch',f);await service.games({...emptyFilters,search:'Elden Ring'});expect(f.mock.calls[0][0]).toContain('?search=Elden+Ring')})
 it('posts JSON',async()=>{const f=vi.fn().mockResolvedValue(new Response('{}',{status:201}));vi.stubGlobal('fetch',f);await service.create(emptyGame);expect(f.mock.calls[0][1]).toMatchObject({method:'POST',body:JSON.stringify(emptyGame),headers:{'Content-Type':'application/json'}})})
 it('patches game',async()=>{const f=vi.fn().mockResolvedValue(new Response('{}'));vi.stubGlobal('fetch',f);await service.update(7,{progress:100});expect(f.mock.calls[0][0]).toBe('http://127.0.0.1:8001/api/games/7');expect(f.mock.calls[0][1]).toMatchObject({method:'PATCH',body:'{"progress":100}'})})
 it('handles delete without body',async()=>{const f=vi.fn().mockResolvedValue(new Response(null,{status:204}));vi.stubGlobal('fetch',f);expect(await service.remove(7)).toBeUndefined();expect(f.mock.calls[0][1]).toMatchObject({method:'DELETE'})})
 it('reports server errors',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{"detail":"Game not found"}',{status:404})));await expect(service.remove(7)).rejects.toThrow('HTTP 404: Game not found')})
 it('reports network errors',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('offline')));await expect(service.health()).rejects.toThrow('Сервер недоступен')})
})
