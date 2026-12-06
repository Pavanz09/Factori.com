import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  EmptyState,
  ErrorState,
  Icon,
  MiniCartBar,
  ProductCard,
  ProductGridSkeleton,
  Text,
} from '../../components';
import { PRODUCTS } from '../../data/products';
import type {
  BrowseCategoryFilter,
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { Product } from '../../types';
import { calcDiscountPercent } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { browseStyles } from './styles';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'BrowseTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

type CategoryFilter = BrowseCategoryFilter;
type SortOption = 'featured' | 'priceAsc' | 'discount' | 'rating';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Clothing',
  'Gadgets',
  'Home',
  'Wishlist',
];

const SORT_OPTIONS: Array<{ key: SortOption; label: string }> = [
  { key: 'featured', label: 'Featured' },
  { key: 'discount', label: 'Big Discounts' },
  { key: 'priceAsc', label: 'Price: Low-High' },
  { key: 'rating', label: 'Top Rated' },
];

export default function ProductBrowseScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const wishlistIds = useAppStore(state => state.user.wishlistIds);
  const coins = useAppStore(state => state.user.coins);

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>(route.params?.initialCategory ?? 'All');
  const [selectedSort, setSelectedSort] = useState<SortOption>('featured');
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (route.params?.initialCategory) {
      setSelectedCategory(route.params.initialCategory);
    }
  }, [route.params?.initialCategory]);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    let items = PRODUCTS.filter(p => {
      if (selectedCategory === 'All') {
        return true;
      }
      if (selectedCategory === 'Wishlist') {
        return wishlistIds.includes(p.id);
      }
      return p.category === selectedCategory;
    });

    if (selectedSort === 'priceAsc') {
      items = [...items].sort((a, b) => a.price - b.price);
    } else if (selectedSort === 'discount') {
      items = [...items].sort(
        (a, b) =>
          calcDiscountPercent(b.price, b.mrp) -
          calcDiscountPercent(a.price, a.mrp),
      );
    } else if (selectedSort === 'rating') {
      items = [...items].sort((a, b) => b.rating - a.rating);
    }

    return items;
  }, [selectedCategory, selectedSort, wishlistIds]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setHasError(false);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  const handleOpenProduct = useCallback(
    (product: Product) => {
      navigation.navigate('ProductDetail', { productId: product.id });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <View style={browseStyles.cardSlot}>
        <ProductCard product={item} onPress={handleOpenProduct} />
      </View>
    ),
    [handleOpenProduct],
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        browseStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={browseStyles.header}>
        <View>
          <Text variant="h1">factori Shop</Text>
          <Text variant="caption" color="secondary">
            Buy 5 products to unlock a free Signed Collector Tee
          </Text>
        </View>
        <View
          style={[
            browseStyles.chip,
            {
              backgroundColor: theme.colors.goldSurface,
              borderColor: theme.colors.gold,
            },
          ]}
        >
          <Icon name="coin" size={14} color={theme.colors.gold} />
          <Text variant="caption" color="gold">
            {coins}
          </Text>
        </View>
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={browseStyles.chipsScroll}
        >
          {CATEGORIES.map(category => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => {
                  triggerHaptic('light');
                  setSelectedCategory(category);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  browseStyles.chip,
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
                  color={active ? 'inverse' : 'secondary'}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={browseStyles.chipsScroll}
        >
          {SORT_OPTIONS.map(option => {
            const active = selectedSort === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => {
                  triggerHaptic('light');
                  setSelectedSort(option.key);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  browseStyles.chip,
                  {
                    backgroundColor: active
                      ? theme.colors.primarySurface
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={active ? 'brand' : 'secondary'}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {hasError ? (
        <ErrorState
          description="Unable to load drops right now."
          onRetry={handleRefresh}
        />
      ) : isInitialLoading ? (
        <ProductGridSkeleton />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          iconText="♡"
          title="No products found"
          description={
            selectedCategory === 'Wishlist'
              ? 'Tap the heart on any item to save it to your wishlist.'
              : 'Try switching categories or clearing your filter.'
          }
          actionLabel="Show All Products"
          onAction={() => {
            setSelectedCategory('All');
            setSelectedSort('featured');
          }}
        />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={browseStyles.columnWrapper}
          contentContainerStyle={browseStyles.listContent}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={40}
          windowSize={5}
          removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
            />
          }
        />
      )}

      <MiniCartBar onPressCart={() => navigation.navigate('CartTab')} />
    </SafeAreaView>
  );
}
