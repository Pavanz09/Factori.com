import type { NavigatorScreenParams } from '@react-navigation/native';

export type BrowseCategoryFilter =
  | 'All'
  | 'Clothing'
  | 'Gadgets'
  | 'Home'
  | 'Wishlist';

export type MainTabParamList = {
  HomeTab: undefined;
  BrowseTab: { initialCategory?: BrowseCategoryFilter } | undefined;
  CartTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProductDetail: { productId: string };
  FlashDrop: undefined;
  Checkout: undefined;
  RewardReveal: { vaultRewardIds?: string[] } | undefined;
  RewardVault: undefined;
  MiniGame: undefined;
  InstagramChallenge: undefined;
  DebugTracker: undefined;
  Auth: undefined;
};
