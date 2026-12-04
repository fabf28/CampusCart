// someone elses profile (or mine if i tap my own name)

import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Campus } from '@/constants/campus';
import { useAuth } from '@/features/accounts/auth-context';
import { Page } from '@/features/accounts/components/page';
import { ProfileView } from '@/features/accounts/components/profile-view';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { useProfile } from '@/features/accounts/use-profile';



export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, logout } = useAuth();
  const { profile, error } = useProfile( id );

  const isMe = !!user && String( user.user_id ) === String( id );


  return (
    <Page>
      <ScreenHeader title="Profile" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!profile && !error ? <Text style={styles.muted}>Loading…</Text> : null}

      {profile ? (
        <ProfileView profile={profile} isMe={isMe} onLogout={() => { logout(); router.replace('/login'); }} />
      ) : null}
    </Page>
  );
}


const styles = StyleSheet.create( {
  error: { color: Campus.error, fontSize: 15 },
  muted: { color: Campus.gray, fontSize: 15 },
} );
