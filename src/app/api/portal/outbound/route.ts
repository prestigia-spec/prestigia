import { NextRequest, NextResponse } from 'next/server';
import { getOutboundClicks, recordOutboundClick } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const branchId = searchParams.get('branchId') || undefined;

    if (!businessId) {
      return NextResponse.json({ error: 'businessId is required' }, { status: 400 });
    }

    const events = await getOutboundClicks(businessId, branchId);
    return NextResponse.json(
      { success: true, events },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching outbound clicks:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const businessId = typeof body.businessId === 'string' ? body.businessId.trim() : '';
    const branchId = typeof body.branchId === 'string' ? body.branchId.trim() : undefined;
    const category = body.category === 'menu' ? 'menu' : 'social';
    const channel = typeof body.channel === 'string' ? body.channel.trim() : category;

    if (!businessId || businessId === 'demo') {
      return NextResponse.json({ success: true, skipped: true });
    }

    const event = await recordOutboundClick(businessId, branchId, category, channel);
    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error('Error recording outbound click:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
