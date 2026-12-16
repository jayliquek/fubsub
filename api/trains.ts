import { fetchLines, FEED_OF } from './_gtfsrt'

/**
 * GET /api/trains?lines=L,N,Q
 * Live trips for those lines from the MTA's free GTFS-realtime feeds,
 * as JSON the app can read. Cached at the edge for 15 seconds.
 */
export async function GET(request: Request) {
  const lines = (new URL(request.url).searchParams.get('lines') ?? '')
    .split(',')
    .map((l) => l.trim())
    .filter((l) => l in FEED_OF)
  if (!lines.length) return Response.json({ error: 'Pass ?lines=L,N' }, { status: 400 })
  try {
    const data = await fetchLines(lines)
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30' },
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
