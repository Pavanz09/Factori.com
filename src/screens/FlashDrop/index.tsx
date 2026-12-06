import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  CountdownTimer,
  EmptyState,
  SafeImage,
  showToast,
  Text,
} from '../../components';
import { PRODUCTS } from '../../data/products';
import type { RootStackParamList } from '../../navigation/types';
import { useLiveEvents, useProductLive } from '../../services/liveService';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { Product } from '../../types';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { flashDropStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'FlashDrop'>;

function FlashDropRow({
  product,
  onOpen,
  onQuickAdd,
}: {
  product: Product;
  onOpen: (id: string) => void;
  onQuickAdd: (product: Product, price: number) => void;
}) {
  const theme = useTheme();
  const { viewers, stockOverride, priceDrop } = useProductLive(product.id);
  const effectivePrice = priceDrop ?? product.price;
  const stockLeft = Math.min(product.stock, stockOverride ?? product.stock);

  return (
    <Pressable
      onPress={() => onOpen(product.id)}
      style={[
        flashDropStyles.itemCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <SafeImage
        uri={product.images[0]}
        fallbackText={product.brand}
        style={flashDropStyles.itemImage}
      />
      <View style={flashDropStyles.itemInfo}>
        <View style={flashDropStyles.rowBetween}>
          <Text variant="micro" color="brand">
            {product.category.toUpperCase()}
          </Text>
          <Text variant="micro" color="accent">
            {stockLeft} left • {viewers ?? 18} viewing
          </Text>
        </View>
        <Text variant="bodyBold" numberOfLines={2}>
          {product.name}
        </Text>
        <View style={flashDropStyles.priceRow}>
          <Text variant="bodyBold">{formatINR(effectivePrice)}</Text>
          <Text
            variant="caption"
            color="muted"
            style={flashDropStyles.mrpText}
          >
            {formatINR(product.mrp)}
          </Text>
        </View>
        <Button
          label="Add to Cart"
          compact
          haptic="medium"
          onPress={() => onQuickAdd(product, effectivePrice)}
        />
      </View>
    </Pressable>
  );
}

export default function FlashDropScreen({ navigation }: Props) {
  const theme = useTheme();
  const { activeFlashDrop } = useLiveEvents();
  const remindMe = useAppStore(state => state.user.flashDropRemindMe);
  const toggleReminder = useAppStore(state => state.toggleFlashDropReminder);
  const addItem = useAppStore(state => state.addItem);

  const dropProducts = useMemo(() => {
    if (!activeFlashDrop) {
      return [];
    }
    return activeFlashDrop.productIds
      .map(id => PRODUCTS.find(p => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [activeFlashDrop]);

  const handleToggleReminder = () => {
    triggerHaptic('light');
    toggleReminder();
    showToast(
      !remindMe
        ? 'Flash Drop alerts enabled!'
        : 'Flash Drop alerts muted',
      'info',
    );
  };

  if (!activeFlashDrop || dropProducts.length === 0) {
    return (
      <SafeAreaView
        style={[
          flashDropStyles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <EmptyState
          iconText="⚡"
          title="Flash Drop warming up"
          description="New limited-stock drops arrive shortly. Enable reminders to be notified."
          actionLabel={remindMe ? 'Reminder ON' : 'Remind Me'}
          onAction={handleToggleReminder}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        flashDropStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={flashDropStyles.listContent}>
        <View
          style={[
            flashDropStyles.hero,
            {
              backgroundColor: theme.colors.secondarySurface,
              borderColor: theme.colors.secondary,
            },
          ]}
        >
          <View style={flashDropStyles.rowBetween}>
            <Text variant="micro" color="accent">
              ⚡ FLASH DROP LIVE
            </Text>
            <CountdownTimer
              targetTimestamp={activeFlashDrop.endsAt}
              prefix="Ends in "
              color="accent"
              variant="bodyBold"
            />
          </View>
          <Text variant="h1">Limited-Stock Curated Drops</Text>
          <Text variant="body" color="secondary">
            Every Flash Drop item counts toward your 5+1 Signed T-Shirt gift
            and Spend Ladder rewards.
          </Text>
          <Button
            label={remindMe ? '🔔 Remind Me: ON' : '🔕 Remind Me'}
            variant={remindMe ? 'primary' : 'outline'}
            compact
            onPress={handleToggleReminder}
          />
        </View>

        {dropProducts.map(product => (
          <FlashDropRow
            key={product.id}
            product={product}
            onOpen={id =>
              navigation.navigate('ProductDetail', { productId: id })
            }
            onQuickAdd={(prod, effectivePrice) => {
              addItem({ ...prod, price: effectivePrice }, { quantity: 1 });
              showToast(`Added ${prod.name} to cart`, 'success');
            }}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
