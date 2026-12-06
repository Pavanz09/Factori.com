import { StyleSheet } from 'react-native';
import { radius, spacing } from '../../theme';

export const ticketStyles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'visible',
  },
  usedOpacity: {
    opacity: 0.65,
  },
  topSection: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  metaCol: {
    gap: 2,
  },
  tearRow: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  notchLeft: {
    width: 14,
    height: 24,
    borderTopRightRadius: radius.full,
    borderBottomRightRadius: radius.full,
    borderWidth: 1,
    borderLeftWidth: 0,
    marginLeft: -1,
  },
  notchRight: {
    width: 14,
    height: 24,
    borderTopLeftRadius: radius.full,
    borderBottomLeftRadius: radius.full,
    borderWidth: 1,
    borderRightWidth: 0,
    marginRight: -1,
  },
  dashedLine: {
    flex: 1,
    borderBottomWidth: 1.5,
    borderStyle: 'dashed',
    marginHorizontal: spacing.sm,
  },
  bottomSection: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  qrBox: {
    padding: spacing.xs + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    gap: 2,
  },
  qrRow: {
    flexDirection: 'row',
    gap: 2,
  },
  qrCell: {
    width: 6,
    height: 6,
    borderRadius: 1,
  },
  codeCol: {
    flex: 1,
    gap: spacing.xs,
  },
});
