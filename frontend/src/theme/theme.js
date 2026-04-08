import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#f4c045',
      light: '#f5c966',
      dark: '#d6a11c',
      contrastText: '#0b0c12',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#6d28d9',
      contrastText: '#ffffff',
    },
    background: {
      default: '#0a0b10',
      paper: 'rgba(15, 16, 24, 0.82)',
    },
    text: {
      primary: '#f8fafc',
      secondary: '#cbd5e1',
    },
    success: {
      main: '#22c55e',
      light: '#34d399',
      dark: '#16a34a',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#b91c1c',
    },
    warning: {
      main: '#fbbf24',
      light: '#fcd34d',
      dark: '#f59e0b',
    },
    info: {
      main: '#0ea5e9',
      light: '#22d3ee',
      dark: '#0284c7',
    },
  },
  typography: {
    fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Playfair Display", serif',
      fontWeight: 700,
      fontSize: '2.9rem',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
      '@media (max-width:768px)': {
        fontSize: '2rem',
      },
      '@media (max-width:480px)': {
        fontSize: '1.6rem',
      },
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.25,
      letterSpacing: '-0.01em',
      '@media (max-width:768px)': {
        fontSize: '1.4rem',
      },
      '@media (max-width:480px)': {
        fontSize: '1.25rem',
      },
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      '@media (max-width:480px)': {
        fontSize: '1.2rem',
      },
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.1rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.95rem',
      lineHeight: 1.6,
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: '0.9rem 1.5rem',
          fontSize: '1rem',
          fontWeight: 700,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #f4c045 0%, #d6a11c 100%)',
          color: '#0b0c12',
          boxShadow: '0 16px 36px rgba(244, 192, 69, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #f5c966 0%, #e0b02a 100%)',
            boxShadow: '0 20px 44px rgba(244, 192, 69, 0.45)',
          },
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.2)',
          color: '#f8fafc',
          '&:hover': {
            borderColor: '#f4c045',
            backgroundColor: 'rgba(244, 192, 69, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(15, 23, 42, 0.85))',
          borderRadius: 18,
          border: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: '0 18px 40px rgba(0, 0, 0, 0.35)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-6px) scale(1.01)',
            boxShadow: '0 24px 60px rgba(139, 92, 246, 0.35)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            borderRadius: 14,
            '& fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.1)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.2)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#f4c045',
              boxShadow: '0 0 0 4px rgba(244, 192, 69, 0.15)',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#cbd5e1',
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: '#f4c045',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(5, 6, 10, 0.82)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 18px 40px rgba(0, 0, 0, 0.45)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(15, 16, 24, 0.6)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            borderColor: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
    },
  },
});

export default theme;
