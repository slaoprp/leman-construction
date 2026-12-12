import { describe, expect, it, vi } from 'vitest'
import { renderFailureMessage, reportRenderFailure } from '../src/render-failure'

/**
 * Ce qu'on dit quand un écran casse en plein rendu — porté de Diagflows, où
 * `config.errorHandler` apparaissait 0 fois dans tout le dépôt avant lui.
 */
describe('reportRenderFailure', () => {
  it('names where the render stopped, so the trace points at something', () => {
    const log = vi.fn()
    const message = reportRenderFailure(new Error('boom'), 'render function', log)

    expect(message).toBe(renderFailureMessage('render function'))
    expect(message).toContain('render function')
    expect(log).toHaveBeenCalledWith(message, {
      where: 'render function',
      cause: 'boom',
      stack: expect.stringContaining('boom'),
    })
  })

  it('serialises a thrown non-Error instead of printing [object Object]', () => {
    const log = vi.fn()
    reportRenderFailure({ code: 'x' }, 'watcher callback', log)

    expect(log.mock.calls[0][1]).toEqual({
      where: 'watcher callback',
      cause: '{"code":"x"}',
      stack: undefined,
    })
  })
})
