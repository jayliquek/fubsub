// The SVG icons from the Headhouse icon set. They draw with currentColor, so
// they take the text color of whatever holds them.
const files = import.meta.glob('../icons/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export type IconName =
  | 'community' | 'fare-card' | 'find-station' | 'friends' | 'next-trains' | 'no-signal'
  | 'quiz' | 'riding' | 'switch' | 'waiting' | 'walking'

const icons: Record<string, string> = {}
for (const [path, svg] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace('.svg', '')
  // Drop fixed size and color so CSS controls both.
  icons[name] = svg
    .replace(/ width="\d+"/, '')
    .replace(/ height="\d+"/, '')
    .replace(/ color="[^"]*"/, '')
    .replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"')
}

export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <span
      className={`icon ${className ?? ''}`}
      style={{ width: size, height: size }}
      // Our own bundled SVG files, not user content.
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  )
}
