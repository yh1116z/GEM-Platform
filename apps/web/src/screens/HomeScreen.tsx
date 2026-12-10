import { Icon } from '../Icon'
import { brand, heroPhoto, highlights, photoCredits, readyRoutes, type ReadyRoute } from '../content'
import type { JourneyDocument } from '../journeyApi'
import { journeyCodeFor } from '../journey/checkpoints'
import { formatMinutes } from '../planner'

type Props = {
  journey: JourneyDocument | null
  onPlan: () => void
  onReadyRoute: (route: ReadyRoute) => void
  onOpenJourney: () => void
}

function exhibitCount(journey: JourneyDocument) {
  const count = journey.planning.artifact_count
  return `${count} ${count === 1 ? 'exhibit' : 'exhibits'}`
}

export function HomeScreen({ journey, onPlan, onReadyRoute, onOpenJourney }: Props) {
  return (
    <div className="screen home">
      <header className="home-bar">
        <a href="#/" className="home-logo" aria-label="Grand Egyptian Museum, home">
          <img src={brand.logo} alt="" width={317} height={308} />
        </a>
      </header>

      <main className="column">
        <section className="home-intro" aria-labelledby="home-title">
          <h1 id="home-title" className="large-title" tabIndex={-1} data-screen-title>Explore the GEM</h1>
          <p className="lede">A personal route through the museum, shaped by time and interests.</p>

          {journey && (
            <section className="saved" aria-labelledby="saved-title">
              <h2 id="saved-title" className="group-title">Your journey</h2>
              <ul className="list" role="list">
                <li>
                  <button className="row" type="button" onClick={onOpenJourney}>
                    <span className="row-badge" aria-hidden="true"><Icon name="pin" size={22} /></span>
                    <span className="row-text">
                      <span className="row-title">{journey.title}</span>
                      <span className="row-detail">
                        {formatMinutes(journey.total_duration_minutes)} · {exhibitCount(journey)} · Code {journeyCodeFor(journey.journey_id)}
                      </span>
                    </span>
                    <Icon name="chevron-right" size={20} className="row-chevron" />
                  </button>
                </li>
              </ul>
            </section>
          )}

          <img className="hero-photo" src={heroPhoto.src} alt={heroPhoto.alt} width={1800} height={1350} />

          <button className="button button-primary button-block" type="button" onClick={() => onPlan()}>
            {journey ? 'Plan a new visit' : 'Plan my visit'}
            <Icon name="arrow-right" size={20} />
          </button>
          <p className="hint">Walk the hall with Bastet, who asks a few questions on the way</p>
        </section>

        <section className="group" aria-labelledby="ready-title">
          <h2 id="ready-title" className="group-title">Or start from a ready route</h2>
          <ul className="list" role="list">
            {readyRoutes.map((route) => (
              <li key={route.id}>
                <button className="row" type="button" onClick={() => onReadyRoute(route)}>
                  <img className="row-thumb" src={route.image} alt="" loading="lazy" width={900} height={1200} />
                  <span className="row-text">
                    <span className="row-title">{route.title}</span>
                    <span className="row-detail">
                      <Icon name="clock" size={16} />
                      {formatMinutes(route.minutes)}
                    </span>
                  </span>
                  <Icon name="chevron-right" size={20} className="row-chevron" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="group" aria-labelledby="dont-miss-title">
          <h2 id="dont-miss-title" className="group-title">Don’t miss</h2>
          <ul className="shelf" role="list">
            {highlights.map((item) => (
              <li key={item.id}>
                <button
                  className="shelf-item"
                  type="button"
                  onClick={onPlan}
                  aria-label={`${item.title}, ${item.place}. Plan your visit with Bastet`}
                >
                  <img src={item.image} alt="" loading="lazy" />
                  <span className="shelf-title">{item.title}</span>
                  <span className="shelf-place">{item.place}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="credit">
            Photos:{' '}
            {photoCredits.map((credit, index) => (
              <span key={credit.href}>
                {index > 0 && ', '}
                <a href={credit.href} target="_blank" rel="noreferrer">{credit.author}</a>
              </span>
            ))}
            {' '}· CC BY-SA 4.0 and CC0
          </p>
        </section>
      </main>
    </div>
  )
}
