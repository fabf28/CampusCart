// screen 7: write a review for someone

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextArea } from '@/components/text-area';
import { Campus } from '@/constants/campus';
import { postReview } from '@/features/accounts/api';
import { Page } from '@/features/accounts/components/page';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { Stars } from '@/features/accounts/components/stars';
import { useProfile } from '@/features/accounts/use-profile';
import { ApiError } from '@/lib/api';



export default function WriteReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useProfile( id );

  const [ rating, setRating ] = useState( 0 );
  const [ comment, setComment ] = useState( '' );
  const [ error, setError ] = useState<string | null>( null );
  const [ done, setDone ] = useState<string | null>( null );
  const [ saving, setSaving ] = useState( false );


  async function onPost() {
    setError( null );

    if ( rating === 0 ) {
      setError( 'Tap the stars to pick a rating' );
      return;
    }

    setSaving( true );
    try {
      const res = await postReview( Number(id), rating, comment.trim() );
      setDone( res.message );
    } catch ( err ) {
      setError( err instanceof ApiError ? err.message : 'Couldn\'t post, try again' );
    } finally {
      setSaving( false );
    }
  }


  // after posting: thank u + back to their profile
  if ( done ) {
    return (
      <Page>
        <ScreenHeader title="Review posted" />
        <Text style={styles.big}>{done}</Text>
        <Button title={profile ? `Back to ${profile.fname}'s profile` : 'Back'} onPress={() => router.back()} />
      </Page>
    );
  }

  return (
    <Page>
      <ScreenHeader title={profile ? `Review ${profile.fname}` : 'Write a review'} />

      <View style={styles.center}>
        <Text style={styles.muted}>Tap to rate</Text>
        <Stars rating={rating} size={40} onChange={( n ) => { setRating(n); setError(null); }} />
      </View>

      <TextArea label="Comment (optional)" value={comment} onChangeText={setComment} placeholder="How was the pickup?" maxLength={500} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Post review" onPress={onPost} loading={saving} />
    </Page>
  );
}



const styles = StyleSheet.create( {
  center: { alignItems: 'center', gap: 8, marginVertical: 10 },
  muted: { color: Campus.gray, fontSize: 14 },
  big: { fontSize: 18, color: Campus.black, lineHeight: 26 },
  error: { color: Campus.error, fontSize: 14 },
} );
