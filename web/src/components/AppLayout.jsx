import { useLocation, useNavigate } from 'react-router-dom';
import { AppBar, BottomNavigation, BottomNavigationAction, Box, Container, IconButton, Paper, Toolbar, Typography } from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import PublicIcon from '@mui/icons-material/Public';
import UserAvatar from './UserAvatar';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeModeContext';

/** Shared frame: sticky header, centred column and bottom navigation. */
export default function AppLayout({ title, children, onCreate }) {
  const { user } = useAuth();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <Box sx={{ pb: 'calc(80px + env(safe-area-inset-bottom))' }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ bgcolor: 'background.default' }}>
        <Container maxWidth="sm" disableGutters>
          <Toolbar sx={{ px: 2, gap: 1 }}>
            <Typography component="h1" sx={{ flexGrow: 1, fontSize: 26, fontWeight: 800 }}>
              {title}
            </Typography>
            <IconButton onClick={toggleMode} aria-label="Toggle light or dark theme" sx={{ color: '#f5b400' }}>
              {mode === 'dark' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
            </IconButton>
            <IconButton onClick={() => navigate('/profile')} aria-label="Your profile" sx={{ p: 0.5 }}>
              <UserAvatar name={user.name} username={user.username} size={40} />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="sm" component="main" sx={{ px: 1.5 }}>
        {children}
      </Container>

      <Paper
        elevation={0}
        square
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 'appBar',
          borderTop: 1,
          borderColor: 'divider',
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <BottomNavigation
          showLabels
          value={pathname}
          sx={{ maxWidth: 600, mx: 'auto', bgcolor: 'transparent', height: 64 }}
        >
          <BottomNavigationAction label="Social" value="/" icon={<PublicIcon />} onClick={() => navigate('/')} />
          <BottomNavigationAction label="Post" value="create" icon={<AddCircleOutlineIcon />} onClick={onCreate} />
          <BottomNavigationAction
            label="Profile"
            value="/profile"
            icon={<PersonOutlineIcon />}
            onClick={() => navigate('/profile')}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
