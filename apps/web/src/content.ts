import logo from '../../../assets/brand/gem-logo.png'
import pyramidsView from '../../../assets/museum/visit/pyramids-view.jpg'
import galleryBust from '../../../assets/museum/visit/gallery-pharaoh-bust.jpg'
import staircaseKings from '../../../assets/museum/visit/grand-staircase-kings.jpg'
import stela from '../../../assets/museum/visit/stela.jpg'
import royalPair from '../../../assets/museum/visit/royal-pair.jpg'
import atrium from '../../../assets/museum/visit/atrium-architecture.jpg'
import staircaseNight from '../../../assets/museum/web/gem-staircase.jpg'
import tutankhamunMask from '../../../assets/museum/web/tutankhamun-mask.jpg'
import ramses from '../../../assets/museum/web/ramses-ii.jpg'

export const brand = { logo }

export const startPhoto = {
  src: galleryBust,
  alt: 'A pharaoh’s bust in a softly lit GEM gallery, under a glowing orange light box.',
  width: 1030,
  height: 1600,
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
  interests: string[]
  experiences?: string[]
}

// Starting points carried over from the iOS prototype. Their interest keys and length are
// passed to GEM Backend unchanged, without the survey.
export const readyRoutes: ReadyRoute[] = [
  {
    id: 'highlights',
    title: 'The Highlights',
    minutes: 45,
    image: staircaseKings,
    interests: ['highlights', 'kings', 'monuments'],
  },
  {
    id: 'time',
    title: 'Journey Through Time',
    minutes: 60,
    image: stela,
    interests: ['history', 'daily_life', 'beliefs'],
  },
  {
    id: 'pharaohs-legacy',
    title: 'The Pharaoh’s Legacy',
    minutes: 50,
    image: royalPair,
    interests: ['kings', 'tutankhamun', 'gold'],
  },
  {
    id: 'architecture',
    title: 'Architecture & Wonder',
    minutes: 35,
    image: atrium,
    interests: ['architecture', 'monuments'],
    experiences: ['architecture'],
  },
]

export type Highlight = { id: string; title: string; place: string; image: string; alt: string }

export const highlights: Highlight[] = [
  {
    id: 'tutankhamun',
    title: 'Tutankhamun’s mask',
    place: 'Tutankhamun Galleries',
    image: tutankhamunMask,
    alt: 'The gold funerary mask of Tutankhamun.',
  },
  {
    id: 'ramses',
    title: 'Ramesses II',
    place: 'Grand Hall',
    image: ramses,
    alt: 'The colossal standing statue of Ramesses II.',
  },
  {
    id: 'grand-staircase',
    title: 'The Grand Staircase',
    place: 'Grand Hall',
    image: staircaseNight,
    alt: 'The Grand Staircase lined with statues, at night.',
  },
]

// Visible credit for the Wikimedia photos in the shelf (see assets/ATTRIBUTIONS.md).
export const photoCredits = [
  { author: 'Sara Nabih', href: 'https://commons.wikimedia.org/wiki/File:Tutankhamun%27s_death_mask.jpg' },
  { author: 'Slyronit', href: 'https://commons.wikimedia.org/wiki/File:Statue_of_Ramesses_II_at_the_Grand_Egyptian_Museum.jpg' },
  { author: 'Matthäus Wander', href: 'https://commons.wikimedia.org/wiki/File:GEM_staircase_at_night_with_visitors_2025.jpg' },
]
