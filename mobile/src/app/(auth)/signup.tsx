// screen 2: sign up

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import { signupRequest } from '@/features/accounts/api';
import { AuthLink } from '@/features/accounts/components/auth-link';
import { AuthScreen } from '@/features/accounts/components/auth-screen';
import { ApiError } from '@/lib/api';


type Field = 'fname' | 'lname' | 'email' | 'ucid' | 'password';
type Errors = Partial<Record<Field | 'form', string>>;



export default function SignupScreen() {
  const [ form, setForm ] = useState( { fname:'', lname:'', email:'', ucid:'', password:'' } );
  const [ errors, setErrors ] = useState<Errors>( {} );
  const [ loading, setLoading ] = useState( false );

  const set = ( field: Field ) => ( value: string ) => setForm( ( f ) => ( { ...f, [field]: value } ) );


  // quick checks before calling the backend (backend checks again anyway)
  function check(): Errors {
    const e: Errors = {};

    if ( !form.fname.trim() ) e.fname = 'Required';
    if ( !form.lname.trim() ) e.lname = 'Required';
    if ( !form.email.trim().toLowerCase().endsWith('@ucalgary.ca') ) e.email = 'Campus Cart is UCalgary only. Please use your @ucalgary.ca email';
    if ( !/^\d{8}$/.test(form.ucid.trim()) ) e.ucid = 'UCID must be 8 digits';
    if ( form.password.length < 8 ) e.password = 'At least 8 characters';

    return e;
  }


  async function onSubmit() {
    const e = check();
    setErrors( e );
    if ( Object.keys(e).length ) return;

    setLoading( true );
    try {
      const res = await signupRequest( { ...form, email: form.email.trim(), ucid: form.ucid.trim() } );

      router.replace( {
        pathname: '/check-email',
        params: { email: form.email.trim(), verifyUrl: res.verify_url ?? '' },
      } );
    } catch ( err ) {
      //put backend errors under the right box
      if ( err instanceof ApiError && err.data && typeof err.data === 'object' ) {
        const fromServer: Errors = {};

        for ( const [ key, value ] of Object.entries(err.data) ) {
          const msg = Array.isArray( value ) ? String( value[0] ) : String( value );
          if ( key in form ) fromServer[ key as Field ] = msg;
          else fromServer.form = msg;
        }
        setErrors( fromServer );
      } else {
        setErrors( { form:'Couldn\'t reach the server. Is Django running?' } );
      }
    } finally {
      setLoading( false );
    }
  }


  return (
    <AuthScreen title="Create account" subtitle="Campus Cart is only for UCalgary students.">
      <View style={styles.row}>
        <View style={styles.half}>
          <TextField label="First name" value={form.fname} onChangeText={set('fname')} error={errors.fname} autoComplete="given-name" />
        </View>
        <View style={styles.half}>
          <TextField label="Last name" value={form.lname} onChangeText={set('lname')} error={errors.lname} autoComplete="family-name" />
        </View>
      </View>

      <TextField
        label="UCalgary email"
        placeholder="you@ucalgary.ca"
        value={form.email}
        onChangeText={set('email')}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />

      <TextField
        label="UCID"
        placeholder="8 digits"
        value={form.ucid}
        onChangeText={set('ucid')}
        error={errors.ucid}
        keyboardType="number-pad"
        maxLength={8}
      />

      <TextField
        label="Password"
        placeholder="At least 8 characters"
        value={form.password}
        onChangeText={set('password')}
        error={errors.password}
        secureTextEntry
        autoComplete="new-password"
      />

      {errors.form ? <Text style={styles.error}>{errors.form}</Text> : null}

      <Button title="Create account" onPress={onSubmit} loading={loading} />
      <AuthLink prompt="Already have an account?" label="Log in" href="/login" />
    </AuthScreen>
  );
}



const styles = StyleSheet.create( {
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  half: { flexGrow: 1, flexBasis: 140 },    // side by side on wide screens,stacked on tiny phones
  error: { color: Campus.error, fontSize: 14 },
} );
