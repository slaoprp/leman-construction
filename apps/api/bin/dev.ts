import 'reflect-metadata'
import { Ignitor } from '@adonisjs/core'

process.on('unhandledRejection', (reason) => {
  console.error('🔥 UNHANDLED REJECTION:', reason)
})

process.on('uncaughtException', (err) => {
  console.error('🔥 UNCAUGHT EXCEPTION:', err)
})

new Ignitor(new URL('../', import.meta.url))
  .httpServer()
  .start()
