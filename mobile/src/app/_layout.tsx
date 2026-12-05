import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/features/accounts/auth-context';

SplashScreen.preventAutoHideAsync();


// root: (auth) = login screens, (tabs) = the app once ur logged in, (account) = profile/reviews/report pages
// always light mode (red, black, white)
export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={DefaultTheme}>
        <AnimatedSplashOverlay />

        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(account)" />
          <Stack.Screen name="(listings)" />
          <Stack.Screen name="(messaging)" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
