import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { RequestContainer } from '../infrastructure/request_container.js'

/** Donne à chaque requête son conteneur, avant toute autre middleware. */
export default class ContainerMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    ctx.container = new RequestContainer()
    return next()
  }
}
