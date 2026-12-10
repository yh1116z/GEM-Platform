import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  backendSetupMessage,
  createJourney,
  getLatestJourney,
  getVisitorId,
  isBackendConfigured,
  type JourneyDocument,
} from './journeyApi'
import { readyRouteRequest } from './planner'
import type { ReadyRoute } from './content'
import { BuildingScreen } from './screens/BuildingScreen'
import { HomeScreen } from './screens/HomeScreen'
import { JourneyCodeScreen } from './screens/JourneyCodeScreen'
import { StartScreen } from './screens/StartScreen'
import { CodeScreen } from './screens/CodeScreen'
import { isValidCode, journeyCodeFor, rememberJourneyCode, resolveJourneyCode } from './journey/checkpoints'

// three.js only loads when a visitor starts the 3D journey, and the survey game when a visitor plans a visit.
const JourneyScreen = lazy(() => import('./screens/JourneyScreen').then((module) => ({ default: module.JourneyScreen })))
const SurveyScreen = lazy(() => import('./screens/SurveyScreen').then((module) => ({ default: module.SurveyScreen })))

// 'plan' is the Walk with Bastet survey, the one way to plan a personal visit. A planned journey gets a
// journey code ('your-code'), which opens it in 3D through the code screen like any other code.
type View = 'start' | 'code' | 'journey' | 'home' | 'plan' | 'building' | 'your-code'

const hashes: Record<View, string> = {
  start: '#/',
  code: '#/code',
  journey: '#/journey',
  home: '#/explore',
  plan: '#/plan',
  building: '#/building',
  'your-code': '#/your-code',
}

function viewFromHash(): View {
  const hash = window.location.hash || '#/'
  const match = (Object.keys(hashes) as View[]).find((view) => hashes[view] === hash)
  return match ?? 'start'
}

function go(view: View) {
  if (window.location.hash !== hashes[view]) window.location.hash = hashes[view]
}

const codeKey = 'gem-journey-code'

const friendlyError = 'Couldn’t build a route. Check your connection and try again.'

export function App() {
  const [view, setView] = useState<View>(viewFromHash)
  const [visitorId] = useState(getVisitorId)
  const [journey, setJourney] = useState<JourneyDocument | null>(null)
  const [preset, setPreset] = useState<ReadyRoute | null>(null)
  const [error, setError] = useState('')
  const buildAbort = useRef<AbortController | null>(null)
  const [journeyCode, setJourneyCode] = useState(() => sessionStorage.getItem(codeKey) ?? '')

  useEffect(() => {
    const onHash = () => setView(viewFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!isBackendConfigured()) {
      console.warn(`[GEM Compass] ${backendSetupMessage()}`)
      return
    }
    getLatestJourney(visitorId)
      .then((saved) => {
        if (!saved) return
        rememberJourneyCode(saved)
        setJourney(saved)
      })
      .catch((reason: unknown) => console.info('[GEM Compass] No saved route loaded:', reason))
  }, [visitorId])

  // Move focus and scroll to the new screen so keyboard and screen-reader users land on its title.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-screen-title]')?.focus({ preventScroll: true }))
  }, [view])

  useEffect(() => {
    if (view === 'your-code' && !journey) go('home')
    if (view === 'building' && !preset) go('home')
    if (view === 'journey' && !isValidCode(journeyCode)) go('code')
  }, [view, journey, journeyCode, preset])

  const startJourney = useCallback((code: string) => {
    sessionStorage.setItem(codeKey, code)
    setJourneyCode(code)
    go('journey')
  }, [])

  // No journey code means the Walk with Bastet survey; closing it goes back to where the visitor came from.
  const surveyReturn = useRef<View>('start')
  const openSurvey = useCallback((from: View) => {
    surveyReturn.current = from
    go('plan')
  }, [])
  const startPlanning = useCallback(() => openSurvey('home'), [openSurvey])

  // A planned journey gets its code; the visitor sees it, then opens the journey from the code screen.
  const showJourneyCode = useCallback((planned: JourneyDocument) => {
    const code = rememberJourneyCode(planned)
    sessionStorage.setItem(codeKey, code)
    setJourneyCode(code)
    setJourney(planned)
    go('your-code')
  }, [])
  const onSurveyJourney = useCallback((result: unknown) => showJourneyCode(result as JourneyDocument), [showJourneyCode])

  const buildReadyRoute = useCallback(async (route: ReadyRoute) => {
    buildAbort.current?.abort()
    setError('')
    setPreset(route)
    go('building')
    if (!isBackendConfigured()) {
      console.warn(`[GEM Compass] ${backendSetupMessage()}`)
      setError(friendlyError)
      return
    }
    const controller = new AbortController()
    buildAbort.current = controller
    try {
      const result = await createJourney(readyRouteRequest(visitorId, route), controller.signal)
      if (result.planning.strategy === 'rule_based_fallback' || result.planning.demo_data) {
        console.info('[GEM Compass] Planner notes:', result.planning.strategy, result.planning.fallback_reason, { demo_data: result.planning.demo_data })
      }
      showJourneyCode(result)
    } catch (reason) {
      if (controller.signal.aborted) return
      console.error('[GEM Compass] Route generation failed:', reason)
      setError(friendlyError)
    } finally {
      if (buildAbort.current === controller) buildAbort.current = null
    }
  }, [visitorId, showJourneyCode])

  const cancelBuilding = useCallback(() => {
    buildAbort.current?.abort()
    setError('')
    go('home')
  }, [])

  if (view === 'start') {
    return <StartScreen onHaveCode={() => go('code')} onNoCode={() => openSurvey('start')} />
  }

  if (view === 'code') {
    return <CodeScreen initialCode={journeyCode} onBack={() => go('start')} onStart={startJourney} onNoCode={() => openSurvey('code')} />
  }

  if (view === 'journey' && isValidCode(journeyCode)) {
    return (
      <Suspense fallback={<div className="journey" aria-busy="true" />}>
        <JourneyScreen journey={resolveJourneyCode(journeyCode)} onExit={() => go('start')} />
      </Suspense>
    )
  }

  if (view === 'plan') {
    return (
      <Suspense fallback={<div className="screen survey" aria-busy="true" />}>
        <SurveyScreen
          onClose={() => go(surveyReturn.current)}
          onJourney={onSurveyJourney}
        />
      </Suspense>
    )
  }

  if (view === 'building' && preset) {
    return <BuildingScreen route={preset} error={error} onCancel={cancelBuilding} onRetry={() => buildReadyRoute(preset)} />
  }

  if (view === 'your-code' && journey) {
    return (
      <JourneyCodeScreen
        code={journeyCodeFor(journey.journey_id)}
        title={journey.title}
        onClose={() => go('home')}
        onContinue={() => go('code')}
      />
    )
  }

  return <HomeScreen journey={journey} onPlan={startPlanning} onReadyRoute={buildReadyRoute} onOpenJourney={() => showJourneyCode(journey!)} />
}
