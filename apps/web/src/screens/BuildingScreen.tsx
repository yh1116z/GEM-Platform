import { Icon } from '../Icon'
import type { ReadyRoute } from '../content'

type Props = {
  route: ReadyRoute
  error: string
  onCancel: () => void
  onRetry: () => void
}

/** A ready route being written by the planner, or the error if that failed. */
export function BuildingScreen({ route, error, onCancel, onRetry }: Props) {
  return (
    <div className="screen planner">
      <header className="nav-bar">
        <button className="icon-button" type="button" onClick={onCancel} aria-label={error ? 'Close' : 'Stop building'}>
          <Icon name="close" size={24} />
        </button>
        <span className="nav-title">{route.title}</span>
        <span className="nav-spacer" aria-hidden="true" />
      </header>

      <main className="column planner-body">
        {error ? (
          <div className="building">
            <h1 className="title" tabIndex={-1} data-screen-title>Couldn’t build this route</h1>
            <p className="error" role="alert">{error}</p>
          </div>
        ) : (
          <div className="building" role="status" aria-live="polite">
            <h1 className="title" tabIndex={-1} data-screen-title>Building your route</h1>
            <p className="question-hint">Matching stops to {route.title}. This can take up to two minutes.</p>
            <ol className="thread thread-skeleton" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <li key={index} className="stop">
                  <span className="stop-marker">{index + 1}</span>
                  <span className="stop-body">
                    <span className="skeleton-line" />
                    <span className="skeleton-line short" />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </main>

      {error && (
        <footer className="action-bar">
          <div className="column">
            <button className="button button-primary button-block" type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
