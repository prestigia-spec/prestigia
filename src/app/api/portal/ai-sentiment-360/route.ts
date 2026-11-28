import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      businessName,
      category,
      branchName,
      lang = 'es',
      avgScore = 0,
      googleReviews = [],
      feedbacks = [],
      pillars = [],
    } = body;

    const isEn = lang === 'en';
    const cleanBiz = (businessName || (isEn ? 'Your Brand' : 'Tu Marca')).trim();
    const cleanCat = (category || (isEn ? 'Commercial Establishment' : 'Comercio & Servicios')).trim();
    const cleanBranch = (branchName || (isEn ? 'Main Location' : 'Sede Principal')).trim();

    const reviewsSummary = (Array.isArray(googleReviews) ? googleReviews : [])
      .slice(0, 15)
      .map((r: any) => `[Google ${r.rating}★] "${(r.text || '').slice(0, 140)}"`)
      .join('\n');

    const feedbacksSummary = (Array.isArray(feedbacks) ? feedbacks : [])
      .slice(0, 15)
      .map((f: any) => `[Queja Privada ${f.rating}★${f.attendedBy ? ` | Atendió: ${f.attendedBy}` : ''}] "${(f.complaintReason || '').slice(0, 140)}"`)
      .join('\n');

    const pillarsSummary = (Array.isArray(pillars) ? pillars : [])
      .map((p: any) => `- ${p.title}: ${p.hasData ? `${p.score}% (${p.totalMentions} menciones)` : 'Sin datos aún'}`)
      .join('\n');

    const totalVoices = (Array.isArray(googleReviews) ? googleReviews.length : 0) + (Array.isArray(feedbacks) ? feedbacks.length : 0);

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey && totalVoices > 0) {
      try {
        const prompt = `Eres un Director de Operaciones y Experiencia del Cliente (CX) analizando el negocio real "${cleanBiz}" (Rubro: ${cleanCat}, Alcance: ${cleanBranch}).

DATOS REALES RECOPILADOS (${totalVoices} voces reales):
- Índice de Salud Actual: ${avgScore}%
- Pilares de Experiencia:
${pillarsSummary || '- Sin pilares evaluados'}

- Reseñas Públicas en Google Maps:
${reviewsSummary || '(Aún no hay reseñas públicas en Google Maps)'}

- Quejas Privadas en Canal Interno (1 a 3 estrellas):
${feedbacksSummary || '(Sin quejas privadas registradas)'}

REGLAS ESTRICTAS:
1. Idioma de salida: ${isEn ? 'Inglés (English)' : 'Español'}.
2. Basado EXCLUSIVAMENTE en "${cleanBiz}" (${cleanCat}) y las opiniones reales arriba listadas. PROHIBIDO inventar platos, hamburguesas, productos, ni nombres de empleados que no aparezcan en los datos reales.
3. Si aún hay pocos datos (por ejemplo 0 reseñas de Google y solo quejas privadas), dilo con transparencia y enfócate en resolver exactamente las fricciones reales reportadas.
4. No hagas promesas numéricas garantizadas de ingresos o estrellas.

Responde ÚNICAMENTE un objeto JSON válido con esta estructura exacta:
{
  "macro": "Resumen ejecutivo de 2 a 3 frases sobre el estado real de ${cleanBiz} según sus ${totalVoices} opiniones.",
  "strengthsAnalysis": "Análisis de 2 frases sobre las fortalezas reales detectadas (o indicando que están en fase de recopilación de reseñas positivas si aún hay 0 en Google).",
  "frictionAnalysis": "Análisis de 2 a 3 frases sobre las fricciones reales específicas reportadas en las quejas o reseñas.",
  "shockProtocols": [
    {
      "num": "01",
      "title": "Título corto del protocolo adaptado al rubro ${cleanCat}",
      "responsible": "Rol operativo real (ej. Gerente de Sede / Encargado de Turno)",
      "action": "Acción operativa concreta para resolver la fricción detectada.",
      "contingency": "Qué hacer de inmediato si vuelve a ocurrir en sala.",
      "kpi": "Indicador de seguimiento operativo"
    },
    {
      "num": "02",
      "title": "Segundo protocolo operativo",
      "responsible": "Rol operativo",
      "action": "Acción concreta",
      "contingency": "Plan de contingencia",
      "kpi": "Indicador"
    },
    {
      "num": "03",
      "title": "Tercer protocolo de seguimiento y recuperación 5★",
      "responsible": "Gerencia / Recepción",
      "action": "Acción concreta",
      "contingency": "Plan de contingencia",
      "kpi": "Indicador"
    }
  ]
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(12000),
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 1200,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            let clean = rawText.trim();
            if (clean.startsWith('```')) {
              clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
            }
            const parsed = JSON.parse(clean);
            if (parsed && parsed.macro && Array.isArray(parsed.shockProtocols)) {
              return NextResponse.json({
                success: true,
                provider: 'Google Gemini (gemini-flash-lite-latest)',
                diagnosis: parsed,
              });
            }
          }
        }
      } catch (err) {
        console.warn('[AI-Sentiment-360] Gemini fallback:', err);
      }
    }

    return NextResponse.json({
      success: true,
      provider: 'Prestigia 360° Analytical Engine',
      diagnosis: null,
    });
  } catch (error) {
    console.error('Error in ai-sentiment-360:', error);
    return NextResponse.json({ error: 'Error al analizar Sentimiento 360°' }, { status: 500 });
  }
}
