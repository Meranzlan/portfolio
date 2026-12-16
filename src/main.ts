import { createApp } from 'vue'

// Fonts are self-hosted from src/assets/fonts (declared in base.css), so the page makes no font requests elsewhere.
import './styles/tokens.css'
import './styles/base.css'
import App from './App.vue'
import { vTilt } from './motion/tilt'
import { vReveal } from './motion/reveal'
import { vScene } from './motion/scene'
import './motion/smooth'

// .directive() registers v-tilt, v-reveal and v-scene for every component on the page.
createApp(App).directive('tilt', vTilt).directive('reveal', vReveal).directive('scene', vScene).mount('#app')
