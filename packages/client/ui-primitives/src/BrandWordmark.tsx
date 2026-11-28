import type { IconProps } from './icons/props.ts'
import { BRAND_MARK, BRAND_NAME_LATIN } from './brand.ts'

/** Display options for the brand wordmark. */
export interface BrandWordmarkProps extends IconProps {
  /** Whether to prefix the glyph mark; defaults to true. */
  includeMark?: boolean | undefined
}

/**
 * Render the brand wordmark as live text, so it inherits the surrounding
 * font, ink color, and text scaling instead of shipping outlines.
 * @param props.size - wordmark height in px (default 24).
 * @param props.className - extra class for layout placement.
 * @param props.includeMark - whether to prefix the glyph mark.
 * @returns the wordmark element (aria-hidden decorative brand art).
 */
export function BrandWordmark({ size = 24, className, includeMark = true }: BrandWordmarkProps) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.28,
        fontSize: size * 0.86,
        fontWeight: 700,
        letterSpacing: '-0.01em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {includeMark && <span>{BRAND_MARK}</span>}
      <span>{BRAND_NAME_LATIN}</span>
    </span>
  )
}
