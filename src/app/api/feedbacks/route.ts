import { NextResponse } from 'next/server';
import { createFeedback, getBranchOrBusiness, getFeedbacksByBusinessId, addCampaignParticipant, getCampaign } from '@/lib/db';
import { getClientIp, checkIpRateLimit, recordIpAction, sanitizeInput } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const branchId = searchParams.get('branchId') || undefined;

    if (!businessId) {
      return NextResponse.json(
        { error: 'Parámetro businessId requerido' },
        { status: 400 }
      );
    }

    const feedbacks = await getFeedbacksByBusinessId(businessId, branchId);
    return NextResponse.json(
      { success: true, feedbacks },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    return NextResponse.json(
      { error: 'Error al consultar las quejas' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const body = await request.json();
    const { businessId, rating, customerName, customerPhone, complaintReason, attendedBy, clubConsent, deviceId } = body;

    const isDemo = businessId === 'demo' || businessId === 'demo-main' || businessId === 'live';

    if (!businessId || !rating || !customerName || !customerPhone || !complaintReason) {
      return NextResponse.json(
        { error: 'Todos los campos son obligatorios' },
        { status: 400 }
      );
    }

    // 1. Sanitización estricta anti-inyección XSS y normalización telefónica internacional (E.164)
    const cleanCustomerName = sanitizeInput(customerName);
    const cleanComplaintReason = sanitizeInput(complaintReason);
    let rawDigits = customerPhone.replace(/[^0-9]/g, '');
    if (rawDigits.length === 10 && rawDigits.startsWith('3')) {
      rawDigits = `57${rawDigits}`;
    }
    const cleanCustomerPhone = rawDigits.length >= 7 ? `+${rawDigits.slice(0, 15)}` : customerPhone.trim();
    const cleanAttendedBy = attendedBy ? sanitizeInput(attendedBy) : undefined;

    // 2. Blindaje anti-spam inteligente (24h por Teléfono y por ID de Dispositivo, sin bloquear WiFi compartido)
    const cookieHeader = request.headers.get('cookie') || '';
    const cookieDeviceMatch = cookieHeader.match(/prestigia_device_id=([^;]+)/);
    const cleanDeviceId = sanitizeInput(String(deviceId || cookieDeviceMatch?.[1] || '')).trim();
    const phoneKey = `${cleanCustomerPhone}::${businessId}`;
    const deviceKey = cleanDeviceId ? `${cleanDeviceId}::${businessId}` : '';

    if (!isDemo && Number(rating) <= 3) {
      const phoneRate = checkIpRateLimit(phoneKey, 'feedback');
      if (!phoneRate.allowed) {
        return NextResponse.json(
          {
            error: `Ya registraste una opinión con este número el día de hoy. Por seguridad, solo se permite un reporte cada 24 horas (faltan aprox. ${phoneRate.remainingHours}h).`,
          },
          { status: 429 }
        );
      }
      if (deviceKey) {
        const deviceRate = checkIpRateLimit(deviceKey, 'feedback');
        if (!deviceRate.allowed) {
          return NextResponse.json(
            {
              error: `Ya registraste una opinión el día de hoy desde este dispositivo. Por seguridad, solo se permite un reporte cada 24 horas (faltan aprox. ${deviceRate.remainingHours}h).`,
            },
            { status: 429 }
          );
        }
      }
    }

    const resolved = await getBranchOrBusiness(businessId);
    if (!resolved) {
      if (isDemo) {
        return NextResponse.json({
          success: true,
          feedback: {
            id: `fb-demo-${Date.now()}`,
            businessId: 'demo',
            businessName: 'Tu Marca Comercial',
            branchId: 'demo-main',
            branchName: 'Sede Principal',
            rating: Number(rating),
            customerName: cleanCustomerName,
            customerPhone: cleanCustomerPhone,
            complaintReason: cleanComplaintReason,
            attendedBy: cleanAttendedBy,
            clubConsent: Boolean(clubConsent),
            category: 'Comercio Local',
            city: 'Sede Principal',
            locality: 'Ubicación Comercial',
            status: 'pending',
            createdAt: new Date().toISOString(),
          },
        }, { status: 201 });
      }
      return NextResponse.json(
        { error: 'Sede o negocio no encontrado' },
        { status: 404 }
      );
    }

    const { business, branch } = resolved;
    const feedbackCountry = (branch as any).country || business.baseline?.country || 'Colombia';
    const feedbackCity = branch.city || business.baseline?.city || 'Bogotá';
    const feedbackLocality = branch.locality || 'Principal';

    // Auto-inherit specific branch and brand metadata
    const feedback = await createFeedback({
      businessId: business.id,
      businessName: business.name,
      branchId: branch.id,
      branchName: branch.name,
      rating: Number(rating),
      customerName: cleanCustomerName,
      customerPhone: cleanCustomerPhone,
      complaintReason: cleanComplaintReason,
      attendedBy: cleanAttendedBy,
      clubConsent: Boolean(clubConsent),
      category: business.category || 'Comercio Local',
      country: feedbackCountry,
      city: feedbackCity,
      locality: feedbackLocality,
    });

    // Registrar bloqueo de 24 horas por teléfono y por ID de dispositivo (sin bloquear el WiFi compartido)
    if (!isDemo && Number(rating) <= 3) {
      recordIpAction(phoneKey, 'feedback');
      if (deviceKey) {
        recordIpAction(deviceKey, 'feedback');
      }
    }

    // Auto-register in campaign only if active AND customer provided a real phone + consent
    const isPlaceholderPhone = rawDigits === '573000000000' || rawDigits === '3000000000';
    const activeCampaign = await getCampaign(business.id, branch.id);
    if (activeCampaign && activeCampaign.active && Boolean(clubConsent) && !isPlaceholderPhone) {
      try {
        await addCampaignParticipant({
          businessId: business.id,
          businessName: business.name,
          nicheCategory: business.category || 'Gastronomía & Servicios',
          country: feedbackCountry,
          city: feedbackCity,
          locality: feedbackLocality,
          branchId: branch.id,
          branchName: branch.name,
          customerName: cleanCustomerName,
          customerPhone: cleanCustomerPhone,
          rating: Number(rating),
          attendedBy: cleanAttendedBy,
        });
      } catch (e) {
        console.error('Error auto-registering campaign participant:', e);
      }
    }

    const res = NextResponse.json({ success: true, feedback }, { status: 201 });
    if (cleanDeviceId) {
      res.cookies.set('prestigia_device_id', cleanDeviceId, {
        maxAge: 60 * 60 * 24,
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      });
    }
    return res;
  } catch (error) {
    console.error('Error creating feedback:', error);
    return NextResponse.json(
      { error: 'Error al registrar el reporte' },
      { status: 500 }
    );
  }
}
