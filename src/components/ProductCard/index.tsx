import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useProductLive } from '../../services/liveService';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { Product } from '../../types';
import { calcDiscountPercent, formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { Icon } from '../Icon';
import { Text } from '../Text';
import { productCardStyles } from './styles';

export type ProductCardProps = {
  product: Product;
  onPress: (product: Product) => void;
};

function ProductCardView({ product, onPress }: ProductCardProps) {
  const theme = useTheme();
  const isWishlisted = useAppStore(state =>
    state.user.wishlistIds.includes(product.id),
  );
  const toggleWishlist = useAppStore(state => state.toggleWishlist);
  const { viewers, stockOverride, priceDrop } = useProductLive(product.id);

  const [imageError, setImageError] = useState(false);
  const imageOpacity = useSharedValue(0);

  const effectivePrice = priceDrop ?? product.price;
  const effectiveStock = stockOverride ?? product.stock;
  const discount = calcDiscountPercent(effectivePrice, product.mrp);
  const countsTowardQuest = false;

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
  }));

  const handleImageLoad = () => {
    imageOpacity.value = withTiming(1, { duration: 220 });
  };

  const handleToggleWishlist = () => {
    triggerHaptic('light');
    toggleWishlist(product.id);
  };

  return (
    <Pressable
      onPress={() => {
        triggerHaptic('light');
        onPress(product);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatINR(effectivePrice)}`}
      style={({ pressed }) => [
        productCardStyles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        pressed && productCardStyles.pressed,
      ]}
    >
      <View
        style={[
          productCardStyles.imageBox,
          { backgroundColor: theme.colors.surfaceElevated },
        ]}
      >
        {!imageError && product.images[0] ? (
          <Animated.View style={[productCardStyles.image, fadeStyle]}>
            <Image
              source={
                typeof product.images[0] === 'number'
                  ? product.images[0]
                  : { uri: product.images[0] }
              }
              style={productCardStyles.image}
              resizeMode="cover"
              onLoad={handleImageLoad}
              onError={() => setImageError(true)}
            />
          </Animated.View>
        ) : (
          <View style={productCardStyles.fallbackBox}>
            <Text variant="h2" color="muted">
              {product.brand.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={productCardStyles.topOverlay}>
          {discount > 0 ? (
            <View
              style={[
                productCardStyles.discountPill,
                { backgroundColor: theme.colors.secondary },
              ]}
            >
              <Text variant="micro" color="inverse">
                {discount}% OFF
              </Text>
            </View>
          ) : (
            <View />
          )}

          <Pressable
            onPress={handleToggleWishlist}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            style={[
              productCardStyles.heartButton,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Icon
              name={isWishlisted ? 'heartFilled' : 'heart'}
              size={15}
              color={isWishlisted ? theme.colors.secondary : theme.colors.textSecondary}
            />
          </Pressable>
        </View>

        {countsTowardQuest ? (
          <View
            style={[
              productCardStyles.questPill,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text variant="micro" color="inverse">
              COUNTS TOWARD QUEST
            </Text>
          </View>
        ) : null}
      </View>

      <View style={productCardStyles.body}>
        <View style={productCardStyles.metaRow}>
          <Text variant="caption" color="secondary" numberOfLines={1}>
            {product.brand}
          </Text>
          <Text variant="caption" color="gold">
            ★ {product.rating.toFixed(1)}
          </Text>
        </View>

        <Text variant="bodyBold" numberOfLines={2}>
          {product.name}
        </Text>

        <View style={productCardStyles.priceRow}>
          <Text variant="bodyBold">{formatINR(effectivePrice)}</Text>
          {product.mrp > effectivePrice ? (
            <Text
              variant="caption"
              color="muted"
              style={productCardStyles.mrpText}
            >
              {formatINR(product.mrp)}
            </Text>
          ) : null}
        </View>

        <View style={productCardStyles.liveRow}>
          <Text variant="micro" color={viewers ? 'brand' : 'muted'}>
            {viewers ? `${viewers} viewing` : `${product.reviews} reviews`}
          </Text>
          {effectiveStock <= 4 ? (
            <Text variant="micro" color="accent">
              {effectiveStock} left
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export const ProductCard = React.memo(ProductCardView);
