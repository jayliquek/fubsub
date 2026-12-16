import type { Mode } from '../data/types'
import { Icon } from './Icon'

const MODES: { mode: Mode; label: string }[] = [
  { mode: 'walking', label: 'Walking' },
  { mode: 'waiting', label: 'Waiting' },
  { mode: 'riding', label: 'Riding' },
]

/**
 * Walking / Waiting / Riding. Only the chosen one shows its label, like the
 * mockups. The switch keeps one width and the white pill springs to the
 * chosen tab, so nothing below it moves when you tap.
 */
export function ModeSwitch({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="mode-switch" role="radiogroup" aria-label="What are you doing?" data-on={MODES.findIndex((m) => m.mode === value)}>
      <span className="mode-switch__thumb" aria-hidden="true" />
      {MODES.map(({ mode, label }) => {
        const on = mode === value
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            className={`mode-switch__item ${on ? 'is-on' : ''}`}
            onClick={() => onChange(mode)}
          >
            <Icon name={mode} size={26} />
            <span className="mode-switch__label">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
