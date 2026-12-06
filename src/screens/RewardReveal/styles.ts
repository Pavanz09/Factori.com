import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const revealStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    position: 'relative',
  },
  boxCard: {
    width: '100%',
    borderRadius: radius.xl,
    borderWidth: 2,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  revealedContent: {
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiWrap: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 44,
    lineHeight: 52,
  },
  rewardImage: {
    width: 112,
    height: 112,
    borderRadius: radius.lg,
  },
  tagPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  lottieLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  footer: {
    gap: spacing.sm,
  },
});
