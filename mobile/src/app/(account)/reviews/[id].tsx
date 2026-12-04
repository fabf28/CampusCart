// screen 5: all reviews someone got (tap a face to see that persons profile)

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';
import { Avatar } from '@/features/accounts/components/avatar';
import { Page } from '@/features/accounts/components/page';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { Stars } from '@/features/accounts/components/stars';
import { useProfile } from '@/features/accounts/use-profile';


function shortDate( iso: string ) {
  return new Date( iso ).toLocaleDateString( 'en-CA', { month:'short', day:'numeric', year:'numeric' } );
}



export default function ReviewsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, error } = useProfile( id );


  return (
    <Page>
      <ScreenHeader title={profile ? `Reviews for ${profile.fname}` : 'Reviews'} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!profile && !error ? <Text style={styles.muted}>Loading…</Text> : null}

      {profile && profile.reviews.length === 0 ? <Text style={styles.muted}>No reviews yet.</Text> : null}


      {profile?.reviews.map( ( r ) => (
        <View key={r.review_id} style={styles.card}>
          <View style={styles.row}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${r.author_fname}'s profile`} onPress={() => router.push(`/user/${r.author_id}`)}>
              <Avatar fname={r.author_fname} lname={r.author_lname} size={40} />
            </Pressable>

            <View style={styles.flex}>
              <Text style={styles.author}>{r.author_fname} {r.author_lname}</Text>
              <Stars rating={r.rating} size={16} />
            </View>

            <Text style={styles.muted}>{shortDate( r.review_date )}</Text>
          </View>

          {r.comment ? <Text style={styles.comment}>{r.comment}</Text> : null}
        </View>
      ) )}
    </Page>
  );
}



const styles = StyleSheet.create( {
  card: { borderBottomWidth: 1, borderColor: Campus.border, paddingVertical: 14, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1, gap: 2 },

  author: { fontSize: 15, fontWeight: '600', color: Campus.black },
  comment: { fontSize: 15, lineHeight: 22, color: Campus.black },

  muted: { color: Campus.gray, fontSize: 14 },
  error: { color: Campus.error, fontSize: 15 },
} );
