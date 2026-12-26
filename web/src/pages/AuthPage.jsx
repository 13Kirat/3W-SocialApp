import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, CircularProgress, IconButton, InputAdornment, Link, Stack, TextField, Typography } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAuth } from '../context/AuthContext';

const COPY = {
  login: { heading: 'Welcome back', action: 'Log in', question: 'New here?', link: 'Create an account', to: '/signup' },
  signup: { heading: 'Create your account', action: 'Sign up', question: 'Already have an account?', link: 'Log in', to: '/login' },
};

export default function AuthPage({ mode }) {
  const auth = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const copy = COPY[mode];
  const isSignup = mode === 'signup';

  const bind = (field) => ({
    name: field,
    value: values[field],
    onChange: (event) => setValues((current) => ({ ...current, [field]: event.target.value })),
    required: true,
    fullWidth: true,
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      // Success unmounts this page, so there is nothing to reset.
      await auth[mode](values);
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 400, p: 3 }}>
        <Typography color="primary" sx={{ fontSize: 34, fontWeight: 800 }}>
          Social
        </Typography>
        <Typography component="h1" sx={{ fontSize: 20, fontWeight: 700, mb: 2 }}>
          {copy.heading}
        </Typography>

        <Stack component="form" spacing={2} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && (
            <TextField label="Name" autoComplete="name" {...bind('name')} slotProps={{ htmlInput: { minLength: 2, maxLength: 50 } }} />
          )}
          <TextField label="Email" type="email" autoComplete="email" {...bind('email')} />
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            helperText={isSignup ? 'At least 6 characters' : undefined}
            {...bind('password')}
            slotProps={{
              htmlInput: { minLength: isSignup ? 6 : 1, maxLength: 72 },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((value) => !value)} aria-label="Show or hide password" edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? <CircularProgress size={26} color="inherit" /> : copy.action}
          </Button>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          {copy.question}{' '}
          <Link component={RouterLink} to={copy.to}>
            {copy.link}
          </Link>
        </Typography>
      </Card>
    </Box>
  );
}
