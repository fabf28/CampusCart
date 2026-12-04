// screen 1: log in

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import { useAuth } from '@/features/accounts/auth-context';
import { AuthLink } from '@/features/accounts/components/auth-link';
import { AuthScreen } from '@/features/accounts/components/auth-screen';
import { ApiError } from '@/lib/api';



export default function LoginScreen() {
  const { login } = useAuth();

  const [ email, setEmail ] = useState( '' );
  const [ password, setPassword ] = useState( '' );
  const [ error, setError ] = useState<string | null>( null );
  const [ loading, setLoading ] = useState( false );


  async function onSubmit() {
    setError( null );

    if ( !email.trim() || !password ) {
      setError( 'Enter your email and password' );
      return;
    }

    setLoading( true );
    try {
      await login( email.trim(), password );
      router.replace( '/' );
    } catch ( err ) {
      // not verified yet, send them to the check email screen
      if ( err instanceof ApiError && err.data?.code === 'not_verified' ) {
        router.push( { pathname: '/check-email', params: { email: email.trim() } } );
        return;
      }
      setError( err instanceof ApiError ? err.message : 'Couldn\'t reach the server. Is Django running?' );
    } finally {
      setLoading( false );
    }
  }


  return (
    <AuthScreen title="Log in" subtitle="Buy and sell with other UCalgary students.">
      <TextField
        label="UCalgary email"
        placeholder="you@ucalgary.ca"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />

      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        onSubmitEditing={onSubmit}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Log in" onPress={onSubmit} loading={loading} />
      <AuthLink prompt="New here?" label="Create an account" href="/signup" />
    </AuthScreen>
  );
}



const styles = StyleSheet.create( {
  error: { color: Campus.error, fontSize: 14 },
} );
