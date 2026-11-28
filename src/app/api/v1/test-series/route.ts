import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await getPool().query(
      `SELECT s.id, s.slug, s.title, s.is_trending AS isTrending,
              e.name AS exam,
              COUNT(DISTINCT t.id) AS testCount,
              COALESCE(MIN(t.access_type), 'paid') AS accessType
       FROM test_series s
       JOIN exams e ON e.id = s.exam_id
       LEFT JOIN tests t ON t.test_series_id = s.id AND t.status = 'published'
       WHERE s.status = 'published'
       GROUP BY s.id, s.slug, s.title, s.is_trending, e.name
       HAVING s.is_trending = TRUE
       ORDER BY s.published_at DESC`,
    );
    return Response.json({ series: rows });
  } catch (error) {
    console.error("Public trending test series failed", error);
    return errorResponse("Unable to load trending test series.");
  }
}
