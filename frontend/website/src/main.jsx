import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import StatusChecker from './StatusChecker.jsx'
import '@mantine/core/styles.css'
import { MantineProvider } from '@mantine/core'
import LoginPage from './screens/LoginPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider>
    <App />
    </MantineProvider>
  </StrictMode>,
)
