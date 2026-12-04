// whos logged in, shared w every screen: const { user, logout } = useAuth()

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { getToken, setToken } from '@/lib/token-store';

import { loginRequest, meRequest, type User } from './api';



type AuthState = {
  user: User | null;
  loading: boolean;
  login: ( email: string, password: string ) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>( null );



export function AuthProvider( { children }: { children: ReactNode } ) {
  const [ user, setUser ] = useState<User | null>( null );
  const [ loading, setLoading ] = useState( true );


  // on app start,if we saved a token check its still good
  useEffect( () => {
    if ( !getToken() ) {
      setLoading( false );
      return;
    }

    meRequest()
      .then( setUser )
      .catch( () => setToken(null) )
      .finally( () => setLoading(false) );
  }, [] );


  async function login( email: string, password: string ) {
    const res = await loginRequest( email, password );
    setToken( res.token );
    setUser( res.user );
    return res.user;
  }


  function logout() {
    setToken( null );
    setUser( null );
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}



export function useAuth() {
  const ctx = useContext( AuthContext );
  if ( !ctx ) throw new Error( 'useAuth must be used inside AuthProvider' );
  return ctx;
}
