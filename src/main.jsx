import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { applicaTema } from './lib'
import './styles.css'

applicaTema()
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault()) // niente zoom col pizzico (iOS)
createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>)
