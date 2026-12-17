import React, { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import IntroSplashScreen from '../src/components/IntroSplashScreen';
import { useApp } from '../src/context/AppContext';

export default function Index() {
  const router = useRouter();
  const { userData } = useApp();

  // The intro calls onFinish from an animation started on mount, so read the
  // latest userData through a ref (it is restored from the device meanwhile).
  const userRef = useRef(userData);
  useEffect(() => {
    userRef.current = userData;
  }, [userData]);

  const handleFinish = () => {
    // A returning user with a saved login goes straight to the home screen.
    router.replace(userRef.current ? '/(tabs)' : '/login');
  };

  return <IntroSplashScreen onFinish={handleFinish} />;
}
