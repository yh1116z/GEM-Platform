// One drawn icon family: 24px grid, 1.75px round strokes, matched to Greta Sans weight.
const paths = {
  'chevron-left': 'M14.5 5.5 8 12l6.5 6.5',
  'chevron-right': 'M9.5 5.5 16 12l-6.5 6.5',
  'chevron-up': 'M5.5 14.5 12 8l6.5 6.5',
  'chevron-down': 'M5.5 9.5 12 16l6.5-6.5',
  'arrow-right': 'M4.5 12h15M13.5 6l6 6-6 6',
  check: 'M5 12.5 9.8 17 19 7.5',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  copy: 'M9 8.5h9.5v11H9ZM6 15.5h-.5v-11H15v.5',
  overview: 'M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.2l3.4 2',
  pin: 'M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11ZM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z',
  walk: 'M6 20.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM18 7.1a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM7.8 18.7h8.4a3.2 3.2 0 0 0 0-6.4H7.8a3.2 3.2 0 0 1 0-6.4h8.4',
  'step-free': 'M10.5 6.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM10.5 8.5v5.5h5.2l2.3 5.5M10.5 11h4.5M7.6 11.2a5.3 5.3 0 1 0 7.3 7.4',
  refresh: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.2h-4.2',
  mask: 'M12 2.8c-3.4 0-5.6 2.2-6 5.6L4.4 19.6h4M12 2.8c3.4 0 5.6 2.2 6 5.6l1.6 11.2h-4M8.8 8.6h6.4v3.6a3.2 3.2 0 0 1-6.4 0ZM11.1 15.6v4.6h1.8v-4.6',
  crown: 'M4.5 18h15M5.5 18 4 8l4.6 3.6L12 5l3.4 6.6L20 8l-1.5 10',
  gem: 'M7 4.5h10l3.5 4.6L12 20 3.5 9.1ZM3.5 9.1h17M12 20 8.8 9.1l1.4-4.6M12 20l3.2-10.9-1.4-4.6',
  ankh: 'M12 11.2c-2.1 0-3.6-1.9-3.6-4.2S9.9 2.8 12 2.8s3.6 1.9 3.6 4.2-1.5 4.2-3.6 4.2ZM6 11.2h12M12 11.2v10',
  home: 'M4 11.2 12 4.5l8 6.7V20H4ZM10 20v-5.2h4V20',
  boat: 'M3 15.5h18l-2.8 4.3H5.8ZM12 3.5v12M12 4.5l5.8 8.5H12',
  columns: 'M3.5 20h17M4.5 9.2h15M12 4l8 5.2H4ZM6.5 9.2V20M10 9.2V20M14 9.2V20M17.5 9.2V20',
  book: 'M4 5.6c2.6-1 5.4-.9 8 .7 2.6-1.6 5.4-1.7 8-.7v13.2c-2.6-1-5.4-.9-8 .7-2.6-1.6-5.4-1.7-8-.7ZM12 6.3v13.2',
  star: 'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8Z',
  stairs: 'M3.5 20H8v-4h4v-4h4V8h4.5',
  chisel: 'M14.8 4.2l5 5-9.6 9.6H5.2v-5ZM12.6 6.4l5 5M5.2 13.8l5 5',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  )
}
