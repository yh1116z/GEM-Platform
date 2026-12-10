import { useState } from 'react'
import { Icon } from '../Icon'

type Props = {
  code: string
  title: string
  onClose: () => void
  onContinue: () => void
}

/** The code for the journey Bastet just planned. The visitor keeps it to open the journey in 3D. */
export function JourneyCodeScreen({ code, title, onClose, onContinue }: Props) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      // No clipboard access: the code is on screen to write down.
    }
  }

  return (
    <div className="screen code">
      <nav className="nav-bar" aria-label="Your journey code">
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
          <Icon name="close" size={24} />
        </button>
        <span />
        <span className="nav-spacer" />
      </nav>

      <main className="column code-body">
        <h1 className="large-title" tabIndex={-1} data-screen-title>Your journey code</h1>
        <p className="lede">Bastet planned “{title}” for you. Keep this code to open your journey.</p>

        <p className="code-display" aria-label={`Journey code: ${code.split('').join(' ')}`}>{code}</p>
        <button className="text-button code-alt" type="button" onClick={copy} aria-live="polite">
          <Icon name={copied ? 'check' : 'copy'} size={20} />
          {copied ? 'Copied' : 'Copy code'}
        </button>

        <div className="code-actions">
          <button className="button button-primary button-block" type="button" onClick={onContinue}>
            Continue
            <Icon name="arrow-right" size={20} />
          </button>
        </div>
      </main>
    </div>
  )
}
