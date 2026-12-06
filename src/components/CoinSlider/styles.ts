import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const coinSliderStyles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trackHitArea: {
    height: 32,
    justifyContent: 'center',
  },
  trackOuter: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  thumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 2.5,
    marginLeft: -11,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
});
