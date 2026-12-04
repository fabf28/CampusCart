// keeps the login token between visits (browser storage on web,memory on phones for now)

const KEY = 'campuscart.token';
let memoryToken: string | null = null;


function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}


export function getToken(): string | null {
  return storage()?.getItem( KEY ) ?? memoryToken;
}


export function setToken( token: string | null ) {
  memoryToken = token;
  const s = storage();

  if ( !s ) return;

  if ( token ) s.setItem( KEY, token );
  else s.removeItem( KEY );
}
