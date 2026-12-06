import React, { useEffect, useState } from 'react';
import { Text, type TextColorRole } from '../Text';
import { type TypographyVariant } from '../../theme';
import { formatCountdown } from '../../utils/time';

export type CountdownTimerProps = {
  targetTimestamp: number;
  prefix?: string;
  variant?: TypographyVariant;
  color?: TextColorRole;
};

export function CountdownTimer({
  targetTimestamp,
  prefix = '',
  variant = 'caption',
  color = 'accent',
}: CountdownTimerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [targetTimestamp]);

  return (
    <Text variant={variant} color={color}>
      {prefix}
      {formatCountdown(targetTimestamp, now)}
    </Text>
  );
}
