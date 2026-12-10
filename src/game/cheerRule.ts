// Pure rule for when to show the store rating sheet (tested without a phone).
export const APP_VERSION = '1.0.1';
export const FOUR_DAYS = 345_600_000;

export type Memo = { v?: string; at?: number };

export function cheerDue(memo: Memo, stage: number, happy: boolean, now: number): boolean {
  if (!happy || stage < 2) return false;
  if (memo.v === APP_VERSION) return false;
  return !memo.at || now - memo.at >= FOUR_DAYS;
}

