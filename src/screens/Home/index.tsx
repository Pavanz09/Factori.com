import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  CoinFlyOverlay,
  CountdownTimer,
  Icon,
  type IconName,
  ProductCard,
  SafeImage,
  showToast,
  Text,
  VibeChatbotModal,
} from '../../components';
import { CELEBRITIES } from '../../data/celebrities';
import { PRODUCT_ASSETS } from '../../data/productAssets';
import { PRODUCTS } from '../../data/products';
import {
  BIRTHDAY_TARGET_ORDER_AMOUNT,
  QUEST_IDS,
} from '../../data/quests';
import type {
  BrowseCategoryFilter,
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import { useLiveEvents } from '../../services/liveService';
import {
  selectPaidSubtotal,
  selectQuestProgressById,
  selectUser,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { ImageAssetSource, Product } from '../../types';
import { calcDiscountPercent, formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { getNextLocalMidnight, getShiftedLocalDateKey } from '../../utils/time';
import { homeStyles } from './styles';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'HomeTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

type OfferSlide = {
  id: string;
  badge: string;
  badgeIcon: IconName;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUri: ImageAssetSource;
  fallbackText: string;
  tone: 'accent' | 'neutral';
  countdownEndsAt?: number;
  onPress: () => void;
};

type CategoryQuickTile = {
  id: string;
  image: ImageAssetSource;
  tag: string;
  title: string;
  subtitle: string;
  category: BrowseCategoryFilter;
};

type FriendLovedEntry = {
  product: Product;
  friendNames: string[];
  boughtCount: number;
};

type HomeCategoryTab = 'All' | 'Clothing' | 'Gadgets' | 'Home';
const HOME_CATEGORIES: HomeCategoryTab[] = ['All', 'Clothing', 'Gadgets', 'Home'];
const GIFT_OCCASIONS = ['Birthday', 'Anniversary', 'Thank You', 'Surprise'];

const MONTHS = [
  { label: 'Jan', days: 31 },
  { label: 'Feb', days: 29 },
  { label: 'Mar', days: 31 },
  { label: 'Apr', days: 30 },
  { label: 'May', days: 31 },
  { label: 'Jun', days: 30 },
  { label: 'Jul', days: 31 },
  { label: 'Aug', days: 31 },
  { label: 'Sep', days: 30 },
  { label: 'Oct', days: 31 },
  { label: 'Nov', days: 30 },
  { label: 'Dec', days: 31 },
];

const FRIEND_LOVED_IDS: Array<{
  productId: string;
  friendNames: string[];
  boughtCount: number;
}> = [
  { productId: 'cl-01', friendNames: ['Aarav', 'Diya'], boughtCount: 19 },
  { productId: 'gd-01', friendNames: ['Sneha', 'Vikram'], boughtCount: 14 },
  { productId: 'cl-06', friendNames: ['Kabir', 'Ananya'], boughtCount: 23 },
  { productId: 'hm-04', friendNames: ['Niha', 'Sid'], boughtCount: 11 },
  { productId: 'gd-04', friendNames: ['Rohan', 'Kavya'], boughtCount: 17 },
  { productId: 'hm-01', friendNames: ['Diya', 'Aarav'], boughtCount: 15 },
];

type FriendProductCardProps = {
  entry: FriendLovedEntry;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
};

const FriendProductCard = React.memo(function FriendProductCardInner({
  entry,
  onOpenProduct,
  onQuickAdd,
}: FriendProductCardProps) {
  const theme = useTheme();
  const { product, friendNames } = entry;
  const discount = calcDiscountPercent(product.price, product.mrp);

  return (
    <Pressable
      onPress={() => {
        triggerHaptic('light');
        onOpenProduct(product);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatINR(product.price)}`}
      style={({ pressed }) => [
        homeStyles.friendCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        pressed && homeStyles.pressed,
      ]}
    >
      <View
        style={[
          homeStyles.railImageWrap,
          { backgroundColor: theme.colors.surfaceElevated },
        ]}
      >
        <SafeImage
          uri={product.images[0]}
          fallbackText={product.brand}
          style={homeStyles.railImage}
        />
        {discount > 0 ? (
          <View
            style={[
              homeStyles.railDiscountPill,
              { backgroundColor: theme.colors.secondary },
            ]}
          >
            <Text variant="micro" color="inverse">
              {discount}% OFF
            </Text>
          </View>
        ) : null}
      </View>

      <View style={homeStyles.railBody}>
        <View style={homeStyles.friendsRow}>
          <View style={homeStyles.avatarStack}>
            {friendNames.slice(0, 2).map((friendName, idx) => (
              <View
                key={friendName}
                style={[
                  homeStyles.miniAvatar,
                  idx > 0 && homeStyles.miniAvatarOverlap,
                  {
                    backgroundColor:
                      idx === 0 ? theme.colors.primary : theme.colors.secondary,
                    borderColor: theme.colors.surface,
                  },
                ]}
              >
                <Text variant="micro" color="inverse">
                  {friendName.slice(0, 1)}
                </Text>
              </View>
            ))}
          </View>
          <Text variant="micro" color="secondary" numberOfLines={1}>
            {friendNames[0]} & more
          </Text>
        </View>

        <Text variant="caption" numberOfLines={1}>
          {product.name}
        </Text>
        <View style={homeStyles.priceLine}>
          <Text variant="bodyBold">{formatINR(product.price)}</Text>
          {product.mrp > product.price ? (
            <Text variant="micro" color="muted" style={homeStyles.mrpStrike}>
              {formatINR(product.mrp)}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={() => {
            triggerHaptic('medium');
            onQuickAdd(product);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Quick add ${product.name} to cart`}
          style={({ pressed }) => [
            homeStyles.quickAddBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
            pressed && homeStyles.pressed,
          ]}
        >
          <Icon name="plus" size={11} color={theme.colors.textPrimary} />
          <Text variant="micro" color="primary">
            ADD TO CART
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
});

export default function HomeScreen({ navigation }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const user = useAppStore(selectUser);
  const paidSubtotal = useAppStore(selectPaidSubtotal);
  const buy5Progress = useAppStore(
    selectQuestProgressById(QUEST_IDS.CLOTHING_BUY_5_GET_FREE),
  );
  const addItem = useAppStore(state => state.addItem);
  const setBirthdayDate = useAppStore(state => state.setBirthdayDate);
  const setGiftRecipient = useAppStore(state => state.setGiftRecipient);
  const claimSquadShareBonus = useAppStore(state => state.claimSquadShareBonus);
  const claimDailyCheckIn = useAppStore(state => state.claimDailyCheckIn);

  const { activeFlashDrop } = useLiveEvents();
  const [todayKey, setTodayKey] = useState(() =>
    getShiftedLocalDateKey(user.debugDayOffset),
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<HomeCategoryTab>('All');
  const [coinFlyKey, setCoinFlyKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const [showBirthdayModal, setShowBirthdayModal] = useState(false);
  const [showVibeBot, setShowVibeBot] = useState(false);
  const [draftMonthIdx, setDraftMonthIdx] = useState(7);
  const [draftDay, setDraftDay] = useState(14);

  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftName, setGiftName] = useState(
    user.giftRecipient?.recipientName ?? '',
  );
  const [giftOccasion, setGiftOccasion] = useState(
    user.giftRecipient?.occasion ?? GIFT_OCCASIONS[0],
  );
  const [giftMessage, setGiftMessage] = useState(
    user.giftRecipient?.message ?? '',
  );

  const sliderRef = useRef<FlatList<OfferSlide>>(null);

  const virat = CELEBRITIES[0];
  const canClaimToday = user.lastCheckInDate !== todayKey;
  const canClaimSquadShare = user.lastSquadShareDate !== todayKey;

  const currentCount = buy5Progress?.current ?? 0;
  const targetCount = buy5Progress?.target ?? 5;
  const unlockedSignedTee = buy5Progress?.unlocked ?? false;
  const remainingForTee = Math.max(0, targetCount - currentCount);

  const bdayRemaining = Math.max(0, BIRTHDAY_TARGET_ORDER_AMOUNT - paidSubtotal);
  const bdayUnlocked = Boolean(user.birthdayDate) && bdayRemaining === 0;

  useEffect(() => {
    setTodayKey(getShiftedLocalDateKey(user.debugDayOffset));
  }, [user.debugDayOffset]);

  const slideWidth = Math.max(280, width - theme.spacing.lg * 2);
  const slideSnapInterval = slideWidth + theme.spacing.md;

  // Deterministic 24-hour Deal of the Day rotating with calendar date
  const dealOfDayProduct = useMemo(() => {
    const daySeed = Number(todayKey.replace(/-/g, '')) || 1;
    const base = PRODUCTS[daySeed % PRODUCTS.length] ?? PRODUCTS[0];
    const stealPrice = Math.max(
      499,
      Math.round((base.mrp * 0.4) / 50) * 50,
    );
    return {
      ...base,
      price: Math.min(base.price, stealPrice),
    };
  }, [todayKey]);

  const friendLovedItems = useMemo<FriendLovedEntry[]>(
    () =>
      FRIEND_LOVED_IDS.map(entry => {
        const product = PRODUCTS.find(p => p.id === entry.productId);
        return product
          ? {
              product,
              friendNames: entry.friendNames,
              boughtCount: entry.boughtCount,
            }
          : null;
      }).filter((item): item is FriendLovedEntry => item !== null),
    [],
  );

  const featuredGridProducts = useMemo(() => {
    const pool =
      activeCategory === 'All'
        ? PRODUCTS
        : PRODUCTS.filter(p => p.category === activeCategory);
    return [...pool]
      .sort(
        (a, b) =>
          calcDiscountPercent(b.price, b.mrp) -
          calcDiscountPercent(a.price, a.mrp),
      )
      .slice(0, 8);
  }, [activeCategory]);

  const openBirthdayPicker = useCallback(() => {
    triggerHaptic('light');
    setShowBirthdayModal(true);
  }, []);

  const openGiftModal = useCallback(() => {
    triggerHaptic('light');
    setGiftName(user.giftRecipient?.recipientName ?? '');
    setGiftOccasion(user.giftRecipient?.occasion ?? GIFT_OCCASIONS[0]);
    setGiftMessage(user.giftRecipient?.message ?? '');
    setShowGiftModal(true);
  }, [user.giftRecipient]);

  // Multi-genre Hero Offer Slider (5 genres)
  const offerSlides = useMemo<OfferSlide[]>(() => {
    const slides: OfferSlide[] = [
      {
        id: 'offer-virat-5plus1',
        badge: unlockedSignedTee
          ? 'COLLECTOR TEE UNLOCKED'
          : `5+1 SIGNED TEE • ${Math.min(targetCount, currentCount)}/${targetCount}`,
        badgeIcon: 'star',
        title: `Buy 5 Products,\nGet Virat Kohli #18 Tee`,
        subtitle: unlockedSignedTee
          ? `Your free ${virat.name} Signed T-Shirt is waiting in Cart.`
          : `Add ${remainingForTee} more ${
              remainingForTee === 1 ? 'product' : 'products'
            } for a free #18 collector jersey tee.`,
        ctaLabel: unlockedSignedTee ? 'View in Cart' : 'Shop Drops',
        imageUri: virat.signedReward.imageUrl ?? PRODUCT_ASSETS.viratSignedTee,
        fallbackText: 'VK18',
        tone: 'accent',
        onPress: () => {
          if (unlockedSignedTee) {
            navigation.navigate('CartTab');
          } else {
            navigation.navigate('BrowseTab', { initialCategory: 'Clothing' });
          }
        },
      },
      {
        id: 'offer-birthday-surprise',
        badge: user.birthdayDate
          ? `BIRTHDAY • ${user.birthdayDate.toUpperCase()}`
          : 'BIRTHDAY MILESTONE',
        badgeIcon: 'calendar',
        title: user.birthdayDate
          ? `Birthday Surprise\nGift Reserved`
          : `Choose Your Birthday,\nUnlock a Surprise Gift`,
        subtitle: bdayUnlocked
          ? 'Target met! Birthday Surprise Gift unlocks at checkout.'
          : `Save your birthday & complete a ${formatINR(
              BIRTHDAY_TARGET_ORDER_AMOUNT,
            )} order (${formatINR(bdayRemaining)} left).`,
        ctaLabel: user.birthdayDate ? 'Edit Date' : 'Set Birthday Date',
        imageUri: PRODUCT_ASSETS.birthdayGift,
        fallbackText: 'BDAY',
        tone: 'neutral',
        onPress: openBirthdayPicker,
      },
      {
        id: 'offer-gift-loved-ones',
        badge: user.giftRecipient
          ? `GIFTING TO ${user.giftRecipient.recipientName.toUpperCase()}`
          : 'GIFT YOUR LOVED ONES',
        badgeIcon: 'gift',
        title: `Luxury Gift Wrap\nWith Personal Note`,
        subtitle:
          'Send curated drops with a complimentary gift box & earn +100 XP at checkout.',
        ctaLabel: user.giftRecipient ? 'Edit Gift Note' : 'Personalize Gift',
        imageUri: PRODUCT_ASSETS.ceramicCarafe,
        fallbackText: 'GIFT',
        tone: 'accent',
        onPress: openGiftModal,
      },
      {
        id: 'offer-instagram-100k',
        badge: 'INSTAGRAM SPONSORSHIP',
        badgeIcon: 'instagram',
        title: `Post a Reel, Hit 100K Views,\nWe Sponsor Your Next Gifts`,
        subtitle:
          'Share your factori drop & tag @factori.drops. Reach 100K views to sponsor future gifts.',
        ctaLabel: 'Join 100K Challenge',
        imageUri: PRODUCT_ASSETS.igCreatorReel,
        fallbackText: '100K',
        tone: 'neutral',
        onPress: () => navigation.navigate('InstagramChallenge'),
      },
      {
        id: 'offer-cinema-pass',
        badge: 'ENTERTAINMENT PERK',
        badgeIcon: 'ticket',
        title: `Free PVR / INOX\nMovie Ticket on ₹10K`,
        subtitle:
          'Reach Gold tier (1,500 XP) to drop the movie pass threshold to ₹8,000.',
        ctaLabel: 'Browse High-Value Drops',
        imageUri: PRODUCT_ASSETS.bomberJacket,
        fallbackText: 'PASS',
        tone: 'neutral',
        onPress: () => navigation.navigate('BrowseTab', { initialCategory: 'All' }),
      },
    ];

    if (activeFlashDrop) {
      slides.push({
        id: 'offer-flash-drop',
        badge: 'FLASH DROP',
        badgeIcon: 'bolt',
        title: `Limited Drops\nUp to 55% OFF Today`,
        subtitle:
          'Flash Drop orders count toward Virat Kohli #18 Tee & Birthday target.',
        ctaLabel: 'Shop Flash Drop',
        imageUri: PRODUCT_ASSETS.headphones,
        fallbackText: 'DROP',
        tone: 'accent',
        countdownEndsAt: activeFlashDrop.endsAt,
        onPress: () => navigation.navigate('FlashDrop'),
      });
    }

    return slides;
  }, [
    activeFlashDrop,
    bdayRemaining,
    bdayUnlocked,
    currentCount,
    navigation,
    openBirthdayPicker,
    openGiftModal,
    remainingForTee,
    targetCount,
    unlockedSignedTee,
    user.birthdayDate,
    user.giftRecipient,
    virat.name,
    virat.signedReward.imageUrl,
  ]);

  // Compact Horizontal Categories Strip
  const categoryTiles = useMemo<CategoryQuickTile[]>(
    () => [
      {
        id: 'cat-clothing',
        image: PRODUCT_ASSETS.streetTee,
        tag: 'APPAREL',
        title: 'Clothing',
        subtitle: '20 streetwear drops',
        category: 'Clothing',
      },
      {
        id: 'cat-gadgets',
        image: PRODUCT_ASSETS.headphones,
        tag: 'TECH',
        title: 'Gadgets',
        subtitle: '10 audio & smart gear',
        category: 'Gadgets',
      },
      {
        id: 'cat-home',
        image: PRODUCT_ASSETS.ceramicCarafe,
        tag: 'LIVING',
        title: 'Home',
        subtitle: '10 decor & brew sets',
        category: 'Home',
      },
      {
        id: 'cat-all',
        image: PRODUCT_ASSETS.bomberJacket,
        tag: 'CATALOG',
        title: 'All Drops',
        subtitle: `${PRODUCTS.length} curated items`,
        category: 'All',
      },
    ],
    [],
  );

  useEffect(() => {
    if (offerSlides.length <= 1) {
      return;
    }
    const timer = setInterval(() => {
      setActiveSlideIndex(prev => {
        const next = (prev + 1) % offerSlides.length;
        sliderRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [offerSlides.length]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTodayKey(getShiftedLocalDateKey(user.debugDayOffset));
    setTimeout(() => setRefreshing(false), 400);
  };

  const handleOpenProduct = useCallback(
    (product: Product) => {
      navigation.navigate('ProductDetail', { productId: product.id });
    },
    [navigation],
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      addItem(product, { quantity: 1 });
      const nextRemaining = Math.max(0, targetCount - (currentCount + 1));
      showToast(
        nextRemaining === 0 && !unlockedSignedTee
          ? `Added ${product.name}! Virat Kohli #18 Signed Tee unlocked!`
          : `Added ${product.name} to cart`,
        nextRemaining === 0 && !unlockedSignedTee ? 'reward' : 'success',
      );
    },
    [addItem, currentCount, targetCount, unlockedSignedTee],
  );

  const handleClaimQuickDaily = () => {
    const res = claimDailyCheckIn(todayKey);
    if (!res.claimed) {
      return;
    }
    triggerHaptic('success');
    setCoinFlyKey(prev => prev + 1);
    showToast(`Daily Check-in! +${res.coinsAwarded} coins added`, 'reward');
  };

  const handleSquadShare = async () => {
    triggerHaptic('medium');
    try {
      await Share.share({
        message:
          'Check out factori — buy 5 products and get a free Virat Kohli #18 Signed Jersey T-Shirt!',
      });
    } catch {
      // Ignore cancel errors on share sheet
    }
    const rewarded = claimSquadShareBonus(todayKey);
    if (rewarded) {
      setCoinFlyKey(prev => prev + 1);
      showToast('Friends Squad Share! +50 bonus coins added', 'reward');
    } else {
      showToast('Shared with friends!', 'success');
    }
  };

  const handleSaveBirthday = () => {
    const month = MONTHS[draftMonthIdx] ?? MONTHS[0];
    const clampedDay = Math.min(draftDay, month.days);
    const formatted = `${clampedDay} ${month.label}`;
    triggerHaptic('success');
    setBirthdayDate(formatted);
    setShowBirthdayModal(false);
    showToast(
      `Birthday saved (${formatted})! Finish a ${formatINR(
        BIRTHDAY_TARGET_ORDER_AMOUNT,
      )} order to unlock your surprise gift`,
      'reward',
    );
  };

  const handleSaveGift = () => {
    const cleanName = giftName.trim();
    if (!cleanName) {
      triggerHaptic('warning');
      showToast('Enter a recipient name for your gift', 'info');
      return;
    }
    triggerHaptic('success');
    setGiftRecipient({
      recipientName: cleanName,
      occasion: giftOccasion,
      message: giftMessage.trim(),
    });
    setShowGiftModal(false);
    showToast(
      `Gift wrap added for ${cleanName} (+100 XP at checkout)`,
      'reward',
    );
  };

  const handleSliderMomentumEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / slideSnapInterval);
    if (idx >= 0 && idx < offerSlides.length) {
      setActiveSlideIndex(idx);
    }
  };

  const navigateToShop = (category: BrowseCategoryFilter = 'All') => {
    navigation.navigate('BrowseTab', { initialCategory: category });
  };

  const selectedMonthDays = MONTHS[draftMonthIdx]?.days ?? 31;
  const dealDiscount = calcDiscountPercent(
    dealOfDayProduct.price,
    dealOfDayProduct.mrp,
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        homeStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView
        contentContainerStyle={homeStyles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Minimalist Store Header */}
        <View style={homeStyles.header}>
          <Text variant="h1">factori</Text>
          <View style={homeStyles.headerPills}>
            {canClaimToday ? (
              <Pressable
                onPress={handleClaimQuickDaily}
                accessibilityRole="button"
                accessibilityLabel="Claim daily bonus coins"
                style={[
                  homeStyles.iconPill,
                  {
                    backgroundColor: theme.colors.secondarySurface,
                    borderColor: theme.colors.secondary,
                  },
                ]}
              >
                <Icon name="gift" size={14} color={theme.colors.secondary} />
                <Text variant="micro" color="gold">
                  +50
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => navigation.navigate('ProfileTab')}
              style={[
                homeStyles.iconPill,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Icon name="coin" size={14} color={theme.colors.secondary} />
              <Text variant="caption" color="primary">
                {user.coins}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Search Shortcut */}
        <Pressable
          onPress={() => navigateToShop('All')}
          accessibilityRole="button"
          accessibilityLabel="Search products"
          style={({ pressed }) => [
            homeStyles.searchBar,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            pressed && homeStyles.pressed,
          ]}
        >
          <View style={homeStyles.searchLeft}>
            <Icon name="search" size={16} color={theme.colors.textMuted} />
            <Text variant="body" color="muted" numberOfLines={1}>
              Search tees, headphones, watches, home...
            </Text>
          </View>
          <Icon
            name="chevronRight"
            size={14}
            color={theme.colors.textSecondary}
          />
        </Pressable>

        {/* Exclusive Offers Heading & Multi-Genre Hero Slider */}
        <View style={homeStyles.sectionHeader}>
          <View style={homeStyles.sectionTitleRow}>
            <Icon name="star" size={16} color={theme.colors.secondary} />
            <Text variant="h2">Exclusive Offers</Text>
          </View>
        </View>

        <FlatList
          ref={sliderRef}
          horizontal
          pagingEnabled={false}
          snapToInterval={slideSnapInterval}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          data={offerSlides}
          keyExtractor={item => item.id}
          getItemLayout={(_, index) => ({
            length: slideSnapInterval,
            offset: slideSnapInterval * index,
            index,
          })}
          onMomentumScrollEnd={handleSliderMomentumEnd}
          contentContainerStyle={homeStyles.sliderListContent}
          renderItem={({ item }) => {
            const isAccent = item.tone === 'accent';
            return (
              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  item.onPress();
                }}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                style={({ pressed }) => [
                  homeStyles.heroSlide,
                  {
                    width: slideWidth,
                    backgroundColor: isAccent
                      ? theme.colors.secondarySurface
                      : theme.colors.surface,
                    borderColor: isAccent
                      ? theme.colors.secondary
                      : theme.colors.border,
                  },
                  pressed && homeStyles.pressed,
                ]}
              >
                <View style={homeStyles.heroTextCol}>
                  <View style={homeStyles.heroBadgeRow}>
                    <View
                      style={[
                        homeStyles.heroBadge,
                        { backgroundColor: theme.colors.surface },
                      ]}
                    >
                      <Icon
                        name={item.badgeIcon}
                        size={12}
                        color={theme.colors.secondary}
                      />
                      <Text variant="micro" color="gold">
                        {item.badge}
                      </Text>
                    </View>
                    {item.countdownEndsAt ? (
                      <CountdownTimer
                        targetTimestamp={item.countdownEndsAt}
                        color="gold"
                        variant="micro"
                      />
                    ) : null}
                  </View>

                  <Text variant="h2" numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text variant="caption" color="secondary" numberOfLines={2}>
                    {item.subtitle}
                  </Text>

                  <View
                    style={[
                      homeStyles.heroCta,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <Text variant="micro" color="inverse">
                      {item.ctaLabel}
                    </Text>
                    <Icon
                      name="chevronRight"
                      size={11}
                      color={theme.colors.primaryText}
                    />
                  </View>
                </View>

                <SafeImage
                  uri={item.imageUri}
                  fallbackText={item.fallbackText}
                  style={[
                    homeStyles.heroArtwork,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                />
              </Pressable>
            );
          }}
        />

        {/* Slider Pagination Dots */}
        <View style={homeStyles.dotsRow}>
          {offerSlides.map((slide, idx) => {
            const active = idx === activeSlideIndex;
            return (
              <View
                key={slide.id}
                style={[
                  homeStyles.dot,
                  active ? homeStyles.dotActive : homeStyles.dotIdle,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Categories Section */}
        <View style={homeStyles.sectionHeader}>
          <View style={homeStyles.sectionTitleRow}>
            <Icon name="shop" size={16} color={theme.colors.primary} />
            <Text variant="h2">Categories</Text>
          </View>
          <Pressable
            onPress={() => navigateToShop('All')}
            style={homeStyles.sectionLink}
          >
            <Text variant="caption" color="gold">
              Browse All
            </Text>
            <Icon name="chevronRight" size={12} color={theme.colors.secondary} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={homeStyles.railContent}
        >
          {categoryTiles.map(tile => (
            <Pressable
              key={tile.id}
              onPress={() => {
                triggerHaptic('light');
                navigateToShop(tile.category);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Browse ${tile.title}`}
              style={({ pressed }) => [
                homeStyles.offerTile,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
                pressed && homeStyles.pressed,
              ]}
            >
              <View style={homeStyles.offerTileTop}>
                <SafeImage
                  uri={tile.image}
                  fallbackText={tile.title}
                  style={[
                    homeStyles.categoryThumb,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                />
                <Text variant="micro" color="gold">
                  {tile.tag}
                </Text>
              </View>
              <Text variant="bodyBold" numberOfLines={1}>
                {tile.title}
              </Text>
              <Text variant="caption" color="secondary" numberOfLines={1}>
                {tile.subtitle}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 24-Hour Deal of the Day */}
        <View style={homeStyles.sectionHeader}>
          <View style={homeStyles.sectionTitleRow}>
            <Icon name="bolt" size={17} color={theme.colors.secondary} />
            <Text variant="h2">Deal of the Day</Text>
          </View>
          <CountdownTimer
            targetTimestamp={getNextLocalMidnight()}
            prefix="Ends in "
            color="gold"
            variant="caption"
          />
        </View>

        <Pressable
          onPress={() => handleOpenProduct(dealOfDayProduct)}
          accessibilityRole="button"
          accessibilityLabel={`Deal of the Day: ${dealOfDayProduct.name}`}
          style={({ pressed }) => [
            homeStyles.dealDayCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            pressed && homeStyles.pressed,
          ]}
        >
          <SafeImage
            uri={dealOfDayProduct.images[0]}
            fallbackText={dealOfDayProduct.brand}
            style={[
              homeStyles.dealDayImage,
              { backgroundColor: theme.colors.surfaceElevated },
            ]}
          />
          <View style={homeStyles.dealDayInfo}>
            <Text variant="micro" color="gold">
              24H STEAL • {dealDiscount}% OFF
            </Text>
            <Text variant="bodyBold" numberOfLines={2}>
              {dealOfDayProduct.name}
            </Text>
            <View style={homeStyles.priceLine}>
              <Text variant="h2">{formatINR(dealOfDayProduct.price)}</Text>
              <Text variant="caption" color="muted" style={homeStyles.mrpStrike}>
                {formatINR(dealOfDayProduct.mrp)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerHaptic('medium');
                handleQuickAdd(dealOfDayProduct);
              }}
              style={[
                homeStyles.quickAddBtn,
                {
                  backgroundColor: theme.colors.primary,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Icon
                name="plus"
                size={11}
                color={theme.colors.primaryText}
              />
              <Text variant="micro" color="inverse">
                GRAB DEAL
              </Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Products Loved by Friends + Squad Share Bonus */}
        <View style={homeStyles.sectionHeader}>
          <View style={homeStyles.sectionTitleRow}>
            <Icon name="users" size={18} color={theme.colors.secondary} />
            <Text variant="h2">Loved by Friends</Text>
          </View>
          <Pressable
            onPress={handleSquadShare}
            accessibilityRole="button"
            accessibilityLabel="Share with friends for bonus coins"
            style={[
              homeStyles.squadShareChip,
              {
                backgroundColor: canClaimSquadShare
                  ? theme.colors.secondarySurface
                  : theme.colors.surface,
                borderColor: canClaimSquadShare
                  ? theme.colors.secondary
                  : theme.colors.border,
              },
            ]}
          >
            <Icon name="gift" size={12} color={theme.colors.secondary} />
            <Text variant="micro" color={canClaimSquadShare ? 'gold' : 'secondary'}>
              {canClaimSquadShare ? 'Share +50' : 'Shared'}
            </Text>
          </Pressable>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={friendLovedItems}
          keyExtractor={item => `friend_${item.product.id}`}
          getItemLayout={(_, index) => ({
            length: 176 + theme.spacing.md,
            offset: (176 + theme.spacing.md) * index,
            index,
          })}
          contentContainerStyle={homeStyles.railContent}
          renderItem={({ item }) => (
            <FriendProductCard
              entry={item}
              onOpenProduct={handleOpenProduct}
              onQuickAdd={handleQuickAdd}
            />
          )}
        />

        {/* Curated Drops Category Filter + Product Grid */}
        <View style={homeStyles.sectionHeader}>
          <View style={homeStyles.sectionTitleRow}>
            <Icon name="shop" size={17} color={theme.colors.primary} />
            <Text variant="h2">Curated Drops</Text>
          </View>
          <Pressable
            onPress={() => navigateToShop(activeCategory)}
            style={homeStyles.sectionLink}
          >
            <Text variant="caption" color="gold">
              Full Catalog
            </Text>
            <Icon name="chevronRight" size={12} color={theme.colors.secondary} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={homeStyles.chipRow}
        >
          {HOME_CATEGORIES.map(category => {
            const active = category === activeCategory;
            return (
              <Pressable
                key={category}
                onPress={() => {
                  triggerHaptic('light');
                  setActiveCategory(category);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  homeStyles.categoryChip,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={active ? 'inverse' : 'primary'}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={homeStyles.gridWrap}>
          {featuredGridProducts.map(product => (
            <View key={product.id} style={homeStyles.gridCell}>
              <ProductCard product={product} onPress={handleOpenProduct} />
            </View>
          ))}
        </View>

        <View style={homeStyles.browseFooter}>
          <Button
            label={`Browse All ${PRODUCTS.length} Products`}
            variant="outline"
            onPress={() => navigateToShop(activeCategory)}
            fullWidth
          />
        </View>
      </ScrollView>

      {/* Birthday Date Picker Modal */}
      <Modal
        visible={showBirthdayModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBirthdayModal(false)}
      >
        <View
          style={[
            homeStyles.modalBackdrop,
            { backgroundColor: theme.colors.overlay },
          ]}
        >
          <View
            style={[
              homeStyles.modalSheet,
              {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.border,
              },
            ]}
          >
            <View style={homeStyles.rowBetween}>
              <View style={homeStyles.inlineIconTitle}>
                <Icon
                  name="calendar"
                  size={18}
                  color={theme.colors.secondary}
                />
                <Text variant="h2">Choose Your Birthday Date</Text>
              </View>
              <Pressable onPress={() => setShowBirthdayModal(false)}>
                <Text variant="caption" color="muted">
                  Close
                </Text>
              </Pressable>
            </View>

            <Text variant="caption" color="secondary">
              Finish a {formatINR(BIRTHDAY_TARGET_ORDER_AMOUNT)} target order
              and we will include a Birthday Surprise Gift for your special day.
            </Text>

            <Text variant="bodyBold">Select Month</Text>
            <View style={homeStyles.monthsGrid}>
              {MONTHS.map((m, idx) => {
                const active = idx === draftMonthIdx;
                return (
                  <Pressable
                    key={m.label}
                    onPress={() => {
                      triggerHaptic('light');
                      setDraftMonthIdx(idx);
                      if (draftDay > m.days) {
                        setDraftDay(m.days);
                      }
                    }}
                    style={[
                      homeStyles.monthChip,
                      {
                        backgroundColor: active
                          ? theme.colors.primary
                          : theme.colors.surfaceElevated,
                        borderColor: active
                          ? theme.colors.primary
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      color={active ? 'inverse' : 'primary'}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text variant="bodyBold">Select Day</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={homeStyles.daysGrid}>
                {Array.from(
                  { length: selectedMonthDays },
                  (_, idx) => idx + 1,
                ).map(dayNum => {
                  const active = dayNum === Math.min(draftDay, selectedMonthDays);
                  return (
                    <Pressable
                      key={dayNum}
                      onPress={() => {
                        triggerHaptic('light');
                        setDraftDay(dayNum);
                      }}
                      style={[
                        homeStyles.dayChip,
                        {
                          backgroundColor: active
                            ? theme.colors.secondary
                            : theme.colors.surfaceElevated,
                          borderColor: active
                            ? theme.colors.secondary
                            : theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        color={active ? 'inverse' : 'primary'}
                      >
                        {dayNum}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={homeStyles.modalActions}>
              <View style={homeStyles.modalHalfBtn}>
                <Button
                  label="Cancel"
                  variant="outline"
                  onPress={() => setShowBirthdayModal(false)}
                  fullWidth
                />
              </View>
              <View style={homeStyles.modalHalfBtn}>
                <Button
                  label={`Save ${Math.min(draftDay, selectedMonthDays)} ${MONTHS[draftMonthIdx]?.label}`}
                  variant="primary"
                  onPress={handleSaveBirthday}
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Gift Your Loved Ones Modal */}
      <Modal
        visible={showGiftModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGiftModal(false)}
      >
        <KeyboardAvoidingView
          style={homeStyles.modalBackdrop}
          behavior={Platform.select({ ios: 'padding', android: undefined })}
        >
          <View
            style={[
              homeStyles.modalBackdrop,
              { backgroundColor: theme.colors.overlay },
            ]}
          >
            <View
              style={[
                homeStyles.modalSheet,
                {
                  backgroundColor: theme.colors.surface,
                  borderTopColor: theme.colors.border,
                },
              ]}
            >
              <View style={homeStyles.rowBetween}>
                <View style={homeStyles.inlineIconTitle}>
                  <Icon name="gift" size={18} color={theme.colors.secondary} />
                  <Text variant="h2">Gift Your Loved Ones</Text>
                </View>
                <Pressable onPress={() => setShowGiftModal(false)}>
                  <Text variant="caption" color="muted">
                    Close
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  homeStyles.giftPreviewRow,
                  {
                    backgroundColor: theme.colors.secondarySurface,
                    borderColor: theme.colors.secondary,
                  },
                ]}
              >
                <SafeImage
                  uri={PRODUCT_ASSETS.birthdayGift}
                  fallbackText="GIFT"
                  style={homeStyles.giftPreviewThumb}
                />
                <View style={homeStyles.giftPreviewMeta}>
                  <Text variant="bodyBold">Complimentary Luxury Wrap</Text>
                  <Text variant="caption" color="secondary">
                    Printed greeting card + earn +100 bonus XP at checkout.
                  </Text>
                </View>
              </View>

              <Text variant="bodyBold">Occasion</Text>
              <View style={homeStyles.occasionRow}>
                {GIFT_OCCASIONS.map(occ => {
                  const active = occ === giftOccasion;
                  return (
                    <Pressable
                      key={occ}
                      onPress={() => {
                        triggerHaptic('light');
                        setGiftOccasion(occ);
                      }}
                      style={[
                        homeStyles.occasionChip,
                        {
                          backgroundColor: active
                            ? theme.colors.primary
                            : theme.colors.surfaceElevated,
                          borderColor: active
                            ? theme.colors.primary
                            : theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        color={active ? 'inverse' : 'primary'}
                      >
                        {occ}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                value={giftName}
                onChangeText={setGiftName}
                placeholder="Recipient's name (e.g. Ananya)"
                placeholderTextColor={theme.colors.textMuted}
                style={[
                  homeStyles.input,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                    color: theme.colors.textPrimary,
                  },
                ]}
              />

              <TextInput
                value={giftMessage}
                onChangeText={setGiftMessage}
                placeholder="Personal gift note (optional)"
                placeholderTextColor={theme.colors.textMuted}
                multiline
                style={[
                  homeStyles.input,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                    color: theme.colors.textPrimary,
                  },
                ]}
              />

              <View style={homeStyles.modalActions}>
                <View style={homeStyles.modalHalfBtn}>
                  <Button
                    label="Cancel"
                    variant="outline"
                    onPress={() => setShowGiftModal(false)}
                    fullWidth
                  />
                </View>
                <View style={homeStyles.modalHalfBtn}>
                  <Button
                    label="Save Gift Wrap"
                    variant="primary"
                    onPress={handleSaveGift}
                    fullWidth
                  />
                </View>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Pressable
        onPress={() => {
          triggerHaptic('light');
          setShowVibeBot(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Open Vibe AI Stylist chatbot"
        style={({ pressed }) => [
          homeStyles.botFab,
          {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.secondary,
            shadowColor: theme.colors.textPrimary,
          },
          pressed && homeStyles.pressed,
        ]}
      >
        <Icon name="star" size={14} color={theme.colors.secondary} />
        <Text variant="micro" color="inverse">
          Vibe AI
        </Text>
      </Pressable>

      <VibeChatbotModal
        visible={showVibeBot}
        onClose={() => setShowVibeBot(false)}
        onOpenProduct={handleOpenProduct}
      />

      <CoinFlyOverlay triggerKey={coinFlyKey} />
    </SafeAreaView>
  );
}
