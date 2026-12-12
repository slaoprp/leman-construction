import type { RequestContainer } from '../app/infrastructure/request_container.js'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    container: RequestContainer
  }
}
