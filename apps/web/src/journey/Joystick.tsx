// Virtual joystick: drag the knob from the centre. The direction picks where to walk,
// the distance from the centre sets the speed. Values are -1..1, forward is up on screen.
import { useRef, useState } from 'react'
import type { MoveInput } from './avatar'

const DEAD_ZONE = 0.12

type Props = {
  onMove: (input: MoveInput) => void
  onStart?: () => void
}

export function Joystick({ onMove, onStart }: Props) {
  const baseRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<number | null>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const update = (clientX: number, clientY: number) => {
    const base = baseRef.current
    if (!base) return
    const rect = base.getBoundingClientRect()
    const reach = rect.width / 2 - 26 // how far the knob centre may travel
    let dx = clientX - (rect.left + rect.width / 2)
    let dy = clientY - (rect.top + rect.height / 2)
    const length = Math.hypot(dx, dy)
    if (length > reach) {
      dx *= reach / length
      dy *= reach / length
    }
    setKnob({ x: dx, y: dy })
    const amount = Math.min(1, length / reach)
    if (amount < DEAD_ZONE) {
      onMove({ forward: 0, right: 0 })
      return
    }
    // Ease the speed in after the dead zone, so small pushes give a slow, precise walk.
    const scale = ((amount - DEAD_ZONE) / (1 - DEAD_ZONE)) / Math.max(amount, 1e-6)
    onMove({ forward: (-dy / reach) * scale, right: (dx / reach) * scale })
  }

  const end = () => {
    pointer.current = null
    setKnob({ x: 0, y: 0 })
    onMove({ forward: 0, right: 0 })
  }

  const active = pointer.current !== null

  return (
    <div
      ref={baseRef}
      className={`joystick ${active ? 'is-active' : ''}`}
      role="application"
      aria-label="Joystick. Drag to walk your avatar; push further to walk faster. Arrow keys or W A S D also work."
      onPointerDown={(event) => {
        if (pointer.current !== null) return
        event.preventDefault()
        pointer.current = event.pointerId
        event.currentTarget.setPointerCapture(event.pointerId)
        onStart?.()
        update(event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        if (event.pointerId === pointer.current) update(event.clientX, event.clientY)
      }}
      onPointerUp={(event) => {
        if (event.pointerId === pointer.current) end()
      }}
      onPointerCancel={(event) => {
        if (event.pointerId === pointer.current) end()
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId === pointer.current) end()
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className="joystick-tick joystick-tick-up" aria-hidden="true" />
      <span className="joystick-tick joystick-tick-right" aria-hidden="true" />
      <span className="joystick-tick joystick-tick-down" aria-hidden="true" />
      <span className="joystick-tick joystick-tick-left" aria-hidden="true" />
      <span className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} aria-hidden="true" />
    </div>
  )
}
