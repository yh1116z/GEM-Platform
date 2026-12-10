import { Icon } from '../Icon'
import type { JourneyDocument, JourneyPoint } from '../journeyApi'
import { formatMinutes } from '../planner'

type Props = {
  journey: JourneyDocument
  onHome: () => void
  onPlanAgain: () => void
}

function formatDistance(meters: number) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters / 10) * 10} m`
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

function SubStops({ points }: { points: JourneyPoint[] }) {
  return (
    <ul className="substops" role="list">
      {points.map((point) => (
        <li key={point.id}>
          <span className="substop-name">{point.name}</span>
          {point.estimated_duration_minutes ? <span className="stop-time">{point.estimated_duration_minutes} min</span> : null}
          {point.children.length > 0 && <SubStops points={point.children} />}
        </li>
      ))}
    </ul>
  )
}

export function RouteScreen({ journey, onHome, onPlanAgain }: Props) {
  const rtl = journey.language === 'ar'
  const nav = journey.navigation
  const exhibits = journey.planning.artifact_count

  // A plan is often one gallery holding everything. Then its halls become the numbered stops,
  // so the thread still shows the walk rather than a single dot.
  const single = journey.journey_points.length === 1 && journey.journey_points[0].children.length > 1
    ? journey.journey_points[0]
    : null
  const stops = single ? single.children : journey.journey_points

  return (
    <div className="screen route">
      <header className="nav-bar">
        <button className="text-button" type="button" onClick={onHome}>
          <Icon name="chevron-left" size={24} />
          Home
        </button>
        <button className="text-button" type="button" onClick={onPlanAgain}>
          <Icon name="refresh" size={20} />
          New route
        </button>
      </header>

      <main className="column" lang={journey.language} dir={rtl ? 'rtl' : 'ltr'}>
        <h1 className="large-title route-title" tabIndex={-1} data-screen-title>{journey.title}</h1>

        <ul className="facts" role="list" aria-label="Route summary">
          <li><Icon name="clock" size={18} />{formatMinutes(journey.total_duration_minutes)}</li>
          {exhibits > 0 && <li><Icon name="pin" size={18} />{plural(exhibits, 'exhibit', 'exhibits')}</li>}
          {nav.total_distance_m > 0 && <li><Icon name="walk" size={18} />{formatDistance(nav.total_distance_m)} walk</li>}
          {nav.constraints.step_free_only && <li className="fact-accent"><Icon name="step-free" size={18} />Step-free</li>}
        </ul>

        {(journey.planning.reasoning_summary || single?.visit_reason) && (
          <details className="why">
            <summary>
              Why this route
              <Icon name="chevron-right" size={18} className="why-chevron" />
            </summary>
            {journey.planning.reasoning_summary && <p>{journey.planning.reasoning_summary}</p>}
            {single?.visit_reason && <p>{single.visit_reason}</p>}
          </details>
        )}

        {single && (
          <h2 className="route-place">
            <Icon name="pin" size={20} />
            {single.name}
          </h2>
        )}

        <ol className="thread" aria-label="Stops in order">
          {stops.map((point, index) => (
            <li key={point.id} className="stop" style={{ ['--i' as string]: index }}>
              <span className="stop-marker" aria-hidden="true">{index + 1}</span>
              <div className="stop-body">
                <div className="stop-head">
                  <h3 className="stop-name">
                    <span className="visually-hidden">Stop {index + 1}: </span>
                    {point.name}
                  </h3>
                  {point.estimated_duration_minutes ? <span className="stop-time">{point.estimated_duration_minutes} min</span> : null}
                </div>
                {point.visit_reason && <p className="stop-reason">{point.visit_reason}</p>}
                {point.children.length > 0 && <SubStops points={point.children} />}
              </div>
            </li>
          ))}
        </ol>

        <p className="footnote">Times and distances are estimates.</p>
      </main>
    </div>
  )
}
