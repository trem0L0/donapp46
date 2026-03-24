// ============================================
// DonApp — Card Component (Light Theme + Dark Variant)
// ============================================

import React from 'react';
import { StyleSheet, Pressable, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, Shadows, Spacing } from '../../lib/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined' | 'dark';
  padding?: keyof typeof Spacing;
  testID?: string;
}

export default function Card({
  children,
  style,
  onPress,
  variant = 'default',
  padding = 'base',
  testID,
}: CardProps) {
  const cardStyle = [
    styles.container,
    variant === 'default' && [styles.default, Shadows.sm],
    variant === 'elevated' && [styles.elevated, Shadows.md],
    variant === 'outlined' && styles.outlined,
    variant === 'dark' && [styles.dark, Shadows.lg],
    { padding: Spacing[padding] },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        activeOpacity={0.85}
        style={cardStyle}
        testID={testID}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} testID={testID}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
  },
  default: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  elevated: {
    backgroundColor: Colors.surface,
    borderWidth: 0,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderColor: Colors.border,
    borderWidth: 1.5,
  },
  dark: {
    backgroundColor: Colors.darkCard,
    borderWidth: 0,
  },
});
