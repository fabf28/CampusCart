// screen 3: check your email

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Campus } from '@/constants/campus';
import { resendVerificationRequest } from '@/features/accounts/api';
import { AuthLink } from '@/features/accounts/components/auth-link';
import { AuthScreen } from '@/features/accounts/components/auth-screen';



export default function CheckEmailScreen() {
  const params = useLocalSearchParams<{ email?: string; verifyUrl?: string }>();
  const email = params.email ?? '';

  const [ verifyUrl, setVerifyUrl ] = useState( params.verifyUrl ?? '' );
  const [ note, setNote ] = useState<string | null>( null );
  const [ loading, setLoading ] = useState( false );


  async function resend() {
    if ( !email ) return;

    setLoading( true );
    try {
      const res = await resendVerificationRequest( email );
      setNote( 'New link sent.' );
      if ( res.verify_url ) setVerifyUrl( res.verify_url );
    } catch {
      setNote( 'Couldn\'t resend right now. Try again in a sec.' );
    } finally {
      setLoading( false );
    }
  }


  const icon = (
    <View style={styles.iconCircle}>
      <Text style={styles.iconText}>@</Text>
    </View>
  );

  return (
    <AuthScreen
      icon={icon}
      title="Check your email"
      subtitle={email ? `We sent a verification link to ${email}. Click it, then come back and log in.` : 'Click the link we emailed you, then log in.'}>

      {/* dev only: backend shares the link when DEBUG is on so we can demo w/o real email */}
      {verifyUrl ? (
        <Button title="Open verification link (demo)" onPress={() => Linking.openURL(verifyUrl)} />
      ) : null}

      {email ? <Button title="Resend link" variant="secondary" onPress={resend} loading={loading} /> : null}
      {note ? <Text style={styles.note}>{note}</Text> : null}

      <AuthLink label="Back to log in" href="/login" />
    </AuthScreen>
  );
}



const styles = StyleSheet.create( {
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconText: { fontSize: 26, fontWeight: '700', color: Campus.red },
  note: { fontSize: 14, color: Campus.gray, textAlign: 'center' },
} );
