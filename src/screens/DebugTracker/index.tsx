import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, EmptyState, showToast, Text } from '../../components';
import type { RootStackParamList } from '../../navigation/types';
import { liveService } from '../../services/liveService';
import { selectUser } from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { TrackedEvent } from '../../types';
import { getShiftedLocalDateKey } from '../../utils/time';
import {
  clearTrackedEvents,
  getTrackedEvents,
  subscribeTrackedEvents,
} from '../../utils/track';
import { debugStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'DebugTracker'>;

const DEBUG_FLASH_IDS = ['cl-03', 'cl-06', 'gd-01', 'gd-04', 'hm-04'];

export default function DebugTrackerScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAppStore(selectUser);
  const advanceDebugDay = useAppStore(state => state.advanceDebugDay);
  const addCoins = useAppStore(state => state.addCoins);
  const resetDemoData = useAppStore(state => state.resetDemoData);

  const [events, setEvents] = useState<TrackedEvent[]>(() =>
    getTrackedEvents().reverse(),
  );

  useEffect(() => {
    const unsubscribe = subscribeTrackedEvents(updated => {
      setEvents([...updated].reverse());
    });
    return unsubscribe;
  }, []);

  const effectiveDateKey = getShiftedLocalDateKey(user.debugDayOffset);

  const handleTriggerFlashDrop = () => {
    const now = Date.now();
    liveService.emit({
      type: 'FLASH_DROP',
      startsAt: now,
      endsAt: now + 30 * 60 * 1000,
      productIds: DEBUG_FLASH_IDS,
    });
    showToast('Triggered 30-min Flash Drop!', 'reward');
  };

  const handleJumpDay = () => {
    advanceDebugDay();
    const nextDate = getShiftedLocalDateKey(user.debugDayOffset + 1);
    showToast(`Clock jumped to ${nextDate}`, 'info');
  };

  const handleAddCoins = () => {
    addCoins(500, 'Debug Coin Grant');
    showToast('+500 debug coins added', 'success');
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        debugStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={debugStyles.scrollContent}>
        <View
          style={[
            debugStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={debugStyles.rowBetween}>
            <Text variant="h2">QA Controls</Text>
            <Text variant="caption" color="brand">
              Date: {effectiveDateKey} (+{user.debugDayOffset}d)
            </Text>
          </View>

          <View style={debugStyles.actionsGrid}>
            <View style={debugStyles.actionHalf}>
              <Button
                label="⚡ Flash Drop"
                variant="secondary"
                compact
                fullWidth
                onPress={handleTriggerFlashDrop}
              />
            </View>
            <View style={debugStyles.actionHalf}>
              <Button
                label="📅 +1 Day"
                variant="primary"
                compact
                fullWidth
                onPress={handleJumpDay}
              />
            </View>
            <View style={debugStyles.actionHalf}>
              <Button
                label="🪙 +500 Coins"
                variant="gold"
                compact
                fullWidth
                onPress={handleAddCoins}
              />
            </View>
            <View style={debugStyles.actionHalf}>
              <Button
                label="🔄 Reset Data"
                variant="outline"
                compact
                fullWidth
                onPress={() => {
                  resetDemoData();
                  showToast('Demo data reset', 'info');
                }}
              />
            </View>
          </View>

          <Button
            label="Open Flash Drop Screen"
            variant="ghost"
            compact
            onPress={() => navigation.navigate('FlashDrop')}
          />
        </View>

        <View style={debugStyles.rowBetween}>
          <Text variant="h2">Tracked Events ({events.length})</Text>
          {events.length > 0 ? (
            <Button
              label="Clear Log"
              variant="ghost"
              compact
              onPress={() => clearTrackedEvents()}
            />
          ) : null}
        </View>

        {events.length === 0 ? (
          <EmptyState
            iconText="📡"
            title="No tracked events yet"
            description="Add items to cart, claim streaks, spin the wheel, or complete checkout to inspect events here."
          />
        ) : (
          events.map(evt => (
            <View
              key={evt.id}
              style={[
                debugStyles.eventRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={debugStyles.rowBetween}>
                <Text variant="bodyBold" color="brand">
                  {evt.event}
                </Text>
                <Text variant="micro" color="muted">
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </Text>
              </View>
              <Text variant="caption" color="secondary">
                {JSON.stringify(evt.props)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
