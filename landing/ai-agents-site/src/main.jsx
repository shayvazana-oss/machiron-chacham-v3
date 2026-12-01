import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { initTracking } from './track.js'

initTracking()

createRoot(document.getElementById('root')).render(<App />)
