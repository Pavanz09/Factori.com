import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const stateStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionWrap: {
    marginTop: spacing.sm,
  },
});
