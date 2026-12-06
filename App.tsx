import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SplashOverlay, ToastHost } from './src/components';
import { RootNavigator } from './src/navigation/RootNavigator';
import { liveService } from './src/services/liveService';
import { useTheme } from './src/theme';

function AppShell() {
  const theme = useTheme();

  useEffect(() => {
    const release = liveService.acquire();
    return () => {
      release();
    };
  }, []);

  return (
    <>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
      <ToastHost />
      <SplashOverlay />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={appStyles.root}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const appStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
