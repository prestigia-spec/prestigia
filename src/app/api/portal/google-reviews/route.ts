import { NextResponse } from 'next/server';
import { getGoogleReviews, updateGoogleReviewReply, upsertGoogleReviews } from '@/lib/db';
import { GoogleReview } from '@/lib/types';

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

    const reviews = await getGoogleReviews(businessId, branchId);
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching Google reviews:', error);
    return NextResponse.json(
      { error: 'Error al consultar las reseñas de Google' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { reviewId, replyText, repliedBy, repliedByRole } = body;

    if (!reviewId || !replyText) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos (reviewId, replyText)' },
        { status: 400 }
      );
    }

    const updated = await updateGoogleReviewReply(reviewId, replyText, repliedBy, repliedByRole);
    if (!updated) {
      return NextResponse.json(
        { error: 'Reseña de Google no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Respuesta guardada con éxito' });
  } catch (error) {
    console.error('Error updating Google review reply:', error);
    return NextResponse.json(
      { error: 'Error al actualizar la respuesta' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { businessId, branchId, branchName, authorName, rating, text } = body;

    if (!businessId || !text || !String(text).trim()) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos (businessId, text)' },
        { status: 400 }
      );
    }

    const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const review: GoogleReview = {
      id: `manual-g-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      businessId: String(businessId),
      branchId: branchId ? String(branchId) : 'main',
      branchName: String(branchName || '').trim() || 'Sede Principal',
      authorName: String(authorName || '').trim() || 'Cliente Google Maps',
      rating: numericRating,
      text: String(text).trim(),
      relativeTime: 'Hoy',
      status: 'unanswered',
      createdAt: new Date().toISOString(),
    };

    await upsertGoogleReviews([review]);

    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error('Error creating manual Google review:', error);
    return NextResponse.json(
      { error: 'Error al registrar la reseña de Google Maps' },
      { status: 500 }
    );
  }
}
