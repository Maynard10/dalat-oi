import { describe, expect, it } from 'vitest'
import { analyticsEnabled, track } from '../../src/services/analytics'

describe('analytics', () => {
  it('is off without a configured endpoint and never throws', () => {
    expect(analyticsEnabled()).toBe(false)
    let sent = 0
    const orig = globalThis.fetch
    globalThis.fetch = (async () => {
      sent++
      return new Response()
    }) as typeof fetch
    try {
      track('search', { query: 'banh can', results: 6 })
      track('plan_generated', { days: 1, people: 2, transport: 'walk', budget: 150000, overBudget: false })
    } finally {
      globalThis.fetch = orig
    }
    expect(sent).toBe(0)
  })
})
