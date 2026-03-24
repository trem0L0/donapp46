// ============================================
// DonApp — Badge Component (Light Theme)
// ============================================

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  testID?: string;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: Colors.borderLight, text: Colors.textSecondary },
  success: { bg: 'rgba(0, 200, 83, 0.12)', text: Colors.success },
  warning: { bg: 'rgba(255, 214, 0, 0.12)', text: Colors.warningDark },
  error: { bg: 'rgba(255, 82, 82, 0.12)', text: Colors.error },
  info: { bg: 'rgba(76, 175, 80, 0.12)', text: Colors.primary },
  primary: { bg: Colors.primarySoft, text: Colors.primaryDark },
};

export default function Badge({ text, variant = 'default', testID }: BadgeProps) {
  const colors = variantColors[variant];

  return (
    <View
      style={[styles.container, { backgroundColor: colors.bg }]}
      testID={testID}
    >
      <Text style={[styles.text, { color: colors.text }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: Fonts.xs,
    fontWeight: Fonts.semibold,
  },
});
