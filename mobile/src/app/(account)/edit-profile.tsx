// screen 6: edit my name + bio

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextArea } from '@/components/text-area';
import { TextField } from '@/components/text-field';
import { Campus } from '@/constants/campus';
import { getMyProfile, updateMyProfile } from '@/features/accounts/api';
import { Avatar } from '@/features/accounts/components/avatar';
import { Page } from '@/features/accounts/components/page';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { ApiError } from '@/lib/api';



export default function EditProfileScreen() {
  const [ fname, setFname ] = useState( '' );
  const [ lname, setLname ] = useState( '' );
  const [ bio, setBio ] = useState( '' );

  const [ loaded, setLoaded ] = useState( false );
  const [ error, setError ] = useState<string | null>( null );
  const [ saving, setSaving ] = useState( false );


  //fill the boxes w what's saved now
  useEffect( () => {
    getMyProfile()
      .then( ( p ) => { setFname(p.fname); setLname(p.lname); setBio(p.bio ?? ''); setLoaded(true); } )
      .catch( () => setError('Couldn\'t load your profile') );
  }, [] );


  async function onSave() {
    setError( null );

    if ( !fname.trim() || !lname.trim() ) {
      setError( 'Your name can\'t be empty' );
      return;
    }

    setSaving( true );
    try {
      await updateMyProfile( { fname: fname.trim(), lname: lname.trim(), bio: bio.trim() } );
      router.back();
    } catch ( err ) {
      setError( err instanceof ApiError ? err.message : 'Couldn\'t save, try again' );
    } finally {
      setSaving( false );
    }
  }


  return (
    <Page>
      <ScreenHeader title="Edit profile" />

      {!loaded && !error ? <Text style={styles.muted}>Loading…</Text> : null}

      {loaded ? (
        <>
          <View style={styles.center}>
            <Avatar fname={fname} lname={lname} size={72} />
          </View>

          <View style={styles.row}>
            <View style={styles.half}><TextField label="First name" value={fname} onChangeText={setFname} /></View>
            <View style={styles.half}><TextField label="Last name" value={lname} onChangeText={setLname} /></View>
          </View>

          <TextArea label="Bio" value={bio} onChangeText={setBio} placeholder="What are you selling? Where on campus can you meet?" maxLength={500} />

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Save" onPress={onSave} loading={saving} />
        </>
      ) : null}

      {error && !loaded ? <Text style={styles.error}>{error}</Text> : null}
    </Page>
  );
}



const styles = StyleSheet.create( {
  center: { alignItems: 'center', marginVertical: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  half: { flexGrow: 1, flexBasis: 140 },

  muted: { color: Campus.gray, fontSize: 15 },
  error: { color: Campus.error, fontSize: 14 },
} );
