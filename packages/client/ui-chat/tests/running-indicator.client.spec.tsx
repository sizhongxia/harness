// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { RunningIndicator } from '../src/client/chat/RunningIndicator.tsx'

afterEach(cleanup)

describe('RunningIndicator', () => {
  it('renders a decorative pulse seat without inline styles or artwork', () => {
    const view = render(<RunningIndicator />)
    const icon = view.container.firstElementChild!
    expect(icon.tagName).toBe('SPAN')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.childElementCount).toBe(1)
    expect(icon.firstElementChild?.tagName).toBe('SPAN')
    expect(icon.querySelector('svg')).toBeNull()
    expect(view.container.querySelector('[style]')).toBeNull()
  })
})
