import React, { useEffect, useState, useCallback, useRef } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { AppState, ActivityIndicator, View } from 'react-native';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import { StateTree } from '../../domain/models/StateTree';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';

export default function RootNavigator() {
  const [tree, setTree] = useState<StateTree | null>(null);
  const [loading, setLoading] = useState(true);
  const navigationRef = useNavigationContainerRef();
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshTree = useCallback(async () => {
    const loaded = await StateTreeRepository.getTree();
    setTree(loaded);
  }, []);

  useEffect(() => {
    refreshTree().then(() => setLoading(false));

    refreshIntervalRef.current = setInterval(() => {
      refreshTree();
    }, 500);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
    }, [refreshTree]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        refreshTree();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [refreshTree]);

  if (loading || !tree) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {tree.auth.status === 'signed_in' ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
