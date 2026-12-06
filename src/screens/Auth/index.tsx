import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, showToast, Text } from '../../components';
import { useAppStore } from '../../store/useAppStore';
import { GUEST_WELCOME_BONUS_COINS } from '../../store/userSlice';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { authStyles } from './styles';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
type TextInputRef = React.ComponentRef<typeof TextInput>;

export default function AuthScreen() {
  const theme = useTheme();
  const loginWithPhone = useAppStore(state => state.loginWithPhone);
  const continueAsGuest = useAppStore(state => state.continueAsGuest);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill(''),
  );
  const [resendSeconds, setResendSeconds] = useState(0);

  const otpRefs = useRef<Array<TextInputRef | null>>([]);

  useEffect(() => {
    if (resendSeconds <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setResendSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  const handleSendOtp = () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      triggerHaptic('warning');
      showToast('Enter a 10-digit mobile number', 'info');
      return;
    }
    triggerHaptic('medium');
    setOtpSent(true);
    setResendSeconds(RESEND_SECONDS);
    showToast('Mock OTP sent! Enter any 6 digits', 'success');
    setTimeout(() => otpRefs.current[0]?.focus(), 120);
  };

  const handleDigitChange = (index: number, value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length > 1) {
      const filled = digitsOnly.slice(0, OTP_LENGTH).split('');
      const next = Array.from(
        { length: OTP_LENGTH },
        (_, i) => filled[i] ?? '',
      );
      setOtpDigits(next);
      const focusIdx = Math.min(OTP_LENGTH - 1, filled.length - 1);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = digitsOnly;
    setOtpDigits(next);

    if (digitsOnly && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    const code = otpDigits.join('');
    if (code.length < OTP_LENGTH) {
      triggerHaptic('warning');
      showToast('Enter all 6 OTP digits', 'info');
      return;
    }
    triggerHaptic('success');
    loginWithPhone(name || 'Collector', `+91 ${phone.replace(/\D/g, '').slice(-10)}`);
  };

  const handleGuest = () => {
    triggerHaptic('success');
    continueAsGuest();
    showToast(
      `Welcome! +${GUEST_WELCOME_BONUS_COINS} guest bonus coins added`,
      'reward',
    );
  };

  return (
    <SafeAreaView
      style={[
        authStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <KeyboardAvoidingView
        style={authStyles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <ScrollView
          contentContainerStyle={authStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <Text variant="micro" color="brand">
              SIGN IN • COLLECTOR REWARDS
            </Text>
            <Text variant="display">Welcome to factori</Text>
            <Text variant="body" color="secondary">
              Sign in with mobile OTP or jump straight into shopping. Buy 5
              products to unlock a free Virat Kohli Signed T-Shirt!
            </Text>
          </View>

          <View
            style={[
              authStyles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name (optional)"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                authStyles.input,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceElevated,
                },
              ]}
            />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="10-digit mobile number"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="phone-pad"
              maxLength={10}
              style={[
                authStyles.input,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceElevated,
                },
              ]}
            />

            {!otpSent ? (
              <Button label="Send OTP" onPress={handleSendOtp} fullWidth />
            ) : (
              <>
                <Text variant="caption" color="secondary">
                  Enter 6-digit OTP (mock: any 6 digits)
                </Text>
                <View style={authStyles.otpRow}>
                  {otpDigits.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={ref => {
                        otpRefs.current[index] = ref;
                      }}
                      value={digit}
                      onChangeText={val => handleDigitChange(index, val)}
                      onKeyPress={e => {
                        if (
                          e.nativeEvent.key === 'Backspace' &&
                          !otpDigits[index] &&
                          index > 0
                        ) {
                          otpRefs.current[index - 1]?.focus();
                        }
                      }}
                      keyboardType="number-pad"
                      maxLength={1}
                      style={[
                        authStyles.otpBox,
                        {
                          color: theme.colors.textPrimary,
                          borderColor: digit
                            ? theme.colors.primary
                            : theme.colors.border,
                          backgroundColor: theme.colors.surfaceElevated,
                        },
                      ]}
                    />
                  ))}
                </View>

                <View style={authStyles.rowBetween}>
                  <Text variant="caption" color="muted">
                    {resendSeconds > 0
                      ? `Resend in ${resendSeconds}s`
                      : "Didn't receive code?"}
                  </Text>
                  <Pressable
                    disabled={resendSeconds > 0}
                    onPress={handleSendOtp}
                  >
                    <Text
                      variant="caption"
                      color={resendSeconds > 0 ? 'muted' : 'brand'}
                    >
                      Resend OTP
                    </Text>
                  </Pressable>
                </View>

                <Button
                  label="Verify & Enter Store"
                  variant="primary"
                  onPress={handleVerifyOtp}
                  fullWidth
                />
              </>
            )}
          </View>

          <View style={authStyles.dividerRow}>
            <View
              style={[
                authStyles.dividerLine,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <Text variant="caption" color="muted">
              OR
            </Text>
            <View
              style={[
                authStyles.dividerLine,
                { backgroundColor: theme.colors.border },
              ]}
            />
          </View>

          <Button
            label={`Continue as guest (+${GUEST_WELCOME_BONUS_COINS} bonus coins)`}
            variant="gold"
            onPress={handleGuest}
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
