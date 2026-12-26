import { Pressable } from 'react-native';
import Icon from './Icon';

export default function IconButton({ name, color, size = 24, label, onPress, style, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [style, (pressed || disabled) && { opacity: 0.5 }]}>
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
}
