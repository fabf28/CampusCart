import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/features/accounts/auth-context';


// profile pages,reviews,edit,report: logged in only
export default function AccountLayout() {
  const { user, loading } = useAuth();

  if ( loading ) return null;
  if ( !user ) return <Redirect href="/login" />;

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }} />;
}
