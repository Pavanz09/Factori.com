import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  ErrorState,
  Icon,
  SafeImage,
  showToast,
  Text,
} from '../../components';
import { getCelebrityById } from '../../data/celebrities';
import { PRODUCTS } from '../../data/products';
import { QUEST_IDS } from '../../data/quests';
import type { RootStackParamList } from '../../navigation/types';
import { useProductLive } from '../../services/liveService';
import {
  selectNextLockedNudge,
  selectQuestProgressById,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { calcDiscountPercent, formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { detailStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const product = useMemo(
    () => PRODUCTS.find(p => p.id === route.params.productId),
    [route.params.productId],
  );

  const addItem = useAppStore(state => state.addItem);
  const toggleWishlist = useAppStore(state => state.toggleWishlist);
  const isWishlisted = useAppStore(state =>
    product ? state.user.wishlistIds.includes(product.id) : false,
  );
  const selectedCelebrityId = useAppStore(
    state => state.user.selectedCelebrityId,
  );
  const buy5Progress = useAppStore(
    selectQuestProgressById(QUEST_IDS.CLOTHING_BUY_5_GET_FREE),
  );
  const nextNudge = useAppStore(selectNextLockedNudge);
  const { viewers, stockOverride, priceDrop } = useProductLive(
    route.params.productId,
  );

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    product?.sizes?.[0],
  );
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product?.colors?.[0],
  );

  if (!product) {
    return (
      <SafeAreaView
        style={[
          detailStyles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ErrorState
          title="Product unavailable"
          description="We could not locate this drop in the catalog."
          retryLabel="Back to Browse"
          onRetry={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const effectivePrice = priceDrop ?? product.price;
  const effectiveStock = stockOverride ?? product.stock;
  const discount = calcDiscountPercent(effectivePrice, product.mrp);
  const celebrity = getCelebrityById(selectedCelebrityId);

  let nudgeLine = `Earn rewards toward your next milestone with this item`;
  if (buy5Progress) {
    if (buy5Progress.unlocked) {
      nudgeLine = `Gift unlocked! Signed T-Shirt by ${celebrity.name} is in your cart.`;
    } else {
      const remainingAfterThis = Math.max(
        0,
        buy5Progress.target - (buy5Progress.current + 1),
      );
      nudgeLine =
        remainingAfterThis === 0
          ? `Add this: unlocks your FREE ${celebrity.name} Signed T-Shirt!`
          : `Add this: ${remainingAfterThis} more ${
              remainingAfterThis === 1 ? 'item' : 'items'
            } away from a free ${celebrity.name} Signed Tee`;
    }
  } else if (nextNudge && nextNudge.type === 'SPEND_MILESTONE') {
    const afterAdding = Math.max(0, nextNudge.remaining - effectivePrice);
    nudgeLine =
      afterAdding === 0
        ? `Add this to unlock ${nextNudge.rewardTitle}!`
        : `Add this: ${formatINR(afterAdding)} away from ${nextNudge.rewardTitle}`;
  }

  const handleAddToCart = () => {
    triggerHaptic('medium');
    addItem(
      { ...product, price: effectivePrice },
      { selectedSize, selectedColor, quantity: 1 },
    );
    showToast(`Added ${product.name} to cart`, 'success');
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        detailStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={detailStyles.scrollContent}>
        <FlatList
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={product.images}
          keyExtractor={(uri, idx) => `${uri}_${idx}`}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          onMomentumScrollEnd={e => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setActiveSlide(index);
          }}
          renderItem={({ item }) => (
            <SafeImage
              uri={item}
              fallbackText={product.brand}
              style={[detailStyles.carouselImage, { width }]}
            />
          )}
        />

        <View style={detailStyles.dotsRow}>
          {product.images.map((_, idx) => (
            <View
              key={idx}
              style={[
                detailStyles.dot,
                {
                  backgroundColor:
                    idx === activeSlide
                      ? theme.colors.primary
                      : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>

        <Animated.View
          entering={FadeInDown.duration(260)}
          style={detailStyles.body}
        >
          <View style={detailStyles.topMeta}>
            <Text variant="caption" color="brand">
              {product.brand.toUpperCase()} • {product.category.toUpperCase()}
            </Text>
            <Text variant="caption" color="gold">
              ★ {product.rating.toFixed(1)} ({product.reviews})
            </Text>
          </View>

          <Text variant="h1">{product.name}</Text>

          <View style={detailStyles.priceRow}>
            <Text variant="display">{formatINR(effectivePrice)}</Text>
            {product.mrp > effectivePrice ? (
              <Text
                variant="body"
                color="muted"
                style={detailStyles.mrp}
              >
                {formatINR(product.mrp)}
              </Text>
            ) : null}
            {discount > 0 ? (
              <View
                style={[
                  detailStyles.discountBadge,
                  { backgroundColor: theme.colors.secondarySurface },
                ]}
              >
                <Text variant="caption" color="accent">
                  {discount}% OFF
                </Text>
              </View>
            ) : null}
          </View>

          <View style={detailStyles.topMeta}>
            <Text variant="caption" color={viewers ? 'brand' : 'secondary'}>
              {viewers
                ? `🔥 ${viewers} shoppers viewing now`
                : '🔥 Popular drop today'}
            </Text>
            <Text
              variant="caption"
              color={effectiveStock <= 4 ? 'accent' : 'secondary'}
            >
              {effectiveStock <= 4
                ? `Only ${effectiveStock} left in stock`
                : `${effectiveStock} in stock`}
            </Text>
          </View>

          <View
            style={[
              detailStyles.nudgeCard,
              {
                backgroundColor: theme.colors.goldSurface,
                borderColor: theme.colors.gold,
              },
            ]}
          >
            <Text variant="bodyBold" color="gold">
              🎯 {nudgeLine}
            </Text>
          </View>

          {product.sizes && product.sizes.length > 0 ? (
            <View style={detailStyles.pickerSection}>
              <Text variant="bodyBold">Select Size</Text>
              <View style={detailStyles.optionsRow}>
                {product.sizes.map(size => {
                  const active = selectedSize === size;
                  return (
                    <Pressable
                      key={size}
                      onPress={() => {
                        triggerHaptic('light');
                        setSelectedSize(size);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        detailStyles.optionChip,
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
                        {size}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {product.colors && product.colors.length > 0 ? (
            <View style={detailStyles.pickerSection}>
              <Text variant="bodyBold">Color</Text>
              <View style={detailStyles.optionsRow}>
                {product.colors.map(colorName => {
                  const active = selectedColor === colorName;
                  return (
                    <Pressable
                      key={colorName}
                      onPress={() => {
                        triggerHaptic('light');
                        setSelectedColor(colorName);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        detailStyles.optionChip,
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
                        color={active ? 'brand' : 'primary'}
                      >
                        {colorName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>

      <View
        style={[
          detailStyles.footer,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            toggleWishlist(product.id);
          }}
          accessibilityRole="button"
          accessibilityLabel={
            isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
          }
          style={[
            detailStyles.heartAction,
            { borderColor: theme.colors.border },
          ]}
        >
          <Icon
            name={isWishlisted ? 'heartFilled' : 'heart'}
            size={20}
            color={isWishlisted ? theme.colors.secondary : theme.colors.textSecondary}
          />
        </Pressable>

        <View style={detailStyles.addCtaWrap}>
          <Button
            label={`Add to Cart • ${formatINR(effectivePrice)}`}
            onPress={handleAddToCart}
            haptic="medium"
            fullWidth
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
