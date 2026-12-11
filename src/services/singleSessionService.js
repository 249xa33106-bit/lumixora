/**
 * Single-Session Security Service
 * Enforces strictly ONE active browser session per credential (Option 2: Instant Kickout).
 * When a user logs in on a new device/browser, the active session token rotates immediately
 * in Supabase (`user_progress` key `__lumixora_single_session__`) + Firestore, and any
 * previous browser session detects the rotation via Realtime + focus/heartbeat and signs out.
 */
import { supabase } from '../config/supabase';
import { db } from '../config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { isFounderEmail } from '../utils/authSecurity';

export const LOCAL_SESSION_ID_KEY = 'lumixora_single_session_id';
export const REMOTE_SESSION_DATA_KEY = '__lumixora_single_session__';
const CLAIM_GRACE_MS = 4000;

let lastClaimedSessionId = null;
let lastClaimedAt = 0;

/**
 * Returns true for Founder accounts so multi-device admin inspection is never interrupted.
 */
export const isExemptFromSingleSession = (user) => {
  if (!user) return true;
  const email = (user.email || '').toLowerCase().trim();
  return user.role === 'founder' || isFounderEmail(email);
};

/**
 * Derives a compact human-readable browser + OS label (never stores PII/sensitive fingerprint).
 */
export const getCompactDeviceLabel = () => {
  if (typeof navigator === 'undefined') return 'Web Browser';
  const ua = navigator.userAgent || '';
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\//i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';

  let os = 'Desktop';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return `${browser} • ${os}`;
};

const generateSessionId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
};

export const getLocalSessionId = () => {
  try {
    return localStorage.getItem(LOCAL_SESSION_ID_KEY) || '';
  } catch {
    return '';
  }
};

/**
 * Claims the exclusive active session for `user.email`, rotating away any older session.
 */
export const claimSingleActiveSession = async (user) => {
  if (!user?.email || isExemptFromSingleSession(user)) {
    return { skipped: true };
  }

  const cleanEmail = user.email.toLowerCase().trim();
  const sessionId = generateSessionId();
  const deviceLabel = getCompactDeviceLabel();
  const issuedAt = new Date().toISOString();

  // Persist locally BEFORE async network calls so local listeners never false-fire
  lastClaimedSessionId = sessionId;
  lastClaimedAt = Date.now();
  try {
    localStorage.setItem(LOCAL_SESSION_ID_KEY, sessionId);
  } catch {}

  const payload = { sessionId, deviceLabel, issuedAt };

  try {
    await supabase.from('user_progress').upsert(
      {
        user_email: cleanEmail,
        data_key: REMOTE_SESSION_DATA_KEY,
        data_value: payload,
        updated_at: issuedAt,
      },
      { onConflict: 'user_email,data_key' }
    );
  } catch (err) {
    console.warn('[SingleSession] Failed to write session lock to Supabase:', err?.message || err);
  }

  const uid = user.uid || user.id;
  if (db && uid) {
    // Only update existing user documents (never create email-less/nameless phantom docs in Firestore)
    updateDoc(doc(db, 'users', String(uid)), {
      activeSessionId: sessionId,
      activeDeviceLabel: deviceLabel,
      activeSessionIssuedAt: issuedAt,
    }).catch(() => {});
  }

  return payload;
};

/**
 * Verifies whether the current browser still holds the single active session for `user.email`.
 * Fails open on offline/network errors so transient Wi-Fi drops never strand students.
 */
export const verifySingleActiveSession = async (user) => {
  if (!user?.email || isExemptFromSingleSession(user)) {
    return { valid: true, exempt: true };
  }

  const cleanEmail = user.email.toLowerCase().trim();
  const localId = getLocalSessionId();

  // Short post-claim grace window avoids race with cached replication right after login
  if (localId && localId === lastClaimedSessionId && Date.now() - lastClaimedAt < CLAIM_GRACE_MS) {
    return { valid: true, grace: true };
  }

  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('data_value')
      .eq('user_email', cleanEmail)
      .eq('data_key', REMOTE_SESSION_DATA_KEY)
      .maybeSingle();

    if (error) {
      return { valid: true, offline: true };
    }

    const remote = data?.data_value;
    if (!remote?.sessionId) {
      // No active session recorded yet (e.g., first login after feature rollout or post-logout)
      await claimSingleActiveSession(user);
      return { valid: true, enrolled: true };
    }

    if (localId && localId === remote.sessionId) {
      return { valid: true };
    }

    return {
      valid: false,
      reason: 'multi_device',
      deviceLabel: remote.deviceLabel || 'Another device',
      issuedAt: remote.issuedAt || null,
    };
  } catch {
    return { valid: true, offline: true };
  }
};

