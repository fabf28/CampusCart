// screen 4: the profile card + items for sale + reviews received (same layout for me and others)

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Campus } from '@/constants/campus';

import type { Profile } from '../api';
import { Avatar } from './avatar';
import { Stars } from './stars';


type Props = { profile: Profile; isMe: boolean; onLogout?: () => void };



export function ProfileView( { profile, isMe, onLogout }: Props ) {
  const reviewCount = profile.reviews.length;
  const isStudent = profile.user_type === 'student';

  // status pill: admin / suspended / active
  const status = !isStudent ? 'Admin' : profile.suspended ? 'Suspended' : 'Active';


  return (
    <View style={styles.wrap}>

      <View style={styles.card}>
        <View style={styles.row}>
          <Avatar fname={profile.fname} lname={profile.lname} size={56} />

          <View style={styles.nameBox}>
            <Text style={styles.name}>{profile.fname} {profile.lname}</Text>
            <Text style={styles.muted}>#{profile.user_id}</Text>
          </View>

          <View style={[ styles.pill, profile.suspended && styles.pillRed ]}>
            <Text style={[ styles.pillText, profile.suspended && styles.pillTextRed ]}>{status}</Text>
          </View>
        </View>

        <Text style={profile.bio ? styles.bio : styles.muted}>{profile.bio || ( isMe ? 'Add a bio so buyers know who they\'re meeting.' : 'No bio yet.' )}</Text>
      </View>


      {isStudent ? (
        <>
          {isMe ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(listings)/my-listings')}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                <View style={styles.between}>
                  <Text style={styles.section}>My listings</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(listings)/saved')}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                <View style={styles.between}>
                  <Text style={styles.section}>Saved items</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>
            </>
          ) : (
            <View style={styles.card}>
              <View style={styles.between}>
                <Text style={styles.section}>Items for sale</Text>
                <Text style={styles.muted}>Browse on Home tab</Text>
              </View>
            </View>
          )}


          <Pressable
            accessibilityRole="button"
            onPress={() => router.push( `/reviews/${profile.user_id}` )}
            style={( { pressed } ) => [ styles.card, pressed && styles.pressed ]}>

            <View style={styles.between}>
              <Text style={styles.section}>Reviews received {reviewCount}</Text>
              <Text style={styles.chevron}>›</Text>
            </View>

            <View style={styles.row}>
              <Stars rating={profile.avg_rating ?? 0} size={20} />
              <Text style={styles.muted}>{profile.avg_rating != null ? profile.avg_rating.toFixed(1) : 'No reviews yet'}</Text>
            </View>
          </Pressable>
        </>
      ) : null}


      {isMe ? (
        <>
          <Button title="Edit profile" variant="secondary" onPress={() => router.push('/edit-profile')} />
          <Button title="Log out" variant="secondary" onPress={() => onLogout?.()} />
          <Pressable onPress={() => router.push( { pathname:'/report', params:{ type:'app' } } )}>
            <Text style={styles.link}>Report a problem with the app</Text>
          </Pressable>
        </>
      ) : isStudent ? (
        <View style={styles.buttons}>
          <View style={styles.half}>
            <Button title="Write a review" variant="secondary" onPress={() => router.push(`/review/${profile.user_id}`)} />
          </View>
          <View style={styles.half}>
            <Button title="Report" variant="secondary" onPress={() => router.push( { pathname:'/report', params:{ type:'profile', subjectId:String(profile.user_id) } } )} />
          </View>
        </View>
      ) : null}

    </View>
  );
}



const styles = StyleSheet.create( {
  wrap: { gap: 14 },

  card: { borderWidth: 1, borderColor: Campus.border, borderRadius: 14, padding: 16, gap: 10, backgroundColor: Campus.white },
  pressed: { backgroundColor: Campus.lightGray },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nameBox: { flex: 1 },

  name: { fontSize: 20, fontWeight: '700', color: Campus.black },
  muted: { fontSize: 14, color: Campus.gray },
  bio: { fontSize: 15, lineHeight: 22, color: Campus.black },
  section: { fontSize: 16, fontWeight: '600', color: Campus.black },
  chevron: { fontSize: 26, color: Campus.gray, lineHeight: 26 },

  pill: { borderWidth: 1, borderColor: Campus.black, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontSize: 12, fontWeight: '600', color: Campus.black },
  pillRed: { borderColor: Campus.red, backgroundColor: '#FDECEE' },
  pillTextRed: { color: Campus.red },

  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  half: { flexGrow: 1, flexBasis: 140 },

  link: { color: Campus.red, fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
} );
