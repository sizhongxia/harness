/** Pulsing indicator that marks an in-flight Chat turn. */
import css from './ChatView.module.css'

/**
 * Render the decorative running indicator; motion follows the user's
 * reduced-motion preference through CSS.
 * @returns the indicator element.
 */
export function RunningIndicator() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <span className={css.runningDot} />
    </span>
  )
}
