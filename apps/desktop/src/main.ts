import { createApp } from 'vue'
import { reportRenderFailure } from '@saas-blueprint/shared'
import App from './App.vue'

const app = createApp(App)

/* Un écran qui casse en plein rendu le dit, au lieu de rester blanc. */
app.config.errorHandler = (error, _instance, where) => {
  reportRenderFailure(error, where, console.error)
}

app.mount('#app')
