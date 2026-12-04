// my profile (the profile tab in the navbar)

import { router } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Campus } from '@/constants/campus';
import { useAuth } from '@/features/accounts/auth-context';
import { Page } from '@/features/accounts/components/page';
import { ProfileView } from '@/features/accounts/components/profile-view';
import { ScreenHeader } from '@/features/accounts/components/screen-header';
import { useProfile } from '@/features/accounts/use-profile';



export default function MyProfileScreen() {
  const { logout } = useAuth();
  const { profile, error } = useProfile( 'me' );


  function onLogout() {
    logout();
    router.replace( '/login' );
  }

  return (
    <Page>
      {/* web navbar sits on top of the page, so push the content down */}
      {Platform.OS === 'web' ? <View style={styles.navSpace} /> : null}
      <ScreenHeader title="Profile" back={false} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!profile && !error ? <Text style={styles.muted}>Loading…</Text> : null}

      {profile ? <ProfileView profile={profile} isMe onLogout={onLogout} /> : null}
    </Page>
  );
}


const styles = StyleSheet.create( {
  navSpace: { height: 56 },
  error: { color: Campus.error, fontSize: 15 },
  muted: { color: Campus.gray, fontSize: 15 },
} );
