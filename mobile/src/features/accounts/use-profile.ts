// loads a profile and reloads it every time u come back to the screen (so new reviews show up)

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { ApiError } from '@/lib/api';

import { getMyProfile, getProfile, type Profile } from './api';



export function useProfile( userId: 'me' | number | string | undefined ) {
  const [ profile, setProfile ] = useState<Profile | null>( null );
  const [ error, setError ] = useState<string | null>( null );


  useFocusEffect(
    useCallback( () => {
      if ( userId === undefined ) return;
      let active = true;

      const request = userId === 'me' ? getMyProfile() : getProfile( userId );

      request
        .then( ( p ) => { if ( active ) { setProfile(p); setError(null); } } )
        .catch( ( err ) => { if ( active ) setError( err instanceof ApiError ? err.message : 'Couldn\'t load this profile' ); } );

      return () => { active = false; };
    }, [ userId ] )
  );

  return { profile, error };
}
