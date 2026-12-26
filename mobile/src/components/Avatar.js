import { StyleSheet, Text, View } from 'react-native';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];

/** Initial-letter avatar with a colour that is stable for each username. */
export default function Avatar({ name = '?', username = '', size = 44 }) {
  const hash = [...username].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: COLORS[hash % COLORS.length] },
      ]}>
      <Text style={[styles.letter, { fontSize: size * 0.45 }]}>{name.trim().charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  letter: { color: '#fff', fontWeight: '700' },
});
