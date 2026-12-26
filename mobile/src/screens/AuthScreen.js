import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import IconButton from '../components/IconButton';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const COPY = {
  login: { heading: 'Welcome back', action: 'Log in', switchText: 'New here? Create an account' },
  signup: { heading: 'Create your account', action: 'Sign up', switchText: 'Already have an account? Log in' },
};

export default function AuthScreen() {
  const auth = useAuth();
  const { colors } = useTheme();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const copy = COPY[mode];

  const bind = field => ({
    value: values[field],
    onChangeText: value => setValues(current => ({ ...current, [field]: value })),
    placeholderTextColor: colors.muted,
    style: [styles.input, { color: colors.text, borderColor: colors.border }],
  });

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      // Success unmounts this screen, so there is nothing to reset.
      await auth[mode](values);
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setError('');
    setMode(mode === 'login' ? 'signup' : 'login');
  };

  return (
    <KeyboardAvoidingView style={[styles.screen, { backgroundColor: colors.background }]} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.brand, { color: colors.primary }]}>Social</Text>
          <Text style={[styles.heading, { color: colors.text }]}>{copy.heading}</Text>
          {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}

          {mode === 'signup' && <TextInput placeholder="Name" maxLength={50} autoComplete="name" {...bind('name')} />}
          <TextInput
            placeholder="Email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            {...bind('email')}
          />
          <View>
            <TextInput
              placeholder="Password"
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              maxLength={72}
              onSubmitEditing={submit}
              {...bind('password')}
            />
            <IconButton
              name={showPassword ? 'eye-off' : 'eye'}
              label="Show or hide password"
              color={colors.muted}
              onPress={() => setShowPassword(value => !value)}
              style={styles.eye}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={submit}
            style={[styles.button, { backgroundColor: colors.primary }]}>
            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonLabel}>{copy.action}</Text>}
          </Pressable>

          <Pressable accessibilityRole="button" onPress={switchMode}>
            <Text style={[styles.switch, { color: colors.primary }]}>{copy.switchText}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { borderWidth: 1, borderRadius: 20, padding: 22, gap: 14 },
  brand: { fontSize: 34, fontWeight: '800' },
  heading: { fontSize: 20, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52, fontSize: 16 },
  eye: { position: 'absolute', right: 14, top: 14 },
  button: { borderRadius: 999, height: 50, alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switch: { textAlign: 'center' },
});
