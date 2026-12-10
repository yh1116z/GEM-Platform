import logo from '../../../assets/brand/gem-logo.png'
import pyramidsView from '../../../assets/museum/visit/pyramids-view.jpg'
import staircaseKings from '../../../assets/museum/visit/grand-staircase-kings.jpg'
import stela from '../../../assets/museum/visit/stela.jpg'
import royalPair from '../../../assets/museum/visit/royal-pair.jpg'
import atrium from '../../../assets/museum/visit/atrium-architecture.jpg'
import staircaseNight from '../../../assets/museum/web/gem-staircase.jpg'
import tutankhamunMask from '../../../assets/museum/web/tutankhamun-mask.jpg'
import ramses from '../../../assets/museum/web/ramses-ii.jpg'
import type { Answers } from './planner'

export const brand = { logo }

export const startPhoto = {
  src: staircaseKings,
  alt: 'Statues of kings lining the Grand Staircase.',
}

export const heroPhoto = {
  src: pyramidsView,
  alt: 'Visitors silhouetted against the GEM’s tall windows, with the Giza pyramids beyond.',
}

export type ReadyRoute = {
  id: string
  title: string
  minutes: number
  image: string
  answers: Partial<Answers>
}

// Starting points carried over from the iOS prototype. Their interest keys are
// passed to GEM Backend unchanged.
export const readyRoutes: ReadyRoute[] = [
  {
    id: 'highlights',
    title: 'The Highlights',
    minutes: 45,
    image: staircaseKings,
    answers: { interests: ['highlights', 'kings', 'monuments'], time: 45 },
  },
  {
    id: 'time',
    title: 'Journey Through Time',
    minutes: 60,
    image: stela,
    answers: { interests: ['history', 'daily_life', 'beliefs'], time: 60 },
  },
  {
    id: 'pharaohs-legacy',
    title: 'The Pharaoh’s Legacy',
    minutes: 50,
    image: royalPair,
    answers: { interests: ['kings', 'tutankhamun', 'gold'], time: 50 },
  },
  {
    id: 'architecture',
    title: 'Architecture & Wonder',
    minutes: 35,
    image: atrium,
    answers: { interests: ['architecture', 'monuments'], experiences: ['architecture'], time: 35 },
  },
]

export type Highlight = { id: string; title: string; place: string; image: string; alt: string; interests: string[] }

export const highlights: Highlight[] = [
  {
    id: 'tutankhamun',
    title: 'Tutankhamun’s mask',
    place: 'Tutankhamun Galleries',
    image: tutankhamunMask,
    alt: 'The gold funerary mask of Tutankhamun.',
    interests: ['tutankhamun', 'gold'],
  },
  {
    id: 'ramses',
    title: 'Ramesses II',
    place: 'Grand Hall',
    image: ramses,
    alt: 'The colossal standing statue of Ramesses II.',
    interests: ['kings'],
  },
  {
    id: 'grand-staircase',
    title: 'The Grand Staircase',
    place: 'Grand Hall',
    image: staircaseNight,
    alt: 'The Grand Staircase lined with statues, at night.',
    interests: ['architecture', 'kings'],
  },
]

// Visible credit for the Wikimedia photos in the shelf (see assets/ATTRIBUTIONS.md).
export const photoCredits = [
  { author: 'Sara Nabih', href: 'https://commons.wikimedia.org/wiki/File:Tutankhamun%27s_death_mask.jpg' },
  { author: 'Slyronit', href: 'https://commons.wikimedia.org/wiki/File:Statue_of_Ramesses_II_at_the_Grand_Egyptian_Museum.jpg' },
  { author: 'Matthäus Wander', href: 'https://commons.wikimedia.org/wiki/File:GEM_staircase_at_night_with_visitors_2025.jpg' },
]
