import { useRouter } from 'expo-router';
import React from 'react';
import { HomeScreen } from '../screens/HomeScreen';

export default function HomeRoute() {
  const router = useRouter();
  return (
    <HomeScreen
      goToTab={(t) => {
        if (t === 'workout') router.navigate('/workout');
        else router.navigate('/nutrition');
      }}
    />
  );
}
