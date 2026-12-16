import { useMemo } from 'react'
import { stationById } from '../lib/store'
import { allShapes, bulletOf, lineColor, shapePoints, type Ride } from '../lib/transit'

const W = 400
const H = 360

type Pt = [number, number]

/** The stretch of a track shape between the points nearest two stations. */
function cut(pts: Pt[], a: Pt, b: Pt): Pt[] {
  if (!pts.length) return [a, b]
  const near = (p: Pt) => {
    let best = 0
    let d = Infinity
    pts.forEach((q, i) => {
      const dd = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2
      if (dd < d) [best, d] = [i, dd]
    })
    return best
  }
  const i = near(a)
  const j = near(b)
  const seg = i <= j ? pts.slice(i, j + 1) : pts.slice(j, i + 1).reverse()
  // Snap the ends to the stations so the line stops exactly there.
  return seg.length > 2 ? [a, ...seg.slice(1, -1), b] : [a, b]
}

/**
 * Drawn ride map in the app's dark style: every subway line faint in the
 * background, your ride in white, from the MTA's real track shapes.
 */
export function RideMap({ ride, at }: { ride: Ride; at: number }) {
  const model = useMemo(() => {
    const ll = (id: string): Pt | null => {
      const s = stationById(id)
      return s?.lat != null && s.lon != null ? [s.lat, s.lon] : null
    }
    const legs = ride.legs.map((leg) => {
      const a = ll(leg.stationIds[0])
      const b = ll(leg.stationIds[leg.stationIds.length - 1])
      return a && b ? cut(shapePoints(leg.shape), a, b) : []
    })
    const all = legs.flat()
    const lats = all.map((p) => p[0])
    const lons = all.map((p) => p[1])
    const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2
    const k = Math.cos((lat0 * Math.PI) / 180)
    // Fit the ride above the status panel (bottom ~110px), with room for
    // labels, keeping true proportions.
    const [x0, x1] = [Math.min(...lons) * k, Math.max(...lons) * k]
    const [y0, y1] = [Math.min(...lats), Math.max(...lats)]
    const span = Math.max((x1 - x0) / (W - 130), (y1 - y0) / (H - 190), 0.00002)
    const left = (x0 + x1) / 2 - (span * W) / 2
    const top = (y0 + y1) / 2 + span * 135
    const project = ([lat, lon]: Pt): Pt => [(lon * k - left) / span, (top - lat) / span]
    const path = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${project(p)[0].toFixed(1)} ${project(p)[1].toFixed(1)}`).join('')
    const bg = allShapes().map((s) => ({ ...s, d: path(s.pts) }))
    return { project, path, legs, bg }
  }, [ride])

  const stops = ride.legs.flatMap((leg, li) => leg.stationIds.slice(li ? 1 : 0))
  const pos = stops.map((id) => {
    const s = stationById(id)
    return s?.lat != null && s.lon != null ? model.project([s.lat, s.lon]) : null
  })
  const last = stops.length - 1
  const changes = new Set<number>()
  let n = 0
  ride.legs.forEach((leg, li) => {
    n += leg.stationIds.length - (li ? 1 : 0)
    if (li < ride.legs.length - 1) changes.add(n - 1)
  })
  const labelled = new Set([0, last, at, ...changes])
  const lastLine = bulletOf(ride.legs[ride.legs.length - 1].line)

  return (
    <svg className="ride-map__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={W} height={H} fill="#2b2b2b" />
      <g fill="none" strokeWidth="3" opacity="0.45" strokeLinejoin="round">
        {model.bg.map((s, i) => (
          <path key={i} d={s.d} stroke={s.color} />
        ))}
      </g>
      {model.legs.map((pts, i) => (
        <path key={i} d={model.path(pts)} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {pos.map((p, i) =>
        p && i !== last ? <circle key={i} cx={p[0]} cy={p[1]} r={i === at ? 9 : 5.5} fill="#fff" stroke={i === at ? 'var(--color-action, #1e7a35)' : '#111'} strokeWidth={i === at ? 4 : 2.5} /> : null,
      )}
      <g fontSize="13" fontWeight="700" fill="#fff" paintOrder="stroke" stroke="#2b2b2b" strokeWidth="3.5" strokeLinejoin="round">
        {pos.map((p, i) => {
          if (!p || !labelled.has(i)) return null
          const name = stationById(stops[i])?.name ?? ''
          const right = p[0] < W * 0.6
          return (
            <text key={i} x={p[0] + (right ? 14 : -14)} y={p[1] - 10} textAnchor={right ? 'start' : 'end'}>
              {i === at && i !== last ? 'You · ' : ''}
              {name}
            </text>
          )
        })}
      </g>
      {pos[last] && (
        <g>
          <circle cx={pos[last][0]} cy={pos[last][1]} r="16" fill={lineColor(ride.legs[ride.legs.length - 1].line)} stroke="#fff" strokeWidth="3" />
          <text x={pos[last][0]} y={pos[last][1] + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={"LNQRW".includes(lastLine) ? "#0b0b0b" : "#fff"}>
            {lastLine}
          </text>
        </g>
      )}
    </svg>
  )
}
