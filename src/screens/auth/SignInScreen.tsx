import React, { useState, useEffect } from 'react';
import { View, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../../app/components/layout/Screen';
import DollarLogo from '../../app/components/auth/DollarLogo';
import TextField from '../../app/components/form/TextField';
import PasswordField from '../../app/components/form/PasswordField';
import PrimaryButton from '../../app/components/ui/PrimaryButton';
import DividerRow from '../../app/components/ui/DividerRow';
import { AuthStackParamList } from '../../app/navigation/AuthStack';
import { AuthService } from '../../domain/services/AuthService';
import { BiometricsService } from '../../domain/services/BiometricsService';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';
import { spacing } from '../../app/theme/spacing';
import { LAST_EMAIL_KEY } from '../../domain/storage/keys';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignIn'>;

export default function SignInScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioType, setBioType] = useState<string | null>(null);
  const [canUseBiometrics, setCanUseBiometrics] = useState(false);

  useEffect(() => {
    (async () => {
      const lastEmail = await AsyncStorage.getItem(LAST_EMAIL_KEY);
      if (lastEmail) {
        setEmail(lastEmail);
      }
    })();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        const availability = await BiometricsService.isAvailable();
        setBioAvailable(availability.available);
        setBioType(availability.biometryType);

        if (availability.available) {
          const tree = await StateTreeRepository.getTree();
          const hasUser = Object.keys(tree.users.byId).length > 0;
          const biometricsEnabled = tree.auth.biometricsEnabled;

          setCanUseBiometrics(hasUser && biometricsEnabled);
        }
      })();
    }, [])
  );

  useEffect(() => {
    if (BiometricsService.getPreventAutoLoginThisSession()) {
      return;
    }

    (async () => {
      const tree = await StateTreeRepository.getTree();
      const hasUser = Object.keys(tree.users.byId).length > 0;
      const biometricsEnabled = tree.auth.biometricsEnabled;

      if (hasUser && biometricsEnabled && bioAvailable) {
        const label = BiometricsService.getBiometryLabel(bioType);
        const success = await BiometricsService.prompt(`Sign in with ${label}`);
        if (success) {
          const users = Object.values(tree.users.byId);
          if (users.length > 0) {
            const user = users[0];
            await AuthService.signIn(user.email, user.password);
          }
        }
      }
    })();
  }, [bioAvailable, bioType]);

  const handleSignIn = async () => {
    setLoading(true);
    try {
      const result = await AuthService.signIn(email, password);
      if (result.success) {
        await AsyncStorage.setItem(LAST_EMAIL_KEY, email.trim().toLowerCase());
      } else {
        Alert.alert('Error', result.error || 'Sign in failed');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricSignIn = async () => {
    const tree = await StateTreeRepository.getTree();
    const users = Object.values(tree.users.byId);
    if (users.length === 0) {
      Alert.alert('Error', 'No account found');
      return;
    }

    const label = BiometricsService.getBiometryLabel(bioType);
    const success = await BiometricsService.prompt(`Sign in with ${label}`);
    if (success) {
      const user = users[0];
      await AuthService.signIn(user.email, user.password);
    }
  };

  const label = bioType ? BiometricsService.getBiometryLabel(bioType).toUpperCase() : 'BIOMETRICS';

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
            <PrimaryButton title="SIGN IN" onPress={handleSignIn} loading={loading} />
            {canUseBiometrics && (
              <>
                <DividerRow label="OR" />
                <PrimaryButton
                  title={label}
                  variant="secondary"
                  onPress={handleBiometricSignIn}
                  disabled={loading}
                />
              </>
            )}
            <PrimaryButton
              title="CREATE ACCOUNT"
              variant="secondary"
              onPress={() => navigation.navigate('SignUp')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
