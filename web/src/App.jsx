import { Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const guestOnly = (page) => (user ? <Navigate to="/" replace /> : page);
  const userOnly = (page) => (user ? page : <Navigate to="/login" replace />);

  return (
    <Routes>
      <Route path="/login" element={guestOnly(<AuthPage mode="login" />)} />
      <Route path="/signup" element={guestOnly(<AuthPage mode="signup" />)} />
      <Route path="/" element={userOnly(<FeedPage />)} />
      <Route path="/profile" element={userOnly(<ProfilePage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
