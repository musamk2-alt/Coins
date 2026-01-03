import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  const countRes = await pool.query(`select count(*)::int as count from raw_events`);
  const latestRes = await pool.query(
    `select signature, block_time from raw_events order by block_time desc limit 10`
  );

  return NextResponse.json({
    count: countRes.rows[0].count,
    latest: latestRes.rows,
  });
}
