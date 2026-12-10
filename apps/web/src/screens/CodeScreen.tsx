import { useState, type FormEvent } from 'react'
import { Icon } from '../Icon'
import { BackendError } from '../journeyApi'
import { CODE_LENGTH, isValidCode, loadJourney, normalizeCode, type LoadedJourney } from '../journey/checkpoints'

type Props = {
  initialCode: string
  initialError?: string
  onBack: () => void
  onOpen: (journey: LoadedJourney) => void
  onNoCode: () => void
}

/** What went wrong opening a code, said in the visitor's terms. */
export function codeErrorMessage(reason: unknown): string {
  if (reason instanceof BackendError) {
    if (reason.status === 404) return 'No journey has this code. Check the digits and try again.'
    if (reason.status === 400) return `Journey codes have ${CODE_LENGTH} digits. Check your code and try again.`
    if (reason.code === 'not_configured') return 'Journeys can’t be opened in this version of the app yet.'
  }
  return 'Couldn’t open your journey. Check your connection and try again.'
}

export function CodeScreen({ initialCode, initialError = '', onBack, onOpen, onNoCode }: Props) {
  const [code, setCode] = useState(initialCode)
  const [error, setError] = useState(initialError)
  const [opening, setOpening] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (opening) return
    if (!isValidCode(code)) {
      setError(`Journey codes have ${CODE_LENGTH} digits. Check your code and try again.`)
      return
    }
    setOpening(true)
    setError('')
    try {
      onOpen(await loadJourney(code))
    } catch (reason) {
      console.error('[GEM Compass] Journey code lookup failed:', reason)
      setError(codeErrorMessage(reason))
      setOpening(false)
    }
  }

  return (
    <div className="screen code">
      <nav className="nav-bar" aria-label="Journey code">
        <button className="icon-button" type="button" onClick={onBack} aria-label="Back">
          <Icon name="chevron-left" size={24} />
        </button>
        <span />
        <span className="nav-spacer" />
      </nav>

      <form className="column code-body" onSubmit={submit} noValidate aria-busy={opening}>
        <h1 className="large-title" tabIndex={-1} data-screen-title>Enter your journey code</h1>
        <p className="lede">It has {CODE_LENGTH} digits.</p>

        <label className="visually-hidden" htmlFor="journey-code">Journey code</label>
        <input
          id="journey-code"
          className="code-input"
          value={code}
          onChange={(event) => {
            setCode(normalizeCode(event.target.value))
            setError('')
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          autoCorrect="off"
          spellCheck={false}
          maxLength={CODE_LENGTH + 2}
          placeholder="123456"
          readOnly={opening}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'code-error' : undefined}
          autoFocus
        />
        {error && <p id="code-error" className="error code-error" role="alert">{error}</p>}

        <div className="code-actions">
          <button className="button button-primary button-block" type="submit" disabled={code.length === 0 || opening}>
            {opening ? 'Opening your journey…' : 'Start journey'}
          </button>
          <button className="text-button code-alt" type="button" onClick={onNoCode} disabled={opening}>
            I don’t have a code
          </button>
        </div>
      </form>
    </div>
  )
}
