import type { ReadyRoute } from './content'
import type { JourneyRequest } from './journeyApi'

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`
}

/** A ready route asks no questions: its interests and length go to the planner as they are. */
export function readyRouteRequest(visitorId: string, route: ReadyRoute): JourneyRequest {
  const experiences = route.experiences ?? ['storytelling']
  return {
    schema_version: '1.0',
    visitor_id: visitorId,
    visitor: { visitor_id: visitorId, preferred_language: 'en' },
    survey_responses: { ready_route: route.id },
    preferences: {
      interests: route.interests,
      preferred_experience: experiences,
      preferred_pace: 'moderate',
      available_time_minutes: route.minutes,
      accessibility_preferences: [],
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
