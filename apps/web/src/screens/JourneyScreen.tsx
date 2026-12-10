import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon'
import { Joystick } from '../journey/Joystick'
import type { MoveInput } from '../journey/avatar'
import { loadProgress, saveProgress, type LoadedJourney } from '../journey/checkpoints'
import type { ScreenPoint, StaircaseScene } from '../journey/scene'

type Props = {
  journey: LoadedJourney
  onExit: () => void
}

type Direction = 'forward' | 'back' | 'left' | 'right'

const keyDirections: Record<string, Direction> = {
  ArrowUp: 'forward', w: 'forward', W: 'forward',
  ArrowDown: 'back', s: 'back', S: 'back',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
}

type SceneState = { status: 'loading'; progress: number } | { status: 'ready' } | { status: 'error'; message: string }

const metres = (value: number) => `${value.toLocaleString('en', { maximumFractionDigits: 1 })} m`

export function JourneyScreen({ journey, onExit }: Props) {
  const { checkpoints, climb, code, language } = journey
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<StaircaseScene | null>(null)
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [sceneState, setSceneState] = useState<SceneState>({ status: 'loading', progress: 0 })
  const [attempt, setAttempt] = useState(0)
  // Saved progress can hold checkpoints from an earlier revision of the same journey; count only this one's.
  const [visited, setVisited] = useState<string[]>(() => {
    const ids = new Set(checkpoints.map((c) => c.id))
    return loadProgress(code).filter((id) => ids.has(id))
  })
  const firstOpen = checkpoints.findIndex((c) => !visited.includes(c.id))
  const [selected, setSelected] = useState(Math.max(0, firstOpen))
  const [sheetOpen, setSheetOpen] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [padCrowded, setPadCrowded] = useState(false)
  useEffect(() => { if (!sheetOpen) setExpanded(false) }, [sheetOpen])

  const done = visited.length >= checkpoints.length
  const nextIndex = checkpoints.findIndex((c, index) => index > selected && !visited.includes(c.id))
  const nextOpen = nextIndex >= 0 ? nextIndex : checkpoints.findIndex((c) => !visited.includes(c.id))
  const checkpoint = checkpoints[selected]
  const isVisited = visited.includes(checkpoint.id)

  // Place the HTML markers over the 3D scene every frame (they stay real, focusable buttons).
  const visitorRef = useRef<HTMLDivElement>(null)
  const placeMarkers = useCallback((points: ScreenPoint[], visitor: ScreenPoint) => {
    const label = visitorRef.current
    if (label) {
      label.style.transform = `translate(${visitor.x}px, ${visitor.y}px) translate(-50%, -100%)`
      label.style.visibility = visitor.visible ? 'visible' : 'hidden'
    }
    points.forEach((point, index) => {
      const marker = markerRefs.current[index]
      if (!marker) return
      marker.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, -100%)`
      marker.style.visibility = point.visible ? 'visible' : 'hidden'
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    let scene: StaircaseScene | null = null
    setSceneState({ status: 'loading', progress: 0 })
    ;(async () => {
      try {
        const { StaircaseScene } = await import('../journey/scene')
        if (cancelled || !canvasRef.current) return
        scene = new StaircaseScene(canvasRef.current, checkpoints, climb, placeMarkers)
        sceneRef.current = scene
        await scene.load((progress) => { if (!cancelled) setSceneState({ status: 'loading', progress }) })
        if (cancelled) return
        setSceneState({ status: 'ready' })
        const start = checkpoints.findIndex((c) => !loadProgress(code).includes(c.id))
        const visitedOnLoad = loadProgress(code)
        // A fresh journey opens on the visitor at the start of the path; a resumed one on the next checkpoint.
        // A fresh journey opens on Bastet at the foot of the stairs; a resumed one on the next checkpoint in the model.
        if (start < 0) scene.overview()
        else if (visitedOnLoad.length === 0 || !scene.inModel(start)) scene.focusStart()
        else {
          scene.placeAtCheckpoint(start)
          scene.focus(start)
        }
      } catch (reason) {
        console.error('[GEM Compass] 3D scene failed to load:', reason)
        if (!cancelled) {
          const noWebGL = reason instanceof Error && /webgl/i.test(reason.message)
          setSceneState({
            status: 'error',
            message: noWebGL
              ? 'This device can’t show the 3D museum. You can still check in at each checkpoint below.'
              : 'Couldn’t load the 3D museum. Check your connection and try again.',
          })
        }
      }
    })()
    return () => {
      cancelled = true
      scene?.dispose()
      sceneRef.current = null
    }
  }, [attempt, checkpoints, climb, code, placeMarkers])

  useEffect(() => saveProgress(code, visited), [code, visited])

  // On phones the card covers the lower part of the scene: keep the focused object above it.
  const zoneRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const zone = zoneRef.current
    if (!zone) return
    const update = () => {
      sceneRef.current?.setBottomInset(window.innerWidth >= 720 ? 0 : zone.offsetHeight)
      const root = zone.parentElement
      if (!root) return
      root.style.setProperty('--sheet-h', `${zone.offsetHeight}px`)
      // The joystick sits above the card on phones; on short screens it would run into the top bar, so hide it there.
      const barBottom = root.querySelector('.journey-bar')?.getBoundingClientRect().bottom ?? 0
      const room = zone.getBoundingClientRect().top - barBottom
      setPadCrowded(window.innerWidth < 720 && room < 128 + 24)
    }
    const observer = new ResizeObserver(update)
    observer.observe(zone)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [sceneState.status])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setSheetOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Choosing a checkpoint takes the avatar straight there; the visitor can walk on from it.
  const select = useCallback((index: number) => {
    setSelected(index)
    setSheetOpen(true)
    sceneRef.current?.placeAtCheckpoint(index)
    sceneRef.current?.focus(index)
  }, [])

  // The joystick and the arrow / WASD keys move the avatar; their inputs add up.
  const held = useRef(new Set<Direction>())
  const stick = useRef<MoveInput>({ forward: 0, right: 0 })
  const applyInput = useCallback(() => {
    const keys = held.current
    sceneRef.current?.setMoveInput({
      forward: stick.current.forward + (keys.has('forward') ? 1 : 0) - (keys.has('back') ? 1 : 0),
      right: stick.current.right + (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0),
    })
  }, [])
  const onStick = useCallback((input: MoveInput) => {
    stick.current = input
    applyInput()
  }, [applyInput])
  const press = useCallback((direction: Direction) => {
    if (held.current.has(direction)) return
    held.current.add(direction)
    setSheetOpen(false) // give the scene the room while walking
    applyInput()
  }, [applyInput])
  const release = useCallback((direction?: Direction) => {
    if (direction) held.current.delete(direction)
    else held.current.clear()
    applyInput()
  }, [applyInput])

  useEffect(() => {
    const typing = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
    const down = (event: KeyboardEvent) => {
      const direction = keyDirections[event.key]
      if (!direction || typing(event.target) || event.metaKey || event.ctrlKey || event.altKey) return
      event.preventDefault()
      press(direction)
    }
    const up = (event: KeyboardEvent) => {
      const direction = keyDirections[event.key]
      if (direction) release(direction)
    }
    const clear = () => release()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [press, release])

  function checkIn() {
    setVisited((current) => (current.includes(checkpoint.id) ? current : [...current, checkpoint.id]))
  }

  function finishOverview() {
    setSheetOpen(false)
    sceneRef.current?.overview()
  }

  const showComplete = done && isVisited

  return (
    <div className={`journey ${sheetOpen && expanded ? 'is-sheet-expanded' : ''} ${padCrowded ? 'is-pad-crowded' : ''}`}>
      <canvas ref={canvasRef} className="journey-canvas" role="img" aria-label={`3D model of ${journey.title}`} />

      <div className="journey-markers">
        <div ref={visitorRef} className="visitor-label" hidden={sceneState.status !== 'ready'}>
          You are here
        </div>
        {checkpoints.map((item, index) => {
          const itemVisited = visited.includes(item.id)
          const state = itemVisited ? 'is-visited' : index === firstOpen ? 'is-current' : ''
          return (
            <button
              key={item.id}
              ref={(element) => { markerRefs.current[index] = element }}
              className={`marker ${state} ${index === selected && sheetOpen ? 'is-selected' : ''}`}
              type="button"
              onClick={() => select(index)}
              aria-label={`Checkpoint ${index + 1}: ${item.name}${itemVisited ? ', checked in' : ''}`}
              aria-pressed={index === selected && sheetOpen}
              hidden={sceneState.status !== 'ready'}
            >
              <span className="marker-dot">{itemVisited ? <Icon name="check" size={18} /> : index + 1}</span>
            </button>
          )
        })}
      </div>

      {sceneState.status === 'ready' && (
        <div className="move-pad">
          <Joystick onMove={onStick} onStart={() => setSheetOpen(false)} />
        </div>
      )}

      <header className="journey-bar">
        <button className="float-button icon-only" type="button" onClick={onExit} aria-label="End journey">
          <Icon name="close" size={22} />
        </button>
        <div className="journey-progress" role="status">
          <span className="journey-progress-label">
            <span className="visually-hidden">{journey.title}: </span>
            {visited.length} of {checkpoints.length} checked in
          </span>
          <span className="progress-track" aria-hidden="true">
            {checkpoints.map((item) => (
              <span key={item.id} className={visited.includes(item.id) ? 'is-done' : ''} />
            ))}
          </span>
        </div>
        <button
          className="float-button icon-only"
          type="button"
          onClick={() => sceneRef.current?.overview()}
          disabled={sceneState.status !== 'ready'}
          aria-label="Show the whole staircase"
          title="Show the whole staircase"
        >
          <Icon name="overview" size={22} />
        </button>
      </header>

      {sceneState.status === 'loading' && (
        <div className="journey-loading" role="status">
          <p className="journey-loading-title">Loading {journey.title}</p>
          <span
            className="load-bar"
            role="progressbar"
            aria-label="Loading the 3D museum"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(sceneState.progress * 100)}
          >
            <span style={{ transform: `scaleX(${sceneState.progress})` }} />
          </span>
          <p className="journey-loading-detail">{Math.round(sceneState.progress * 100)}%</p>
        </div>
      )}

      <section ref={zoneRef} className="sheet-zone" aria-label="Checkpoint">
        {sceneState.status === 'error' && (
          <div className="sheet sheet-notice" role="alert">
            <p>{sceneState.message}</p>
            {!/device/.test(sceneState.message) && (
              <button className="button button-secondary" type="button" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            )}
          </div>
        )}

        {sheetOpen ? (
          <article className={`sheet ${expanded ? 'is-expanded' : ''}`} aria-labelledby="checkpoint-title">
            <SheetGrabber expanded={expanded} onChange={setExpanded} />
            {showComplete ? (
              <>
                <div className="sheet-head">
                  <span className="sheet-badge is-visited" aria-hidden="true"><Icon name="check" size={20} /></span>
                  <div className="sheet-heading">
                    <h1 id="checkpoint-title" className="sheet-title" tabIndex={-1} data-screen-title>Journey complete</h1>
                    <p className="sheet-place">You checked in at all {checkpoints.length} checkpoints.</p>
                  </div>
                </div>
                <div className="sheet-actions">
                  <button className="button button-primary button-block" type="button" onClick={onExit}>Finish</button>
                  <button className="button button-secondary button-block" type="button" onClick={finishOverview}>Look around</button>
                </div>
              </>
            ) : (
              <>
                <nav className="sheet-stepper" aria-label="Checkpoints">
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => select(selected - 1)}
                    disabled={selected === 0}
                    aria-label="Previous checkpoint"
                  >
                    <Icon name="chevron-left" size={20} />
                  </button>
                  <span className="sheet-stepper-label">Checkpoint {selected + 1} of {checkpoints.length}</span>
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => select(selected + 1)}
                    disabled={selected === checkpoints.length - 1}
                    aria-label="Next checkpoint"
                  >
                    <Icon name="chevron-right" size={20} />
                  </button>
                </nav>
                <div className="sheet-head">
                  <span className={`sheet-badge ${isVisited ? 'is-visited' : ''}`} aria-hidden="true">
                    {isVisited ? <Icon name="check" size={20} /> : selected + 1}
                  </span>
                  <div className="sheet-heading">
                    <h1 id="checkpoint-title" className="sheet-title" tabIndex={-1} data-screen-title>
                      <span className="visually-hidden">Checkpoint {selected + 1}: </span>
                      <span lang={language} dir="auto">{checkpoint.name}</span>
                    </h1>
                    <p className="sheet-place" dir="auto"><Icon name="pin" size={16} />{checkpoint.place}</p>
                  </div>
                  <button className="icon-button sheet-close" type="button" onClick={() => setSheetOpen(false)} aria-label="Hide details">
                    <Icon name="close" size={20} />
                  </button>
                </div>

                <div className="sheet-scroll">
                  <dl className="sheet-facts">
                    <div><dt>Period</dt><dd>{checkpoint.era ?? (checkpoint.identified ? 'Not recorded' : 'Not identified yet')}</dd></div>
                    <div><dt>Time here</dt><dd>{checkpoint.minutes ? `${checkpoint.minutes} min` : 'A few minutes'}</dd></div>
                    {checkpoint.heightM !== undefined && <div><dt>Height</dt><dd>{metres(checkpoint.heightM)}</dd></div>}
                  </dl>
                  {checkpoint.reason && (
                    <p className="sheet-look" lang={language} dir="auto"><strong>Why Bastet chose it</strong> {checkpoint.reason}</p>
                  )}
                  {checkpoint.description && <p className="sheet-story" lang={language} dir="auto">{checkpoint.description}</p>}
                  {!checkpoint.position && (
                    <p className="sheet-note">This part of the museum isn’t in the 3D model yet. Find it on your visit, then check in here.</p>
                  )}
                </div>

                <div className="sheet-actions">
                  {!isVisited ? (
                    <button className="button button-primary button-block" type="button" onClick={checkIn}>
                      <Icon name="check" size={20} />
                      Check in
                    </button>
                  ) : (
                    <>
                      <p className="sheet-status" role="status"><Icon name="check" size={18} />Checked in</p>
                      {nextOpen >= 0 && (
                        <button className="button button-primary button-block" type="button" onClick={() => select(nextOpen)}>
                          Next checkpoint
                          <Icon name="arrow-right" size={20} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </article>
        ) : (
          <button className="sheet-peek" type="button" onClick={() => (done ? setSheetOpen(true) : select(firstOpen >= 0 ? firstOpen : selected))}>
            <span className={`sheet-badge small ${done ? 'is-visited' : ''}`} aria-hidden="true">
              {done ? <Icon name="check" size={16} /> : (firstOpen >= 0 ? firstOpen : selected) + 1}
            </span>
            <span className="sheet-peek-text">
              {done ? 'Journey complete' : `Next: ${checkpoints[firstOpen >= 0 ? firstOpen : selected].name}`}
            </span>
            <Icon name="chevron-right" size={20} className="row-chevron" />
          </button>
        )}
      </section>
    </div>
  )
}

/** The bar at the top of the card: tap it, or swipe up or down on it, to show more or less of the card. */
function SheetGrabber({ expanded, onChange }: { expanded: boolean; onChange: (expanded: boolean) => void }) {
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  return (
    <button
      className="sheet-grabber"
      type="button"
      aria-expanded={expanded}
      aria-label={expanded ? 'Show less of the card' : 'Show more of the card'}
      onPointerDown={(event) => { start.current = event.clientY; swiped.current = false }}
      onPointerMove={(event) => {
        if (start.current === null) return
        const dy = event.clientY - start.current
        if (Math.abs(dy) < 24) return
        swiped.current = true
        start.current = null
        onChange(dy < 0)
      }}
      onPointerUp={() => { start.current = null }}
      onPointerCancel={() => { start.current = null }}
      onClick={() => {
        if (swiped.current) { swiped.current = false; return }
        onChange(!expanded)
      }}
    />
  )
}
