import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { isNative } from './lib/files.js'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Offline cache for the installed web app. Never in the APK: its files are
// already local, and a cached copy would hide the version of an app update.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !isNative()) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js', { scope: '/' }))
}
