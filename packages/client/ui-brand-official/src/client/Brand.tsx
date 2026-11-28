import { BrandMark, BrandWordmark } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'

/**
 * Render the mark with the presentation requested by its host surface.
 * @param props - Host-supplied mark presentation.
 * @returns the brand glyph mark.
 */
export function OfficialBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return <BrandMark size={size} />
}

/**
 * Render the brand name without its independently slotted mark.
 * @returns the brand wordmark.
 */
export function OfficialBrandName() {
  return <BrandWordmark includeMark={false} />
}
