import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

// Register service worker with auto-update
const updateSW = registerSW({
  onNeedRefresh() {
    // New content is available, show update prompt
    console.log('New content available, please refresh.')
  },
  onOfflineReady() {
    // App is ready to work offline
    console.log('App ready to work offline.')
  },
  onRegistered(r) {
    // Service worker registered
    console.log('Service worker registered.')
    // Check for updates every hour
    r && setInterval(() => {
      r.update()
    }, 60 * 60 * 1000)
  },
  onRegisterError(error) {
    console.error('Service worker registration error:', error)
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
