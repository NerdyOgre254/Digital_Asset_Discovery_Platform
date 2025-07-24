import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import StatusChecker from './StatusChecker.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <StatusChecker /> 
    <StatusChecker /> 
  </StrictMode>,
)
