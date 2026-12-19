import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabBar } from '../components/TabBar';
import { I18nProvider, useI18n } from '../i18n/I18nContext';
import { AppProvider, useApp } from '../state/AppContext';
import { colors } from '../theme';
import type { TabKey } from '../types';

const SEGMENT_TO_TAB: Record<string, TabKey> = {
  workout: 'workout',
  nutrition: 'nutrition',
  plans: 'plans',
  progress: 'progress',
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <AppProvider>
          <StatusBar style="light" />
          <Shell />
        </AppProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

function Shell() {
  const { t } = useI18n();
  const { loaded } = useApp();
  const router = useRouter();
  const segments = useSegments();
  const current = SEGMENT_TO_TAB[segments[0] ?? ''] ?? 'home';

  if (!loaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.lime, fontSize: 32, fontWeight: '800', letterSpacing: -1 }}>
          FitMate
        </Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
          {t('app.tagline')}
        </Text>
        <ActivityIndicator color={colors.lime} style={{ marginTop: 20 }} />
      </View>
    );
  }

  const go = (tab: TabKey) => {
    switch (tab) {
      case 'home':
        router.navigate('/');
        break;
      case 'workout':
        router.navigate('/workout');
        break;
      case 'nutrition':
        router.navigate('/nutrition');
        break;
      case 'plans':
        router.navigate('/plans');
        break;
      case 'progress':
        router.navigate('/progress');
        break;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <TabBar active={current} onChange={go} />
    </View>
  );
}
