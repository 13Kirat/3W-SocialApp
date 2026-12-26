import { createTheme } from '@mui/material/styles';

const palettes = {
  dark: {
    background: { default: '#0b111d', paper: '#0e1524' },
    primary: { main: '#1a7cff', contrastText: '#fff' },
    text: { primary: '#f4f6fb', secondary: '#8d96a8' },
    divider: '#252e40',
  },
  light: {
    background: { default: '#f1f4f9', paper: '#ffffff' },
    primary: { main: '#0d6efd', contrastText: '#fff' },
    text: { primary: '#111827', secondary: '#64748b' },
    divider: '#dfe5ee',
  },
};

export const createAppTheme = (mode) =>
  createTheme({
    palette: { mode, ...palettes[mode] },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: "'Figtree Variable', system-ui, sans-serif",
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 20 } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999 } },
      },
    },
  });
