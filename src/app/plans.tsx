import { useRouter } from 'expo-router';
import React from 'react';
import { PlansScreen } from '../screens/PlansScreen';
import { useApp } from '../state/AppContext';
import type { TabKey } from '../types';

export default function PlansRoute() {
  const router = useRouter();
  const { startWorkout } = useApp();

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
    <PlansScreen
      onStartPlan={(plan) => {
        startWorkout(plan);
        router.navigate('/workout');
      }}
      goToTab={go}
    />
  );
}
