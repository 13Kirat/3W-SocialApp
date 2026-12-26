import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { useTheme } from '../context/ThemeContext';

const TABS = [
  { key: 'feed', label: 'Social', icon: 'web' },
  { key: 'post', label: 'Post', icon: 'plus-circle' },
  { key: 'profile', label: 'Profile', icon: 'account-outline' },
];

export default function BottomBar({ active, onPress }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.border, paddingBottom: insets.bottom + 6 }]}>
      {TABS.map(tab => {
        const color = tab.key === active ? colors.primary : colors.muted;
        return (
          <Pressable key={tab.key} style={styles.tab} accessibilityRole="button" onPress={() => onPress(tab.key)}>
            <Icon name={tab.icon} size={26} color={color} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center' },
  label: { fontSize: 12, marginTop: 2 },
});
