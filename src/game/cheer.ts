/**
 * Store rating ask. Fires only on a happy moment with a pet that has grown
 * past Baby (so the player has come back at least one day after hatching),
 * at most once per app version and never twice within four days.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

import { APP_VERSION, cheerDue, type Memo } from './cheerRule';

const SLOT = 'boba.cheer';

let pending = false;

export async function maybeCheer(stage: number, happy: boolean): Promise<void> {
  if (pending || !happy || stage < 2) return;
  pending = true;
  try {
    const raw = await AsyncStorage.getItem(SLOT).catch(() => null);
    const memo: Memo = raw ? JSON.parse(raw) : {};
    const now = Date.now();
    if (!cheerDue(memo, stage, happy, now)) return;
    await AsyncStorage.setItem(SLOT, JSON.stringify({ v: APP_VERSION, at: now }));
    await new Promise((done) => setTimeout(done, 2500));
    if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
  } catch {
    // A rating ask must never break play.
  } finally {
    pending = false;
  }
}
