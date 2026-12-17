import React from 'react';
import SOSScreen from '../src/components/SOSScreen';
import { useAppNavigation } from '../src/hooks/useAppNavigation';

// SOSScreen reads userData and language from AppContext.
export default function SOS() {
  const navigation = useAppNavigation();
  return <SOSScreen navigation={navigation as any} />;
}
