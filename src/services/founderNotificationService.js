import { internshipDb } from './internshipDb';
import { supabase } from '../config/supabase';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { decodeGprecRollNumber } from '../data/collegesData';
import emailjs from '@emailjs/browser';

const NOTIF_STORAGE_KEY = 'lumixora_founder_notifications';
const TEST_RESULTS_STORAGE_KEY = 'lumixora_test_submissions';
const READ_NOTIFS_KEY = 'lumixora_read_notif_ids';
const CLEARED_NOTIFS_TIME_KEY = 'lumixora_founder_notifs_cleared_at';
const CLEARED_NOTIFS_IDS_KEY = 'lumixora_cleared_notif_ids';

// Helper to clean scholar names and strip raw JSON/garbage
export const cleanScholarName = (str, email = '') => {
  if (str && typeof str === 'string') {
    let cleaned = str.trim();
    if (cleaned.includes('{')) {
      try {
        const parsed = JSON.parse(cleaned.slice(cleaned.indexOf('{')));
        if (parsed.name && parsed.name.trim() && parsed.name.toLowerCase() !== 'scholar') {
          return parsed.name.trim();
        }
      } catch (e) {}
      cleaned = cleaned.split('{')[0].trim();
    }
    cleaned = cleaned.replace(/[{}:;"]/g, '').trim();
    if (cleaned && cleaned.toLowerCase() !== 'scholar' && cleaned.length > 1) {
      return cleaned
        .split(' ')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }
  }

  if (email && typeof email === 'string' && email.includes('@') && !email.includes('@scholar.lumixora.com')) {
    const userPart = email.split('@')[0];
    if (/\d/.test(userPart)) {
      return `Scholar (${userPart.toUpperCase()})`;
    }
    return userPart
      .replace(/[._-]/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  return 'Scholar';
};

// Extract metadata from JSON packed into names
export const parseUserMetadata = (rawStr) => {
  if (!rawStr || typeof rawStr !== 'string' || !rawStr.includes('{')) return {};
  try {
    const idx = rawStr.indexOf('{');
    return JSON.parse(rawStr.substring(idx).trim()) || {};
  } catch (e) {
    return {};
  }
};

// Safe local storage helpers
export const getStoredNotifications = () => {
  try {
    const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const setStoredNotifications = (notifs) => {
  try {
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifs.slice(0, 300)));
  } catch (e) {}
};

export const getClearedTimestamp = () => {
  try {
    const raw = localStorage.getItem(CLEARED_NOTIFS_TIME_KEY);
    return raw ? parseInt(raw, 10) : 0;
  } catch (e) {
    return 0;
  }
};

export const setClearedTimestamp = (ts) => {
  try {
    localStorage.setItem(CLEARED_NOTIFS_TIME_KEY, String(ts));
  } catch (e) {}
};

export const getClearedIds = () => {
  try {
    const raw = localStorage.getItem(CLEARED_NOTIFS_IDS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch (e) {
    return new Set();
  }
};

export const setClearedIds = (idSet) => {
  try {
    localStorage.setItem(CLEARED_NOTIFS_IDS_KEY, JSON.stringify(Array.from(idSet).slice(0, 1000)));
  } catch (e) {}
};

const getReadIds = () => {
  try {
    const raw = localStorage.getItem(READ_NOTIFS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch (e) {
    return new Set();
  }
};

const setReadIds = (idSet) => {
  try {
    localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(Array.from(idSet).slice(0, 500)));
  } catch (e) {}
};

// Get stored test submissions (Strictly real only)
export const getStoredTestSubmissions = () => {
  try {
    const raw = localStorage.getItem(TEST_RESULTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(s => s && s.userEmail && !s.id?.startsWith('sub_py_') && !s.id?.startsWith('sub_web_'));
      }
    }
    return [];
  } catch (e) {
    return [];
  }
};

export const saveStoredTestSubmissions = (submissions) => {
  try {
    localStorage.setItem(TEST_RESULTS_STORAGE_KEY, JSON.stringify(submissions.slice(0, 500)));
  } catch (e) {}
};

// Realtime Channel Setup
let realtimeChannel = null;
const getRealtimeChannel = () => {
  if (!realtimeChannel && supabase && typeof supabase.channel === 'function') {
    try {
      realtimeChannel = supabase.channel('founder_notifications_channel');
      realtimeChannel.subscribe();
    } catch (e) {
      console.warn('Realtime channel init notice:', e);
    }
  }
  return realtimeChannel;
};

// Formatted time helper matching format (e.g. 3 Sept, 21:28)
export const formatNotificationTime = (timestamp) => {
  if (!timestamp) return 'Just now';
  const timeVal = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
  if (isNaN(timeVal)) return 'Just now';

  const d = new Date(timeVal);
  const day = d.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  const monthStr = months[d.getMonth()];
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return `${day} ${monthStr}, ${hours}:${minutes}`;
};

// Main record function: Dispatches across all live channels & persists to Firestore
export const recordFounderNotification = async (notification) => {
  try {
    const timestamp = notification.timestamp || notification.createdAt || new Date().toISOString();
    const timeVal = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime() || Date.now();
    const cleanName = cleanScholarName(notification.name || notification.userName, notification.email);

    const notifObj = {
      id: notification.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: notification.type || 'login', // 'login' | 'register' | 'submission' | 'doubt' | 'task' | 'grievance'
      name: cleanName,
      email: (notification.email || '').toLowerCase().trim(),
      phone: notification.phone || '',
      role: notification.role || 'user',
      college: notification.college || 'GPREC',
      department: notification.department || 'CSE',
      year: notification.year || '',
      rollNumber: notification.rollNumber || '',
      appId: notification.appId || '',
      linkedin: notification.linkedin || '',
      whyJoin: notification.whyJoin || '',
      priorExperience: notification.priorExperience || '',
      status: notification.status || 'pending_review',
      details: notification.details || '',
      score: notification.score !== undefined ? notification.score : null,
      total: notification.total !== undefined ? notification.total : null,
      testTitle: notification.testTitle || '',
      createdAt: new Date(timeVal).toISOString(),
      _sortTime: timeVal,
      read: false
    };

    // 1. Save to LocalStorage cache
    const current = getStoredNotifications();
    const isDup = current.some(n => 
      n.id === notifObj.id || 
      (n.type === notifObj.type && n.email === notifObj.email && Math.abs(n._sortTime - notifObj._sortTime) < 4000)
    );
    if (!isDup) {
      const updated = [notifObj, ...current];
      setStoredNotifications(updated);
    }

    // 2. Store to Supabase founder_notifications table
    if (supabase && typeof supabase.from === 'function') {
      try {
        const notifTitle = notifObj.type === 'login' 
          ? `Active Scholar Login: ${notifObj.name || notifObj.email}`
          : notifObj.type === 'register'
          ? `New Scholar Enrolled: ${notifObj.name || notifObj.email}`
          : notifObj.type === 'submission'
          ? `Test Submission: ${notifObj.testTitle || 'Test'} (${notifObj.name})`
          : notifObj.type === 'payment'
          ? `College Fee Received: ${notifObj.name || notifObj.email}`
          : notifObj.type === 'ambassador_application'
          ? `Ambassador Application: ${notifObj.name || notifObj.email}`
          : `${notifObj.name || 'Scholar'} - ${notifObj.details || notifObj.type}`;

        const notifMessage = notifObj.details || `${notifObj.name} · ${notifObj.department || 'CSE'} (${notifObj.college || 'Institution'})`;

        supabase.from('founder_notifications').insert([{
          title: notifTitle,
          message: notifMessage,
          type: notifObj.type || 'login',
          meta: {
            id: notifObj.id,
            appId: notifObj.appId,
            name: notifObj.name,
            email: notifObj.email,
            phone: notifObj.phone,
            role: notifObj.role || 'user',
            college: notifObj.college || 'GPREC',
            department: notifObj.department || 'CSE',
            year: notifObj.year,
            rollNumber: notifObj.rollNumber,
            linkedin: notifObj.linkedin,
            whyJoin: notifObj.whyJoin,
            priorExperience: notifObj.priorExperience,
            status: notifObj.status,
            details: notifObj.details || notifMessage,
            score: notifObj.score,
            total: notifObj.total,
            testTitle: notifObj.testTitle,
            createdAt: notifObj.createdAt
          },
          read: false,
          created_at: notifObj.createdAt || new Date().toISOString()
        }]).then(({ error }) => {
          if (error) console.warn("Supabase notification insert notice:", error.message);
        }).catch((err) => console.warn("Supabase notification insert err:", err));
      } catch (sbInsertErr) {
        console.warn("Supabase notification insert catch:", sbInsertErr);
      }
    }

    // 3. Broadcast via Supabase Realtime channel
    try {
      const ch = getRealtimeChannel();
      if (ch) {
        ch.send({
          type: 'broadcast',
          event: 'founder_notification',
          payload: notifObj
        });
      }
    } catch (sbErr) {
      console.warn('Supabase realtime broadcast notice:', sbErr);
    }

    // 4. Dispatch Local Window Event for multi-tab/same-tab reactivity
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lumixora_founder_notification', { detail: notifObj }));
    }

    // 5. Persist to Firestore founder_notifications collection
    if (db) {
      try {
        addDoc(collection(db, 'founder_notifications'), {
          ...notifObj,
          timestamp: serverTimestamp()
        }).catch((e) => {
          console.warn('Firestore addDoc notice:', e);
        });
      } catch (fsErr) {}
    }

    return notifObj;
  } catch (err) {
    console.warn('Error recording founder notification:', err);
  }
};

// Convenience helpers
export const notifyFounderLogin = (user) => {
  if (!user) return;
  const email = (user.email || '').toLowerCase().trim();
  const meta = parseUserMetadata(user.name);
  const roll = user.rollNumber || meta.rollNumber || (email.endsWith('@gprec.ac.in') ? email.split('@')[0].toUpperCase() : '');
  const decoded = decodeGprecRollNumber(roll || email);
  const cleanName = cleanScholarName(user.name, email);
  const dept = user.department || user.branch || meta.department || decoded.department || 'CSM';
  const college = user.college || meta.college || 'GPREC';
  const role = user.role || 'user';

  // 1. Record persistently in Founder Portal database and realtime feed
  const notifObj = recordFounderNotification({
    type: 'login',
    name: cleanName,
    email: user.email,
    rollNumber: roll,
    role,
    college,
    department: dept,
    details: `Active login session · ${dept} (${college}) ${roll ? `· Roll: ${roll}` : ''}`
  });

  // 2. Dispatch instant Mobile Push Notification to Founder's phone (ntfy.sh & Web Push)
  notifyFounder({
    type: email.endsWith('@gprec.ac.in') ? 'GPREC_LOGIN' : 'USER_LOGIN',
    userName: cleanName,
    userEmail: user.email,
    role,
    college,
    meta: roll ? `Roll: ${roll} · Dept: ${dept}` : `Dept: ${dept}`
  }).catch(() => {});

  return notifObj;
};

export const notifyFounderInternLogin = (intern) => {
  if (!intern) return;
  const email = (intern.email || '').toLowerCase().trim();
  const name = cleanScholarName(intern.name, email);
  const role = intern.roleTitle || intern.role || 'Batch 01 Intern';
  const college = intern.college || 'GPREC';
  const internId = intern.refId || intern.id || 'INTERN-B1';
  const dept = intern.branch || intern.department || 'Technology';

  // 1. Record in Founder Portal Database & Realtime Feeds
  const notifObj = recordFounderNotification({
    type: 'intern_login',
    name,
    email,
    role: 'intern',
    college,
    department: dept,
    details: `🎓 Intern Logged In · ${role} (${college}) · ID: ${internId}`,
    appId: internId,
    meta: {
      internId,
      roleTitle: role,
      college,
      department: dept,
      loginTime: new Date().toISOString()
    }
  });

  // 2. Dispatch instant Mobile Push Notification to Founder's phone
  notifyFounder({
    type: 'INTERN_LOGIN',
    userName: name,
    userEmail: email,
    role,
    college,
    meta: `Intern ID: ${internId} · Track: ${role}`
  }).catch(() => {});

  return notifObj;
};

export const notifyFounderInternDeliverable = (submission) => {
  if (!submission) return;
  const name = submission.internName || 'Intern Scholar';
  const email = (submission.internEmail || '').toLowerCase().trim();
  const taskTitle = submission.taskTitle || 'Weekly Sprint Deliverable';
  const internId = submission.internId || 'LMX-B01';
  const dept = submission.department || 'Technology';
  const deliverableUrl = submission.driveUrl || submission.githubUrl || submission.pdfUrl || submission.loomUrl || 'Attached';

  // 1. Record for Founder Portal with immediate priority
  const notifObj = recordFounderNotification({
    type: 'intern_submission',
    name,
    email,
    role: 'intern',
    college: submission.college || 'GPREC',
    department: dept,
    details: `🚀 New Sprint Deliverable Submitted: "${taskTitle}" by ${name} (${internId})`,
    appId: internId,
    meta: {
      internId,
      taskTitle,
      deliverableId: submission.deliverableId,
      deliverableUrl,
      hours: submission.hours,
      submittedAt: submission.submittedAt || new Date().toISOString()
    }
  });

  // 2. Dispatch instant mobile push & sound notification to Founder's phone
  notifyFounder({
    type: 'INTERN_DELIVERABLE',
    userName: name,
    userEmail: email,
    role: `Intern (${dept})`,
    college: submission.college || 'GPREC',
    meta: `Mission: ${taskTitle} · Artifact: ${deliverableUrl}`
  }).catch(() => {});

  // 3. Audio & Vibration chime for Founder device
  try {
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate([100, 50, 100]);
    }
  } catch (_) {}

  return notifObj;
};

export const notifyFounderRegister = (user) => {
  if (!user) return;
  const meta = parseUserMetadata(user.name);
  const dept = user.department || user.branch || meta.department || 'CSE';
  const college = user.college || meta.college || 'GPREC';
  const cleanName = cleanScholarName(user.name, user.email);

  // 1. Record for Founder Portal
  const notifObj = recordFounderNotification({
    type: 'register',
    name: cleanName,
    email: user.email,
    role: user.role || 'user',
    college,
    department: dept,
    details: `New scholar onboarded · ${dept} (${college})`
  });

  // 2. Dispatch to Mobile Phone
  notifyFounder({
    type: 'USER_REGISTER',
    userName: cleanName,
    userEmail: user.email,
    role: user.role || 'Scholar',
    college,
    meta: dept
  }).catch(() => {});

  return notifObj;
};

export const recordTestSubmission = async (submission) => {
  try {
    const id = submission.id || `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const cleanSub = {
      ...submission,
      id,
      date: submission.date || new Date().toISOString(),
      user: cleanScholarName(submission.user || submission.name, submission.userEmail || submission.email),
      userEmail: (submission.userEmail || submission.email || '').toLowerCase().trim()
    };

    // 1. Save to LocalStorage
    const currentSubs = getStoredTestSubmissions();
    const updatedSubs = [cleanSub, ...currentSubs.filter(s => s.id !== id)];
    saveStoredTestSubmissions(updatedSubs);

    // 2. Broadcast via Supabase Realtime
    try {
      const ch = getRealtimeChannel();
      if (ch) {
        ch.send({
          type: 'broadcast',
          event: 'test_submission',
          payload: cleanSub
        });
      }
    } catch (e) {}

    // 3. Dispatch Local Window Event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lumixora_test_submission', { detail: cleanSub }));
    }

    // 4. Save to Firestore test_results
    if (db) {
      try {
        addDoc(collection(db, 'test_results'), cleanSub).catch(() => {});
      } catch (e) {}
    }

    // 5. Save to Supabase test_results
    if (supabase && typeof supabase.from === 'function') {
      try {
        const sbRecord = {
          test_id: String(cleanSub.testId || cleanSub.id || Date.now()),
          test_title: cleanSub.testTitle || 'Diagnostic Assessment',
          user_name: cleanSub.user || 'Scholar',
          user_id: cleanSub.userId || null,
          user_email: (cleanSub.userEmail || '').toLowerCase().trim(),
          department: cleanSub.department || 'CSE',
          branch: cleanSub.branch || cleanSub.department || 'CSE',
          year: cleanSub.year || '1st Year',
          sem: cleanSub.sem || '1-1',
          sec: cleanSub.sec || 'A',
          roll_number: cleanSub.rollNumber || null,
          score: Number(cleanSub.score || 0),
          total: Number(cleanSub.total || 10),
          type: cleanSub.type || 'standard',
          flagged_for_tab_switch: Boolean(cleanSub.flaggedForTabSwitch),
          answers: cleanSub.answers || null,
          created_at: cleanSub.date || new Date().toISOString()
        };
        supabase.from('test_results').insert([sbRecord]).catch(err => {
          console.warn('Supabase test_results sync notice:', err);
        });
      } catch (e) {}
    }

    return cleanSub;
  } catch (err) {
    console.warn('Error saving test submission:', err);
  }
};

export const notifyFounderTestSubmission = (submission) => {
  if (!submission) return;
  const scoreText = submission.score !== undefined && submission.total !== undefined
    ? `${submission.score}/${submission.total} (${Math.round((submission.score / submission.total) * 100)}%)`
    : '';

  // Record submission persistently to test_results
  recordTestSubmission(submission);

  // Dispatch real-time founder notification
  return recordFounderNotification({
    type: 'submission',
    name: submission.user || submission.userName || submission.name || 'Scholar',
    email: submission.userEmail || submission.email || '',
    role: submission.role || 'user',
    college: submission.college || 'GPREC',
    department: submission.department || submission.branch || 'CSE',
    testTitle: submission.testTitle || 'Assessment',
    score: submission.score,
    total: submission.total,
    details: `Completed ${submission.testTitle || 'Assessment'} · Score: ${scoreText}`
  });
};

export const notifyFounderDoubt = (doubt) => {
  if (!doubt) return;
  return recordFounderNotification({
    type: 'doubt',
    name: doubt.user || doubt.userName || 'Scholar',
    email: doubt.email || doubt.userEmail || '',
    role: 'user',
    college: doubt.college || 'GPREC',
    department: doubt.department || 'CSE',
    details: `Raised doubt in ${doubt.subject || doubt.tag || 'Academic'}: "${(doubt.topic || '').slice(0, 50)}..."`
  });
};

export const notifyFounderTask = (task) => {
  if (!task) return;
  return recordFounderNotification({
    type: 'task',
    name: task.user || task.userName || 'Scholar',
    email: task.email || task.userEmail || '',
    role: 'user',
    college: task.college || 'GPREC',
    department: task.department || 'CSE',
    details: `Completed assigned task: ${task.title || task.taskTitle || 'Timeline Task'}`
  });
};

// Aggregate All Strictly Genuine Live Notifications (Firestore Live Events + Live Storage + Real Database Registrations + Real Database Test Submissions)
export const buildAggregatedNotifications = (usersList = [], remoteNotifs = [], testResults = []) => {
  const readSet = getReadIds();
  const clearedIds = getClearedIds();
  const storedNotifs = getStoredNotifications();

  const map = new Map();
  const seenFingerprints = new Set();

  const parseItemTime = (item) => {
    if (item._sortTime && typeof item._sortTime === 'number') return item._sortTime;
    if (item.timestamp) {
      if (typeof item.timestamp.toMillis === 'function') return item.timestamp.toMillis();
      if (item.timestamp.seconds) return item.timestamp.seconds * 1000;
      if (typeof item.timestamp === 'number') return item.timestamp;
      const t = new Date(item.timestamp).getTime();
      if (!isNaN(t)) return t;
    }
    if (item.createdAt) {
      const t = new Date(item.createdAt).getTime();
      if (!isNaN(t)) return t;
    }
    if (item.created_at) {
      const t = new Date(item.created_at).getTime();
      if (!isNaN(t)) return t;
    }
    if (item.date) {
      const t = new Date(item.date).getTime();
      if (!isNaN(t)) return t;
    }
    return Date.now();
  };

  const processNotificationItem = (n, fallbackPrefix) => {
    if (!n) return;
    const meta = (n.meta && typeof n.meta === 'object') ? n.meta : {};
    const email = (n.email || meta.email || '').toLowerCase().trim();
    
    // Filter out anonymous guest sessions and randomized hash accounts
    if (
      email.includes('@scholar.lumixora.com') ||
      email.includes('anonymous') ||
      /^[a-z0-9]{18,}@/i.test(email) ||
      email.startsWith('guest_') ||
      email.startsWith('mock_')
    ) {
      return;
    }

    const rawName = n.name || meta.name || n.title || 'Scholar';
    const cleanName = cleanScholarName(rawName, email);
    if (cleanName.includes('Rahul Sharma') || cleanName.includes('Sneha Reddy') || cleanName.includes('Kavita')) {
      return;
    }

    const rawTime = parseItemTime(n) || Date.now();
    const details = n.details || n.message || meta.details || '';
    const testTitle = n.testTitle || meta.testTitle || n.test_title || '';
    const college = n.college || meta.college || 'GPREC';
    const department = n.department || meta.department || 'CSE';
    const rollNumber = n.rollNumber || meta.rollNumber || '';
    const role = n.role || meta.role || 'user';
    const type = n.type || meta.type || 'login';

    // Suppress orphan/anonymous register or login notices lacking both email and real scholar name
    if ((type === 'register' || type === 'login') && !email && cleanName === 'Scholar') {
      return;
    }

    // Deduplicate by content fingerprint
    const fingerprint = `${type}_${email}_${testTitle || details}_${Math.round(rawTime / 10000)}`;
    if (seenFingerprints.has(fingerprint)) return;
    seenFingerprints.add(fingerprint);

    const notifId = String(n.id || `${fallbackPrefix}_${rawTime}_${email || Math.random().toString(36).slice(2, 6)}`);
    if (clearedIds.has(notifId)) return;

    map.set(notifId, {
      ...n,
      ...meta,
      id: notifId,
      type,
      name: cleanName,
      email,
      role,
      college,
      department,
      rollNumber,
      details,
      testTitle,
      _sortTime: rawTime,
      createdAt: new Date(rawTime).toISOString(),
      read: readSet.has(notifId) || n.read === true
    });
  };

  // 1. Process Live Firestore remote notifications (Strictly real-time events)
  (remoteNotifs || []).forEach(n => processNotificationItem(n, 'remote'));

  // 2. Process Local stored live notifications (Strictly real-time events)
  (storedNotifs || []).forEach(n => processNotificationItem(n, 'stored'));
  try {
    const rawLog = localStorage.getItem('lumixora_founder_notifications_log');
    if (rawLog) {
      const parsedLog = JSON.parse(rawLog);
      if (Array.isArray(parsedLog)) parsedLog.forEach(n => processNotificationItem(n, 'log'));
    }
  } catch (_) {}

  // 3. Process Real Test Submissions
  (testResults || []).forEach((sub, idx) => {
    const rawTime = parseItemTime(sub) || Date.now();
    const email = (sub.userEmail || sub.email || '').toLowerCase().trim();
    const roll = sub.rollNumber || (email.endsWith('@gprec.ac.in') ? email.split('@')[0].toUpperCase() : '');
    processNotificationItem({
      id: sub.id || `test_real_${idx}_${rawTime}`,
      type: 'submission',
      name: cleanScholarName(sub.user || sub.userName || sub.name, email),
      email: email,
      rollNumber: roll,
      college: sub.college || 'GPREC',
      department: sub.department || sub.branch || 'CSM',
      testTitle: sub.testTitle || sub.test_title || 'Assessment Exam',
      score: sub.score,
      total: sub.total || sub.total_marks || 10,
      details: `Completed ${sub.testTitle || sub.test_title || 'Assessment Exam'} · Score: ${sub.score !== undefined ? sub.score : 0}/${sub.total || sub.total_marks || 10}`,
      _sortTime: rawTime
    }, 'test');
  });

  // 4. Process genuine user activity from usersList (Real student logins & registrations)
  (usersList || []).forEach((u, idx) => {
    if (!u || u.is_deleted || u.is_blocked) return;
    const email = (u.email || '').toLowerCase().trim();
    if (
      !email ||
      !email.includes('@') ||
      email.includes('@scholar.lumixora.com') ||
      email.includes('anonymous') ||
      /^[a-z0-9]{18,}@/i.test(email) ||
      email.startsWith('guest_')
    ) return;

    const roll = u.rollNumber || (email.endsWith('@gprec.ac.in') ? email.split('@')[0].toUpperCase() : '');
    const cleanName = cleanScholarName(u.name, email);
    const rawTime = (u.created_at_raw ? u.created_at_raw : null) || (u.last_login ? new Date(u.last_login).getTime() : null) || (u.created_at || u.createdAt || u.timestamp ? parseItemTime(u) : null);
    if (!rawTime || isNaN(rawTime)) return;
    const dept = u.department || u.branch || 'CSM';
    const col = u.college || 'GPREC';

    // If registered recently or active login:
    const isLogin = !!u.last_login;
    processNotificationItem({
      id: `usr_${isLogin ? 'login' : 'reg'}_${u.id || u.uid || email}_${rawTime}`,
      type: isLogin ? 'login' : 'register',
      name: cleanName,
      email: email,
      rollNumber: roll,
      role: u.role || 'user',
      college: col,
      department: dept,
      details: isLogin 
        ? `Active login session · ${dept} (${col}) ${roll ? `· Roll: ${roll}` : ''}`
        : `New scholar onboarded · ${dept} (${col}) ${roll ? `· Roll: ${roll}` : ''}`,
      _sortTime: rawTime
    }, 'user');
  });

  const all = Array.from(map.values());
  all.sort((a, b) => (b._sortTime || 0) - (a._sortTime || 0));
  return all.slice(0, 100);
};

// Mark all read helper
export const markNotificationsAsRead = (notifications) => {
  const readSet = getReadIds();
  (notifications || []).forEach(n => readSet.add(n.id));
  setReadIds(readSet);

  const stored = getStoredNotifications();
  const updated = stored.map(n => ({ ...n, read: true }));
  setStoredNotifications(updated);
};

// Mark single read helper
export const markSingleNotificationRead = (notifId) => {
  if (!notifId) return;
  const readSet = getReadIds();
  readSet.add(notifId);
  setReadIds(readSet);

  const stored = getStoredNotifications();
  const updated = stored.map(n => n.id === notifId ? { ...n, read: true } : n);
  setStoredNotifications(updated);
};

// Dismiss single notification helper
export const dismissSingleNotification = (notifId) => {
  if (!notifId) return;
  const clearedIds = getClearedIds();
  clearedIds.add(notifId);
  setClearedIds(clearedIds);

  const stored = getStoredNotifications();
  const filtered = stored.filter(n => n.id !== notifId);
  setStoredNotifications(filtered);
};

// Clear notifications helper
export const clearNotificationsStorage = async (currentNotifications = []) => {
  try {
    const now = Date.now();
    setClearedTimestamp(now);

    const clearedIds = getClearedIds();
    (currentNotifications || []).forEach(n => {
      if (n.id) clearedIds.add(n.id);
    });
    setClearedIds(clearedIds);

    localStorage.removeItem(NOTIF_STORAGE_KEY);
    setReadIds(new Set());
  } catch (e) {
    console.warn('Clear notifications error:', e);
  }
};

/**
 * Dispatches instant mobile push notifications and email alerts directly to the Founder's phone.
 * Uses ntfy.sh instant mobile push (vibration + sound) and EmailJS.
 */
export const sendFounderMobileAlert = async ({
  title = '🔔 Lumixora Payment Alert',
  message = '',
  priority = 'urgent',
  clickUrl = 'https://lumixora-93cca.web.app/#founder'
}) => {
  // 1. Instant Mobile Push Notification via ntfy.sh (pings phone & vibrates in < 1s)
  try {
    fetch('https://ntfy.sh/lumixora-founder-sowban-9346476055', {
      method: 'POST',
      headers: {
        'Title': title,
        'Priority': priority,
        'Tags': 'moneybag,bell,zap',
        'Click': clickUrl,
        'Actions': `view, Open Founder Portal, ${clickUrl}, clear=true`
      },
      body: message
    }).catch(() => {});
  } catch (e) {}

  // 2. Email alert to Founder's Gmail inbox (pings Gmail on mobile)
  try {
    if (emailjs && typeof emailjs.send === 'function') {
      emailjs.send(
        'service_ya5r1pk',
        'template_h3jbqrj',
        {
          to_name: 'Founder Shaik Sowban',
          to_email: '249XA33106@gprec.ac.in',
          message: `${title}\n\n${message}\n\nOpen Founder Portal to Approve: ${clickUrl}`
        },
        '9-0dhY139CBiyCxBJ'
      ).catch(() => {});
    }
  } catch (e) {}

  // 3. Web Push / Native System Notification if permission granted
  try {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/favicon.ico'
      });
    }
  } catch (e) {}
};

export const notifyFounderPayment = (paymentData) => {
  if (!paymentData) return;
  
  // Instant mobile alert to founder's phone
  sendFounderMobileAlert({
    title: `💰 ₹10 Payment Verified: ${paymentData.name || 'Scholar'}`,
    message: `Scholar ${paymentData.name || 'Scholar'} (${paymentData.college || 'Institution'}) paid ₹10 via ${paymentData.txId || 'Verified'}. Access activated.`,
    priority: 'high'
  });

  return recordFounderNotification({
    type: 'payment',
    name: paymentData.name || 'Scholar',
    email: paymentData.email || '',
    role: paymentData.role || 'user',
    college: paymentData.college || 'External College',
    department: paymentData.department || 'CSE',
    amount: paymentData.amount || 10,
    txId: paymentData.txId || 'MANUAL-UPI',
    details: `₹${paymentData.amount || 10} One-Time Platform Access Fee Verified · Tx: ${paymentData.txId || 'Verified'}`
  });
};

export const notifyFounderAmbassadorApplication = (appData) => {
  if (!appData) return;
  return recordFounderNotification({
    type: 'ambassador_application',
    name: appData.name || 'Scholar Applicant',
    email: appData.email || '',
    phone: appData.phone || '',
    college: appData.college || 'University',
    department: appData.department || 'Engineering',
    year: appData.year || 'Student',
    role: 'ambassador_applicant',
    appId: appData.appId || '',
    rollNumber: appData.rollNumber || '',
    linkedin: appData.linkedin || '',
    whyJoin: appData.whyJoin || '',
    priorExperience: appData.priorExperience || '',
    status: appData.status || 'pending_review',
    details: `Campus Ambassador Application [${appData.appId || 'N/A'}] · ${appData.college || 'College'} (${appData.department || 'Dept'}) · WhatsApp: ${appData.phone || 'N/A'}`
  });
};

export const notifyFounderAmbassadorReferral = (refData) => {
  if (!refData) return;
  return recordFounderNotification({
    type: 'ambassador_referral',
    name: refData.scholarName || 'New Scholar',
    email: refData.scholarEmail || '',
    college: refData.college || 'College',
    department: refData.department || '',
    role: 'scholar',
    details: `🎟️ Ambassador Referral: ${refData.scholarName || 'Scholar'} joined using Code [${refData.code || 'N/A'}] · ${refData.college || 'College'}`
  });
};

/**
 * Submits a new ₹10 UPI payment verification request to Founder Shaik Sowban's queue.
 * Strictly prevents duplicate submissions across students.
 */
export const submitPendingFeePayment = async ({
  name = 'Scholar',
  email = '',
  college = 'Academic Institution',
  department = 'CSE',
  amount = 10,
  utr = ''
}) => {
  if (!email || !utr) return { success: false, reason: 'Email and UTR are required.' };
  const cleanEmail = email.toLowerCase().trim();
  const cleanUtr = utr.trim().replace(/^UTR-?/i, '');
  const nowIso = new Date().toISOString();

  try {
    // 1. Check for Duplicate UTR in Supabase
    if (supabase && typeof supabase.from === 'function') {
      const { data: existingNotifs } = await supabase
        .from('founder_notifications')
        .select('*')
        .in('type', ['payment', 'payment_pending']);

      if (existingNotifs && existingNotifs.length > 0) {
        for (const n of existingNotifs) {
          const nUtr = (n.meta?.utr || n.meta?.cleanUtr || n.meta?.txId || '').replace(/^UTR-?/i, '').trim();
          const nEmail = (n.meta?.email || '').toLowerCase().trim();
          if (nUtr && nUtr === cleanUtr) {
            // If already verified or submitted by ANOTHER user: strictly block!
            if (nEmail && nEmail !== cleanEmail) {
              return {
                success: false,
                duplicate: true,
                reason: `Duplicate UTR Blocked: Reference [${cleanUtr}] has already been submitted or claimed by another account. Re-using UTRs across students is strictly prohibited.`
              };
            }
            // If already verified for the same user: return verified!
            if (n.meta?.status === 'verified' || n.meta?.is_verified === true || n.type === 'payment') {
              return {
                success: true,
                status: 'verified',
                isVerified: true,
                utr: cleanUtr,
                notificationId: n.id
              };
            }
          }
        }
      }
    }

    // 2. Insert new pending verification record
    const notifTitle = `⏳ Pending ₹10 Fee Verification: ${name}`;
    const notifMessage = `Scholar ${name} (${cleanEmail}) from ${college} submitted UTR [UTR-${cleanUtr}] for ₹10 Platform Fee verification.`;
    const notifMeta = {
      id: `pay_pending_${Date.now()}_${cleanUtr.slice(-4)}`,
      utr: cleanUtr,
      cleanUtr: cleanUtr,
      txId: `UTR-${cleanUtr}`,
      email: cleanEmail,
      name: name,
      college: college,
      department: department,
      amount: amount,
      status: 'pending_verification',
      is_verified: false,
      submittedAt: nowIso
    };

    let insertedId = null;
    if (supabase && typeof supabase.from === 'function') {
      const { data, error } = await supabase.from('founder_notifications').insert([{
        title: notifTitle,
        message: notifMessage,
        type: 'payment_pending',
        meta: notifMeta,
        read: false
      }]).select();

      if (!error && data && data.length > 0) {
        insertedId = data[0].id;
      }

      // 3. Dispatch instant mobile alert to Founder's phone (Push + Email)
      sendFounderMobileAlert({
        title: `🔔 ₹10 Fee Submitted: ${name}`,
        message: `Scholar ${name} (${college}) submitted UTR [UTR-${cleanUtr}]. Tap to verify and approve.`,
        priority: 'urgent'
      });
    }

    return {
      success: true,
      status: 'pending_verification',
      isVerified: false,
      utr: cleanUtr,
      notificationId: insertedId,
      submittedAt: nowIso
    };
  } catch (err) {
    console.warn("submitPendingFeePayment error:", err);
    return { success: false, reason: err.message || 'Submission failed. Please check network connection.' };
  }
};

/**
 * Checks the live verification status of a submitted UTR from Supabase.
 */
export const checkUtrVerificationStatus = async (cleanUtr, email) => {
  if (!cleanUtr) return { status: 'none', isVerified: false };
  const targetUtr = cleanUtr.replace(/^UTR-?/i, '').trim();
  const targetEmail = (email || '').toLowerCase().trim();

  try {
    if (supabase && typeof supabase.from === 'function') {
      const { data, error } = await supabase
        .from('founder_notifications')
        .select('*')
        .in('type', ['payment', 'payment_pending'])
        .order('id', { ascending: false });

      if (!error && data && data.length > 0) {
        for (const n of data) {
          const nUtr = (n.meta?.utr || n.meta?.cleanUtr || n.meta?.txId || '').replace(/^UTR-?/i, '').trim();
          const nEmail = (n.meta?.email || '').toLowerCase().trim();

          if (nUtr === targetUtr || (targetEmail && nEmail === targetEmail)) {
            if (n.meta?.status === 'verified' || n.meta?.is_verified === true || n.type === 'payment') {
              return { status: 'verified', isVerified: true, notification: n };
            }
            if (n.meta?.status === 'rejected') {
              return { status: 'rejected', isVerified: false, reason: n.meta?.rejection_reason || 'UTR not found on bank statement.' };
            }
            if (n.meta?.status === 'pending_verification' || n.type === 'payment_pending') {
              return { status: 'pending_verification', isVerified: false, notification: n };
            }
          }
        }
      }
    }
  } catch (e) {
    console.warn("checkUtrVerificationStatus notice:", e);
  }

  return { status: 'pending_verification', isVerified: false };
};

/**
 * Founder Portal Action: Approves and activates a scholar who paid ₹10.
 * Updates both founder_notifications and users table in Supabase in real-time.
 */
export const approveFeePayment = async (notificationId, paymentMeta = {}) => {
  if (!notificationId) return { success: false, reason: 'Notification ID required' };
  const nowIso = new Date().toISOString();
  const utr = paymentMeta.utr || paymentMeta.cleanUtr || '';
  const email = (paymentMeta.email || '').toLowerCase().trim();
  const name = paymentMeta.name || 'Scholar';

  try {
    // 1. Update founder_notifications row
    if (supabase && typeof supabase.from === 'function') {
      const updatedMeta = {
        ...paymentMeta,
        status: 'verified',
        is_verified: true,
        verified_at: nowIso
      };
      await supabase.from('founder_notifications').update({
        type: 'payment',
        title: `College Fee Received: ${name}`,
        message: `₹10 One-Time Platform Access Fee Verified · Tx: UTR-${utr}`,
        meta: updatedMeta,
        read: true
      }).eq('id', notificationId);

      // 2. Update users table in Supabase
      if (email) {
        const { data: userRows } = await supabase.from('users').select('*').ilike('email', email);
        if (userRows && userRows.length > 0) {
          const userRow = userRows[0];
          const raw = userRow.name || '';
          let meta = {};
          if (raw.includes('{')) {
            try { meta = JSON.parse(raw.substring(raw.indexOf('{'))); } catch (e) {}
          }
          const clean = raw.includes('{') ? raw.split('{')[0].trim() : raw;
          const updatedUserMeta = {
            ...meta,
            oneTimeFeePaid: true,
            feeAmount: 10,
            feePaidAt: nowIso,
            feeTxId: `UTR-${utr}`,
            status: 'verified'
          };
          const packedName = `${clean} ${JSON.stringify(updatedUserMeta)}`;
          await supabase.from('users').update({
            name: packedName,
            is_approved: true
          }).eq('id', userRow.id);
        }
      }
    }

    return { success: true, message: `Payment verified for ${name}! Access unlocked.` };
  } catch (err) {
    console.error("approveFeePayment error:", err);
    return { success: false, reason: err.message };
  }
};

/**
 * Founder Portal Action: Rejects a fake or unverifiable UTR.
 */
export const rejectFeePayment = async (notificationId, reason = 'Transaction not found on bank statement') => {
  if (!notificationId) return { success: false, reason: 'Notification ID required' };
  try {
    if (supabase && typeof supabase.from === 'function') {
      const { data: row } = await supabase.from('founder_notifications').select('meta').eq('id', notificationId).single();
      const currentMeta = row?.meta || {};
      const updatedMeta = {
        ...currentMeta,
        status: 'rejected',
        is_verified: false,
        rejection_reason: reason,
        rejected_at: new Date().toISOString()
      };
      await supabase.from('founder_notifications').update({
        meta: updatedMeta,
        read: true
      }).eq('id', notificationId);
    }
    return { success: true };
  } catch (err) {
    console.error("rejectFeePayment error:", err);
    return { success: false, reason: err.message };
  }
};

// Default private push channel for founder alerts (Powered by ntfy protocol)
const NTFY_TOPIC = import.meta.env.VITE_FOUNDER_ALERT_TOPIC || 'lumixora-founder-alerts-secure';

export async function notifyFounder({ type, userName, userEmail, role, college, meta }) {
  try {
    const timestampStr = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' });

    let title = 'Lumixora Activity Alert';
    let message = '';
    let tags = 'bell';
    let clickUrl = 'https://lumixora.in/';

    switch (type) {
      case 'INTERN_LOGIN':
        title = `Batch 01 Intern Login: ${userName || userEmail}`;
        message = `Intern: ${userName || 'Active Intern'}\nEmail: ${userEmail}\nTrack: ${role || 'Batch 01 Intern'}\nCollege: ${college || 'GPREC'}\nTime: ${timestampStr} (${dateStr})`;
        tags = 'mortarboard,key,zap';
        clickUrl = 'https://lumixora.in/#intern-portal';
        break;

      case 'USER_REGISTER':
        title = `New User Registered: ${userName || userEmail}`;
        message = `New User: ${userName || 'New Scholar'}\nEmail: ${userEmail}\nCollege: ${college || 'N/A'}\nTime: ${timestampStr} (${dateStr})`;
        tags = 'tada,user,sparkles';
        clickUrl = 'https://lumixora.in/#dashboard';
        break;

      case 'USER_LOGIN':
        title = `User Signed In: ${userName || userEmail}`;
        message = `User: ${userName || 'Student'}\nEmail: ${userEmail}\nRole: ${role || 'student'}\nTime: ${timestampStr} (${dateStr})`;
        tags = 'door,wave';
        clickUrl = 'https://lumixora.in/#dashboard';
        break;

      case 'GPREC_LOGIN':
        title = `GPREC Student Login: ${userName || userEmail}`;
        message = `Student: ${userName || 'Scholar'}\nRoll/Email: ${userEmail}\nTime: ${timestampStr} (${dateStr})`;
        tags = 'classical_building,shield';
        clickUrl = 'https://gprec.lumixora.in/';
        break;

      case 'DELIVERABLE_SUBMIT':
        title = `Intern Shipped Deliverable: ${userName}`;
        message = `Intern: ${userName} (${role || 'Intern'})\nMilestone: ${meta || 'Sprint Deliverable'}\nTime: ${timestampStr}`;
        tags = 'rocket,package';
        clickUrl = 'https://lumixora.in/#intern-portal';
        break;

      case 'LEAD_EVALUATION':
        title = `Lead Evaluated: ${userName}`;
        message = `Candidate: ${userName} (${role || 'Intern'})\nEvaluation: ${meta || 'Evaluated'}\nTime: ${timestampStr}`;
        tags = 'star,award,check';
        clickUrl = 'https://lumixora.in/#intern-portal';
        break;

      case 'PAYMENT':
        title = `Fee Payment Received: Rs ${meta || '399'}`;
        message = `User: ${userName}\nEmail: ${userEmail}\nAmount: Rs ${meta || '399'}\nTime: ${timestampStr}`;
        tags = 'moneybag,gem';
        clickUrl = 'https://lumixora.in/#founder-portal';
        break;

      case 'TEST_ALERT':
        title = `🔔 Lumixora Mobile Alert Test`;
        message = `Founder Mobile Push is 100% Active!\nConnected Topic: ${NTFY_TOPIC}\nRecipient: Shaik Sowban\nTime: ${timestampStr} (${dateStr})`;
        tags = 'white_check_mark,sparkles,iphone';
        clickUrl = 'https://lumixora.in/#founder-portal';
        break;

      default:
        title = `Lumixora Security Event`;
        message = `${userName || userEmail} performed action: ${type}\nTime: ${timestampStr}`;
        tags = 'bell';
    }

    // Strip non-ASCII characters from HTTP headers to avoid ByteString errors
    const safeHeaderTitle = title.replace(/[^\x00-\x7F]/g, '');

    // 1. Instant Mobile Push Notification via ntfy.sh (Sends directly to founder's phone)
    const ntfyPromise = fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: 'POST',
      headers: {
        'Title': safeHeaderTitle,
        'Priority': 'urgent',
        'Tags': tags,
        'Click': clickUrl
      },
      body: message
    }).catch(err => {
      console.warn('[FounderAlert] Push dispatch notice:', err.message);
    });

    // 2. Browser Native Notification (if granted on Founder's device)
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: message,
          icon: '/lumixora_logo_icon.png'
        });
      } catch (_) {}
    }

    // 3. Log into Firestore for real-time admin audit trail
    let dbPromise = Promise.resolve();
    if (internshipDb) {
      dbPromise = addDoc(collection(internshipDb, 'founder_mobile_notifications'), {
        type,
        userName: userName || 'Unknown',
        userEmail: userEmail || 'unknown@lumixora.in',
        role: role || 'Student',
        college: college || 'GPREC',
        meta: meta || '',
        createdAt: serverTimestamp(),
        timestampFormatted: `${dateStr} ${timestampStr}`
      }).catch(err => {
        console.warn('[FounderAlert] Firestore log notice:', err.message);
      });
    }

    await Promise.race([
      Promise.all([ntfyPromise, dbPromise]),
      new Promise(resolve => setTimeout(resolve, 2000)) // Non-blocking: max 2s
    ]);

    return { success: true, topic: NTFY_TOPIC };
  } catch (err) {
    console.warn('[FounderNotificationService] Handled notice:', err);
    return { success: false, error: err.message };
  }
}

/**
 * Request browser push notification permission on founder's mobile or laptop
 */
export async function requestMobileNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (_) {
    return false;
  }
}

/**
 * Returns current active ntfy push topic for founder phone alerts
 */
export function getFounderAlertTopic() {
  return NTFY_TOPIC;
}

/**
 * Triggers a real test notification to founder's phone via ntfy.sh & web push
 */
export async function testFounderMobileNotification() {
  return notifyFounder({
    type: 'TEST_ALERT',
    userName: 'Founder Shaik Sowban',
    userEmail: 'founder@lumixora.com',
    role: 'Founder',
    college: 'Enterprise HQ'
  });
}

export async function sendInternPasscodeEmail({ email, name, internId, roleTitle, passcode, accessPin, type = 'LOGIN_CONFIRMATION' }) {
  if (!email || !passcode) {
    return { success: false, error: 'Missing email or passcode' };
  }

  const payload = {
    email,
    name,
    internId,
    roleTitle,
    passcode,
    accessPin,
    type
  };

  const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const targetUrls = isLocal
    ? ['https://lumixora.in/api/send-intern-passcode', 'https://lumixora.pages.dev/api/send-intern-passcode', '/api/send-intern-passcode']
    : ['/api/send-intern-passcode', 'https://lumixora.in/api/send-intern-passcode'];

  let lastError = null;
  for (const url of targetUrls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        return { success: true, message: 'Passcode sent successfully from careers@lumixora.in' };
      }
      if (data.error) {
        lastError = data.error;
      }
    } catch (err) {
      lastError = err.message;
    }
  }

  return { success: false, error: lastError || 'Failed to dispatch passcode email' };
}
