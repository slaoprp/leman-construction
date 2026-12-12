import { LoggerPort } from '#core/ports/logger.port.js'
import { logger } from '#infrastructure/logger.js'

export class AdonisLoggerAdapter implements LoggerPort {
  public info(message: string, context?: any): void {
    logger.info(context || {}, message)
  }

  public error(message: string, context?: any): void {
    logger.error(context || {}, message)
  }

  public warn(message: string, context?: any): void {
    logger.warn(context || {}, message)
  }

  public debug(message: string, context?: any): void {
    logger.debug(context || {}, message)
  }
}