/**
 * Clears local session token and (only if it matches this browser) releases the cloud session lock.
 */
export const releaseSingleActiveSession = async (user) => {
  const localId = getLocalSessionId();
  try {
    localStorage.removeItem(LOCAL_SESSION_ID_KEY);
  } catch {}
  if (lastClaimedSessionId === localId) {
    lastClaimedSessionId = null;
    lastClaimedAt = 0;
  }

  if (!user?.email || !localId || isExemptFromSingleSession(user)) return;

  const cleanEmail = user.email.toLowerCase().trim();
  try {
    const { data } = await supabase
      .from('user_progress')
      .select('data_value')
      .eq('user_email', cleanEmail)
      .eq('data_key', REMOTE_SESSION_DATA_KEY)
      .maybeSingle();

    // Only delete if THIS browser still owns the active lock (never wipe a newer device's session)
    if (data?.data_value?.sessionId === localId) {
      await supabase
        .from('user_progress')
        .delete()
        .eq('user_email', cleanEmail)
        .eq('data_key', REMOTE_SESSION_DATA_KEY);
    }
  } catch {
    // Non-fatal
  }
};

/**
 * Watches the user's active session via Supabase Realtime + tab focus + periodic heartbeat.
 * Invokes `onKicked({ reason, deviceLabel, issuedAt })` immediately if another device logs in.
 */
export const subscribeSingleActiveSession = (user, onKicked) => {
  if (!user?.email || isExemptFromSingleSession(user) || typeof onKicked !== 'function') {
    return () => {};
  }

  const cleanEmail = user.email.toLowerCase().trim();
  let stopped = false;
  let kickedOnce = false;

  const triggerKick = (info) => {
    if (stopped || kickedOnce) return;
    kickedOnce = true;
    onKicked({
      reason: 'multi_device',
      deviceLabel: info?.deviceLabel || 'Another device',
      issuedAt: info?.issuedAt || null,
    });
  };

  const runCheck = async () => {
    if (stopped || kickedOnce) return;
    const res = await verifySingleActiveSession(user);
    if (!stopped && res && res.valid === false) {
      triggerKick(res);
    }
  };

  // 1. Immediate mount check
  runCheck();

  // 2. Supabase Realtime listener for near-instant kickout
  const channel = supabase
    .channel(`single_session_${cleanEmail.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_progress',
        filter: `user_email=eq.${cleanEmail}`,
      },
      (payload) => {
        if (stopped || kickedOnce) return;
        const row = payload?.new;
        if (row?.data_key !== REMOTE_SESSION_DATA_KEY) return;
        const remote = row?.data_value;
        const localId = getLocalSessionId();
        if (remote?.sessionId && remote.sessionId !== localId) {
          if (localId === lastClaimedSessionId && Date.now() - lastClaimedAt < CLAIM_GRACE_MS) {
            return;
          }
          triggerKick({
            deviceLabel: remote.deviceLabel,
            issuedAt: remote.issuedAt,
          });
        }
      }
    )
    .subscribe();

  // 3. Focus, visibility, and lightweight 25s heartbeat fallback
  const onFocus = () => runCheck();
  const onVisibility = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      runCheck();
    }
  };
  if (typeof window !== 'undefined') window.addEventListener('focus', onFocus);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);
  const timerId = setInterval(runCheck, 25000);

  return () => {
    stopped = true;
    clearInterval(timerId);
    if (typeof window !== 'undefined') window.removeEventListener('focus', onFocus);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
    try {
      supabase.removeChannel(channel);
    } catch {}
  };
};
