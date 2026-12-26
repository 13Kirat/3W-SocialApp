import { useNavigate } from 'react-router-dom';
import { Button, Card, Stack, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AppLayout from '../components/AppLayout';
import FeedList from '../components/FeedList';
import UserAvatar from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';
import { useFeed } from '../hooks/useFeed';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const feed = useFeed('mine', '');

  return (
    <AppLayout title="Profile" onCreate={() => navigate('/', { state: { compose: true } })}>
      <Stack spacing={1.5}>
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <UserAvatar name={user.name} username={user.username} size={80} sx={{ mx: 'auto', mb: 1 }} />
          <Typography sx={{ fontSize: 22, fontWeight: 700 }}>{user.name}</Typography>
          <Typography color="text.secondary">@{user.username}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {user.email}
          </Typography>
          <Button variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={logout}>
            Log out
          </Button>
        </Card>
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700 }}>
          Your posts
        </Typography>
        <FeedList feed={feed} emptyMessage="You have not posted anything yet." />
      </Stack>
    </AppLayout>
  );
}
