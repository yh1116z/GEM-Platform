import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from '../Icon'
import { loadProgress, saveProgress, type JourneyByCode } from '../journey/checkpoints'
import type { ScreenPoint, StaircaseScene } from '../journey/scene'

type Props = {
  journey: JourneyByCode
  onExit: () => void
}

type Direction = 'forward' | 'back' | 'left' | 'right'

const moveButtons: { direction: Direction; icon: IconName; label: string }[] = [
  { direction: 'forward', icon: 'chevron-up', label: 'Move forward' },
  { direction: 'left', icon: 'chevron-left', label: 'Move left' },
  { direction: 'right', icon: 'chevron-right', label: 'Move right' },
  { direction: 'back', icon: 'chevron-down', label: 'Move back' },
]

const keyDirections: Record<string, Direction> = {
  ArrowUp: 'forward', w: 'forward', W: 'forward',
  ArrowDown: 'back', s: 'back', S: 'back',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
}

type SceneState = { status: 'loading'; progress: number } | { status: 'ready' } | { status: 'error'; message: string }

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

export function JourneyScreen({ journey, onExit }: Props) {
  const { checkpoints, code } = journey
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<StaircaseScene | null>(null)
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [sceneState, setSceneState] = useState<SceneState>({ status: 'loading', progress: 0 })
  const [attempt, setAttempt] = useState(0)
  const [visited, setVisited] = useState<string[]>(() => loadProgress(code))
  const firstOpen = checkpoints.findIndex((c) => !visited.includes(c.id))
  const [selected, setSelected] = useState(Math.max(0, firstOpen))
  const [sheetOpen, setSheetOpen] = useState(true)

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
        scene = new StaircaseScene(canvasRef.current, checkpoints, placeMarkers)
        sceneRef.current = scene
        await scene.load((progress) => { if (!cancelled) setSceneState({ status: 'loading', progress }) })
        if (cancelled) return
        setSceneState({ status: 'ready' })
        const start = checkpoints.findIndex((c) => !loadProgress(code).includes(c.id))
        const visitedOnLoad = loadProgress(code)
        // A fresh journey opens on the visitor at the start of the path; a resumed one on the next checkpoint.
        if (visitedOnLoad.length === 0) scene.focusStart()
        else if (start >= 0) {
          scene.placeAtCheckpoint(start)
          scene.focus(start)
        }
        else scene.overview()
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
  }, [attempt, checkpoints, code, placeMarkers])

  useEffect(() => saveProgress(code, visited), [code, visited])

  // On phones the card covers the lower part of the scene: keep the focused object above it.
  const zoneRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const zone = zoneRef.current
    if (!zone) return
    const update = () => {
      sceneRef.current?.setBottomInset(window.innerWidth >= 720 ? 0 : zone.offsetHeight)
      zone.parentElement?.style.setProperty('--sheet-h', `${zone.offsetHeight}px`)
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

  // Arrow buttons and keys move the avatar while held.
  const held = useRef(new Set<Direction>())
  const [pressed, setPressed] = useState<Direction[]>([])
  const applyInput = useCallback(() => {
    const keys = held.current
    sceneRef.current?.setMoveInput({
      forward: (keys.has('forward') ? 1 : 0) - (keys.has('back') ? 1 : 0),
      right: (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0),
    })
    setPressed([...keys])
  }, [])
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
    <div className="journey">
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
        <div className="move-pad" role="group" aria-label="Move your avatar. Hold an arrow, or use the arrow keys.">
          {moveButtons.map(({ direction, icon, label }) => (
            <button
              key={direction}
              className={`move-button move-${direction} ${pressed.includes(direction) ? 'is-pressed' : ''}`}
              type="button"
              aria-label={label}
              onPointerDown={(event) => {
                event.preventDefault()
                event.currentTarget.setPointerCapture(event.pointerId)
                press(direction)
              }}
              onPointerUp={() => release(direction)}
              onPointerCancel={() => release(direction)}
              onLostPointerCapture={() => release(direction)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  press(direction)
                }
              }}
              onKeyUp={(event) => {
                if (event.key === 'Enter' || event.key === ' ') release(direction)
              }}
              onContextMenu={(event) => event.preventDefault()}
            >
              <Icon name={icon} size={24} />
            </button>
          ))}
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
          <article className="sheet" aria-labelledby="checkpoint-title">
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
                <div className="sheet-head">
                  <span className={`sheet-badge ${isVisited ? 'is-visited' : ''}`} aria-hidden="true">
                    {isVisited ? <Icon name="check" size={20} /> : selected + 1}
                  </span>
                  <div className="sheet-heading">
                    <h1 id="checkpoint-title" className="sheet-title" tabIndex={-1} data-screen-title>
                      <span className="visually-hidden">Checkpoint {selected + 1}: </span>
                      {checkpoint.name}
                    </h1>
                    <p className="sheet-place"><Icon name="pin" size={16} />{checkpoint.place}</p>
                  </div>
                  <button className="icon-button sheet-close" type="button" onClick={() => setSheetOpen(false)} aria-label="Hide details">
                    <Icon name="close" size={20} />
                  </button>
                </div>

                <div className="sheet-scroll">
                  <dl className="sheet-facts">
                    <div><dt>Date</dt><dd>{checkpoint.date}</dd></div>
                    <div><dt>Material</dt><dd>{checkpoint.material}</dd></div>
                    <div><dt>Height with base</dt><dd>{checkpoint.heightM.toLocaleString('en', { maximumFractionDigits: 1 })} m</dd></div>
                    <div><dt>Period</dt><dd>{checkpoint.period}</dd></div>
                  </dl>
                  <p className="sheet-story">{checkpoint.story}</p>
                  <p className="sheet-look"><strong>Look for</strong> {lowerFirst(checkpoint.lookFor)}</p>
                  <p className="sheet-note">Sample details for this demo.</p>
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
