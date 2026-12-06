import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const miniGameStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  scrollContent: {
    gap: spacing.lg,
  },
  headerCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wheelStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  pointerWrap: {
    zIndex: 10,
    marginBottom: -10,
  },
  pointerText: {
    fontSize: 26,
    lineHeight: 28,
  },
  wheelCircle: {
    width: 284,
    height: 284,
    borderRadius: radius.full,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  segmentSpoke: {
    position: 'absolute',
    width: 110,
    height: 284,
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  segmentBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  centerHub: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legendChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  resultSheet: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
});
