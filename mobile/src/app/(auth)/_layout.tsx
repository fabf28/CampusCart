import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/features/accounts/auth-context';



export default function AuthLayout() {
  const { user, loading } = useAuth();

  if ( loading ) return null;
  if ( user ) return <Redirect href="/" />;    //already logged in, skip the login screens

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }} />;
}
