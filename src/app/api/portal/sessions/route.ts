import { NextResponse } from 'next/server';
import {
  registerOrRefreshDeviceSession,
  requestLoginApproval,
  pollLoginRequest,
  decideLoginRequest,
  blockDevice,
  unblockDevice,
  verifyDeviceSessionStatus,
  logoutDeviceSession,
  revokeDeviceSession,
} from '@/lib/session-manager';
import { DeviceType } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function extractGeoFromRequest(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ipAddress = forwardedFor
    ? forwardedFor.split(',')[0].trim()
    : realIp
    ? realIp.trim()
    : '127.0.0.1';

  let rawCountryCode = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  )
    .trim()
    .toUpperCase();

  const rawCity = request.headers.get('x-vercel-ip-city') || '';
  let city = rawCity ? decodeURIComponent(rawCity) : undefined;
  let country: string | undefined = undefined;

  if ((!rawCountryCode || rawCountryCode === 'XX') && ipAddress && ipAddress !== '127.0.0.1' && ipAddress !== '::1') {
    try {
      const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(ipAddress)}`, {
        signal: AbortSignal.timeout(1500),
      });
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        if (geoData?.success !== false) {
          if (geoData.country_code) rawCountryCode = String(geoData.country_code).trim().toUpperCase();
          if (geoData.city && !city) city = String(geoData.city).trim();
          if (geoData.country) country = String(geoData.country).trim();
        }
      }
    } catch {
      // ignore timeout/network errors on fallback geo lookup
    }
  }

  if (rawCountryCode && rawCountryCode !== 'XX') {
    try {
      const displayNames = new Intl.DisplayNames(['es'], { type: 'region' });
      country = displayNames.of(rawCountryCode) || country || rawCountryCode;
    } catch {
      country = country || rawCountryCode;
    }
  }

  return {
    ipAddress,
    countryCode: rawCountryCode && rawCountryCode !== 'XX' ? rawCountryCode : undefined,
    country,
    city,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // 1. Poll status of a login approval request
    if (action === 'poll-request') {
      const requestId = searchParams.get('requestId');
      const businessId = searchParams.get('businessId') || undefined;
      if (!requestId) {
        return NextResponse.json({ error: 'Falta requestId' }, { status: 400 });
      }
      const pollResult = await pollLoginRequest(requestId, businessId);
      return NextResponse.json({ success: true, ...pollResult });
    }

    // 2. Default: Verify heartbeat, active sessions, blocked devices, and pending requests
    const businessId = searchParams.get('businessId') || '';
    const branchId = searchParams.get('branchId') || undefined;
    const deviceId = searchParams.get('deviceId') || '';

    if (!businessId) {
      return NextResponse.json({ error: 'Falta businessId' }, { status: 400 });
    }

    const geo = await extractGeoFromRequest(request);
    const status = await verifyDeviceSessionStatus(deviceId, businessId, branchId, geo);
    return NextResponse.json(
      {
        success: true,
        ...status,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error in GET /api/portal/sessions:', error);
    return NextResponse.json({ error: 'Error verificando estado de sesión' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    // Helper: read client IP & geolocation
    const geo = await extractGeoFromRequest(request);
    const ipAddress = geo.ipAddress;

    // 1. REQUEST LOGIN (2FA Handshake between devices)
    if (action === 'request-login') {
      const {
        deviceId,
        deviceName,
        deviceType,
        os,
        browser,
        businessId,
        branchId,
        branchName,
        userRole,
        username,
      } = body;

      if (!deviceId || !businessId || !branchId) {
        return NextResponse.json(
          { error: 'Faltan parámetros requeridos de dispositivo' },
          { status: 400 }
        );
      }

      const result = await requestLoginApproval({
        deviceId,
        deviceName: deviceName || 'Dispositivo Desconocido',
        deviceType: (deviceType as DeviceType) || 'desktop',
        os: os || 'Desconocido',
        browser: browser || 'Navegador Web',
        ipAddress,
        country: geo.country,
        countryCode: geo.countryCode,
        city: geo.city,
        businessId,
        branchId,
        branchName: branchName || 'Sede Principal',
        userRole: userRole || 'branch_manager',
        username: username || 'usuario',
      });

      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    // 2. DECIDE LOGIN REQUEST (Approved or Rejected by active device)
    if (action === 'decide-request') {
      const { requestId, decision, deciderDeviceId, deciderDeviceName, businessId } = body;

      if (!requestId || !decision || !deciderDeviceId) {
        return NextResponse.json(
          { error: 'Faltan parámetros (requestId, decision, deciderDeviceId)' },
          { status: 400 }
        );
      }

      const result = await decideLoginRequest({
        requestId,
        decision,
        deciderDeviceId,
        deciderDeviceName,
        businessId,
      });

      return NextResponse.json(result);
    }

    // 3. BLOCK DEVICE (Owner blacklist)
    if (action === 'block-device') {
      const { deviceId, deviceName, deviceType, os, browser, blockedBy, reason, branchId, branchName, businessId } = body;

      if (!deviceId) {
        return NextResponse.json({ error: 'Falta deviceId' }, { status: 400 });
      }

      const blockedEntry = await blockDevice({
        deviceId,
        deviceName,
        deviceType: (deviceType as DeviceType) || 'desktop',
        os,
        browser,
        blockedBy: blockedBy || 'Administrador Central',
        reason,
        branchId,
        branchName,
        businessId,
      });

      return NextResponse.json({
        success: true,
        blockedDevice: blockedEntry,
        message: 'Dispositivo bloqueado exitosamente',
      });
    }

    // 4. UNBLOCK DEVICE (Owner removal from blacklist)
    if (action === 'unblock-device') {
      const { deviceId, unblockedBy, businessId } = body;

      if (!deviceId) {
        return NextResponse.json({ error: 'Falta deviceId' }, { status: 400 });
      }

      const unblocked = await unblockDevice(deviceId, unblockedBy || 'Administrador Central', businessId);
      return NextResponse.json({
        success: unblocked,
        message: unblocked ? 'Dispositivo desbloqueado' : 'Dispositivo no encontrado en lista negra',
      });
    }

    // 5. REGISTER OR REFRESH A DEVICE SESSION DIRECTLY
    if (action === 'register') {
      const {
        deviceId,
        deviceName,
        deviceType,
        os,
        browser,
        businessId,
        branchId,
        branchName,
        userRole,
        username,
      } = body;

      if (!deviceId || !businessId || !branchId) {
        return NextResponse.json(
          { error: 'Faltan parámetros requeridos de dispositivo' },
          { status: 400 }
        );
      }

      const result = await registerOrRefreshDeviceSession({
        deviceId,
        deviceName: deviceName || 'Dispositivo Desconocido',
        deviceType: (deviceType as DeviceType) || 'desktop',
        os: os || 'Desconocido',
        browser: browser || 'Navegador Web',
        ipAddress,
        country: geo.country,
        countryCode: geo.countryCode,
        city: geo.city,
        businessId,
        branchId,
        branchName: branchName || 'Sede Principal',
        userRole: userRole || 'branch_manager',
        username: username || 'usuario',
      });

      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    // 6. HEARTBEAT / DISPLACEMENT CHECK
    if (action === 'heartbeat') {
      const { deviceId, businessId, branchId } = body;
      if (!deviceId || !businessId) {
        return NextResponse.json({ error: 'Falta deviceId o businessId' }, { status: 400 });
      }

      const status = await verifyDeviceSessionStatus(deviceId, businessId, branchId);
      return NextResponse.json({
        success: true,
        ...status,
      });
    }

    // 7. EXPLICIT LOGOUT
    if (action === 'logout') {
      const { deviceId, businessId } = body;
      if (deviceId) {
        await logoutDeviceSession(deviceId, businessId);
      }
      return NextResponse.json({ success: true, message: 'Sesión cerrada exitosamente' });
    }

    // 8. REMOTE REVOKE BY OWNER
    if (action === 'revoke') {
      const { targetDeviceId, revokedBy, businessId } = body;
      if (!targetDeviceId) {
        return NextResponse.json({ error: 'Falta targetDeviceId' }, { status: 400 });
      }

      const revoked = await revokeDeviceSession(targetDeviceId, revokedBy || 'Administrador Central', businessId);
      return NextResponse.json({ success: revoked, message: 'Dispositivo revocado' });
    }

    return NextResponse.json({ error: 'Acción no soportada' }, { status: 400 });
  } catch (error) {
    console.error('Error in POST /api/portal/sessions:', error);
    return NextResponse.json({ error: 'Error procesando solicitud de sesión' }, { status: 500 });
  }
}
