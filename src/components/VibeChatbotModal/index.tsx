import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { Product } from '../../types';
import { calcDiscountPercent, formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import {
  matchProductsForVibe,
  VIBE_PRESETS,
  type VibePreset,
} from '../../utils/vibeMatcher';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { SafeImage } from '../SafeImage';
import { Text } from '../Text';
import { showToast } from '../Toast';
import { vibeBotStyles } from './styles';

const PAGE_SIZE = 4;

export type VibeChatbotModalProps = {
  visible: boolean;
  onClose: () => void;
  onOpenProduct: (product: Product) => void;
};

export function VibeChatbotModal({
  visible,
  onClose,
  onOpenProduct,
}: VibeChatbotModalProps) {
  const theme = useTheme();
  const addItem = useAppStore(state => state.addItem);

  const [selectedVibe, setSelectedVibe] = useState<string>('Aesthetic');
  const [inputText, setInputText] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [justAddedIds, setJustAddedIds] = useState<Record<string, boolean>>({});

  const matchResult = useMemo(
    () => matchProductsForVibe(selectedVibe),
    [selectedVibe],
  );

  const shownProducts = useMemo(
    () => matchResult.products.slice(0, visibleCount),
    [matchResult.products, visibleCount],
  );
  const remainingCount = Math.max(
    0,
    matchResult.products.length - shownProducts.length,
  );

  const handleSelectVibe = (vibe: VibePreset) => {
    triggerHaptic('light');
    setSelectedVibe(vibe);
    setVisibleCount(PAGE_SIZE);
    setInputText('');
  };

  const handleSendQuery = () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      return;
    }
    triggerHaptic('light');
    setSelectedVibe(trimmed);
    setVisibleCount(PAGE_SIZE);
    setInputText('');
  };

  const handleLoadMore = () => {
    triggerHaptic('light');
    setVisibleCount(prev => prev + PAGE_SIZE);
  };

  const handleAddToCart = (product: Product) => {
    triggerHaptic('medium');
    addItem(product, { quantity: 1 });
    setJustAddedIds(prev => ({ ...prev, [product.id]: true }));
    showToast(`Added ${product.name} to cart`, 'success');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={vibeBotStyles.backdrop}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <View
          style={[
            vibeBotStyles.backdrop,
            { backgroundColor: theme.colors.overlay },
          ]}
        >
          <View
            style={[
              vibeBotStyles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.border,
              },
            ]}
          >
            {/* Header */}
            <View style={vibeBotStyles.headerRow}>
              <View style={vibeBotStyles.headerLeft}>
                <View
                  style={[
                    vibeBotStyles.botAvatar,
                    { backgroundColor: theme.colors.secondarySurface },
                  ]}
                >
                  <Icon
                    name="star"
                    size={16}
                    color={theme.colors.secondary}
                  />
                </View>
                <View>
                  <Text variant="h2">Vibe Stylist AI</Text>
                  <Text variant="caption" color="secondary">
                    Tap a vibe or ask for any style
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close AI chatbot"
              >
                <Text variant="caption" color="muted">
                  Close
                </Text>
              </Pressable>
            </View>

            {/* Suggested Vibes */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={vibeBotStyles.vibesRow}
            >
              {VIBE_PRESETS.map(vibe => {
                const active =
                  selectedVibe.toLowerCase() === vibe.toLowerCase();
                return (
                  <Pressable
                    key={vibe}
                    onPress={() => handleSelectVibe(vibe)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      vibeBotStyles.vibeChip,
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
                      {vibe}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Assistant Reply Bubble */}
            <View
              style={[
                vibeBotStyles.botBubble,
                {
                  backgroundColor: theme.colors.secondarySurface,
                  borderColor: theme.colors.secondary,
                },
              ]}
            >
              <Text variant="caption" color="gold">
                STYLIST PICK • {selectedVibe.toUpperCase()}
              </Text>
              <Text variant="body">{matchResult.reply}</Text>
            </View>

            {/* Filtered 4 + Load More Product List */}
            <ScrollView
              style={vibeBotStyles.resultsScroll}
              contentContainerStyle={vibeBotStyles.resultsList}
              showsVerticalScrollIndicator={false}
            >
              {shownProducts.map(product => {
                const discount = calcDiscountPercent(
                  product.price,
                  product.mrp,
                );
                const added = Boolean(justAddedIds[product.id]);

                return (
                  <Pressable
                    key={product.id}
                    onPress={() => {
                      triggerHaptic('light');
                      onClose();
                      onOpenProduct(product);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${product.name}, ${formatINR(
                      product.price,
                    )}`}
                    style={({ pressed }) => [
                      vibeBotStyles.productRow,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                      },
                      pressed && vibeBotStyles.pressed,
                    ]}
                  >
                    <SafeImage
                      uri={product.images[0]}
                      fallbackText={product.brand}
                      style={[
                        vibeBotStyles.thumb,
                        { backgroundColor: theme.colors.surfaceElevated },
                      ]}
                    />

                    <View style={vibeBotStyles.productMeta}>
                      <Text variant="micro" color="muted" numberOfLines={1}>
                        {product.brand.toUpperCase()}
                      </Text>
                      <Text variant="bodyBold" numberOfLines={1}>
                        {product.name}
                      </Text>
                      <View style={vibeBotStyles.priceRow}>
                        <Text variant="caption" color="primary">
                          {formatINR(product.price)}
                        </Text>
                        {discount > 0 ? (
                          <Text variant="micro" color="gold">
                            {discount}% OFF
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    <Pressable
                      onPress={() => handleAddToCart(product)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${product.name} to cart`}
                      style={({ pressed }) => [
                        vibeBotStyles.addPill,
                        {
                          backgroundColor: added
                            ? theme.colors.secondary
                            : theme.colors.primary,
                        },
                        pressed && vibeBotStyles.pressed,
                      ]}
                    >
                      <Icon
                        name={added ? 'check' : 'plus'}
                        size={11}
                        color={
                          added
                            ? theme.colors.white
                            : theme.colors.primaryText
                        }
                      />
                      <Text
                        variant="micro"
                        color="inverse"
                      >
                        {added ? 'Added' : 'Add'}
                      </Text>
                    </Pressable>
                  </Pressable>
                );
              })}

              {remainingCount > 0 ? (
                <View style={vibeBotStyles.loadMoreWrap}>
                  <Button
                    label={`Load More (${Math.min(
                      PAGE_SIZE,
                      remainingCount,
                    )} more • ${remainingCount} left)`}
                    variant="outline"
                    onPress={handleLoadMore}
                    fullWidth
                  />
                </View>
              ) : null}
            </ScrollView>

            {/* Custom Prompt Input */}
            <View style={vibeBotStyles.composerRow}>
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                onSubmitEditing={handleSendQuery}
                returnKeyType="search"
                placeholder="Ask vibe (e.g. cool hoodie, birthday gift)..."
                placeholderTextColor={theme.colors.textMuted}
                style={[
                  vibeBotStyles.input,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                    color: theme.colors.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={handleSendQuery}
                accessibilityRole="button"
                accessibilityLabel="Ask AI Stylist"
                style={({ pressed }) => [
                  vibeBotStyles.sendBtn,
                  { backgroundColor: theme.colors.primary },
                  pressed && vibeBotStyles.pressed,
                ]}
              >
                <Text variant="micro" color="inverse">
                  Ask
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
