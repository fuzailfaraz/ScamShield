import React from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'framer-motion'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user"><App/></MotionConfig>
)
import './scenery.css'
