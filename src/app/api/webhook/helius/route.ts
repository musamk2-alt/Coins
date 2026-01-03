import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.WEBHOOK_SECRET}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "Expected array payload" }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    for (const tx of body) {
      const signature = tx.signature ?? tx.transaction?.signatures?.[0];
      const blockTime = tx.timestamp ? new Date(tx.timestamp * 1000) : new Date();

      if (!signature) continue;

      await client.query(
        `insert into raw_events(signature, block_time, payload)
         values($1, $2, $3)
         on conflict (signature) do nothing`,
        [signature, blockTime, tx]
      );
    }
  } finally {
    client.release();
  }

  return NextResponse.json({ ok: true });
}
