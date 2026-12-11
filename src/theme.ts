import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#3D3A8C' },
        background: { default: '#F7F6F3', paper: '#F7F6F3' },
        text: { primary: '#1C1B1F', secondary: '#6B6872' },
        divider: '#E4E1DB',
      },
    },
    dark: {
      palette: {
        primary: { main: '#A9A4F5' },
        background: { default: '#17151C', paper: '#17151C' },
        text: { primary: '#F7F6F3', secondary: '#A5A1B0' },
        divider: '#2E2B38',
      },
    },
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  shape: { borderRadius: 14 },
})
