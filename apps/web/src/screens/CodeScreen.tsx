import { useState, type FormEvent } from 'react'
import { Icon } from '../Icon'
import { CODE_LENGTH, isValidCode, normalizeCode } from '../journey/checkpoints'

type Props = {
  initialCode: string
  onBack: () => void
  onStart: (code: string) => void
  onNoCode: () => void
}

export function CodeScreen({ initialCode, onBack, onStart, onNoCode }: Props) {
  const [code, setCode] = useState(initialCode)
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!isValidCode(code)) {
      setError(`Journey codes have ${CODE_LENGTH} letters and numbers. Check your code and try again.`)
      return
    }
    onStart(code)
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

      <form className="column code-body" onSubmit={submit} noValidate>
        <h1 className="large-title" tabIndex={-1} data-screen-title>Enter your journey code</h1>
        <p className="lede">It has {CODE_LENGTH} letters and numbers.</p>

        <label className="visually-hidden" htmlFor="journey-code">Journey code</label>
        <input
          id="journey-code"
          className="code-input"
          value={code}
          onChange={(event) => {
            setCode(normalizeCode(event.target.value))
            setError('')
          }}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="one-time-code"
          autoCorrect="off"
          spellCheck={false}
          maxLength={CODE_LENGTH + 2}
          placeholder="A1B2C3"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'code-error' : undefined}
          autoFocus
        />
        {error && <p id="code-error" className="error code-error" role="alert">{error}</p>}

        <div className="code-actions">
          <button className="button button-primary button-block" type="submit" disabled={code.length === 0}>
            Start journey
          </button>
          <button className="text-button code-alt" type="button" onClick={onNoCode}>
            I don’t have a code
          </button>
        </div>
      </form>
    </div>
  )
}
