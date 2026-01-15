import React, { useState } from 'react';
import { View, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../../app/components/layout/Screen';
import DollarLogo from '../../app/components/auth/DollarLogo';
import TextField from '../../app/components/form/TextField';
import PasswordField from '../../app/components/form/PasswordField';
import PrimaryButton from '../../app/components/ui/PrimaryButton';
import { AuthStackParamList } from '../../app/navigation/AuthStack';
import { AuthService } from '../../domain/services/AuthService';
import { BiometricsService } from '../../domain/services/BiometricsService';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';
import { spacing } from '../../app/theme/spacing';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;

export default function SignUpScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const result = await AuthService.signUp(email, password);
      if (result.success) {
        const bioAvailable = await BiometricsService.isAvailable();
        if (bioAvailable.available) {
          const label = BiometricsService.getBiometryLabel(bioAvailable.biometryType);
          const enable = await new Promise<boolean>((resolve) => {
            Alert.alert(
              'Enable Biometrics?',
              `Would you like to enable ${label} for faster sign in?`,
              [
                { text: 'Not Now', onPress: () => resolve(false), style: 'cancel' },
                { text: 'Enable', onPress: () => resolve(true) },
              ]
            );
          });

          if (enable) {
            const success = await BiometricsService.prompt(`Enable ${label} for this account`);
            if (success) {
              await StateTreeRepository.updateTree((tree) => ({
                ...tree,
                auth: {
                  ...tree.auth,
                  biometricsEnabled: true,
                },
              }));
            }
          }
        }
      } else {
        Alert.alert('Error', result.error || 'Sign up failed');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 40,
            paddingTop: 32,
            paddingBottom: insets.bottom,
          }}
        >
          <DollarLogo />
          <View style={{ width: '100%', gap: spacing.base }}>
            <TextField
              label="EMAIL"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              keyboardType="email-address"
            />
            <PasswordField label="PASSWORD" value={password} onChangeText={setPassword} />
            <PasswordField
              label="CONFIRM PASSWORD"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <PrimaryButton title="CREATE ACCOUNT" onPress={handleSignUp} loading={loading} />
            <PrimaryButton
              title="ALREADY HAVE AN ACCOUNT?"
              variant="secondary"
              onPress={() => navigation.navigate('SignIn')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
