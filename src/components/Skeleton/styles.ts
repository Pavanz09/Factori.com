import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const skeletonStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.lg,
  },
  card: {
    width: '48%',
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
});
