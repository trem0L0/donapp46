// ============================================
// DonApp — Button Component (Light Green Theme)
// ============================================

import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    View,
    ViewStyle,
    Pressable,
} from 'react-native';
import { BorderRadius, Colors, Fonts, Shadows, Spacing } from '../../lib/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'danger' | 'social';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<React.ComponentProps<typeof Pressable>, 'style' | 'onPress'> {
  title: string;
  onPress?: (e?: any) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

export const Button = React.forwardRef<View, ButtonProps>(({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconRight,
  style,
  textStyle,
  testID,
  ...rest
}, ref) => {
  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.base, fontSize: Fonts.sm },
    md: { paddingVertical: Spacing.md + 2, paddingHorizontal: Spacing.lg, fontSize: Fonts.base },
    lg: { paddingVertical: Spacing.base, paddingHorizontal: Spacing.xl, fontSize: Fonts.md },
  };

  const currentSize = sizeStyles[size];

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
      case 'success':
        return Colors.textInverse;
      case 'outline':
      case 'ghost':
        return Colors.primary;
      case 'danger':
        return Colors.error;
      case 'social':
        return Colors.text;
      case 'secondary':
        return Colors.text;
      default:
        return Colors.textInverse;
    }
  };

  return (
    <Pressable
      ref={ref}
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
      {...rest}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'outline' && styles.buttonOutline,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'success' && styles.buttonSuccess,
        variant === 'danger' && styles.buttonDanger,
        variant === 'social' && styles.buttonSocial,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        { paddingVertical: currentSize.paddingVertical, paddingHorizontal: currentSize.paddingHorizontal },
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={getTextColor()}
        />
      ) : (
        <View style={styles.innerContainer} pointerEvents="none">
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text
            style={[
              styles.text,
              { fontSize: currentSize.fontSize, color: getTextColor() },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {iconRight && <View style={styles.iconRightContainer}>{iconRight}</View>}
        </View>
      )}
    </Pressable>
  );
});

export default Button;

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  innerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: Colors.primary,
    ...Shadows.md,
  },
  buttonSecondary: {
    backgroundColor: Colors.backgroundSecondary,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonSuccess: {
    backgroundColor: Colors.success,
    ...Shadows.md,
  },
  buttonDanger: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.error,
  },
  buttonSocial: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: Fonts.semibold,
    textAlign: 'center',
  },
  iconContainer: {
    marginRight: Spacing.md,
  },
  iconRightContainer: {
    marginLeft: Spacing.md,
  },
});
