export type Status = 'planned' | 'playing' | 'completed'
export interface GameInput {
  title: string; genre: string; platform: string; status: Status;
  progress: number; rating: number | null; cover_url: string | null; notes: string;
}
export interface Game extends GameInput { id: number; created_at: string }
export interface Stats {total: number; planned: number; playing: number; completed: number; average_progress: number; average_rating: number | null; completion_rate: number}
export const labels: Record<Status,string> = {planned:'Запланировано', playing:'В процессе', completed:'Пройдено'}
export const emptyGame: GameInput = {title:'', genre:'', platform:'PC', status:'planned', progress:0, rating:null, cover_url:null, notes:''}
export const storageKey = 'gametrack_server_url'
export const defaultUrl = 'http://127.0.0.1:8001'
export function normalizeUrl(raw: string): string {
  const value = raw.trim()
  if (!value) throw new Error('Введи адрес сервера.')
  let url: URL
  try { url = new URL(/^https?:\/\//i.test(value) ? value : `http://${value}`) }
  catch { throw new Error('Некорректный адрес сервера.') }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Используй HTTP(S)-адрес без логина, пароля и параметров.')
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(value) && !/^https?:\/\//i.test(value)) throw new Error('Поддерживаются только HTTP и HTTPS.')
  return url.href.replace(/\/+$/, '')
}
export function readServer(storage: Pick<Storage,'getItem'> = localStorage): string {return storage.getItem(storageKey) || ''}
export function saveServer(raw: string, storage: Pick<Storage,'setItem'> = localStorage): string {const url=normalizeUrl(raw); storage.setItem(storageKey,url); return url}
export function withStatus(game: GameInput, status: Status): GameInput {return {...game,status,progress:status==='completed'?100:status==='planned'?0:game.progress===100?0:game.progress}}
export function withProgress(game: GameInput, progress: number): GameInput {return {...game,progress,status:progress===100?'completed':progress===0?'planned':'playing'}}
export function validateGame(game: GameInput): string | null {
  if (!game.title.trim() || !game.genre.trim() || !game.platform.trim()) return 'Заполни название, жанр и платформу.'
  if (game.title.trim().length>150 || game.genre.trim().length>80 || game.platform.trim().length>80 || game.notes.length>2000) return 'Превышена допустимая длина поля.'
  if (!Number.isInteger(game.progress) || game.progress<0 || game.progress>100) return 'Прогресс — целое число от 0 до 100.'
  if (game.rating!==null && (!Number.isInteger(game.rating)||game.rating<1||game.rating>10)) return 'Оценка — целое число от 1 до 10.'
  if ((game.status==='planned'&&game.progress!==0)||(game.status==='completed'&&game.progress!==100)||(game.status==='playing'&&game.progress===100)) return 'Статус не соответствует прогрессу.'
  if(game.cover_url?.trim()) { try {const u=new URL(game.cover_url); if(!['http:','https:'].includes(u.protocol)) throw new Error()} catch {return 'Ссылка на обложку должна начинаться с http:// или https://.'} }
  return null
}
export function toPayload(game: GameInput): GameInput { return {title:game.title.trim(), genre:game.genre.trim(), platform:game.platform.trim(), status:game.status, progress:game.progress,rating:game.rating,cover_url:game.cover_url?.trim()||null,notes:game.notes.trim()} }
export interface Filters {search:string; status:Status|''; platform:string; genre:string}
export const emptyFilters: Filters={search:'',status:'',platform:'',genre:''}
export function filterQuery(filters: Filters): string {const q=new URLSearchParams(); for(const [key,value] of Object.entries(filters)){if(value.trim())q.set(key,value.trim())} return q.size?`?${q}`:''}
