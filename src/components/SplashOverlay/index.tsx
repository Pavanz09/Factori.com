import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../Text';

const FACTORI_MARK = require('../../assets/brand/factori-mark.png');
const SPLASH_HOLD_MS = 850;
const SPLASH_FADE_MS = 320;

export function SplashOverlay() {
  const theme = useTheme();
  const [visible, setVisible] = useState(true);
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      damping: 14,
      stiffness: 140,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: SPLASH_FADE_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setVisible(false);
        }
      });
    }, SPLASH_HOLD_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [opacity, scale]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          backgroundColor: theme.colors.background,
          opacity,
        },
      ]}
    >
      <Animated.View style={[styles.center, { transform: [{ scale }] }]}>
        <Image source={FACTORI_MARK} style={styles.logo} resizeMode="contain" />
        <Text variant="display" style={styles.wordmark}>
          factori
        </Text>
        <Text variant="micro" color="brand">
          CURATED DROPS • COLLECTOR REWARDS
        </Text>
      </Animated.View>

      <View style={styles.footer}>
        <Text variant="caption" color="muted">
          Collector Commerce
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  center: {
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 104,
    height: 104,
  },
  wordmark: {
    letterSpacing: -0.6,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
});
