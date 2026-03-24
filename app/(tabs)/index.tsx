import { Redirect } from 'expo-router';
import React from 'react';
import { useAuthStore } from '../../store/authStore';

export default function IndexRedirect() {
  const user = useAuthStore((s) => s.user);
  
  if (!user) {
    // Guests (unauthenticated) go to Scanner
    return <Redirect href="/(tabs)/scan" />;
  }

  if (user.role === 'association') {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  // Default to donor -> Scan
  return <Redirect href="/(tabs)/scan" />;
}
