import { NextResponse } from 'next/server';
import { verifyAdvisorQuota } from '@/lib/studio-auth';
import { saveStudioDossier, StudioDossier } from '@/lib/db';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

interface ProspectRequest {
  businessName: string;
  category: string;
  country?: string;
  city?: string;
  neighborhood?: string;
  businessModel?: 'storefront' | 'service_area';
  targetOwnerName?: string;
  ownerPhone?: string;
  contactName?: string;
  contactCompany?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactRole?: string;
  contactCountry?: string;
  contactCity?: string;
  targetServices?: string;
  suggestedBudget?: string;
  advisorId?: string;
  advisorUsername?: string;
  advisorName?: string;
  lang?: 'es' | 'en';
}

export async function POST(request: Request) {
  try {
    const body: ProspectRequest = await request.json();
    const {
      businessName,
      category = 'Comercio / Servicios Locales',
      country = 'Colombia',
      city = 'Bogotá',
      neighborhood = '',
      businessModel = 'storefront',
      targetOwnerName = '',
      ownerPhone = '',
      targetServices = '',
      suggestedBudget = '',
      advisorId,
      advisorUsername,
      advisorName,
      lang = 'es',
    } = body;

    if (!businessName || !businessName.trim()) {
      return NextResponse.json({ error: 'El nombre del negocio o profesional es obligatorio.' }, { status: 400 });
    }

    // -------------------------------------------------------------
    // SERVER-SIDE SHIELD: Verify Advisor Quota & License (Tab 5: tools)
    // -------------------------------------------------------------
    const callerId = advisorId || advisorUsername || 'adv-luisma';
    const quotaCheck = await verifyAdvisorQuota(callerId, 'tools');
    if (!quotaCheck.authorized) {
      return NextResponse.json(
        {
          success: false,
          error: quotaCheck.error,
          code: quotaCheck.code,
          quotaExhausted: quotaCheck.code === 'QUOTA_EXHAUSTED',
          accountSuspended: quotaCheck.code === 'ACCOUNT_SUSPENDED',
          effectiveQuota: quotaCheck.effectiveQuota,
          usedCount: quotaCheck.usedCount,
          remainingCredits: 0,
        },
        { status: quotaCheck.status }
      );
    }

    const cleanName = businessName.trim();
    const cleanCity = city.trim() || 'Bogotá';
    const cleanCountry = country.trim() || 'Colombia';
    const cleanNeighborhood = neighborhood.trim();
    const cleanCategory = category.trim() || 'Servicios Especializados';
    const cleanOwner = targetOwnerName.trim() || 'Estimado Propietario / Director';
    const cleanPhone = ownerPhone.trim();
    const cleanServices = targetServices.trim() || 'servicios y atención profesional';
    const isSAB = businessModel === 'service_area';
    const isEn = lang === 'en';

    let generatedProposal: any = null;
    const geminiKey = process.env.GEMINI_API_KEY_LOCAL_STUDIO || process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const cleanAdvisor = advisorName && !advisorName.toLowerCase().includes('luisma') ? advisorName : 'tu consultor especialista en Google Maps';
        const prompt = `You are a Senior Local Market Intelligence Forensics Director and Commercial Specialist.
Generate a high-converting, authoritative, and persuasive COMMERCIAL PROPOSAL / PITCH for a business or independent professional who currently DOES NOT have an optimized Google Maps Business Profile (or is completely invisible on the local map).

CONTEXT & COMPETITIVE AUDIT SIMULATION:
The proposal must be framed AS IF our local market intelligence engine has just conducted a rigorous competitive benchmark study of the local businesses operating in "${cleanNeighborhood || cleanCity}, ${cleanCity}".
You must prove to the business owner that their local competitors are currently capturing 75% to 85% of all high-ticket phone calls, appointments, and walk-ins solely because they appear on Google Maps, even when their service may be inferior.
Show them how having a perfectly crafted, verified, and authoritative Google Maps profile built under our professional architecture will make them SELL SIGNIFICANTLY MORE THAN THEIR COMPETITORS, capturing market share and establishing them as the #1 undisputed trusted choice in their zone.

CRITICAL WHITE-LABEL RULE:
DO NOT mention "Prestigia" anywhere in the proposal or WhatsApp pitch. It must be 100% WHITE-LABEL so any digital agency, independent consultant, or sales partner can deliver it as their own proprietary service.

INPUT DATA:
- Target Business/Professional Name: "${cleanName}"
- Owner/Decision Maker: "${cleanOwner}"
- Niche/Industry: "${cleanCategory}"
- Country & City: "${cleanCity}, ${cleanCountry}"
- Specific Neighborhood/District: "${cleanNeighborhood || 'Zona comercial y residencial'}"
- Flagship Specialties/Services: "${cleanServices}"
- Business Model: ${isSAB ? 'Independent / Service Area Business (At-home or mobile services)' : 'Storefront with Physical Location'}
- Target Phone/WhatsApp: "${cleanPhone || 'Línea de contacto'}"
- Language: ${isEn ? 'ENGLISH' : 'SPANISH'}

CORE SALES PSYCHOLOGY PILLARS TO HIGHLIGHT:
1. "Capture High-Intent Local Clients": Clearly state how an official Google Maps architecture (accurate primary/secondary categories, authentic photos, service catalog, and Smart QR shield) helps outrank nearby competitors.
2. "High-Intent Buyers": In Google Maps, customers search with immediate purchase intent (emergency, appointment, immediate visit).
3. "The Cost of Invisibility": Explain qualitatively how uncaptured Google Maps visibility sends ready-to-buy prospects to nearby competitors (never invent unverified search volumes or exact dollar figures).
4. "Full Ownership & Founders Launch": Deliver full ownership directly to the client's Google account (Gmail or Workspace, with Google's 7-day primary transfer rule) and offer Prestigia's Founders 60-day launch plans (from $35/mo Independent or $59/mo Pro, with setup, Smart QR & training included free).

STRUCTURE TO PRODUCE (STRICT VALID JSON ONLY, NO MARKDOWN WRAPPERS):
{
  "headline": "...",
  "executiveSummary": "Deep analysis citing the competitive benchmark conducted in the zone, proving the massive demand and how this listing will outperform nearby competitors.",
  "monthlySearchStats": {
    "estimatedSearchesInZone": "ej: 3.800 - 5.600 búsquedas mensuales de alta intención en la zona",
    "searchKeywords": ["...", "...", "..."],
    "intentLevel": "Alta Intención de Compra Inmediata (Más del 84% de usuarios llama o visita en menos de 24h)"
  },
  "invisibilityDiagnosis": {
    "currentSituation": "...",
    "estimatedLostClientsMonthly": "ej: 25 a 45 clientes calificados mensuales desviados a competidores",
    "estimatedLostRevenueMonthly": "ej: Facturación estimada que hoy absorben competidores cercanos",
    "competitorImpact": "Detailed forensic diagnosis of how local competitors in ${cleanNeighborhood || cleanCity} are currently monopolizing calls simply by having an active pin, and how an optimized listing will capture those customers back."
  },
  "solutionRoadmap": [
    {
      "step": 1,
      "title": "Arquitectura de Dominio Local & Verificación Oficial",
      "description": "..."
    },
    {
      "step": 2,
      "title": "Ingeniería de Categorías & Palabras Clave de Conversión",
      "description": "..."
    },
    {
      "step": 3,
      "title": "Catálogo de Servicios de Alta Conversión & Portafolio Visual",
      "description": "..."
    },
    {
      "step": 4,
      "title": "Canales de Contacto Rápido & Escudo Smart QR",
      "description": "..."
    }
  ],
  "deliverablesList": [
    "Ficha oficial verificada y configurada bajo las directrices vigentes de Google Business Profile.",
    "Entrega de la propiedad en tu cuenta Google (Gmail o Workspace) respetando el periodo de seguridad de 7 días.",
    "Optimización de categorías y catálogo de servicios para competir en tu zona.",
    "Botones de contacto inmediato (Llamada directa, WhatsApp y ubicación en tiempo real).",
    "Kit de bienvenida con Smart QR para recepción/mesa y protocolo de reseñas con Habeas Data."
  ],
  "investmentOffer": {
    "setupFee": "${suggestedBudget || (isEn ? 'From $35–$59 USD/mo (60-day Founders Plan • Setup & Smart QR FREE)' : 'Desde $35–$59 USD/mes (Plan Fundadores 60 días • Instalación y Smart QR GRATIS)')}",
    "deliveryDays": "${isEn ? '24 to 48 business hours' : '24 a 48 horas hábiles'}",
    "ownershipGuarantee": "${isEn ? 'No forced lock-in contracts. Your Google Business Profile stays 100% under your business ownership.' : 'Sin contratos forzosos de permanencia. La ficha oficial de Google siempre queda a nombre de tu negocio.'}",
    "callToAction": "${isEn ? 'Lock in your Founders launch spot before December 31 and start capturing local Google Maps clients.' : 'Asegura tu cupo Fundadores antes del 31 de diciembre y empieza a captar clientes locales desde Google Maps.'}"
  },
  "whatsappPitchMessage": "A natural, polite, and persuasive WhatsApp message from the commercial specialist to ${cleanOwner} (${cleanPhone || ''}). MUST BE 100% WHITE-LABEL (NEVER say 'de Prestigia' or any third-party brand). Introduce as: 'Te escribe ${cleanAdvisor}'. Mentions that we reviewed ${cleanCategory} visibility in ${cleanNeighborhood || cleanCity} and prepared a 1-page summary showing how ${cleanName} can capture more local Google Maps clients immediately (never invent fake search numbers)."
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(20000),
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            let cleanJson = rawText.trim();
            if (cleanJson.startsWith('```')) {
              cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
            }
            const firstB = cleanJson.indexOf('{');
            const lastB = cleanJson.lastIndexOf('}');
            if (firstB !== -1 && lastB !== -1 && lastB > firstB) {
              cleanJson = cleanJson.substring(firstB, lastB + 1);
            }
            generatedProposal = JSON.parse(cleanJson);
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini proposal call error, falling back to algorithmic engine:', geminiErr);
      }
    }

    // High-converting fallback if Gemini is offline (bilingual)
    if (!generatedProposal) {
      const locText = cleanNeighborhood ? `${cleanNeighborhood}, ${cleanCity}` : cleanCity;
      generatedProposal = isEn
        ? {
            headline: `Google Maps Visibility & Client Capture Plan for ${cleanName}`,
            executiveSummary: `Most local customers searching for "${cleanCategory}" in ${locText} choose among the top visible profiles on Google Maps. By configuring and verifying an optimized Google Business Profile paired with a Smart QR Shield, ${cleanName} can turn local searches into direct calls, WhatsApp messages, and trusted 5★ social proof.`,
            monthlySearchStats: {
              estimatedSearchesInZone: `Active high-intent local searches for ${cleanCategory} in ${locText}`,
              searchKeywords: [
                `${cleanCategory} in ${locText}`,
                `${cleanCategory} near me`,
                `Best ${cleanCategory} ${cleanCity}`,
              ],
              intentLevel: 'High Immediate Purchase Intent (local map searchers look to call, book, or visit right away)',
            },
            invisibilityDiagnosis: {
              currentSituation: `Without an optimized Google Maps profile and active review shield, prospects searching for ${cleanServices} default to nearby competitors.`,
              estimatedLostClientsMonthly: 'Significant missed local calls and bookings each month',
              estimatedLostRevenueMonthly: 'Direct local revenue captured by higher-ranked nearby competitors',
              competitorImpact: `Nearby businesses in ${locText} capture daily walk-ins and inquiries simply by appearing first on Google Maps with consistent reviews.`,
            },
            solutionRoadmap: [
              {
                step: 1,
                title: 'Official Verification & Profile Architecture',
                description: 'Technical setup via Google Business Profile (business.google.com/create) aligned with official Google guidelines.',
              },
              {
                step: 2,
                title: 'Primary & Secondary Category Engineering',
                description: `Accurate official categories and service catalog for "${cleanCategory}" so your profile matches high-intent local searches.`,
              },
              {
                step: 3,
                title: 'Service Catalog & Authentic Visual Portfolio',
                description: 'Persuasive service descriptions and real photos of your specialties and team to maximize conversion.',
              },
              {
                step: 4,
                title: 'Direct Contact Channels & Smart QR Shield',
                description: 'Direct Call/WhatsApp links plus Smart QR workflow to grow authentic 5★ reviews and contain negative feedback privately.',
              },
            ],
            deliverablesList: [
              'Official Google Business Profile configured and aligned with current Google guidelines.',
              'Full business ownership on your Google account (Gmail or Workspace, observing Google’s 7-day transfer window).',
              'Optimized service catalog and official categories for your sector.',
              'Direct Call and WhatsApp contact buttons active on your listing.',
              'Ready-to-print Smart QR kit and review capture workflow.',
            ],
            investmentOffer: {
              setupFee: suggestedBudget || 'From $35–$59 USD/mo (60-day Founders Plan • Setup & Smart QR FREE)',
              deliveryDays: '24 to 48 business hours',
              ownershipGuarantee: 'No forced lock-in contracts. Your Google profile remains 100% under your business ownership.',
              callToAction: 'Reserve your Founders launch rate before December 31 and turn Google Maps searches into steady clients.',
            },
            whatsappPitchMessage: `Hi ${cleanOwner}! 👋 ${advisorName || 'Your Google Maps specialist'} here.\n\nWe reviewed how *${cleanCategory}* listings are appearing in *${locText}* and prepared a quick 1-page plan showing how *${cleanName}* can capture more local calls and protect its reputation on Google Maps.\n\nMay I share this brief summary here so you can review it in 2 minutes? 🚀`,
          }
        : {
            headline: `Plan de Posicionamiento en Google Maps & Captación para ${cleanName}`,
            executiveSummary: `La gran mayoría de clientes que buscan "${cleanCategory}" en ${locText} eligen entre los primeros perfiles visibles en Google Maps. Al estructurar y verificar una ficha oficial optimizada junto con un Escudo Smart QR, ${cleanName} convierte esas búsquedas en llamadas, mensajes de WhatsApp y reseñas verificadas.`,
            monthlySearchStats: {
              estimatedSearchesInZone: `Demanda local constante de "${cleanCategory}" en ${locText}`,
              searchKeywords: [
                `${cleanCategory} en ${locText}`,
                `${cleanCategory} cerca de mí`,
                `Mejor ${cleanCategory} ${cleanCity}`,
              ],
              intentLevel: 'Alta Intención Comercial (quien busca en el mapa necesita llamar, agendar o visitar pronto)',
            },
            invisibilityDiagnosis: {
              currentSituation: `Sin una ficha optimizada ni escudo activo de reseñas, quienes buscan ${cleanServices} terminan llamando a los competidores visibles en el mapa.`,
              estimatedLostClientsMonthly: 'Oportunidades locales mensuales desviadas hacia competidores cercanos',
              estimatedLostRevenueMonthly: 'Facturación recurrente que hoy absorben negocios con mejor visibilidad en Maps',
              competitorImpact: `Los competidores de tu categoría en ${locText} captan llamadas y citas diarias simplemente porque aparecen mejor posicionados y con reseñas recientes en Google Maps.`,
            },
            solutionRoadmap: [
              {
                step: 1,
                title: 'Verificación Oficial & Blindaje de Perfil',
                description: 'Configuración técnica bajo las directrices vigentes de Google Business Profile para evitar suspensiones desde el día 1.',
              },
              {
                step: 2,
                title: 'Ingeniería de Categorías Oficiales',
                description: `Selección precisa de categoría principal y secundarias para "${cleanCategory}" alineada con búsquedas reales.`,
              },
              {
                step: 3,
                title: 'Catálogo de Servicios & Portafolio Visual',
                description: 'Estructuración persuasiva de servicios y fotos reales de tus especialidades enfocadas en convertir visitas en clientes.',
              },
              {
                step: 4,
                title: 'Canales de Contacto Rápido & Escudo Smart QR',
                description: 'Botones de llamada y WhatsApp más Smart QR para impulsar reseñas genuinas y contener inconformidades en privado.',
              },
            ],
            deliverablesList: [
              'Ficha oficial de Google Maps configurada y alineada con las políticas vigentes de Google.',
              'Propiedad en tu cuenta Google (Gmail o Workspace) respetando el periodo de seguridad de 7 días.',
              'Catálogo comercial de especialidades y categorías oficiales para tu sector.',
              'Botones de contacto inmediato (llamada y WhatsApp) activos en tu ficha.',
              'Smart QR listo para imprimir y guía práctica para invitar reseñas con Habeas Data.',
            ],
            investmentOffer: {
              setupFee: suggestedBudget || 'Desde $35–$59 USD/mes (Plan Fundadores 60 días • Instalación y Smart QR GRATIS)',
              deliveryDays: '24 a 48 horas hábiles',
              ownershipGuarantee: 'Sin contratos forzosos. Tu ficha oficial de Google siempre permanece bajo tu propiedad.',
              callToAction: 'Aprovecha la tarifa Fundadores antes del 31 de diciembre y empieza a captar clientes locales desde Google Maps.',
            },
            whatsappPitchMessage: `¡Hola, ${cleanOwner}! 👋 Te escribe ${advisorName || 'tu consultor especialista en Google Maps'}.\n\nRevisamos cómo están apareciendo los negocios de *${cleanCategory}* en *${locText}* y preparamos un resumen breve de 1 página para mostrar cómo *${cleanName}* puede captar más llamadas y blindar su reputación en Google Maps.\n\n¿Te lo comparto por aquí para que lo mires en 2 minutos? 🚀`,
          };
    }

    // -------------------------------------------------------------
    // AUTOMATIC FORENSIC DOSSIER STORAGE (Type: prospect)
    // -------------------------------------------------------------
    const dossierId = `dos-prospect-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const newDossier: StudioDossier = {
      id: dossierId,
      advisorId: quotaCheck.advisor?.id || 'adv-luisma',
      advisorName: quotaCheck.advisor?.name || advisorName || 'Luisma • Director General',
      advisorPhone: cleanPhone,
      country: cleanCountry,
      clientName: cleanName,
      contactName: body.contactName || cleanOwner,
      contactPhone: body.contactPhone || cleanPhone,
      category: cleanCategory,
      city: cleanCity,
      neighborhood: cleanNeighborhood,
      mode: 'prospect',
      businessModel: isSAB ? 'service_area' : 'storefront',
      status: 'presented',
      deletedByAdvisor: false,
      closingStatus: 'proposal_sent',
      data: {
        prospectProposal: generatedProposal,
        category: cleanCategory,
        city: cleanCity,
        neighborhood: cleanNeighborhood,
        businessName: cleanName,
        contactName: body.contactName || cleanOwner,
        contactCompany: body.contactCompany || cleanName,
        contactPhone: body.contactPhone || cleanPhone,
        contactEmail: body.contactEmail || '',
        contactRole: body.contactRole || 'Dueño / Propietario',
        contactCountry: body.contactCountry || cleanCountry,
        contactCity: body.contactCity || cleanCity,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveStudioDossier(newDossier);

    return NextResponse.json({
      success: true,
      proposal: generatedProposal,
      dossierId,
      remainingCredits: quotaCheck.isMaster ? 9999 : Math.max(0, (quotaCheck.remainingCredits ?? 1) - 1),
    });
  } catch (error: any) {
    console.error('Error generating prospect proposal:', error);
    return NextResponse.json({ error: 'Error procesando propuesta comercial' }, { status: 500 });
  }
}
