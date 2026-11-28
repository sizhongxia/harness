import type { IconProps } from './icons/props.ts'
import { BRAND_MARK } from './brand.ts'

/**
 * Render the brand glyph mark: a single typographic initial sized to the
 * square slot it occupies, in the inherited ink color.
 * @param props.size - rendered edge length in px (default 24; the mark is square).
 * @param props.className - extra class for layout placement.
 * @returns the mark svg (aria-hidden; pair it with the wordmark for accessibility).
 */
export function BrandMark({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontFamily="inherit"
        fontSize="17"
        fontWeight="700"
        letterSpacing="-0.02em"
      >
        {BRAND_MARK}
      </text>
    </svg>
  )
}

/**
 * Former name of {@link BrandMark}, kept so existing consumers keep
 * compiling while call sites migrate.
 */
export const FishLogo = BrandMark
