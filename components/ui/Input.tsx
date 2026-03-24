// ============================================
// DonApp — Input Component (Light Theme)
// ============================================

import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
    ViewStyle,
} from 'react-native';
import { BorderRadius, Colors, Fonts, Spacing } from '../../lib/theme';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  containerStyle?: ViewStyle;
  required?: boolean;
}

export default function Input({
  label,
  error,
  hint,
  icon,
  containerStyle,
  required,
  onFocus,
  onBlur,
  value,
  ...rest
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const animatedLabel = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedLabel, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, animatedLabel]);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const labelTop = animatedLabel.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 4],
  });

  const labelSize = animatedLabel.interpolate({
    inputRange: [0, 1],
    outputRange: [Fonts.base, Fonts.xs],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          error && styles.inputError,
        ]}
      >
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <View style={styles.inputWrapper}>
          <Animated.Text
            pointerEvents="none"
            style={[
              styles.label,
              {
                top: labelTop,
                fontSize: labelSize,
              },
              isFocused && styles.labelFocused,
              error && styles.labelError,
            ]}
          >
            {label}
            {required && ' *'}
          </Animated.Text>
          <TextInput
            style={styles.input}
            placeholderTextColor={Colors.textMuted}
            selectionColor={Colors.primary}
            onFocus={handleFocus}
            onBlur={handleBlur}
            value={value}
            {...rest}
          />
        </View>
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
      {hint && !error && <Text style={styles.hintText}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.base,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.base,
    minHeight: 56,
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    left: 0,
    zIndex: 1,
    color: Colors.textMuted,
    backgroundColor: 'transparent',
  },
  labelFocused: {
    color: Colors.primary,
  },
  labelError: {
    color: Colors.error,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: Fonts.base,
    paddingTop: 24,
    paddingBottom: 8,
    margin: 0,
    zIndex: 2,
  },
  iconContainer: {
    marginRight: Spacing.sm,
  },
  errorText: {
    color: Colors.error,
    fontSize: Fonts.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  hintText: {
    color: Colors.textMuted,
    fontSize: Fonts.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.sm,
  },
});
