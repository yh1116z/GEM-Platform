// A planned journey from GEM Backend, turned into the checkpoints of the 3D journey.
// Positions are in the 3D scan's frame (gem-great-hall-demo-v1: metres, +Y up), which is also the
// frame of the Grand Staircase model, so backend positions are used directly.
import { getArtifacts, getJourneyByCode, type ArtifactDetails, type JourneyDocument, type JourneyPoint, type ModelPosition } from '../journeyApi'
import { visitorPath } from './walkway'

type Vec3 = [number, number, number]

export type Checkpoint = {
  /** The backend artifact id. */
  id: string
  name: string
  /** Where it is, from the journey's own hierarchy: "Grand Staircase · Lower flight, right side". */
  place: string
  /** Viewing time the planner gave it, in minutes. */
  minutes?: number
  /** Why Bastet put it on this journey, in the journey's language. */
  reason?: string
  description?: string
  era?: string
  heightM?: number
  identified: boolean
  /** Where it stands in the 3D model; null when it is outside the scanned part of the museum. */
  position: Vec3 | null
  topY: number
  /** The route's stop beside it: the camera frames the object from this side. */
  standAt: Vec3 | null
}

export type LoadedJourney = {
  code: string
  title: string
  language: string
  revision: number
  checkpoints: Checkpoint[]
  /** Floor arrows: from the foot of the stairs up to the highest scanned point the journey's route reaches. */
  climb: Vec3[]
}

const vec = (point: ModelPosition): Vec3 => [point.x, point.y, point.z]

type Leaf = { point: JourneyPoint; path: string[] }

function leaves(points: JourneyPoint[], path: string[] = []): Leaf[] {
  const sorted = [...points].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
  return sorted.flatMap((point) =>
    point.children?.length ? leaves(point.children, [...path, point.name]) : point.type === 'artifact' ? [{ point, path }] : [],
  )
}

// The scan's walking route is gem_gs_r000…r060, one node every 2 m of climb; the foot of the stairs is r020.
const scanNode = /^gem_gs_r(\d{3})$/
// visitorPath is r016…r055 moved to the middle of the open lane, so the arrows stay clear of the statues.
const LANE_FIRST = 16

/** The climb the journey's route makes through the scan, as floor-arrow points from the foot of the stairs. */
function climbFor(document: JourneyDocument): Vec3[] {
  const scanned = new Map<number, Vec3>()
  for (const segment of document.navigation?.route_segments ?? []) {
    segment.path_node_ids.forEach((id, index) => {
      const match = scanNode.exec(id)
      const position = segment.path_model_positions?.[index]
      if (match && position) scanned.set(Number(match[1]), vec(position))
    })
  }
  if (scanned.size === 0) return []
  const top = Math.max(...scanned.keys())
  const lane = visitorPath.slice(0, Math.max(0, top - LANE_FIRST + 1)).map((point) => [...point] as Vec3)
  // Above the lane (the upper landing), use the route's own points.
  for (let index = LANE_FIRST + visitorPath.length; index <= top; index++) {
    const point = scanned.get(index)
    if (point) lane.push(point)
  }
  return lane.length >= 2 ? lane : []
}

/**
 * The journey's artifacts in visiting order. Only exhibits with a position in the 3D scan get a marker;
 * a route that merely passes through the scan on the way somewhere else doesn't place its exhibit there.
 */
export function buildJourney(document: JourneyDocument, details: ArtifactDetails[]): LoadedJourney {
  const byId = new Map(details.map((item) => [item.id, item]))
  const language = document.language || 'en'
  const segments = document.navigation?.route_segments ?? []

  const checkpoints = leaves(document.journey_points).map(({ point, path }): Checkpoint => {
    const id = point.artifact_id ?? point.id
    const info = byId.get(id)
    const segment = point.navigation ? segments[point.navigation.route_segment_index] : undefined
    // The route's last node is where the visitor stands to see it, when that node is in the scan.
    const arrival = segment?.path_model_positions?.at(-1)
    const position = point.model_position ? vec(point.model_position) : null
    const standAt = position && arrival ? vec(arrival) : null
    const height = info?.dimensions?.height_m
    const topY = info?.dimensions?.top_height_m ?? (position ? position[1] + (height ?? 1.8) : 0)

    // "Scanned object 06 (lower flight, left side)": the place is shown under the name, so it isn't repeated.
    const where = /^(.*\S)\s*\(([^)]+)\)$/.exec(point.name)
    const name = where && path.some((part) => part.toLowerCase() === where[2].toLowerCase()) ? where[1] : point.name

    return {
      id,
      name,
      // The top area and the nearest one: "Grand Staircase · Lower flight, right side".
      place: path.length > 1 ? `${path[0]} · ${path[path.length - 1]}` : path[0] ?? '',
      minutes: point.estimated_duration_minutes,
      reason: point.visit_reason,
      description: info?.description_translations?.[language] ?? info?.description ?? undefined,
      era: info?.era ?? undefined,
      heightM: height,
      identified: info?.is_identified ?? true,
      position,
      topY,
      standAt,
    }
  })

  return {
    code: document.journey_code ?? '',
    title: document.title,
    language,
    revision: document.journey_revision,
    checkpoints,
    climb: climbFor(document),
  }
}

/** Opens the journey a code belongs to, with each exhibit's museum facts. */
export async function loadJourney(code: string, signal?: AbortSignal): Promise<LoadedJourney> {
  const document = await getJourneyByCode(code, signal)
  const ids = leaves(document.journey_points).map(({ point }) => point.artifact_id ?? point.id)
  // The facts are extras: without them the journey still opens with its names, places and reasons.
  const details = await getArtifacts(ids, signal).catch((reason: unknown) => {
    console.warn('[GEM Compass] Exhibit details not loaded:', reason)
    return []
  })
  return buildJourney(document, details)
}

// Journey codes are 6 digits, issued by GEM Backend (get-journey rejects anything else).
export const CODE_LENGTH = 6

export function normalizeCode(raw: string) {
  return raw.replace(/\D/g, '').slice(0, CODE_LENGTH)
}

export function isValidCode(code: string) {
  return code.length === CODE_LENGTH
}

const progressKey = (code: string) => `gem-journey-progress:${code}`

export function loadProgress(code: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey(code)) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function saveProgress(code: string, visited: string[]) {
  try {
    localStorage.setItem(progressKey(code), JSON.stringify(visited))
  } catch {
    // Private mode: progress lasts for this visit only.
  }
}
