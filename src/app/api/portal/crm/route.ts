import { NextRequest, NextResponse } from 'next/server';
import { getPortalCrmData, savePortalCrmData } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    if (!businessId) {
      return NextResponse.json({ error: 'businessId is required' }, { status: 400 });
    }
    const data = await getPortalCrmData(businessId);
    return NextResponse.json(
      { success: true, ...data },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('Error fetching CRM data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businessId, contacts, pastGiveaways } = body;
    if (!businessId || businessId === 'demo') {
      return NextResponse.json({ success: true, skipped: true });
    }
    const ok = await savePortalCrmData(businessId, { contacts, pastGiveaways });
    return NextResponse.json({ success: ok });
  } catch (error) {
    console.error('Error saving CRM data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
