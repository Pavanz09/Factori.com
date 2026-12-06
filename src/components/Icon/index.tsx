import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export type IconName =
  | 'home'
  | 'shop'
  | 'cart'
  | 'user'
  | 'search'
  | 'gift'
  | 'calendar'
  | 'coin'
  | 'bolt'
  | 'heart'
  | 'heartFilled'
  | 'users'
  | 'star'
  | 'wheel'
  | 'lock'
  | 'ticket'
  | 'flame'
  | 'check'
  | 'chevronRight'
  | 'plus'
  | 'instagram';

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  focused?: boolean;
};

const iconStyles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  abs: {
    position: 'absolute',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketContainer: {
    borderRadius: 3,
    justifyContent: 'center',
  },
  r2: {
    borderRadius: 2,
  },
  r3: {
    borderRadius: 3,
  },
  noTopBorder: {
    borderTopWidth: 0,
  },
  noBottomBorder: {
    borderBottomWidth: 0,
  },
  homeBaseRounding: {
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  homeDoorRounding: {
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  giftBodyRounding: {
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  flameTopRight: {
    borderTopRightRadius: 2,
  },
  boltTop: {
    width: 0,
    height: 0,
    borderRightWidth: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  boltBottom: {
    width: 0,
    height: 0,
    borderLeftWidth: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  bottomLeftZero: {
    bottom: 0,
    left: 0,
  },
  bottomZero: {
    bottom: 0,
  },
  leftZero: {
    left: 0,
  },
  igFrame: {
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export function Icon({ name, size = 20, color, focused = false }: IconProps) {
  const theme = useTheme();
  const tint = color ?? theme.colors.textPrimary;
  const stroke = Math.max(1.6, Math.round(size * 0.09 * 10) / 10);
  const softFill = focused ? `${tint}22` : 'transparent';

  switch (name) {
    case 'home': {
      const roofStyle: ViewStyle = {
        top: size * 0.14,
        width: size * 0.52,
        height: size * 0.52,
        borderTopWidth: stroke,
        borderLeftWidth: stroke,
        borderColor: tint,
        transform: [{ rotate: '45deg' }],
      };
      const baseStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.64,
        height: size * 0.44,
        borderLeftWidth: stroke,
        borderRightWidth: stroke,
        borderBottomWidth: stroke,
        borderColor: tint,
        backgroundColor: softFill,
      };
      const doorStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.18,
        height: size * 0.22,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, roofStyle]} />
          <View
            style={[iconStyles.abs, iconStyles.homeBaseRounding, baseStyle]}
          />
          <View
            style={[iconStyles.abs, iconStyles.homeDoorRounding, doorStyle]}
          />
        </View>
      );
    }

    case 'shop': {
      const handleStyle: ViewStyle = {
        top: size * 0.12,
        width: size * 0.34,
        height: size * 0.24,
        borderTopLeftRadius: size * 0.18,
        borderTopRightRadius: size * 0.18,
        borderWidth: stroke,
        borderColor: tint,
      };
      const bagStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.66,
        height: size * 0.54,
        borderRadius: size * 0.12,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: softFill,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View
            style={[iconStyles.abs, iconStyles.noBottomBorder, handleStyle]}
          />
          <View style={[iconStyles.abs, bagStyle]} />
        </View>
      );
    }

    case 'cart': {
      const wheelSize = Math.max(3.5, size * 0.16);
      const handleTop: ViewStyle = {
        top: size * 0.2,
        left: size * 0.1,
        width: size * 0.22,
        height: stroke,
        backgroundColor: tint,
      };
      const stemStyle: ViewStyle = {
        top: size * 0.2,
        left: size * 0.26,
        width: stroke,
        height: size * 0.42,
        backgroundColor: tint,
        transform: [{ rotate: '-10deg' }],
      };
      const basketStyle: ViewStyle = {
        top: size * 0.28,
        right: size * 0.12,
        width: size * 0.56,
        height: size * 0.34,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: softFill,
      };
      const leftWheel: ViewStyle = {
        bottom: size * 0.12,
        left: size * 0.32,
        width: wheelSize,
        height: wheelSize,
        borderRadius: wheelSize / 2,
        backgroundColor: tint,
      };
      const rightWheel: ViewStyle = {
        bottom: size * 0.12,
        right: size * 0.18,
        width: wheelSize,
        height: wheelSize,
        borderRadius: wheelSize / 2,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, handleTop]} />
          <View style={[iconStyles.abs, stemStyle]} />
          <View style={[iconStyles.abs, iconStyles.r3, basketStyle]} />
          <View style={[iconStyles.abs, leftWheel]} />
          <View style={[iconStyles.abs, rightWheel]} />
        </View>
      );
    }

    case 'user': {
      const head = size * 0.32;
      const headStyle: ViewStyle = {
        top: size * 0.14,
        width: head,
        height: head,
        borderRadius: head / 2,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: softFill,
      };
      const bodyStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.64,
        height: size * 0.32,
        borderTopLeftRadius: size * 0.32,
        borderTopRightRadius: size * 0.32,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: softFill,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, headStyle]} />
          <View
            style={[iconStyles.abs, iconStyles.noBottomBorder, bodyStyle]}
          />
        </View>
      );
    }

    case 'search': {
      const lens = size * 0.54;
      const ringStyle: ViewStyle = {
        top: size * 0.14,
        left: size * 0.14,
        width: lens,
        height: lens,
        borderRadius: lens / 2,
        borderWidth: stroke,
        borderColor: tint,
      };
      const stickStyle: ViewStyle = {
        bottom: size * 0.2,
        right: size * 0.12,
        width: size * 0.28,
        height: stroke,
        borderRadius: stroke / 2,
        backgroundColor: tint,
        transform: [{ rotate: '45deg' }],
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, ringStyle]} />
          <View style={[iconStyles.abs, stickStyle]} />
        </View>
      );
    }

    case 'gift': {
      const bowLeft: ViewStyle = {
        top: size * 0.14,
        left: size * 0.26,
        width: size * 0.22,
        height: size * 0.16,
        borderRadius: size * 0.08,
        borderWidth: stroke,
        borderColor: tint,
      };
      const bowRight: ViewStyle = {
        top: size * 0.14,
        right: size * 0.26,
        width: size * 0.22,
        height: size * 0.16,
        borderRadius: size * 0.08,
        borderWidth: stroke,
        borderColor: tint,
      };
      const lidStyle: ViewStyle = {
        top: size * 0.28,
        width: size * 0.72,
        height: size * 0.18,
        borderWidth: stroke,
        borderColor: tint,
      };
      const boxBodyStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.6,
        height: size * 0.42,
        borderWidth: stroke,
        borderColor: tint,
      };
      const ribbonStyle: ViewStyle = {
        top: size * 0.3,
        bottom: size * 0.14,
        width: stroke,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, bowLeft]} />
          <View style={[iconStyles.abs, bowRight]} />
          <View style={[iconStyles.abs, iconStyles.r2, lidStyle]} />
          <View
            style={[
              iconStyles.abs,
              iconStyles.noTopBorder,
              iconStyles.giftBodyRounding,
              boxBodyStyle,
            ]}
          />
          <View style={[iconStyles.abs, ribbonStyle]} />
        </View>
      );
    }

    case 'calendar': {
      const pinLeft: ViewStyle = {
        top: size * 0.14,
        left: size * 0.28,
        width: stroke,
        height: size * 0.14,
        backgroundColor: tint,
      };
      const pinRight: ViewStyle = {
        top: size * 0.14,
        right: size * 0.28,
        width: stroke,
        height: size * 0.14,
        backgroundColor: tint,
      };
      const frameStyle: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.68,
        height: size * 0.62,
        borderWidth: stroke,
        borderColor: tint,
      };
      const dividerStyle: ViewStyle = {
        top: size * 0.4,
        width: size * 0.66,
        height: stroke,
        backgroundColor: tint,
      };
      const dotStyle: ViewStyle = {
        bottom: size * 0.26,
        width: size * 0.16,
        height: size * 0.16,
        borderRadius: size * 0.08,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, pinLeft]} />
          <View style={[iconStyles.abs, pinRight]} />
          <View style={[iconStyles.abs, iconStyles.r3, frameStyle]} />
          <View style={[iconStyles.abs, dividerStyle]} />
          <View style={[iconStyles.abs, dotStyle]} />
        </View>
      );
    }

    case 'coin': {
      const outerCoin: ViewStyle = {
        width: size * 0.78,
        height: size * 0.78,
        borderRadius: (size * 0.78) / 2,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: `${tint}20`,
      };
      const innerMark: ViewStyle = {
        width: stroke,
        height: size * 0.34,
        borderRadius: stroke / 2,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.centered, outerCoin]}>
            <View style={innerMark} />
          </View>
        </View>
      );
    }

    case 'bolt': {
      const upperTri: ViewStyle = {
        top: size * 0.14,
        left: size * 0.34,
        borderLeftWidth: size * 0.22,
        borderBottomWidth: size * 0.38,
        borderBottomColor: tint,
      };
      const lowerTri: ViewStyle = {
        bottom: size * 0.12,
        right: size * 0.32,
        borderRightWidth: size * 0.22,
        borderTopWidth: size * 0.38,
        borderTopColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, iconStyles.boltTop, upperTri]} />
          <View style={[iconStyles.abs, iconStyles.boltBottom, lowerTri]} />
        </View>
      );
    }

    case 'heart':
    case 'heartFilled': {
      const filled = name === 'heartFilled';
      const lobe = size * 0.32;
      const heartFill = filled ? tint : 'transparent';
      const edgeStroke = filled ? 0 : stroke;
      const heartBox: ViewStyle = {
        width: size * 0.64,
        height: size * 0.64,
        transform: [{ rotate: '-45deg' }, { translateY: size * 0.04 }],
      };
      const coreSq: ViewStyle = {
        width: size * 0.44,
        height: size * 0.44,
        backgroundColor: heartFill,
        borderLeftWidth: edgeStroke,
        borderBottomWidth: edgeStroke,
        borderColor: tint,
      };
      const topLobe: ViewStyle = {
        top: size * 0.04,
        width: lobe,
        height: lobe,
        borderRadius: lobe / 2,
        backgroundColor: heartFill,
        borderTopWidth: edgeStroke,
        borderLeftWidth: edgeStroke,
        borderColor: tint,
      };
      const rightLobe: ViewStyle = {
        right: size * 0.04,
        width: lobe,
        height: lobe,
        borderRadius: lobe / 2,
        backgroundColor: heartFill,
        borderRightWidth: edgeStroke,
        borderBottomWidth: edgeStroke,
        borderColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.centered, heartBox]}>
            <View
              style={[
                iconStyles.abs,
                iconStyles.bottomLeftZero,
                iconStyles.r2,
                coreSq,
              ]}
            />
            <View style={[iconStyles.abs, iconStyles.leftZero, topLobe]} />
            <View style={[iconStyles.abs, iconStyles.bottomZero, rightLobe]} />
          </View>
        </View>
      );
    }

    case 'users': {
      const head = size * 0.26;
      const h1: ViewStyle = {
        top: size * 0.18,
        left: size * 0.2,
        width: head,
        height: head,
        borderRadius: head / 2,
        borderWidth: stroke,
        borderColor: tint,
      };
      const b1: ViewStyle = {
        bottom: size * 0.16,
        left: size * 0.12,
        width: size * 0.46,
        height: size * 0.26,
        borderTopLeftRadius: size * 0.24,
        borderTopRightRadius: size * 0.24,
        borderWidth: stroke,
        borderColor: tint,
      };
      const h2: ViewStyle = {
        top: size * 0.24,
        right: size * 0.18,
        width: head * 0.85,
        height: head * 0.85,
        borderRadius: head / 2,
        borderWidth: stroke,
        borderColor: tint,
      };
      const b2: ViewStyle = {
        bottom: size * 0.16,
        right: size * 0.12,
        width: size * 0.34,
        height: size * 0.22,
        borderTopRightRadius: size * 0.2,
        borderTopWidth: stroke,
        borderRightWidth: stroke,
        borderColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, h1]} />
          <View style={[iconStyles.abs, iconStyles.noBottomBorder, b1]} />
          <View style={[iconStyles.abs, h2]} />
          <View style={[iconStyles.abs, b2]} />
        </View>
      );
    }

    case 'star': {
      const side = size * 0.48;
      const sq1: ViewStyle = {
        width: side,
        height: side,
        backgroundColor: `${tint}25`,
        borderWidth: stroke,
        borderColor: tint,
      };
      const sq2: ViewStyle = {
        width: side,
        height: side,
        borderWidth: stroke,
        borderColor: tint,
        transform: [{ rotate: '45deg' }],
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, iconStyles.r2, sq1]} />
          <View style={[iconStyles.abs, iconStyles.r2, sq2]} />
        </View>
      );
    }

    case 'wheel': {
      const rim: ViewStyle = {
        width: size * 0.78,
        height: size * 0.78,
        borderRadius: (size * 0.78) / 2,
        borderWidth: stroke,
        borderColor: tint,
      };
      const hBar: ViewStyle = {
        width: size * 0.72,
        height: stroke,
        backgroundColor: tint,
      };
      const vBar: ViewStyle = {
        height: size * 0.72,
        width: stroke,
        backgroundColor: tint,
      };
      const hub: ViewStyle = {
        width: size * 0.22,
        height: size * 0.22,
        borderRadius: size * 0.11,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.centered, rim]}>
            <View style={[iconStyles.abs, hBar]} />
            <View style={[iconStyles.abs, vBar]} />
            <View style={hub} />
          </View>
        </View>
      );
    }

    case 'lock': {
      const shackle: ViewStyle = {
        top: size * 0.14,
        width: size * 0.36,
        height: size * 0.28,
        borderTopLeftRadius: size * 0.18,
        borderTopRightRadius: size * 0.18,
        borderWidth: stroke,
        borderColor: tint,
      };
      const body: ViewStyle = {
        bottom: size * 0.14,
        width: size * 0.56,
        height: size * 0.44,
        borderWidth: stroke,
        borderColor: tint,
      };
      const keyhole: ViewStyle = {
        width: stroke * 1.4,
        height: size * 0.16,
        borderRadius: stroke,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View
            style={[iconStyles.abs, iconStyles.noBottomBorder, shackle]}
          />
          <View
            style={[
              iconStyles.abs,
              iconStyles.r3,
              iconStyles.centered,
              body,
            ]}
          >
            <View style={keyhole} />
          </View>
        </View>
      );
    }

    case 'ticket': {
      const ticketFrame: ViewStyle = {
        width: size * 0.82,
        height: size * 0.52,
        borderWidth: stroke,
        borderColor: tint,
        paddingLeft: size * 0.22,
      };
      const perfLine: ViewStyle = {
        width: stroke,
        height: size * 0.3,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.ticketContainer, ticketFrame]}>
            <View style={perfLine} />
          </View>
        </View>
      );
    }

    case 'flame': {
      const flameBody: ViewStyle = {
        width: size * 0.46,
        height: size * 0.62,
        borderTopLeftRadius: size * 0.34,
        borderBottomLeftRadius: size * 0.26,
        borderBottomRightRadius: size * 0.26,
        borderWidth: stroke,
        borderColor: tint,
        backgroundColor: `${tint}24`,
        transform: [{ rotate: '12deg' }],
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.flameTopRight, flameBody]} />
        </View>
      );
    }

    case 'check': {
      const mark: ViewStyle = {
        width: size * 0.52,
        height: size * 0.28,
        borderLeftWidth: stroke * 1.15,
        borderBottomWidth: stroke * 1.15,
        borderColor: tint,
        transform: [{ rotate: '-45deg' }, { translateY: -size * 0.06 }],
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={mark} />
        </View>
      );
    }

    case 'chevronRight': {
      const arrow: ViewStyle = {
        width: size * 0.36,
        height: size * 0.36,
        borderTopWidth: stroke,
        borderRightWidth: stroke,
        borderColor: tint,
        transform: [{ rotate: '45deg' }, { translateX: -size * 0.05 }],
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={arrow} />
        </View>
      );
    }

    case 'plus': {
      const hLine: ViewStyle = {
        width: size * 0.54,
        height: stroke,
        backgroundColor: tint,
      };
      const vLine: ViewStyle = {
        height: size * 0.54,
        width: stroke,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.abs, hLine]} />
          <View style={[iconStyles.abs, vLine]} />
        </View>
      );
    }

    case 'instagram': {
      const frame: ViewStyle = {
        width: size * 0.78,
        height: size * 0.78,
        borderWidth: stroke,
        borderColor: tint,
      };
      const lensSize = size * 0.36;
      const lens: ViewStyle = {
        width: lensSize,
        height: lensSize,
        borderRadius: lensSize / 2,
        borderWidth: stroke,
        borderColor: tint,
      };
      const dotSize = Math.max(2.5, size * 0.11);
      const flashDot: ViewStyle = {
        top: size * 0.14,
        right: size * 0.14,
        width: dotSize,
        height: dotSize,
        borderRadius: dotSize / 2,
        backgroundColor: tint,
      };
      return (
        <View style={[iconStyles.box, { width: size, height: size }]}>
          <View style={[iconStyles.igFrame, frame]}>
            <View style={lens} />
            <View style={[iconStyles.abs, flashDot]} />
          </View>
        </View>
      );
    }
  }
}
