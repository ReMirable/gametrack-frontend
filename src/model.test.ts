import {describe,it,expect} from 'vitest'
import {emptyGame,emptyFilters,normalizeUrl,saveServer,readServer,storageKey,withStatus,withProgress,validateGame,toPayload,filterQuery} from './model'
const valid={...emptyGame,title:'Cyberpunk 2077',genre:'RPG'}
describe('server address',()=>{
 it('adds protocol and removes slash',()=>expect(normalizeUrl(' localhost:8001/ ')).toBe('http://localhost:8001'))
 it('preserves https',()=>expect(normalizeUrl('https://example.com/')).toBe('https://example.com'))
 it.each(['','ftp://example.com','http://user:pass@example.com','http://example.com/?x=1'])('rejects invalid address %s',value=>expect(()=>normalizeUrl(value)).toThrow())
 it('stores and reads normalized address',()=>{const m=new Map<string,string>();const storage={setItem:(k:string,v:string)=>{m.set(k,v)},getItem:(k:string)=>m.get(k)??null};expect(saveServer('localhost:8001',storage)).toBe('http://localhost:8001');expect(m.get(storageKey)).toBe(readServer(storage))})
})
describe('game rules',()=>{
 it('completes at 100%',()=>expect(withProgress(valid,100)).toMatchObject({progress:100,status:'completed'}))
 it('starts on positive progress',()=>expect(withProgress(valid,42)).toMatchObject({progress:42,status:'playing'}))
 it('resets to planned',()=>expect(withProgress(withProgress(valid,60),0)).toMatchObject({progress:0,status:'planned'}))
 it('sets 100% on completed',()=>expect(withStatus(valid,'completed').progress).toBe(100))
 it('resets completed game for replay',()=>expect(withStatus(withStatus(valid,'completed'),'playing')).toMatchObject({status:'playing',progress:0}))
 it('resets progress on planned',()=>expect(withStatus(withProgress(valid,60),'planned').progress).toBe(0))
 it('accepts valid game',()=>expect(validateGame(valid)).toBeNull())
 it('rejects empty title',()=>expect(validateGame({...valid,title:' '})).not.toBeNull())
 it('rejects invalid rating',()=>expect(validateGame({...valid,rating:11})).not.toBeNull())
 it('rejects inconsistent progress',()=>expect(validateGame({...valid,progress:50})).not.toBeNull())
 it('rejects malformed cover',()=>expect(validateGame({...valid,cover_url:'abc'})).not.toBeNull())
 it('trims values and nulls empty cover',()=>expect(toPayload({...valid,title:'  Game ',cover_url:' '})).toMatchObject({title:'Game',cover_url:null}))
})
describe('filters',()=>{
 it('omits empty filters',()=>expect(filterQuery(emptyFilters)).toBe(''))
 it('encodes combined filters',()=>expect(filterQuery({...emptyFilters,search:'Red Dead',status:'playing',platform:'PC'})).toBe('?search=Red+Dead&status=playing&platform=PC'))
})
