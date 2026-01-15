import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Alert,
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../../app/components/layout/Screen';
import Header from '../../app/components/layout/Header';
import PrimaryButton from '../../app/components/ui/PrimaryButton';
import SwitchRow from '../../app/components/ui/SwitchRow';
import DividerRow from '../../app/components/ui/DividerRow';
import { AuthService } from '../../domain/services/AuthService';
import { BiometricsService } from '../../domain/services/BiometricsService';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';
import { spacing } from '../../app/theme/spacing';
import { colors } from '../../app/theme/colors';
import { typography } from '../../app/theme/typography';

export default function ProfileScreen() {
  const [userEmail, setUserEmail] = useState<string>('');
  const [createdAt, setCreatedAt] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [weekStart, setWeekStart] = useState<'sunday' | 'monday'>('sunday');
  const [defaultView, setDefaultView] = useState<'day' | 'month'>('month');
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        const tree = await StateTreeRepository.getTree();
        const users = Object.values(tree.users.byId);
        if (users.length > 0) {
          const user = users[0];
          setUserEmail(user.email);
          setCreatedAt(user.createdAtISO);
        }
        setTheme(tree.preferences.theme);
        setWeekStart(tree.preferences.weekStart);
        setDefaultView(tree.preferences.defaultView);
        setBiometricsEnabled(tree.auth.biometricsEnabled);

        const availability = await BiometricsService.isAvailable();
        setBioAvailable(availability.available);
      })();
    }, []),
  );

  const handleThemeChange = async (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    await StateTreeRepository.updateTree(tree => ({
      ...tree,
      preferences: {
        ...tree.preferences,
        theme: newTheme,
      },
    }));
  };

  const handleWeekStartChange = async (newWeekStart: 'sunday' | 'monday') => {
    setWeekStart(newWeekStart);
    await StateTreeRepository.updateTree(tree => ({
      ...tree,
      preferences: {
        ...tree.preferences,
        weekStart: newWeekStart,
      },
    }));
  };

  const handleDefaultViewChange = async (newView: 'day' | 'month') => {
    setDefaultView(newView);
    await StateTreeRepository.updateTree(tree => ({
      ...tree,
      preferences: {
        ...tree.preferences,
        defaultView: newView,
      },
    }));
  };

  const handleBiometricsToggle = async (value: boolean) => {
    if (value && !bioAvailable) {
      Alert.alert('Error', 'Biometrics not available on this device');
      return;
    }

    if (value) {
      const availability = await BiometricsService.isAvailable();
      if (!availability.available) {
        Alert.alert('Error', 'Biometrics not available');
        return;
      }

      const label = BiometricsService.getBiometryLabel(
        availability.biometryType,
      );
      const success = await BiometricsService.prompt(
        `Enable ${label} for this account`,
      );
      if (!success) {
        return;
      }
    }

    setBiometricsEnabled(value);
    await StateTreeRepository.updateTree(tree => ({
      ...tree,
      auth: {
        ...tree.auth,
        biometricsEnabled: value,
      },
    }));
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          BiometricsService.setPreventAutoLoginThisSession(true);
          await AuthService.signOut();
        },
      },
    ]);
  };

  const formatDate = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <Screen>
      <Header title="PROFILE" />
      <View style={{ flex: 1, marginHorizontal: -22 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 22 }}
        >
          <View style={{ gap: spacing.base }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>ACCOUNT</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{userEmail || 'N/A'}</Text>
              </View>
              {createdAt && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Created</Text>
                  <Text style={styles.infoValue}>{formatDate(createdAt)}</Text>
                </View>
              )}
            </View>

            <DividerRow label="PREFERENCES" />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>THEME</Text>
              <View style={styles.options}>
                {(['light', 'dark', 'system'] as const).map(option => (
                  <Pressable
                    key={option}
                    onPress={() => handleThemeChange(option)}
                    style={[
                      styles.option,
                      theme === option && styles.optionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        theme === option && styles.optionTextSelected,
                      ]}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>WEEK START</Text>
              <View style={styles.options}>
                {(['sunday', 'monday'] as const).map(option => (
                  <Pressable
                    key={option}
                    onPress={() => handleWeekStartChange(option)}
                    style={[
                      styles.option,
                      weekStart === option && styles.optionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        weekStart === option && styles.optionTextSelected,
                      ]}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>DEFAULT VIEW</Text>
              <View style={styles.options}>
                {(['day', 'month'] as const).map(option => (
                  <Pressable
                    key={option}
                    onPress={() => handleDefaultViewChange(option)}
                    style={[
                      styles.option,
                      defaultView === option && styles.optionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        defaultView === option && styles.optionTextSelected,
                      ]}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <DividerRow label="SECURITY" />

            <SwitchRow
              label="Biometrics"
              value={biometricsEnabled}
              onValueChange={handleBiometricsToggle}
            />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          title="LOG OUT"
          onPress={handleLogout}
          variant="secondary"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.xs,
    color: colors.muted,
    letterSpacing: typography.letterSpacing.wide,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.foreground,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.muted,
  },
  options: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: 2,
    alignItems: 'center',
  },
  optionSelected: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  optionText: {
    fontSize: typography.fontSize.base,
    color: colors.foreground,
  },
  optionTextSelected: {
    color: colors.background,
  },
  footer: {
    paddingTop: spacing.base,
  },
});
