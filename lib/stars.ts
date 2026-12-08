import type { D1DatabaseLike } from "@/lib/db";

const FREE_STARS_DAILY_CAP = 3;
const FREE_STARS_LIFETIME_CAP = 12;

export async function awardFreeStars(
  db: D1DatabaseLike,
  visitorTokenHash: string,
  amount: number
): Promise<{ awarded: number; balance: number }> {
  const today = new Date().toISOString().slice(0, 10);
  const existing = await db
    .prepare(
      `SELECT balance, lifetime_earned, daily_earned, daily_date
       FROM visitor_star_accounts WHERE visitor_token_hash = ?`
    )
    .bind(visitorTokenHash)
    .first<{
      balance: number;
      lifetime_earned: number;
      daily_earned: number;
      daily_date: string;
    }>();

  if (!existing) {
    const grant = Math.min(amount, FREE_STARS_DAILY_CAP, FREE_STARS_LIFETIME_CAP);
    await db
      .prepare(
        `INSERT INTO visitor_star_accounts
          (visitor_token_hash, balance, lifetime_earned, daily_earned, daily_date, updated_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))`
      )
      .bind(visitorTokenHash, grant, grant, grant, today)
      .run();
    return { awarded: grant, balance: grant };
  }

  const dailyUsed = existing.daily_date === today ? existing.daily_earned : 0;
  const remainingDaily = Math.max(0, FREE_STARS_DAILY_CAP - dailyUsed);
  const remainingLifetime = Math.max(0, FREE_STARS_LIFETIME_CAP - existing.lifetime_earned);
  const grant = Math.min(amount, remainingDaily, remainingLifetime);

  if (grant <= 0) {
    return { awarded: 0, balance: existing.balance };
  }

  await db
    .prepare(
      `UPDATE visitor_star_accounts
       SET balance = balance + ?,
           lifetime_earned = lifetime_earned + ?,
           daily_earned = ?,
           daily_date = ?,
           updated_at = datetime('now')
       WHERE visitor_token_hash = ?`
    )
    .bind(grant, grant, dailyUsed + grant, today, visitorTokenHash)
    .run();

  return { awarded: grant, balance: existing.balance + grant };
}

export async function getVisitorFreeStars(
  db: D1DatabaseLike,
  visitorTokenHash: string
): Promise<number> {
  if (!visitorTokenHash) return 0;
  const row = await db
    .prepare(`SELECT balance FROM visitor_star_accounts WHERE visitor_token_hash = ?`)
    .bind(visitorTokenHash)
    .first<{ balance: number }>();
  return row?.balance || 0;
}
