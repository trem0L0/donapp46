// ============================================
// DonApp — Tab Layout (Dark Theme, Role-Based)
// ============================================

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Colors, Shadows } from '../../lib/theme';
import { useAuthStore } from '../../store/authStore';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={24} style={{ marginBottom: -2 }} {...props} />;
}

export default function TabLayout() {
  const user = useAuthStore((s) => s.user);
  const isAssociation = user?.role === 'association';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : (Platform.OS === 'web' ? 70 : 64),
          paddingBottom: Platform.OS === 'ios' ? 28 : (Platform.OS === 'web' ? 24 : 8),
          paddingTop: 8,
          ...Shadows.sm,
          ...(Platform.OS === 'web' ? { 
            position: 'fixed' as any, 
            bottom: 0, 
            left: 0, 
            right: 0,
            boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
          } : {}),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600' as const,
        },
      }}>
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scanner',
          tabBarIcon: ({ color }) => <TabBarIcon name="scan-outline" color={color} />,
          // Hide for associations
          href: isAssociation ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Mes dons',
          tabBarIcon: ({ color }) => <TabBarIcon name="receipt-outline" color={color} />,
          // Hide for associations
          href: isAssociation ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <TabBarIcon name="bar-chart-outline" color={color} />,
          // Only show for associations
          href: isAssociation ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="campaigns"
        options={{
          title: 'Campagnes',
          tabBarIcon: ({ color }) => <TabBarIcon name="megaphone-outline" color={color} />,
          // Only show for associations
          href: isAssociation ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <TabBarIcon name="person-outline" color={color} />,
        }}
      />
      {/* Hide template screens that still exist */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
