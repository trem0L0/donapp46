// ============================================
// DonApp — Root Layout
// ============================================

import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { Platform, View } from 'react-native';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { STRIPE_PUBLISHABLE_KEY } from '../lib/constants';
import { StripeProvider } from '../lib/stripe';
import { Colors } from '../lib/theme';

export {
    ErrorBoundary
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const DonAppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
    notification: Colors.error,
  },
};

// On web, GestureHandlerRootView intercepts all pointer events and breaks clicks.
// Use a plain View wrapper on web instead.
const RootWrapper = Platform.OS === 'web'
  ? ({ children, style }: { children: React.ReactNode; style: any }) => <View style={style}>{children}</View>
  : GestureHandlerRootView;

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <RootWrapper style={{ flex: 1, height: '100%' }}>
      <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
        <ThemeProvider value={DonAppTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="login"
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="register"
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="donate/[campaignId]" />
            <Stack.Screen name="+not-found" />
          </Stack>
        </ThemeProvider>
      </StripeProvider>
    </RootWrapper>
  );
}
