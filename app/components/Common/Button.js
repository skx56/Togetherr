import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../config/ThemeProvider';

/**
 * A reusable button component with different variants
 * 
 * @param {Object} props
 * @param {string} props.title - Button text
 * @param {Function} props.onPress - Button press handler
 * @param {boolean} props.isLoading - Whether to show loading indicator
 * @param {string} props.variant - Button variant (primary, secondary, outline, danger)
 * @param {Object} props.style - Additional styles for the button
 * @param {Object} props.textStyle - Additional styles for the button text
 * @param {boolean} props.disabled - Whether the button is disabled
 */
const Button = ({ 
  title, 
  onPress, 
  isLoading = false, 
  variant = 'primary',
  style, 
  textStyle,
  disabled = false,
  ...props 
}) => {
  const { colors } = useTheme();
  
  // Determine background color based on variant
  const getBackgroundColor = () => {
    if (disabled) return colors.border;
    
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'outline':
        return 'transparent';
      case 'danger':
        return colors.error;
      default:
        return colors.primary;
    }
  };
  
  // Determine text color based on variant
  const getTextColor = () => {
    if (disabled) return colors.text;
    
    switch (variant) {
      case 'outline':
        return colors.primary;
      case 'primary':
      case 'secondary':
      case 'danger':
        return 'white';
      default:
        return 'white';
    }
  };
  
  // Determine border color and width based on variant
  const getBorder = () => {
    if (variant === 'outline') {
      return {
        borderWidth: 1,
        borderColor: disabled ? colors.border : colors.primary
      };
    }
    return {};
  };
  
  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: getBackgroundColor() },
        getBorder(),
        style
      ]}
      onPress={onPress}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  }
});

export default Button;
