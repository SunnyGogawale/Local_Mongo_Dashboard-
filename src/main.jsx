
import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  CssBaseline,
  ThemeProvider,
  createTheme
} from '@mui/material';
import App from './App.jsx';
import './style.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00ED87' },
    success: { main: '#00ED87' },
    warning: { main: '#FFB020' },
    error: { main: '#FF5263' },
    background: {
      default: '#09131B',
      paper: '#14212B'
    },
    text: {
      primary: '#EEF8F6',
      secondary: '#94A7B1'
    }
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  shape: { borderRadius: 14 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid #263B43'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600
        }
      }
    }
  }
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
