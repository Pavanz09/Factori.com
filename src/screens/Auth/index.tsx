import type { NativeStackScreenProps } from '@react-navigation/native-stack';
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
import type { RootStackParamList } from '../../navigation/types';
import { useAppStore } from '../../store/useAppStore';
import { GUEST_WELCOME_BONUS_COINS } from '../../store/userSlice';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { authStyles } from './styles';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
type TextInputRef = React.ComponentRef<typeof TextInput>;
type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export default function AuthScreen({ navigation }: Props) {
  const theme = useTheme();
  const hasAuthenticated = useAppStore(state => state.user.hasAuthenticated);
  const loginWithPhone = useAppStore(state => state.loginWithPhone);
  const continueAsGuest = useAppStore(state => state.continueAsGuest);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  const otpInputRef = useRef<TextInputRef | null>(null);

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
    setOtpCode('');
    showToast('Mock OTP sent! Enter any 6 digits', 'success');
    setTimeout(() => otpInputRef.current?.focus(), 120);
  };

  const handleOtpChange = (value: string) => {
    setOtpCode(value.replace(/\D/g, '').slice(0, OTP_LENGTH));
  };

  const handleVerifyOtp = () => {
    if (otpCode.length < OTP_LENGTH) {
      triggerHaptic('warning');
      showToast('Enter all 6 OTP digits', 'info');
      return;
    }
    triggerHaptic('success');
    loginWithPhone(
      name || 'Collector',
      `+91 ${phone.replace(/\D/g, '').slice(-10)}`,
    );
    showToast('Signed in successfully!', 'success');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleGuest = () => {
    triggerHaptic('success');
    if (!hasAuthenticated) {
      continueAsGuest();
      showToast(
        `Welcome! +${GUEST_WELCOME_BONUS_COINS} guest bonus coins added`,
        'reward',
      );
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView
      edges={['bottom']}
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
              Sign in with mobile OTP or jump straight into shopping.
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
                <Pressable
                  style={authStyles.otpWrapper}
                  onPress={() => otpInputRef.current?.focus()}
                >
                  <View style={authStyles.otpRow} pointerEvents="none">
                    {Array.from({ length: OTP_LENGTH }, (_, index) => {
                      const digit = otpCode[index] ?? '';
                      const isActive = index === otpCode.length;
                      return (
                        <View
                          key={index}
                          style={[
                            authStyles.otpBox,
                            {
                              borderColor:
                                digit || isActive
                                  ? theme.colors.primary
                                  : theme.colors.border,
                              backgroundColor: theme.colors.surfaceElevated,
                            },
                          ]}
                        >
                          <Text variant="h2">{digit}</Text>
                        </View>
                      );
                    })}
                  </View>
                  <TextInput
                    ref={otpInputRef}
                    value={otpCode}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    maxLength={OTP_LENGTH}
                    autoComplete="sms-otp"
                    textContentType="oneTimeCode"
                    caretHidden
                    accessibilityLabel="6-digit OTP input"
                    style={authStyles.otpHiddenInput}
                  />
                </Pressable>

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
