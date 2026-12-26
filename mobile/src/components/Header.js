import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconButton from './IconButton';
import { useTheme } from '../context/ThemeContext';

export default function Header({ title, onBack }) {
  const { mode, colors, toggleMode } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10, backgroundColor: colors.background }]}>
      {onBack && (
        <IconButton name="arrow-left" label="Go back" color={colors.text} onPress={onBack} style={styles.back} />
      )}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <IconButton
        name={mode === 'dark' ? 'moon-waning-crescent' : 'white-balance-sunny'}
        label="Toggle light or dark theme"
        color="#f5b400"
        size={26}
        onPress={toggleMode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 },
  back: { marginRight: 12 },
  title: { flex: 1, fontSize: 26, fontWeight: '800' },
});
