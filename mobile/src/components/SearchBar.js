import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import IconButton from './IconButton';
import { useTheme } from '../context/ThemeContext';

export default function SearchBar({ initialValue = '', onSearch }) {
  const { colors } = useTheme();
  const [value, setValue] = useState(initialValue);

  const submit = () => onSearch(value.trim());
  const clear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <View style={styles.row}>
      <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Search users, posts..."
          placeholderTextColor={colors.muted}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          returnKeyType="search"
          maxLength={100}
        />
        {value ? <IconButton name="close" label="Clear search" color={colors.muted} size={20} onPress={clear} /> : null}
      </View>
      <IconButton
        name="magnify"
        label="Search"
        color={colors.primary}
        onPress={submit}
        style={[styles.button, { borderColor: colors.primary }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 14 },
  input: { flex: 1, height: 46, fontSize: 15 },
  button: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
