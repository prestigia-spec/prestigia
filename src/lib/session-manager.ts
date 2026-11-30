import fs from 'fs';
import path from 'path';
import { getSupabase } from './supabase';
import {
  DeviceSession,
  DeviceAuditLog,
  UserRole,
  DeviceType,
  BlockedDevice,
  LoginApprovalRequest,
} from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

interface SessionsStorage {
  sessions: DeviceSession[];
  auditLogs: DeviceAuditLog[];
  blockedDevices: BlockedDevice[];
  loginRequests: LoginApprovalRequest[];
}

function emptyStore(): SessionsStorage {
  return {
    sessions: [],
    auditLogs: [],
    blockedDevices: [],
    loginRequests: [],
  };
}

function ensureLocalSessionsFile(): SessionsStorage {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(SESSIONS_FILE)) {
      const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        blockedDevices: Array.isArray(parsed.blockedDevices) ? parsed.blockedDevices : [],
        loginRequests: Array.isArray(parsed.loginRequests) ? parsed.loginRequests : [],
      };
    }
    const initial = emptyStore();
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  } catch (e) {
    console.warn('Local sessions.json read fallback:', e);
    return emptyStore();
  }
}

function writeLocalSessionsFile(data: SessionsStorage): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Local sessions.json write fallback:', e);
  }
}

function trimStore(store: SessionsStorage): SessionsStorage {
  return {
    sessions: store.sessions.slice(0, 60),
    auditLogs: store.auditLogs.slice(0, 200),
    blockedDevices: store.blockedDevices.slice(0, 100),
    loginRequests: store.loginRequests.slice(0, 50),
  };
}

async function loadSessionStore(businessId: string): Promise<SessionsStorage> {
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();

      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        const raw = brandingObj.__sessionStore;
        if (raw && typeof raw === 'object') {
          return {
            sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
            auditLogs: Array.isArray(raw.auditLogs) ? raw.auditLogs : [],
            blockedDevices: Array.isArray(raw.blockedDevices) ? raw.blockedDevices : [],
            loginRequests: Array.isArray(raw.loginRequests) ? raw.loginRequests : [],
          };
        }
        return emptyStore();
      }
    } catch (err) {
      console.warn('Supabase loadSessionStore fallback:', err);
    }
  }
  return ensureLocalSessionsFile();
}

async function saveSessionStore(businessId: string, store: SessionsStorage): Promise<void> {
  const trimmed = trimStore(store);
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();

      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        brandingObj.__sessionStore = trimmed;

        const { error } = await supabase
          .from('businesses')
          .update({ branding: brandingObj })
          .eq('id', businessId);

        if (error) {
          console.error('Supabase saveSessionStore error:', error.message);
        }
        return;
      }
    } catch (err) {
      console.error('Supabase saveSessionStore exception:', err);
    }
  }
  writeLocalSessionsFile(trimmed);
}

async function findBusinessIdByDeviceOrRequest(opts: { deviceId?: string; requestId?: string }): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data: rows } = await supabase.from('businesses').select('id, branding');
    if (!Array.isArray(rows)) return null;
    for (const row of rows) {
      const s = row?.branding?.__sessionStore;
      if (!s || typeof s !== 'object') continue;
      if (opts.deviceId && Array.isArray(s.sessions) && s.sessions.some((x: any) => x.deviceId === opts.deviceId)) {
        return row.id;
      }
      if (opts.requestId && Array.isArray(s.loginRequests) && s.loginRequests.some((x: any) => x.requestId === opts.requestId)) {
        return row.id;
      }
    }
  } catch (err) {
    console.warn('findBusinessIdByDeviceOrRequest error:', err);
  }
  return null;
}

export async function isDeviceBlocked(deviceId: string, businessId?: string): Promise<boolean> {
  const bid = businessId || (await findBusinessIdByDeviceOrRequest({ deviceId })) || '';
  const store = await loadSessionStore(bid);
  return store.blockedDevices.some((b) => b.deviceId === deviceId);
}

export async function getBlockedDevices(businessId: string = ''): Promise<BlockedDevice[]> {
  const store = await loadSessionStore(businessId);
  return store.blockedDevices;
}

