import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  backendSetupMessage,
  createJourney,
  getLatestJourney,
  getVisitorId,
  isBackendConfigured,
  type JourneyDocument,
} from './journeyApi'
import { buildRequest, defaultAnswers, type Answers } from './planner'
import type { Highlight, ReadyRoute } from './content'
import { HomeScreen } from './screens/HomeScreen'
import { PlannerScreen } from './screens/PlannerScreen'
import { RouteScreen } from './screens/RouteScreen'
import { StartScreen } from './screens/StartScreen'
import { CodeScreen } from './screens/CodeScreen'
import { isValidCode, resolveJourneyCode } from './journey/checkpoints'

// three.js only loads when a visitor starts the 3D journey.
const JourneyScreen = lazy(() => import('./screens/JourneyScreen').then((module) => ({ default: module.JourneyScreen })))

type View = 'start' | 'code' | 'journey' | 'home' | 'plan' | 'route'

const hashes: Record<View, string> = {
  start: '#/',
  code: '#/code',
  journey: '#/journey',
  home: '#/explore',
  plan: '#/plan',
  route: '#/route',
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
  const [answers, setAnswers] = useState<Answers>(defaultAnswers)
  const [preset, setPreset] = useState<ReadyRoute | null>(null)
  const [step, setStep] = useState(0)
  const [building, setBuilding] = useState(false)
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
      .then((saved) => { if (saved) setJourney(saved) })
      .catch((reason: unknown) => console.info('[GEM Compass] No saved route loaded:', reason))
  }, [visitorId])

  // Move focus and scroll to the new screen so keyboard and screen-reader users land on its title.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-screen-title]')?.focus({ preventScroll: true }))
  }, [view, step])

  useEffect(() => {
    if (view === 'route' && !journey) go('home')
    if (view === 'journey' && !isValidCode(journeyCode)) go('code')
  }, [view, journey, journeyCode])

  const startJourney = useCallback((code: string) => {
    sessionStorage.setItem(codeKey, code)
    setJourneyCode(code)
    go('journey')
  }, [])

  const startPlanning = useCallback((route?: ReadyRoute) => {
    setError('')
    setPreset(route ?? null)
    setAnswers({ ...defaultAnswers, ...route?.answers })
    setStep(route ? 3 : 0)
    go('plan')
  }, [])

  const planFrom = useCallback((highlight: Highlight) => {
    setError('')
    setPreset(null)
    setAnswers({ ...defaultAnswers, interests: highlight.interests })
    setStep(0)
    go('plan')
  }, [])

  const build = useCallback(async () => {
    if (building) return
    setError('')
    if (!isBackendConfigured()) {
      console.warn(`[GEM Compass] ${backendSetupMessage()}`)
      setError(friendlyError)
      return
    }
    setBuilding(true)
    const controller = new AbortController()
    buildAbort.current = controller
    try {
      const result = await createJourney(buildRequest(visitorId, answers), controller.signal)
      if (result.planning.strategy === 'rule_based_fallback' || result.planning.demo_data) {
        console.info('[GEM Compass] Planner notes:', result.planning.strategy, result.planning.fallback_reason, { demo_data: result.planning.demo_data })
      }
      setJourney(result)
      go('route')
    } catch (reason) {
      if (controller.signal.aborted) return
      console.error('[GEM Compass] Route generation failed:', reason)
      setError(friendlyError)
    } finally {
      if (buildAbort.current === controller) buildAbort.current = null
      setBuilding(false)
    }
  }, [answers, building, visitorId])

  const back = useCallback(() => {
    setError('')
    if (building) {
      // Cancel the request and return to the last question.
      buildAbort.current?.abort()
      return
    }
    if (step === 0 || preset) go('home')
    else setStep((current) => current - 1)
  }, [building, preset, step])

  if (view === 'start') {
    return <StartScreen onHaveCode={() => go('code')} onNoCode={() => go('home')} />
  }

  if (view === 'code') {
    return <CodeScreen initialCode={journeyCode} onBack={() => go('start')} onStart={startJourney} onNoCode={() => go('home')} />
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
      <PlannerScreen
        step={step}
        answers={answers}
        preset={preset}
        building={building}
        error={error}
        onChange={setAnswers}
        onBack={back}
        onNext={() => setStep((current) => Math.min(current + 1, 3))}
        onBuild={build}
      />
    )
  }

  if (view === 'route' && journey) {
    return <RouteScreen journey={journey} onHome={() => go('home')} onPlanAgain={() => startPlanning()} />
  }

  return <HomeScreen journey={journey} onPlan={startPlanning} onPlanFrom={planFrom} onOpenRoute={() => go('route')} />
}
