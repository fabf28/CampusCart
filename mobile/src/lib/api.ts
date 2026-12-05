// shared helper for calling django,adds the login token automatically
// teammates: use apiFetch('/api/whatever/') and it handles the token for u

import { getToken } from './token-store';


// set EXPO_PUBLIC_API_URL in mobile/.env if django isnt on localhost:8000
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';



export class ApiError extends Error {
  status: number;
  data: any;

  constructor( status: number, data: any ) {
    super( firstMessage(data) ?? `Request failed (${status})` );
    this.status = status;
    this.data = data;
  }
}


//django sends {"detail": "..."} or {"field": ["msg"]}, grab something readable
function firstMessage( data: any ): string | null {
  if ( !data || typeof data !== 'object' ) return null;
  if ( typeof data.detail === 'string' ) return data.detail;

  for ( const value of Object.values(data) ) {
    if ( Array.isArray(value) && typeof value[0] === 'string' ) return value[0];
    if ( typeof value === 'string' ) return value;
  }
  return null;
}



type Options = { method?: string; body?: unknown };

export function resolveMediaUrl( path: string | null | undefined ): string | null {
  if ( !path ) return null;
  if ( path.startsWith('http://') || path.startsWith('https://') ) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalized}`;
}

export async function apiFetch<T = any>( path: string, { method = 'GET', body }: Options = {} ): Promise<T> {
  const headers: Record<string, string> = { Accept:'application/json' };
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if ( body !== undefined && !isFormData ) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if ( token ) headers.Authorization = `Bearer ${token}`;


  const res = await fetch( `${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? ( body as FormData ) : JSON.stringify( body ),
  } );

  const data = await res.json().catch( () => null );

  if ( !res.ok ) throw new ApiError( res.status, data );
  return data as T;
}