export async function blockDevice(params: {
  deviceId: string;
  deviceName?: string;
  deviceType?: DeviceType;
  os?: string;
  browser?: string;
  blockedBy: string;
  reason?: string;
  branchId?: string;
  branchName?: string;
  businessId?: string;
}): Promise<BlockedDevice> {
  const bid = params.businessId || (await findBusinessIdByDeviceOrRequest({ deviceId: params.deviceId })) || '';
  const store = await loadSessionStore(bid);
  const now = new Date().toISOString();

  store.blockedDevices = store.blockedDevices.filter((b) => b.deviceId !== params.deviceId);

  const blockedEntry: BlockedDevice = {
    deviceId: params.deviceId,
    deviceName: params.deviceName || 'Dispositivo',
    deviceType: params.deviceType || 'desktop',
    os: params.os,
    browser: params.browser,
    blockedAt: now,
    blockedBy: params.blockedBy,
    reason: params.reason || 'Bloqueado por la administración central (vacaciones o seguridad)',
    branchId: params.branchId,
    branchName: params.branchName,
  };

  store.blockedDevices.unshift(blockedEntry);

  const session = store.sessions.find((s) => s.deviceId === params.deviceId);
  if (session) {
    session.status = 'blocked';
    session.displacedByDeviceName = `Bloqueado por ${params.blockedBy}`;
    session.displacedAt = now;
  }

  store.auditLogs.unshift({
    id: `aud_${Date.now()}_block`,
    timestamp: now,
    businessId: bid || session?.businessId || '',
    branchId: params.branchId || session?.branchId || 'general',
    branchName: params.branchName || session?.branchName || 'Administración Central',
    deviceId: params.deviceId,
    deviceName: params.deviceName || session?.deviceName || 'Dispositivo',
    deviceType: params.deviceType || session?.deviceType || 'desktop',
    userRole: 'owner',
    username: params.blockedBy,
    event: 'device_blocked',
    details: `Dispositivo bloqueado por ${params.blockedBy}. Motivo: ${blockedEntry.reason}`,
  });

  await saveSessionStore(bid, store);
  return blockedEntry;
}

export async function unblockDevice(
  deviceId: string,
  unblockedBy: string,
  businessId?: string
): Promise<boolean> {
  const bid = businessId || (await findBusinessIdByDeviceOrRequest({ deviceId })) || '';
  const store = await loadSessionStore(bid);
  const now = new Date().toISOString();

  const found = store.blockedDevices.find((b) => b.deviceId === deviceId);
  if (!found) return false;

  store.blockedDevices = store.blockedDevices.filter((b) => b.deviceId !== deviceId);

  const session = store.sessions.find((s) => s.deviceId === deviceId);
  if (session && session.status === 'blocked') {
    session.status = 'logged_out';
  }

  store.auditLogs.unshift({
    id: `aud_${Date.now()}_unblock`,
    timestamp: now,
    businessId: bid,
    branchId: found.branchId || 'general',
    branchName: found.branchName || 'Administración Central',
    deviceId,
    deviceName: found.deviceName,
    deviceType: found.deviceType,
    userRole: 'owner',
    username: unblockedBy,
    event: 'device_unblocked',
    details: `Dispositivo desbloqueado por ${unblockedBy}. Acceso restablecido.`,
  });

  await saveSessionStore(bid, store);
  return true;
}

