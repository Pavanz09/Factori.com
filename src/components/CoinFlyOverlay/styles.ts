import { StyleSheet } from 'react-native';

export const coinFlyStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 90,
  },
  coin: {
    position: 'absolute',
    right: 28,
    top: 260,
  },
  coinGlyph: {
    fontSize: 24,
    lineHeight: 28,
  },
});
