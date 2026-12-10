// Checkpoints for the Grand Staircase 3D journey.
// Positions and heights come from the LiDAR scan (gem_polished_coordinates.json, frame
// gem-great-hall-demo-v1, metres, +Y up). The scan does not identify the objects, so the
// names, dates, materials and stories below are SAMPLE DATA for the demo.

export type Checkpoint = {
  id: string
  scanId: string
  name: string
  period: string
  date: string
  material: string
  heightM: number
  place: string
  story: string
  lookFor: string
  position: [number, number, number]
  topY: number
  /** Nearest point on the scanned walkway: the camera frames the object from this side. */
  standAt: [number, number, number]
}

export const checkpoints: Checkpoint[] = [
  {
    id: 'seated-king',
    scanId: 'exhibit_09',
    name: 'Seated king in black granite',
    period: 'New Kingdom, 18th Dynasty',
    date: 'c. 1390 BC',
    material: 'Black granite',
    heightM: 2.4,
    place: 'Lower flight, right side',
    story: 'The king sits on a block throne with his hands flat on his knees, the pose of calm, eternal rule. Black granite was chosen because it recalls the fertile black soil of the Nile.',
    lookFor: 'The two plants tied together on the side of the throne: the union of Upper and Lower Egypt.',
    position: [-9.2, 3.6, -22.5],
    topY: 6.02,
    standAt: [-0.2, 3.6, -22.5],
  },
  {
    id: 'standing-queen',
    scanId: 'exhibit_14',
    name: 'Standing statue of a queen',
    period: 'Middle Kingdom, 12th Dynasty',
    date: 'c. 1870 BC',
    material: 'Limestone',
    heightM: 3.1,
    place: 'Lower flight',
    story: 'She stands with her left foot forward, ready to step into eternity. Traces of paint show the dress was once white and the wig a deep blue-black.',
    lookFor: 'The thin straps of her dress, carved only a few millimetres deep.',
    position: [-17.5, 5.2, -12.8],
    topY: 8.32,
    standAt: [-8.5, 5.2, -12.8],
  },
  {
    id: 'royal-head',
    scanId: 'exhibit_17',
    name: 'Head of a king',
    period: 'New Kingdom, 19th Dynasty',
    date: 'c. 1270 BC',
    material: 'Quartzite',
    heightM: 2.6,
    place: 'Lower flight, right side',
    story: 'All that survives of a colossal statue that once stood more than eight metres tall. The calm smile and almond eyes were meant to be seen from far below.',
    lookFor: 'The cobra rising from the front of the crown.',
    position: [-20.3, 5.9, -17.2],
    topY: 8.53,
    standAt: [-11.3, 5.9, -17.2],
  },
  {
    id: 'temple-gateway',
    scanId: 'exhibit_38',
    name: 'Inscribed temple gateway',
    period: 'New Kingdom, 19th Dynasty',
    date: 'c. 1250 BC',
    material: 'Red granite',
    heightM: 3.8,
    place: 'Middle landing',
    story: 'Priests walked through this gateway into the inner rooms of a temple. The columns of hieroglyphs on each side repeat the king’s names and titles, so his name was spoken by everyone who passed.',
    lookFor: 'The royal names inside oval cartouches on both door jambs.',
    position: [-44.7, 7.4, 17.8],
    topY: 11.2,
    standAt: [-35.7, 7.4, 17.8],
  },
  {
    id: 'sphinx',
    scanId: 'exhibit_56',
    name: 'Sphinx of a king',
    period: 'Middle Kingdom, 12th Dynasty',
    date: 'c. 1850 BC',
    material: 'Granite',
    heightM: 2.5,
    place: 'Upper flight',
    story: 'A lion’s body with the king’s face: strength and wisdom in one guardian. Pairs of sphinxes lined the roads leading to temples.',
    lookFor: 'The lion’s mane framing the royal headcloth.',
    position: [-71.4, 13.2, 23.7],
    topY: 15.67,
    standAt: [-62.4, 13.2, 19.7],
  },
  {
    id: 'shrine',
    scanId: 'exhibit_57',
    name: 'Granite shrine',
    period: 'Late Period, 30th Dynasty',
    date: 'c. 370 BC',
    material: 'Granite',
    heightM: 2.1,
    place: 'Top landing',
    story: 'This shrine held the statue of a god in the darkest, holiest room of a temple. Only the king and high priests could open its doors. From here you can see the pyramids through the window.',
    lookFor: 'The groove at the front where wooden doors once closed.',
    position: [-72.3, 13.3, 30.0],
    topY: 15.36,
    standAt: [-63.3, 13.3, 26.0],
  },
]

// Journey codes are 6 letters and numbers. The demo resolves every well-formed code to the
// Grand Staircase journey; a backend lookup would replace resolveJourneyCode.
export const CODE_LENGTH = 6

export function normalizeCode(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH)
}

export function isValidCode(code: string) {
  return code.length === CODE_LENGTH
}

export type JourneyByCode = { code: string; title: string; checkpoints: Checkpoint[] }

// Letters and digits that can't be mistaken for each other (no 0/O, 1/I/L).
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const codesKey = 'gem-journey-codes'

/** The journey code for a planned journey: always the same code for the same journey. */
export function journeyCodeFor(journeyId: string): string {
  // FNV-1a over the journey id, written as six base-31 digits (31^6 is about 887 million codes).
  let hash = 0x811c9dc5
  for (let index = 0; index < journeyId.length; index++) {
    hash ^= journeyId.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  let rest = hash % CODE_ALPHABET.length ** CODE_LENGTH
  let code = ''
  for (let index = 0; index < CODE_LENGTH; index++) {
    code = CODE_ALPHABET[rest % CODE_ALPHABET.length] + code
    rest = Math.floor(rest / CODE_ALPHABET.length)
  }
  return code
}

type SavedCode = { journeyId: string; title: string }

function savedCodes(): Record<string, SavedCode> {
  try {
    const saved = JSON.parse(localStorage.getItem(codesKey) ?? '{}')
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

/** Remember which planned journey a code opens on this device, and return the code. */
export function rememberJourneyCode(journey: { journey_id: string; title: string }): string {
  const code = journeyCodeFor(journey.journey_id)
  try {
    localStorage.setItem(codesKey, JSON.stringify({ ...savedCodes(), [code]: { journeyId: journey.journey_id, title: journey.title } }))
  } catch {
    // Private mode: the code still opens the Grand Staircase journey.
  }
  return code
}

/** A planned journey's code opens it under its own title; any other code opens the Grand Staircase journey. */
export function resolveJourneyCode(code: string): JourneyByCode {
  const saved = savedCodes()[code]
  return { code, title: saved?.title || 'The Grand Staircase', checkpoints }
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
  localStorage.setItem(progressKey(code), JSON.stringify(visited))
}
