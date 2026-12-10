import type { IconName } from './Icon'
import type { JourneyRequest, Pace } from './journeyApi'

export type Answers = {
  interests: string[]
  experiences: string[]
  pace: Pace
  time: number
  language: string
  stepFree: boolean
}

export type Option = { value: string; label: string; icon: IconName; detail?: string }

export const interestOptions: Option[] = [
  { value: 'tutankhamun', label: 'Tutankhamun', icon: 'mask' },
  { value: 'kings', label: 'Pharaohs', icon: 'crown' },
  { value: 'gold', label: 'Gold & treasures', icon: 'gem' },
  { value: 'afterlife', label: 'The afterlife', icon: 'ankh' },
  { value: 'daily_life', label: 'Everyday life', icon: 'home' },
  { value: 'boats', label: 'Boats', icon: 'boat' },
  { value: 'architecture', label: 'Architecture', icon: 'columns' },
]

export const experienceOptions: Option[] = [
  { value: 'storytelling', label: 'Stories', detail: 'The people behind the objects', icon: 'book' },
  { value: 'highlights', label: 'Highlights', detail: 'The must-see masterpieces', icon: 'star' },
  { value: 'architecture', label: 'The building', detail: 'Halls, light, and the staircase', icon: 'stairs' },
  { value: 'conservation', label: 'Craft', detail: 'Materials and how they were made', icon: 'chisel' },
]

export const timeOptions = [
  { minutes: 30, label: '30 minutes' },
  { minutes: 45, label: '45 minutes' },
  { minutes: 60, label: '1 hour' },
  { minutes: 90, label: '1½ hours' },
  { minutes: 120, label: '2 hours' },
]

export const paceOptions: { value: Pace; label: string }[] = [
  { value: 'relaxed', label: 'Relaxed' },
  { value: 'moderate', label: 'Steady' },
  { value: 'fast', label: 'Quick' },
]

export const languageOptions = [
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'ar', label: 'العربية', lang: 'ar' },
  { value: 'fr', label: 'Français', lang: 'fr' },
]

export const defaultAnswers: Answers = {
  interests: [],
  experiences: ['storytelling'],
  pace: 'moderate',
  time: 60,
  language: 'en',
  stepFree: false,
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`
}

export function buildRequest(visitorId: string, answers: Answers): JourneyRequest {
  return {
    schema_version: '1.0',
    visitor_id: visitorId,
    visitor: { visitor_id: visitorId, preferred_language: answers.language },
    survey_responses: {
      interests: answers.interests,
      preferred_experience: answers.experiences,
      preferred_pace: answers.pace,
      available_time_minutes: answers.time,
      step_free_access: answers.stepFree,
      preferred_language: answers.language,
    },
    preferences: {
      interests: answers.interests,
      preferred_experience: answers.experiences,
      preferred_pace: answers.pace,
      available_time_minutes: answers.time,
      accessibility_preferences: answers.stepFree ? ['step_free'] : [],
    },
    activity_history: {
      visited_artifacts: [],
      skipped_artifacts: [],
      interactions: [],
      completed_activities: [],
    },
    starting_position: { navigation_node_id: 'gem_ticketing' },
    context: { sector_id: 'gem_main' },
  }
}
