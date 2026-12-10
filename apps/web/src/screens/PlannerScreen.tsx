import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import type { ReadyRoute } from '../content'
import {
  experienceOptions,
  formatMinutes,
  interestOptions,
  languageOptions,
  paceOptions,
  timeOptions,
  type Answers,
} from '../planner'

type Props = {
  step: number
  answers: Answers
  preset: ReadyRoute | null
  building: boolean
  error: string
  onChange: (next: Answers) => void
  onBack: () => void
  onNext: () => void
  onBuild: () => void
}

const STEPS = 4

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <>
      <h1 id="question" className="title" tabIndex={-1} data-screen-title>{title}</h1>
      {hint && <p className="question-hint">{hint}</p>}
      {children}
    </>
  )
}

function Segmented<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string
  name: string
  value: T
  options: { value: T; label: string; lang?: string }[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="setting">
      <legend className="setting-label">{label}</legend>
      <div className="segmented">
        {options.map((option) => (
          <label key={option.value} className="segment">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span lang={option.lang}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function BuildingState() {
  return (
    <div className="building" role="status" aria-live="polite">
      <h1 className="title" tabIndex={-1} data-screen-title>Building your route</h1>
      <p className="question-hint">Matching stops to your time and interests. This can take up to two minutes.</p>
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
  )
}

export function PlannerScreen({ step, answers, preset, building, error, onChange, onBack, onNext, onBuild }: Props) {
  const set = (patch: Partial<Answers>) => onChange({ ...answers, ...patch })
  const isLast = step === STEPS - 1
  const canContinue = step !== 0 || answers.interests.length > 0

  let body: ReactNode
  if (building) {
    body = <BuildingState />
  } else if (step === 0) {
    body = (
      <Question title="What would you love to see?" hint="Choose one or more.">
        <div className="tiles" role="group" aria-labelledby="question">
          {interestOptions.map((option) => {
            const selected = answers.interests.includes(option.value)
            return (
              <button
                key={option.value}
                type="button"
                className="tile"
                aria-pressed={selected}
                onClick={() => set({ interests: toggle(answers.interests, option.value) })}
              >
                <Icon name={option.icon} size={28} />
                <span className="tile-label">{option.label}</span>
                <span className="tile-check" aria-hidden="true"><Icon name="check" size={14} /></span>
              </button>
            )
          })}
        </div>
      </Question>
    )
  } else if (step === 1) {
    body = (
      <Question title="How much time do you have?">
        <fieldset className="list choice-list" aria-labelledby="question">
          {timeOptions.map(({ minutes, label }) => (
            <label key={minutes} className="row choice">
              <input
                type="radio"
                name="time"
                value={minutes}
                checked={answers.time === minutes}
                onChange={() => set({ time: minutes })}
              />
              <Icon name="clock" size={22} className="row-icon" />
              <span className="row-title">{label}</span>
              <Icon name="check" size={20} className="choice-check" />
            </label>
          ))}
        </fieldset>
      </Question>
    )
  } else if (step === 2) {
    body = (
      <Question title="What kind of visit?" hint="Choose any that fit.">
        <fieldset className="list choice-list" aria-labelledby="question">
          {experienceOptions.map((option) => (
            <label key={option.value} className="row choice">
              <input
                type="checkbox"
                checked={answers.experiences.includes(option.value)}
                onChange={() => set({ experiences: toggle(answers.experiences, option.value) })}
              />
              <Icon name={option.icon} size={22} className="row-icon" />
              <span className="row-text">
                <span className="row-title">{option.label}</span>
                <span className="row-detail">{option.detail}</span>
              </span>
              <Icon name="check" size={20} className="choice-check" />
            </label>
          ))}
        </fieldset>
      </Question>
    )
  } else {
    body = (
      <Question
        title={preset ? preset.title : 'Last details'}
        hint={preset ? `${formatMinutes(preset.minutes)} · a few details first` : undefined}
      >
        <div className="settings">
          <Segmented label="Pace" name="pace" value={answers.pace} options={paceOptions} onChange={(pace) => set({ pace })} />
          <label className="setting setting-switch">
            <Icon name="step-free" size={22} className="row-icon" />
            <span className="row-text">
              <span className="row-title">Step-free route</span>
              <span className="row-detail">Lifts and ramps only</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={answers.stepFree}
              onChange={(event) => set({ stepFree: event.target.checked })}
            />
          </label>
          <Segmented label="Language" name="language" value={answers.language} options={languageOptions} onChange={(language) => set({ language })} />
        </div>
      </Question>
    )
  }

  return (
    <div className="screen planner">
      <header className="nav-bar">
        <button
          className="icon-button"
          type="button"
          onClick={onBack}
          aria-label={building ? 'Stop building' : step === 0 || preset ? 'Close planner' : 'Back'}
        >
          <Icon name={building || step === 0 || preset ? 'close' : 'chevron-left'} size={24} />
        </button>
        {!preset && (
          <div className="progress">
            <span className="progress-label">Step {step + 1} of {STEPS}</span>
            <span className="progress-track" aria-hidden="true">
              {Array.from({ length: STEPS }, (_, index) => (
                <span key={index} className={index <= step ? 'is-done' : undefined} />
              ))}
            </span>
          </div>
        )}
        <span className="nav-spacer" aria-hidden="true" />
      </header>

      <main className="column planner-body">{body}</main>

      {!building && (
        <footer className="action-bar">
          <div className="column">
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-primary button-block"
              type="button"
              disabled={!canContinue}
              onClick={isLast ? onBuild : onNext}
            >
              {isLast
                ? (error ? 'Try again' : 'Build route')
                : step === 0 && answers.interests.length > 0
                  ? `Continue · ${answers.interests.length} selected`
                  : 'Continue'}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
