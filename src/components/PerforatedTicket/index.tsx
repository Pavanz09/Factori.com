import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import type { VaultReward } from '../../types';
import { Button } from '../Button';
import { Text } from '../Text';
import { ticketStyles } from './styles';

export type PerforatedTicketProps = {
  item: VaultReward;
  onToggleUsed: (id: string) => void;
};

function buildQrMatrix(code: string): boolean[][] {
  const size = 9;
  const seedBase = code
    .split('')
    .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 17);

  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= size - 3;
      const inBottomLeft = r >= size - 3 && c < 3;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const localR = r >= size - 3 ? r - (size - 3) : r;
        const localC = c >= size - 3 ? c - (size - 3) : c;
        row.push(!(localR === 1 && localC === 1));
      } else {
        const hash = (seedBase + r * 31 + c * 17 + r * c * 7) % 11;
        row.push(hash % 2 === 0 || hash === 3);
      }
    }
    matrix.push(row);
  }
  return matrix;
}

export function PerforatedTicket({
  item,
  onToggleUsed,
}: PerforatedTicketProps) {
  const theme = useTheme();
  const ticketCode = item.code ?? 'FCT-842109';
  const qrMatrix = useMemo(() => buildQrMatrix(ticketCode), [ticketCode]);
  const isUsed = Boolean(item.used);

  return (
    <View
      style={[
        ticketStyles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isUsed ? theme.colors.border : theme.colors.gold,
        },
        isUsed && ticketStyles.usedOpacity,
      ]}
      accessibilityLabel={`Movie ticket ${item.reward.title}, code ${ticketCode}`}
    >
      <View style={ticketStyles.topSection}>
        <View style={ticketStyles.topHeader}>
          <Text variant="micro" color="gold">
            🎬 CINEMA PASS
          </Text>
          <View
            style={[
              ticketStyles.statusBadge,
              {
                backgroundColor: isUsed
                  ? theme.colors.surfaceElevated
                  : theme.colors.successSurface,
              },
            ]}
          >
            <Text
              variant="micro"
              color={isUsed ? 'muted' : 'success'}
            >
              {isUsed ? 'USED' : 'VALID PASS'}
            </Text>
          </View>
        </View>

        <Text variant="h2">{item.reward.title}</Text>
        <Text variant="caption" color="secondary">
          {item.venue ?? 'PVR ICON • Screen 2'}
        </Text>

        <View style={ticketStyles.metaGrid}>
          <View style={ticketStyles.metaCol}>
            <Text variant="micro" color="muted">
              DATE & TIME
            </Text>
            <Text variant="caption">
              {item.showDate ?? 'This Weekend • 7:30 PM'}
            </Text>
          </View>
          <View style={ticketStyles.metaCol}>
            <Text variant="micro" color="muted">
              SEAT
            </Text>
            <Text variant="caption">{item.seat ?? 'AUDI 2 • G14'}</Text>
          </View>
        </View>
      </View>

      <View style={ticketStyles.tearRow}>
        <View
          style={[
            ticketStyles.notchLeft,
            {
              backgroundColor: theme.colors.background,
              borderColor: isUsed ? theme.colors.border : theme.colors.gold,
            },
          ]}
        />
        <View
          style={[
            ticketStyles.dashedLine,
            { borderBottomColor: theme.colors.border },
          ]}
        />
        <View
          style={[
            ticketStyles.notchRight,
            {
              backgroundColor: theme.colors.background,
              borderColor: isUsed ? theme.colors.border : theme.colors.gold,
            },
          ]}
        />
      </View>

      <View style={ticketStyles.bottomSection}>
        <View
          style={[
            ticketStyles.qrBox,
            {
              backgroundColor: theme.colors.white,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {qrMatrix.map((row, rIdx) => (
            <View key={rIdx} style={ticketStyles.qrRow}>
              {row.map((filled, cIdx) => (
                <View
                  key={cIdx}
                  style={[
                    ticketStyles.qrCell,
                    {
                      backgroundColor: filled
                        ? theme.colors.qrInk
                        : theme.colors.white,
                    },
                  ]}
                />
              ))}
            </View>
          ))}
        </View>

        <View style={ticketStyles.codeCol}>
          <Text variant="micro" color="muted">
            ADMIT ONE • SCAN CODE
          </Text>
          <Text variant="h2">{ticketCode}</Text>
          <Button
            label={isUsed ? 'Mark Unused' : 'Mark Used'}
            variant={isUsed ? 'outline' : 'gold'}
            compact
            onPress={() => onToggleUsed(item.id)}
          />
        </View>
      </View>
    </View>
  );
}
