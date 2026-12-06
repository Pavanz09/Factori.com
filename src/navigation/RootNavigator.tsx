import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Icon, type IconName } from '../components';
import AuthScreen from '../screens/Auth';
import CartScreen from '../screens/Cart';
import CheckoutScreen from '../screens/Checkout';
import DebugTrackerScreen from '../screens/DebugTracker';
import FlashDropScreen from '../screens/FlashDrop';
import HomeScreen from '../screens/Home';
import InstagramChallengeScreen from '../screens/InstagramChallenge';
import MiniGameScreen from '../screens/MiniGame';
import ProductBrowseScreen from '../screens/ProductBrowse';
import ProductDetailScreen from '../screens/ProductDetail';
import ProfileScreen from '../screens/Profile';
import RewardRevealScreen from '../screens/RewardReveal';
import RewardVaultScreen from '../screens/RewardVault';
import { selectPaidItemCount } from '../store/selectors';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme';
import type { MainTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, IconName> = {
  HomeTab: 'home',
  BrowseTab: 'shop',
  CartTab: 'cart',
  ProfileTab: 'user',
};

function renderTabIcon(routeName: keyof MainTabParamList) {
  return function TabIcon({
    color,
    focused,
  }: {
    color: string;
    focused: boolean;
  }) {
    return (
      <Icon name={TAB_ICONS[routeName]} size={21} color={color} focused={focused} />
    );
  };
}

function MainTabsNavigator() {
  const theme = useTheme();
  const paidCount = useAppStore(selectPaidItemCount);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarIcon: renderTabIcon(route.name),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="BrowseTab"
        component={ProductBrowseScreen}
        options={{ title: 'Shop' }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarBadge: paidCount > 0 ? paidCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.secondary,
            color: theme.colors.white,
          },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const theme = useTheme();
  const hasAuthenticated = useAppStore(state => state.user.hasAuthenticated);
  const navTheme = theme.isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.textPrimary,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.textPrimary,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
        }}
      >
        {!hasAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabsNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="ProductDetail"
              component={ProductDetailScreen}
              options={{
                title: 'Drop Details',
                animation: 'fade_from_bottom',
              }}
            />
            <Stack.Screen
              name="FlashDrop"
              component={FlashDropScreen}
              options={{ title: 'Flash Drop' }}
            />
            <Stack.Screen
              name="Checkout"
              component={CheckoutScreen}
              options={{ title: 'Checkout' }}
            />
            <Stack.Screen
              name="RewardReveal"
              component={RewardRevealScreen}
              options={{ headerShown: false, presentation: 'fullScreenModal' }}
            />
            <Stack.Screen
              name="RewardVault"
              component={RewardVaultScreen}
              options={{ title: 'Reward Vault' }}
            />
            <Stack.Screen
              name="MiniGame"
              component={MiniGameScreen}
              options={{ title: 'Prize Spin Wheel' }}
            />
            <Stack.Screen
              name="InstagramChallenge"
              component={InstagramChallengeScreen}
              options={{ title: '100K Creator Challenge' }}
            />
            <Stack.Screen
              name="DebugTracker"
              component={DebugTrackerScreen}
              options={{ title: 'Event Tracker (QA)' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
