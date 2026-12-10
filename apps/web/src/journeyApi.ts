export type Pace = 'relaxed' | 'moderate' | 'fast'

export type JourneyRequest = {
  schema_version: '1.0'
  visitor_id: string
  visitor: {
    visitor_id: string
    age?: number
    preferred_language: string
  }
  survey_responses: Record<string, unknown>
  preferences: {
    interests: string[]
    preferred_experience: string[]
    preferred_pace: Pace
    available_time_minutes: number
    accessibility_preferences: string[]
  }
  activity_history: {
    visited_artifacts: string[]
    skipped_artifacts: string[]
    interactions: { artifact_id: string; activity: string; timestamp: string }[]
    completed_activities: unknown[]
  }
  starting_position: { navigation_node_id: string }
  context: { sector_id: string }
}

/** A point in the 3D scan's frame (gem-great-hall-demo-v1): metres, y up, y = 0 at the foot of the staircase. */
export type ModelPosition = { x: number; y: number; z: number; frame?: string }

export type JourneyPoint = {
  id: string
  name: string
  type: string
  sequence: number
  estimated_duration_minutes?: number
  visit_reason?: string
  artifact_id?: string
  navigation_target_id?: string
  is_revisit?: boolean
  /** Where the object stands in the 3D model, or null when it is outside the scanned area. */
  model_position?: ModelPosition | null
  navigation?: { route_segment_index: number; walking_distance_m: number; walking_time_minutes: number }
  children: JourneyPoint[]
}

export type JourneyDocument = {
  schema_version: string
  journey_id: string
  /** The 6-character code that opens this journey on any device. */
  journey_code?: string
  journey_revision: number
  visitor_id: string
  sector_id: string
  title: string
  total_duration_minutes: number
  language: string
  generated_at: string
  planning: {
    strategy: 'personalized' | 'rule_based_fallback'
    reasoning_summary: string
    model?: string
    planner_version?: string
    llm_attempts?: number
    fallback_reason?: string | null
    adjustments?: string[]
    text_language?: string
    time_budget_minutes: number
    total_visit_minutes: number
    total_walking_minutes: number
    artifact_count: number
    demo_data: boolean
  }
  journey_points: JourneyPoint[]
  navigation: {
    starting_node_id: string
    ordered_destinations: string[]
    route_segments: {
      index: number
      from_node_id: string
      to_node_id: string
      destination_artifact_id: string
      path_node_ids: string[]
      distance_m: number
      walking_time_minutes: number
      step_free: boolean
      edge_kinds: string[]
      /** One point per path node, or null for nodes outside the 3D model. */
      path_model_positions?: (ModelPosition | null)[]
    }[]
    total_distance_m: number
    total_walking_minutes: number
    walking_speed_mps: number
    algorithm: string
    constraints: { step_free_only: boolean }
    validated: boolean
  }
}

type ApiErrorBody = { error?: string; message?: string; details?: string[] }

/** A failed GEM Backend call. `status` is 0 when the request never got a response. */
export class BackendError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

const fallbackUrl = 'https://dtegvzgqjtyujzofkpse.supabase.co'
const baseUrl = (import.meta.env.VITE_SUPABASE_URL || fallbackUrl).replace(/\/$/, '')
const publicKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim()

function looksLikeServiceRoleKey(value: string): boolean {
  if (value.startsWith('sb_secret_')) return true
  const payload = value.split('.')[1]
  if (!payload) return false
  try {
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return (JSON.parse(decoded) as { role?: string }).role === 'service_role'
  } catch {
    return false
  }
}

export function isBackendConfigured(): boolean {
  return Boolean(publicKey && !looksLikeServiceRoleKey(publicKey))
}

export function backendSetupMessage(): string {
  if (publicKey && looksLikeServiceRoleKey(publicKey)) {
    return 'This key has server privileges and must not be used in the browser. Replace it with a Supabase publishable or anon client key.'
  }
  return 'Add a non-empty Supabase publishable key to GEM-Platform/.env.local as VITE_SUPABASE_PUBLISHABLE_KEY, then restart the dev server. Never use a service-role or NVIDIA key in this app.'
}

/** Calls a GEM Backend Edge Function with the app's publishable key. */
export function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  return send<T>(`${baseUrl}/functions/v1/${path}`, init)
}

async function send<T>(url: string, init: RequestInit): Promise<T> {
  if (!isBackendConfigured()) throw new BackendError(backendSetupMessage(), 0, 'not_configured')

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        apikey: publicKey,
        Authorization: `Bearer ${publicKey}`,
        'Content-Type': 'application/json',
        ...init.headers,
      },
      signal: init.signal ?? AbortSignal.timeout(120_000),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new BackendError('Journey generation took too long. Please try again.', 0, 'timeout')
    }
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new BackendError('Could not reach GEM Backend. Check your connection and try again.', 0, 'network')
  }

  const body = await response.json().catch(() => ({})) as T & ApiErrorBody
  if (!response.ok) {
    const detail = body.details?.join(' ') ?? body.message ?? body.error ?? `Request failed (${response.status}).`
    throw new BackendError(detail, response.status, body.error)
  }
  return body
}

export function getVisitorId(): string {
  const key = 'gem-visitor-id'
  const stored = localStorage.getItem(key)
  if (stored) return stored
  const visitorId = `visitor_${crypto.randomUUID()}`
  localStorage.setItem(key, visitorId)
  return visitorId
}

/** The journey a code opens: always its latest revision. Unknown codes throw a BackendError with status 404. */
export function getJourneyByCode(code: string, signal?: AbortSignal): Promise<JourneyDocument> {
  return request(`get-journey?code=${encodeURIComponent(code)}`, { signal: signal ?? AbortSignal.timeout(20_000) })
}

/** Museum facts about an exhibit, from GEM Backend's public catalogue. */
export type ArtifactDetails = {
  id: string
  name: string
  name_translations: Record<string, string>
  description: string | null
  description_translations: Record<string, string>
  era: string | null
  tags: string[]
  dimensions: { height_m?: number; top_height_m?: number; footprint_diag_m?: number } | null
  is_identified: boolean
  visual_note: string | null
  placement_note: string | null
}

const artifactFields = 'id,name,name_translations,description,description_translations,era,tags,dimensions,is_identified,visual_note,placement_note'

/** Reads exhibits from the public, read-only museum tables. */
export async function getArtifacts(ids: string[], signal?: AbortSignal): Promise<ArtifactDetails[]> {
  if (ids.length === 0) return []
  const list = ids.map((id) => `"${id.replace(/"/g, '')}"`).join(',')
  const query = `select=${artifactFields}&id=in.(${encodeURIComponent(list)})`
  return send(`${baseUrl}/rest/v1/artifacts?${query}`, { signal: signal ?? AbortSignal.timeout(20_000) })
}

export async function getLatestJourney(visitorId: string): Promise<JourneyDocument | null> {
  try {
    return await request(`get-journey?visitor_id=${encodeURIComponent(visitorId)}`)
  } catch (error) {
    if (error instanceof Error && error.message.includes('No journey matches')) return null
    throw error
  }
}

export function createJourney(input: JourneyRequest, signal?: AbortSignal): Promise<JourneyDocument> {
  const timeout = AbortSignal.timeout(120_000)
  return request('plan-journey', {
    method: 'POST',
    body: JSON.stringify(input),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
}
