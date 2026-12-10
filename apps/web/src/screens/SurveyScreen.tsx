import { SurveyHost } from '../survey/SurveyHost'
import type { Journey } from '../survey/api/journey'
import { Icon } from '../Icon'

type Props = {
  onClose: () => void
  onJourney: (journey: Journey) => void
}

/** Plan a visit: the Walk with Bastet survey under the app's navigation bar. */
export function SurveyScreen({ onClose, onJourney }: Props) {
  return (
    <div className="screen survey">
      <header className="nav-bar">
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close survey">
          <Icon name="close" size={24} />
        </button>
        <h1 className="nav-title" tabIndex={-1} data-screen-title>Plan your visit</h1>
        <span className="nav-spacer" aria-hidden="true" />
      </header>
      <SurveyHost className="survey-host" onJourney={onJourney} />
    </div>
  )
}
