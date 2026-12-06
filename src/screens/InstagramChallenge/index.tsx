import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Icon, SafeImage, showToast, Text } from '../../components';
import { PRODUCT_ASSETS } from '../../data/productAssets';
import { selectUser } from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { instagramStyles } from './styles';

const TARGET_VIEWS = 100000;
const CREATOR_TAG = '@factori.drops #factori100k';

const INSPIRATION_REELS = [
  {
    id: 'insp-unboxing',
    image: PRODUCT_ASSETS.igUnboxingHaul,
    viewsLabel: '142K VIEWS',
    title: 'Unboxing Aesthetic Haul',
    creator: '@aarav.creates',
  },
  {
    id: 'insp-flatlay',
    image: PRODUCT_ASSETS.igStudioFlatlay,
    viewsLabel: '118K VIEWS',
    title: 'Collector Gift Flat-Lay',
    creator: '@diya.minimal',
  },
  {
    id: 'insp-virat',
    image: PRODUCT_ASSETS.viratSignedTee,
    viewsLabel: '204K VIEWS',
    title: 'Virat Kohli #18 Tee Reveal',
    creator: '@rohan.drops',
  },
];

export default function InstagramChallengeScreen() {
  const theme = useTheme();
  const user = useAppStore(selectUser);
  const submitInstagramEntry = useAppStore(state => state.submitInstagramEntry);
  const clearInstagramEntry = useAppStore(state => state.clearInstagramEntry);

  const [handle, setHandle] = useState(user.instagramEntry?.handle ?? '');
  const [postUrl, setPostUrl] = useState(user.instagramEntry?.postUrl ?? '');

  const entry = user.instagramEntry;
  const viewsRatio = entry
    ? Math.min(1, Math.max(0.08, entry.views / TARGET_VIEWS))
    : 0;
  const reachedTarget = entry ? entry.views >= TARGET_VIEWS : false;

  const handleShareTag = async () => {
    triggerHaptic('light');
    try {
      await Share.share({
        message: `Unboxed my factori haul! ${CREATOR_TAG}`,
      });
    } catch {
      // User dismissed share sheet
    }
    showToast(`Tag ready: ${CREATOR_TAG}`, 'info');
  };

  const handleSubmit = () => {
    const cleanHandle = handle.trim();
    const cleanUrl = postUrl.trim();
    if (!cleanHandle) {
      triggerHaptic('warning');
      showToast('Enter your Instagram @handle', 'info');
      return;
    }
    if (!cleanUrl || !cleanUrl.toLowerCase().includes('instagram')) {
      triggerHaptic('warning');
      showToast('Paste your Instagram Post or Reel URL', 'info');
      return;
    }
    triggerHaptic('success');
    submitInstagramEntry(cleanHandle, cleanUrl);
    showToast('Reel submitted! Tracking views toward 100K sponsorship', 'reward');
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        instagramStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <KeyboardAvoidingView
        style={instagramStyles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <ScrollView
          contentContainerStyle={instagramStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Visual Editorial Hero Card */}
          <View
            style={[
              instagramStyles.heroCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[
                instagramStyles.heroCoverWrap,
                { backgroundColor: theme.colors.surfaceElevated },
              ]}
            >
              <SafeImage
                uri={PRODUCT_ASSETS.igCreatorReel}
                fallbackText="IG"
                style={instagramStyles.heroCoverImg}
              />
              <View
                style={[
                  instagramStyles.heroBadgeOverlay,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <Icon
                  name="instagram"
                  size={13}
                  color={theme.colors.secondary}
                />
                <Text variant="micro" color="gold">
                  CREATOR SPONSORSHIP • 100K VIEWS
                </Text>
              </View>
            </View>

            <View style={instagramStyles.heroBody}>
              <Text variant="h1">100K Views = Free Sponsored Gifts</Text>
              <Text variant="caption" color="secondary">
                Post an Instagram Post or Reel unboxing your drop. Reach 100,000
                views and we sponsor your next collector gifts.
              </Text>

              <View style={instagramStyles.sponsoredPreviewRow}>
                <View
                  style={[
                    instagramStyles.sponsoredGiftChip,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <SafeImage
                    uri={PRODUCT_ASSETS.viratSignedTee}
                    fallbackText="18"
                    style={instagramStyles.sponsoredThumb}
                  />
                  <View style={instagramStyles.sponsoredLabel}>
                    <Text variant="micro" color="gold">
                      SPONSORED
                    </Text>
                    <Text variant="caption" numberOfLines={1}>
                      Virat #18 Tee
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    instagramStyles.sponsoredGiftChip,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <SafeImage
                    uri={PRODUCT_ASSETS.birthdayGift}
                    fallbackText="BOX"
                    style={instagramStyles.sponsoredThumb}
                  />
                  <View style={instagramStyles.sponsoredLabel}>
                    <Text variant="micro" color="gold">
                      SPONSORED
                    </Text>
                    <Text variant="caption" numberOfLines={1}>
                      Luxury Gift Box
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Creator Inspiration Photo Strip */}
          <View style={instagramStyles.sectionHeader}>
            <Text variant="h2">Creator Reels That Unlocked Gifts</Text>
            <Text variant="micro" color="gold">
              100K+ CLUB
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={instagramStyles.galleryContent}
          >
            {INSPIRATION_REELS.map(item => (
              <View
                key={item.id}
                style={[
                  instagramStyles.inspirationCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    instagramStyles.inspirationPhotoWrap,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                >
                  <SafeImage
                    uri={item.image}
                    fallbackText="IG"
                    style={instagramStyles.inspirationPhoto}
                  />
                  <View
                    style={[
                      instagramStyles.viewsPill,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <Text variant="micro" color="inverse">
                      {item.viewsLabel}
                    </Text>
                  </View>
                </View>
                <View style={instagramStyles.inspirationFooter}>
                  <Text variant="bodyBold" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text variant="caption" color="secondary" numberOfLines={1}>
                    {item.creator}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* How It Works */}
          <View
            style={[
              instagramStyles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text variant="h2">How It Works</Text>

            <View style={instagramStyles.stepRow}>
              <View
                style={[
                  instagramStyles.stepNum,
                  { backgroundColor: theme.colors.secondarySurface },
                ]}
              >
                <Text variant="caption" color="gold">
                  1
                </Text>
              </View>
              <View style={instagramStyles.stepText}>
                <Text variant="bodyBold">Post a Photo or Reel on Instagram</Text>
                <Text variant="caption" color="secondary">
                  Show your unboxing, Virat Kohli #18 Tee, or favorite drop and
                  tag @factori.drops.
                </Text>
              </View>
            </View>

            <View style={instagramStyles.stepRow}>
              <View
                style={[
                  instagramStyles.stepNum,
                  { backgroundColor: theme.colors.secondarySurface },
                ]}
              >
                <Text variant="caption" color="gold">
                  2
                </Text>
              </View>
              <View style={instagramStyles.stepText}>
                <Text variant="bodyBold">Submit Your Reel Link Below</Text>
                <Text variant="caption" color="secondary">
                  We verify your tag and track your view milestone automatically.
                </Text>
              </View>
            </View>

            <View style={instagramStyles.stepRow}>
              <View
                style={[
                  instagramStyles.stepNum,
                  { backgroundColor: theme.colors.secondarySurface },
                ]}
              >
                <Text variant="caption" color="gold">
                  3
                </Text>
              </View>
              <View style={instagramStyles.stepText}>
                <Text variant="bodyBold">Reach 100,000 Views</Text>
                <Text variant="caption" color="secondary">
                  Once your Reel hits 100K views, we sponsor your next collector
                  gift box + featured drops for free.
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleShareTag}
              accessibilityRole="button"
              accessibilityLabel="Share creator tag and hashtag"
              style={[
                instagramStyles.tagBox,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={instagramStyles.stepText}>
                <Text variant="micro" color="muted">
                  REQUIRED TAG & HASHTAG
                </Text>
                <Text variant="bodyBold">{CREATOR_TAG}</Text>
              </View>
              <Text variant="caption" color="gold">
                Share
              </Text>
            </Pressable>
          </View>

          {/* Submission or Live View Milestone Card */}
          <View
            style={[
              instagramStyles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {entry ? (
              <>
                <View style={instagramStyles.rowBetween}>
                  <Text variant="h2">Live Sponsorship Tracker</Text>
                  <Text variant="micro" color="gold">
                    {reachedTarget ? 'SPONSORED' : 'TRACKING'}
                  </Text>
                </View>

                <Text variant="caption" color="secondary">
                  {entry.handle} • {entry.postUrl}
                </Text>

                <View style={instagramStyles.rowBetween}>
                  <Text variant="bodyBold">
                    {entry.views.toLocaleString('en-IN')} / 100,000 views
                  </Text>
                  <Text variant="caption" color="gold">
                    {Math.round((entry.views / TARGET_VIEWS) * 100)}%
                  </Text>
                </View>

                <View
                  style={[
                    instagramStyles.progressTrack,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                >
                  <View
                    style={[
                      instagramStyles.progressFill,
                      {
                        width: `${Math.round(viewsRatio * 100)}%`,
                        backgroundColor: theme.colors.secondary,
                      },
                    ]}
                  />
                </View>

                <Text variant="caption" color="secondary">
                  {reachedTarget
                    ? 'Congrats! You hit 100K+ views — our creator team will ship your next sponsored gifts.'
                    : `${(TARGET_VIEWS - entry.views).toLocaleString(
                        'en-IN',
                      )} views left to unlock full gift sponsorship.`}
                </Text>

                <Button
                  label="Submit Different Post / Reel"
                  variant="outline"
                  onPress={() => {
                    clearInstagramEntry();
                    setHandle('');
                    setPostUrl('');
                  }}
                  fullWidth
                />
              </>
            ) : (
              <>
                <Text variant="h2">Submit Your Post or Reel</Text>
                <TextInput
                  value={handle}
                  onChangeText={setHandle}
                  placeholder="Your Instagram @handle"
                  placeholderTextColor={theme.colors.textMuted}
                  autoCapitalize="none"
                  style={[
                    instagramStyles.input,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      color: theme.colors.textPrimary,
                    },
                  ]}
                />
                <TextInput
                  value={postUrl}
                  onChangeText={setPostUrl}
                  placeholder="https://www.instagram.com/reel/..."
                  placeholderTextColor={theme.colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="url"
                  style={[
                    instagramStyles.input,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      color: theme.colors.textPrimary,
                    },
                  ]}
                />
                <Button
                  label="Submit for 100K Sponsorship"
                  variant="primary"
                  onPress={handleSubmit}
                  fullWidth
                />
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
