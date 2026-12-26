import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from '../components/Avatar';
import BottomBar from '../components/BottomBar';
import FeedList from '../components/FeedList';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useFeed } from '../hooks/useFeed';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { colors } = useTheme();
  const feed = useFeed('mine', '');

  const onTab = tab => {
    if (tab === 'feed') navigation.popTo('Feed');
    else if (tab === 'post') navigation.popTo('Feed', { compose: Date.now() });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header title="Profile" onBack={() => navigation.goBack()} />
      <View style={styles.screen}>
        <FeedList
          feed={feed}
          emptyMessage="You have not posted anything yet."
          header={
            <View style={styles.header}>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Avatar name={user.name} username={user.username} size={80} />
                <Text style={[styles.name, { color: colors.text }]}>{user.name}</Text>
                <Text style={{ color: colors.muted }}>@{user.username}</Text>
                <Text style={{ color: colors.muted }}>{user.email}</Text>
                <Pressable accessibilityRole="button" onPress={logout} style={[styles.logout, { borderColor: colors.danger }]}>
                  <Text style={[styles.logoutLabel, { color: colors.danger }]}>Log out</Text>
                </Pressable>
              </View>
              <Text style={[styles.section, { color: colors.text }]}>Your posts</Text>
            </View>
          }
        />
      </View>
      <BottomBar active="profile" onPress={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { gap: 12 },
  card: { alignItems: 'center', borderWidth: 1, borderRadius: 20, padding: 20 },
  name: { fontSize: 22, fontWeight: '700', marginTop: 10 },
  logout: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 28, paddingVertical: 10, marginTop: 16 },
  logoutLabel: { fontWeight: '700' },
  section: { fontSize: 18, fontWeight: '700' },
});
