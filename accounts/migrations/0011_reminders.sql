-- Remind on Discord (docs/architecture.md, Accounts, Reminders; docs/plans/online-multiplayer.md, 14). `profiles.remind_me` is the player's switch "Let players remind me on Discord": on until the player turns it off.
-- `reminders` holds the time of the last reminder one player sent another: one row for each pair, so the table is bounded by the pairs that sat at a table, and the daily run deletes a row after the gap (`REMIND_GAP_MS`).
-- It holds two account ids and a time, no text and no room. A row goes with either of its accounts (accountRows).
ALTER TABLE profiles ADD COLUMN remind_me INTEGER NOT NULL DEFAULT 1 CHECK (remind_me IN (0, 1));

CREATE TABLE reminders (
  sender_id TEXT NOT NULL REFERENCES accounts (id),
  target_id TEXT NOT NULL REFERENCES accounts (id),
  sent_at INTEGER NOT NULL,
  PRIMARY KEY (sender_id, target_id),
  CHECK (sender_id <> target_id)
) WITHOUT ROWID;
CREATE INDEX reminders_by_target ON reminders (target_id);
