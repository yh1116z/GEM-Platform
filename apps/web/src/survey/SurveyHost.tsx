// Renders the Walk with Bastet survey in a shadow root. The game keeps its own stylesheet exactly as designed,
// and the app's styles and the game's styles can't reach each other.
import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import surveyCss from './styles.css?inline'
import SurveyGame from './App'
import type { Journey } from './api/journey'

// Stop the app's inherited text settings at the boundary; the survey's own :host rules then set its look.
const boundaryCss = ':host{all:initial;display:block;position:relative;min-height:0}\n'

// Hieroglyph font for the name cartouche and the Arabic-capable fallback, as in the standalone survey.
const FONTS_ID = 'bastet-survey-fonts'
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@400;600;800&family=Noto+Sans+Egyptian+Hieroglyphs&display=swap'

function loadFonts() {
  if (document.getElementById(FONTS_ID)) return
  const link = document.createElement('link')
  link.id = FONTS_ID
  link.rel = 'stylesheet'
  link.href = FONTS_URL
  document.head.append(link)
}

type Props = { className?: string; onJourney: (journey: Journey) => void }

export function SurveyHost({ className, onJourney }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const journeyRef = useRef(onJourney)
  journeyRef.current = onJourney

  useEffect(() => {
    loadFonts()
    const host = hostRef.current
    if (!host) return
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = boundaryCss + surveyCss
    const container = document.createElement('div')
    container.id = 'root'
    shadow.replaceChildren(style, container)
    // A separate React root inside the shadow root, so the game's events are handled where they happen.
    const root = createRoot(container)
    root.render(
      <StrictMode>
        <SurveyGame onJourney={(journey) => journeyRef.current(journey)} />
      </StrictMode>,
    )
    return () => {
      // Unmount after the app's own commit finishes.
      setTimeout(() => root.unmount())
    }
  }, [])

  return <div ref={hostRef} className={className} />
}