export async function registerOrRefreshDeviceSession(payload: {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  os: string;
  browser: string;
  ipAddress?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  businessId: string;
  branchId: string;
  branchName: string;
  userRole: UserRole;
  username: string;
}): Promise<{
  session: DeviceSession;
  displacedSession?: DeviceSession;
  activeCount: number;
}> {
  const store = await loadSessionStore(payload.businessId);
  const now = new Date().toISOString();

  const existingIdx = store.sessions.findIndex((s) => s.deviceId === payload.deviceId);
  let displacedSession: DeviceSession | undefined = undefined;

  if (payload.userRole === 'owner') {
    const activeOwnerSessions = store.sessions.filter(
      (s) =>
        s.userRole === 'owner' &&
        s.businessId === payload.businessId &&
        s.status === 'active' &&
        s.deviceId !== payload.deviceId
    );

    if (activeOwnerSessions.length >= 1) {
      activeOwnerSessions.forEach((toDisplace) => {
        toDisplace.status = 'displaced';
        toDisplace.displacedByDeviceName = payload.deviceName;
        toDisplace.displacedAt = now;
        displacedSession = { ...toDisplace };

        store.auditLogs.unshift({
          id: `aud_${Date.now()}_disp_owner_${Math.random().toString(36).slice(2, 5)}`,
          timestamp: now,
          businessId: toDisplace.businessId,
          branchId: toDisplace.branchId,
          branchName: toDisplace.branchName,
          deviceId: toDisplace.deviceId,
          deviceName: toDisplace.deviceName,
          deviceType: toDisplace.deviceType,
          userRole: 'owner',
          username: toDisplace.username,
          event: 'displaced_limit_exceeded',
          details: `Sesión de Dueño cerrada automáticamente en "${toDisplace.deviceName}" por política de 1 sola pantalla activa. Acceso transferido a "${payload.deviceName}".`,
        });
      });
    }
  } else {
    const activeBranchSessions = store.sessions.filter(
      (s) =>
        s.userRole !== 'owner' &&
        s.branchId === payload.branchId &&
        s.status === 'active' &&
        s.deviceId !== payload.deviceId
    );

    if (activeBranchSessions.length >= 2) {
      activeBranchSessions.sort(
        (a, b) => new Date(a.loginAt).getTime() - new Date(b.loginAt).getTime()
      );
      const toDisplace = activeBranchSessions[0];
      toDisplace.status = 'displaced';
      toDisplace.displacedByDeviceName = payload.deviceName;
      toDisplace.displacedAt = now;
      displacedSession = { ...toDisplace };

      store.auditLogs.unshift({
        id: `aud_${Date.now()}_disp`,
        timestamp: now,
        businessId: toDisplace.businessId,
        branchId: toDisplace.branchId,
        branchName: toDisplace.branchName,
        deviceId: toDisplace.deviceId,
        deviceName: toDisplace.deviceName,
        deviceType: toDisplace.deviceType,
        userRole: toDisplace.userRole,
        username: toDisplace.username,
        event: 'displaced_limit_exceeded',
        details: `Sesión desplazada por superar límite de 2 dispositivos por sede. Nuevo dispositivo: "${payload.deviceName}".`,
      });
    }
  }

  const wasAlreadyActive = existingIdx !== -1 && store.sessions[existingIdx].status === 'active';
  let currentSession: DeviceSession;
  if (existingIdx !== -1) {
    store.sessions[existingIdx] = {
      ...store.sessions[existingIdx],
      ...payload,
      status: 'active',
      lastActiveAt: now,
      displacedByDeviceName: undefined,
      displacedAt: undefined,
    };
    currentSession = store.sessions[existingIdx];
  } else {
    currentSession = {
      ...payload,
      loginAt: now,
      lastActiveAt: now,
      status: 'active',
    };
    store.sessions.unshift(currentSession);
  }

  // Avoid duplicate login_success spam on every page refresh if already active within last 2 minutes
  const recentSameLogin =
    wasAlreadyActive &&
    store.auditLogs.some(
      (l) =>
        l.deviceId === payload.deviceId &&
        l.event === 'login_success' &&
        Date.now() - new Date(l.timestamp).getTime() < 2 * 60 * 1000
    );

  if (!recentSameLogin) {
    const locParts = [payload.city, payload.country].filter(Boolean).join(', ');
    const locSuffix = locParts ? ` • ${locParts}` : '';
    const ipSuffix = payload.ipAddress ? ` • IP ${payload.ipAddress}` : '';
    store.auditLogs.unshift({
      id: `aud_${Date.now()}_login`,
      timestamp: now,
      businessId: payload.businessId,
      branchId: payload.branchId,
      branchName: payload.branchName,
      deviceId: payload.deviceId,
      deviceName: payload.deviceName,
      deviceType: payload.deviceType,
      ipAddress: payload.ipAddress,
      country: payload.country,
      countryCode: payload.countryCode,
      city: payload.city,
      userRole: payload.userRole,
      username: payload.username,
      event: 'login_success',
      details: `Inicio de sesión exitoso desde ${payload.deviceName} (${payload.os} - ${payload.browser})${locSuffix}${ipSuffix}`,
    });
  }

  await saveSessionStore(payload.businessId, store);

  const activeCount = store.sessions.filter(
    (s) => s.branchId === payload.branchId && s.status === 'active'
  ).length;

  return { session: currentSession, displacedSession, activeCount };
}

export async function requestLoginApproval(payload: {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  os: string;
  browser: string;
  ipAddress?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  businessId: string;
  branchId: string;
  branchName: string;
  userRole: UserRole;
  username: string;
}): Promise<{
  requiresApproval: boolean;
  request?: LoginApprovalRequest;
  session?: DeviceSession;
  activeDeviceName?: string;
  blocked?: boolean;
  error?: string;
}> {
  const store = await loadSessionStore(payload.businessId);
  const now = new Date().toISOString();

  if (store.blockedDevices.some((b) => b.deviceId === payload.deviceId)) {
    return {
      requiresApproval: false,
      blocked: true,
      error: 'Este dispositivo se encuentra bloqueado por la administración central.',
    };
  }

  if (payload.userRole === 'owner') {
    const res = await registerOrRefreshDeviceSession(payload);
    return { requiresApproval: false, session: res.session };
  }

  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  let updatedStore = false;
  store.sessions.forEach((s) => {
    if (s.status === 'active' && s.lastActiveAt) {
      const last = new Date(s.lastActiveAt).getTime();
      if (last < tenMinutesAgo) {
        s.status = 'logged_out';
        updatedStore = true;
      }
    }
  });
  if (updatedStore) {
    await saveSessionStore(payload.businessId, store);
  }

  const activeBranchSessions = store.sessions.filter(
    (s) =>
      s.userRole !== 'owner' &&
      s.branchId === payload.branchId &&
      s.status === 'active' &&
      s.deviceId !== payload.deviceId
  );

  const existingActive = store.sessions.find(
    (s) => s.deviceId === payload.deviceId && s.status === 'active'
  );
  if (existingActive) {
    existingActive.lastActiveAt = now;
    await saveSessionStore(payload.businessId, store);
    return { requiresApproval: false, session: existingActive };
  }

  // Allow up to 2 active devices per branch before requiring 2FA approval
  if (activeBranchSessions.length < 2) {
    const res = await registerOrRefreshDeviceSession(payload);
    return { requiresApproval: false, session: res.session };
  }

  store.loginRequests = store.loginRequests.filter(
    (r) => r.deviceId !== payload.deviceId || r.status === 'approved'
  );

  const expiresAt = new Date(Date.now() + 60000).toISOString();
  const request: LoginApprovalRequest = {
    requestId: `req_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    ...payload,
    createdAt: now,
    expiresAt,
    status: 'pending',
  };

  store.loginRequests.unshift(request);

  store.auditLogs.unshift({
    id: `aud_${Date.now()}_req`,
    timestamp: now,
    businessId: payload.businessId,
    branchId: payload.branchId,
    branchName: payload.branchName,
    deviceId: payload.deviceId,
    deviceName: payload.deviceName,
    deviceType: payload.deviceType,
    userRole: payload.userRole,
    username: payload.username,
    event: 'login_request_created',
    details: `Solicitud de acceso enviada al dispositivo principal activo (${activeBranchSessions[0].deviceName})`,
  });

  await saveSessionStore(payload.businessId, store);

  return {
    requiresApproval: true,
    request,
    activeDeviceName: activeBranchSessions[0].deviceName,
  };
}

export async function pollLoginRequest(
  requestId: string,
  businessId?: string
): Promise<{
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  session?: DeviceSession;
  error?: string;
}> {
  const bid = businessId || (await findBusinessIdByDeviceOrRequest({ requestId })) || '';
  const store = await loadSessionStore(bid);
  const req = store.loginRequests.find((r) => r.requestId === requestId);

  if (!req) {
    return { status: 'expired', error: 'Solicitud no encontrada o expirada' };
  }

  const now = new Date();
  if (req.status === 'pending' && new Date(req.expiresAt) < now) {
    req.status = 'expired';
    await saveSessionStore(bid || req.businessId, store);
    return { status: 'expired', error: 'La solicitud expiró sin respuesta del dispositivo principal.' };
  }

  if (req.status === 'approved') {
    const session = store.sessions.find(
      (s) => s.deviceId === req.deviceId && s.status === 'active'
    );
    return { status: 'approved', session };
  }

  return { status: req.status };
}

export async function getPendingRequestsForBranch(
  branchId: string,
  businessId: string
): Promise<LoginApprovalRequest[]> {
  const store = await loadSessionStore(businessId);
  const now = new Date();

  let changed = false;
  store.loginRequests.forEach((r) => {
    if (r.status === 'pending' && new Date(r.expiresAt) < now) {
      r.status = 'expired';
      changed = true;
    }
  });

  if (changed) {
    await saveSessionStore(businessId, store);
  }

  return store.loginRequests.filter(
    (r) => (branchId === 'all' || r.branchId === branchId) && r.status === 'pending'
  );
}

export async function decideLoginRequest(params: {
  requestId: string;
  decision: 'approved' | 'rejected';
  deciderDeviceId: string;
  deciderDeviceName?: string;
  businessId?: string;
}): Promise<{ success: boolean; session?: DeviceSession; error?: string }> {
  const bid = params.businessId || (await findBusinessIdByDeviceOrRequest({ requestId: params.requestId })) || '';
  const store = await loadSessionStore(bid);
  const now = new Date().toISOString();

  const req = store.loginRequests.find((r) => r.requestId === params.requestId);
  if (!req) {
    return { success: false, error: 'Solicitud no encontrada' };
  }

  if (req.status !== 'pending') {
    return { success: false, error: `La solicitud ya se encuentra ${req.status}` };
  }

  req.decidedAt = now;
  req.decidedByDeviceName = params.deciderDeviceName || 'Dispositivo Principal';

  if (params.decision === 'rejected') {
    req.status = 'rejected';

    store.auditLogs.unshift({
      id: `aud_${Date.now()}_rej`,
      timestamp: now,
      businessId: req.businessId,
      branchId: req.branchId,
      branchName: req.branchName,
      deviceId: req.deviceId,
      deviceName: req.deviceName,
      deviceType: req.deviceType,
      userRole: req.userRole,
      username: req.username,
      event: 'login_request_rejected',
      details: `Acceso denegado por ${req.decidedByDeviceName}`,
    });

    await saveSessionStore(req.businessId, store);
    return { success: true };
  }

  req.status = 'approved';

  const deciderSession = store.sessions.find((s) => s.deviceId === params.deciderDeviceId);
  if (deciderSession) {
    deciderSession.status = 'displaced';
    deciderSession.displacedByDeviceName = req.deviceName;
    deciderSession.displacedAt = now;
  }

  store.auditLogs.unshift({
    id: `aud_${Date.now()}_appr`,
    timestamp: now,
    businessId: req.businessId,
    branchId: req.branchId,
    branchName: req.branchName,
    deviceId: req.deviceId,
    deviceName: req.deviceName,
    deviceType: req.deviceType,
    userRole: req.userRole,
    username: req.username,
    event: 'login_request_approved',
    details: `Acceso autorizado por ${req.decidedByDeviceName}. Sesión transferida a ${req.deviceName}.`,
  });

  await saveSessionStore(req.businessId, store);

  const regResult = await registerOrRefreshDeviceSession({
    deviceId: req.deviceId,
    deviceName: req.deviceName,
    deviceType: req.deviceType,
    os: req.os,
    browser: req.browser,
    ipAddress: req.ipAddress,
    country: (req as any).country,
    countryCode: (req as any).countryCode,
    city: (req as any).city,
    businessId: req.businessId,
    branchId: req.branchId,
    branchName: req.branchName,
    userRole: req.userRole,
    username: req.username,
  });

  return { success: true, session: regResult.session };
}

export async function verifyDeviceSessionStatus(
  deviceId: string,
  businessId: string,
  branchId?: string,
  geo?: { ipAddress?: string; country?: string; countryCode?: string; city?: string }
): Promise<{
  isDisplaced: boolean;
  isBlocked: boolean;
  displacedByDeviceName?: string;
  displacedAt?: string;
  currentSession?: DeviceSession;
  activeSessions: DeviceSession[];
  blockedDevices: BlockedDevice[];
  auditLogs: DeviceAuditLog[];
  pendingRequests: LoginApprovalRequest[];
}> {
  const store = await loadSessionStore(businessId);
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();

  let dirty = false;

  // Expire stale sessions (>10 mins without heartbeat)
  const tenMinutesAgo = nowMs - 10 * 60 * 1000;
  store.sessions.forEach((s) => {
    if (s.status === 'active' && s.lastActiveAt && s.deviceId !== deviceId) {
      if (new Date(s.lastActiveAt).getTime() < tenMinutesAgo) {
        s.status = 'logged_out';
        dirty = true;
      }
    }
  });

  // Expire overdue login requests
  store.loginRequests.forEach((r) => {
    if (r.status === 'pending' && new Date(r.expiresAt).getTime() < nowMs) {
      r.status = 'expired';
      dirty = true;
    }
  });

  const found = store.sessions.find((s) => s.deviceId === deviceId);
  const isBlocked =
    store.blockedDevices.some((b) => b.deviceId === deviceId) ||
    (found ? found.status === 'blocked' : false);

  // Throttle heartbeat DB writes to once every 20 seconds per active device (or backfill geo)
  if (found && found.status === 'active' && !isBlocked) {
    const lastMs = found.lastActiveAt ? new Date(found.lastActiveAt).getTime() : 0;
    const needsGeoBackfill =
      Boolean(geo?.country && !found.country) ||
      Boolean(geo?.city && !found.city) ||
      Boolean(geo?.ipAddress && found.ipAddress !== geo.ipAddress);

    if (needsGeoBackfill && geo) {
      if (geo.ipAddress) found.ipAddress = geo.ipAddress;
      if (geo.country) found.country = geo.country;
      if (geo.countryCode) found.countryCode = geo.countryCode;
      if (geo.city) found.city = geo.city;
      const recentLoginLog = store.auditLogs.find(
        (l) => l.deviceId === found.deviceId && l.event === 'login_success' && !l.country
      );
      if (recentLoginLog) {
        if (geo.ipAddress) recentLoginLog.ipAddress = geo.ipAddress;
        if (geo.country) recentLoginLog.country = geo.country;
        if (geo.countryCode) recentLoginLog.countryCode = geo.countryCode;
        if (geo.city) recentLoginLog.city = geo.city;
      }
      dirty = true;
    }

    if (nowMs - lastMs > 20000) {
      found.lastActiveAt = now;
      dirty = true;
    }
  }

  if (dirty) {
    await saveSessionStore(businessId, store);
  }

  const isDisplaced = found ? found.status === 'displaced' : false;

  const activeSessions = store.sessions.filter((s) => {
    if (s.status !== 'active') return false;
    if (branchId && branchId !== 'all') return s.branchId === branchId;
    return s.businessId === businessId;
  });

  const pendingRequests =
    branchId && branchId !== 'all'
      ? store.loginRequests.filter((r) => r.branchId === branchId && r.status === 'pending')
      : store.loginRequests.filter((r) => r.status === 'pending');

  const auditLogs = store.auditLogs.filter((l) => {
    if (branchId && branchId !== 'all') return l.branchId === branchId;
    return l.businessId === businessId;
  });

  return {
    isDisplaced,
    isBlocked,
    displacedByDeviceName: found?.displacedByDeviceName,
    displacedAt: found?.displacedAt,
    currentSession: found,
    activeSessions,
    blockedDevices: store.blockedDevices,
    auditLogs,
    pendingRequests,
  };
}

export async function logoutDeviceSession(deviceId: string, businessId?: string): Promise<void> {
  const bid = businessId || (await findBusinessIdByDeviceOrRequest({ deviceId })) || '';
  const store = await loadSessionStore(bid);
  const now = new Date().toISOString();
  const session = store.sessions.find((s) => s.deviceId === deviceId);

  if (session) {
    session.status = 'logged_out';
    session.lastActiveAt = now;

    store.auditLogs.unshift({
      id: `aud_${Date.now()}_logout`,
      timestamp: now,
      businessId: session.businessId,
      branchId: session.branchId,
      branchName: session.branchName,
      deviceId: session.deviceId,
      deviceName: session.deviceName,
      deviceType: session.deviceType,
      userRole: session.userRole,
      username: session.username,
      event: 'logout',
      details: `Cierre voluntario de sesión en ${session.deviceName}`,
    });

    await saveSessionStore(session.businessId || bid, store);
  }
}

export async function revokeDeviceSession(
  targetDeviceId: string,
  revokedBy: string,
  businessId?: string
): Promise<boolean> {
  const bid = businessId || (await findBusinessIdByDeviceOrRequest({ deviceId: targetDeviceId })) || '';
  const store = await loadSessionStore(bid);
  const now = new Date().toISOString();
  const session = store.sessions.find((s) => s.deviceId === targetDeviceId);

  if (session) {
    session.status = 'displaced';
    session.displacedByDeviceName = `Revocado remotamente por ${revokedBy}`;
    session.displacedAt = now;

    store.auditLogs.unshift({
      id: `aud_${Date.now()}_revoke`,
      timestamp: now,
      businessId: session.businessId,
      branchId: session.branchId,
      branchName: session.branchName,
      deviceId: session.deviceId,
      deviceName: session.deviceName,
      deviceType: session.deviceType,
      userRole: session.userRole,
      username: session.username,
      event: 'remote_revoke',
      details: `Sesión revocada remotamente por la Administración Central (${revokedBy})`,
    });

    await saveSessionStore(session.businessId || bid, store);
    return true;
  }
  return false;
}
