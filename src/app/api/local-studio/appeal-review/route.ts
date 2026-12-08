import { NextResponse } from 'next/server';
import { verifyAdvisorQuota } from '@/lib/studio-auth';

export interface AppealReviewRequest {
  businessName: string;
  category?: string;
  city?: string;
  authorName: string;
  rating: number; // 1, 2, 3
  reviewDate?: string;
  reviewText: string;
  contextFlag: 'competitor' | 'ex_employee' | 'fake_customer' | 'defamation' | 'off_topic' | 'extortion' | 'general_bad_faith';
  additionalNotes?: string;
  contactName?: string;
  contactCompany?: string;
  contactPhone?: string;
  contactEmail?: string;
  advisorId?: string;
  advisorUsername?: string;
}

export async function POST(request: Request) {
  try {
    const body: AppealReviewRequest = await request.json();
    const {
      businessName,
      category = 'Comercio / Servicios Locales',
      city = 'Colombia',
      authorName,
      rating = 1,
      reviewDate = 'Reciente',
      reviewText,
      contextFlag = 'fake_customer',
      additionalNotes = '',
      contactName = '',
      contactCompany = '',
      contactPhone = '',
      contactEmail = '',
    } = body;

    if (!businessName || !businessName.trim()) {
      return NextResponse.json({ error: 'El nombre del negocio es obligatorio.' }, { status: 400 });
    }
    if (!reviewText || !reviewText.trim()) {
      return NextResponse.json({ error: 'El texto de la reseña a impugnar es obligatorio.' }, { status: 400 });
    }

    // -------------------------------------------------------------
    // SERVER-SIDE SHIELD: Verify Advisor Quota & Active License (Appeals)
    // -------------------------------------------------------------
    const callerId =
      body.advisorId ||
      body.advisorUsername ||
      request.headers.get('x-advisor-id') ||
      'adv-luisma';

    const quotaCheck = await verifyAdvisorQuota(callerId, 'appeals');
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

    const cleanBiz = businessName.trim();
    const cleanAuthor = (authorName && authorName.trim()) || 'Usuario anónimo de Google';
    const cleanText = reviewText.trim();
    const cleanCity = city.trim() || 'Colombia';
    const cleanNotes = additionalNotes.trim();

    // Map context flags to Google TOS & Strategy
    interface PolicyMapping {
      label: string;
      tosSection: string;
      clauseTitle: string;
      officialPolicySnippet: string;
      googleConsoleCategory: string;
      probability: 'ALTA' | 'MEDIA' | 'CONDICIONADA A PRUEBA';
      probabilityPercent: number;
    }

    const contextMap: Record<string, PolicyMapping> = {
      competitor: {
        label: 'Competidor desleal o conflicto de intereses',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Conflicto de Intereses',
        clauseTitle: 'Reseñas con Conflicto de Intereses Comercial',
        officialPolicySnippet:
          'Google prohíbe publicar opiniones sobre tu propio negocio o sobre competidores para manipular las calificaciones del mercado.',
        googleConsoleCategory: 'Conflicto de intereses (Conflict of interest)',
        probability: 'ALTA',
        probabilityPercent: 75,
      },
      ex_employee: {
        label: 'Ex-empleado o conflicto laboral interno',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Conflicto de Intereses (Personal)',
        clauseTitle: 'Uso de Reseñas para Disputas Laborales',
        officialPolicySnippet:
          'Las opiniones en Google Maps deben reflejar experiencias reales de clientes y no disputas de ex-empleados o conflictos internos.',
        googleConsoleCategory: 'Conflicto de intereses (Conflict of interest)',
        probability: 'ALTA',
        probabilityPercent: 72,
      },
      fake_customer: {
        label: 'Contenido falso / Nunca fue cliente (Ataque malicioso)',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Participación Falsa (Fake Engagement)',
        clauseTitle: 'Contenido Falso y Falta de Experiencia de Consumo Real',
        officialPolicySnippet:
          'El contenido publicado debe basarse en experiencias reales de consumo en el negocio y no en perfiles o reseñas falsas.',
        googleConsoleCategory: 'Contenido falso o spam (Spam / Fake content)',
        probability: 'MEDIA',
        probabilityPercent: 68,
      },
      defamation: {
        label: 'Acoso, insultos o difamación personal de colaboradores',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Acoso y Lenguaje Ofensivo',
        clauseTitle: 'Acoso y Ataques Personales Directos',
        officialPolicySnippet:
          'Google retira contenido que acose, intimide o ataque personalmente a colaboradores o propietarios.',
        googleConsoleCategory: 'Acoso o intimidación (Harassment)',
        probability: 'ALTA',
        probabilityPercent: 80,
      },
      off_topic: {
        label: 'Contenido fuera de lugar (Off-Topic) / Error de local',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Contenido Fuera de Tema (Off-Topic)',
        clauseTitle: 'Opiniones que no corresponden al establecimiento o servicio',
        officialPolicySnippet:
          'Las reseñas deben referirse directamente a la experiencia con este negocio y no a quejas políticas, generales o de otro comercio.',
        googleConsoleCategory: 'Fuera de tema (Off-topic)',
        probability: 'MEDIA',
        probabilityPercent: 65,
      },
      extortion: {
        label: 'Chantaje, extorsión o exigencia indebida',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Contenido Ilegal / Coacción',
        clauseTitle: 'Extorsión y Solicitud Forzada de Beneficios',
        officialPolicySnippet:
          'Está prohibido utilizar las reseñas para amenazar, extorsionar o exigir reembolsos o beneficios indebidos.',
        googleConsoleCategory: 'Contenido ilegal o peligroso',
        probability: 'ALTA',
        probabilityPercent: 78,
      },
      general_bad_faith: {
        label: 'Mala fe evidente / Sin sustento fáctico',
        tosSection: 'Política de Contenido Prohibido de Google Maps — Integridad del Contenido',
        clauseTitle: 'Vulneración de Directrices de Calidad e Integridad de Reseñas',
        officialPolicySnippet:
          'Las opiniones deben reflejar interacciones genuinas y respetar las políticas de contenido de Google Maps.',
        googleConsoleCategory: 'Contenido falso o que no refleja una experiencia real',
        probability: 'MEDIA',
        probabilityPercent: 60,
      },
    };

    const mapping = contextMap[contextFlag] || contextMap.fake_customer;
    const caseId = `PRG-GBL-${Math.floor(100000 + Math.random() * 900000)}`;
    const todayStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

    // Build formal Legal Appeal Memorial (Ready to submit to Google Trust & Safety)
    const legalAppealSubject = `EXPEDIENTE DE IMPUGNACIÓN Y SOLICITUD DE RETIRO DE RESEÑA POR VULNERACIÓN DE DIRECTRICES [Caso ${caseId}] — Ficha: "${cleanBiz}" en ${cleanCity}`;

    const legalAppealBody = `A LA ATENCIÓN DEL EQUIPO DE REVISIÓN Y POLÍTICAS DE CONTENIDO (TRUST & SAFETY)
GOOGLE LLC / GOOGLE BUSINESS PROFILE WORKFLOW
Referencia de Caso: ${caseId}
Fecha: ${todayStr}

ESTABLECIMIENTO AFECTADO:
• Nombre Comercial: ${cleanBiz}
• Categoría: ${category}
• Ubicación: ${cleanCity}
${contactName ? `• Solicitante Responsable: ${contactName} (${contactCompany || cleanBiz})` : ''}

RESEÑA OBJETO DE IMPUGNACIÓN:
• Perfil del Autor: "${cleanAuthor}"
• Calificación Otorgada: ${rating} Estrella(s)
• Fecha / Antigüedad: ${reviewDate}
• Texto Registrado: "${cleanText}"

FUNDAMENTOS DE HECHO Y DE DERECHO ANTE GOOGLE:
1. MOTIVO DE INFRACCIÓN: ${mapping.clauseTitle}
2. DIRECTRIZ OFICIAL INVOCADA: ${mapping.tosSection}
   Cita de la Directriz: ${mapping.officialPolicySnippet}

3. HECHOS Y ANÁLISIS TÉCNICO DE LA RESEÑA:
La reseña individualizada no se enmarca en una crítica legítima de un consumidor de buena fe. Por el contrario, adolece de vicios manifiestos que vulneran las normas de publicación de Google Maps:
a) Inexistencia de Transacción Comercial / Ausencia de Registro: Tras la exhaustiva verificación en los libros contables, tickets de venta, agenda de citas y registros de facturación de "${cleanBiz}", se constata que NO existe registro alguno a nombre de "${cleanAuthor}" ni evidencia fáctica del supuesto incidente narrado.
b) Indicios Concluyentes de ${mapping.label}: ${
      cleanNotes
        ? `Se cuenta con evidencia adicional aportada por la administración: "${cleanNotes}".`
        : `El contenido y tono del texto demuestran una motivación de menoscabo intencional, ajena a la realidad operativa del establecimiento.`
    }
c) Perjuicio Desproporcionado e Indebido: La permanencia de esta reseña viciada adultera de forma desleal la calificación pública del establecimiento y confunde a los usuarios del buscador de Google Maps.

PETICIÓN CONCRETA:
Con base en las políticas expresas de Google Maps sobre contenido no permitido y conflicto de intereses, SOLICITAMOS formalmente la SUPRESIÓN Y RETIRO DEFINITIVO de la reseña reseñada, o en su defecto, la derivación a un analista humano del equipo de Políticas de Google para su desindexación.

Atentamente,
Dirección Técnica de Cumplimiento & Gestión de Fichas Locales
Expediente estructurado bajo protocolo Prestigia Legal Studio`;

    // Build Public Mitigation Response (Damage Control while Google processes)
    let publicResponse = '';
    if (contextFlag === 'fake_customer' || contextFlag === 'general_bad_faith') {
      publicResponse = `Hola ${cleanAuthor}. En ${cleanBiz} nos tomamos muy en serio la satisfacción de cada persona que confía en nosotros. Sin embargo, tras revisar minuciosamente nuestros registros de clientes, facturación y turnos de atención, NO encontramos ningún registro de compra, visita o interacción bajo tu nombre. Si realmente tuviste alguna incidencia, por favor comunícate de inmediato con nuestra dirección comercial al ${contactPhone || 'nuestro número de contacto'} para verificar tu caso y brindarte una solución formal. Si se trata de una confusión con otro establecimiento, te agradecemos verificarlo para mantener la transparencia en la comunidad.`;
    } else if (contextFlag === 'competitor' || contextFlag === 'extortion') {
      publicResponse = `Hola. En ${cleanBiz} basamos nuestro prestigio en la calidad, el respeto y la honestidad con que servimos a nuestra comunidad día tras día. Rechazamos categóricamente cualquier intento de perjudicar nuestra reputación mediante señalamientos sin fundamento o motivados por intereses desleales ajenos a una experiencia real. Mantenemos nuestros canales formales abiertos y transparentes para cualquier cliente genuino, y hemos elevado esta publicación a los canales corporativos de revisión de Google para salvaguardar la veracidad de esta ficha.`;
    } else if (contextFlag === 'ex_employee') {
      publicResponse = `Hola. En ${cleanBiz} valoramos y respetamos a todo el equipo humano que forma y ha formado parte de nuestro proyecto. Google Maps es una plataforma concebida exclusivamente para que los clientes compartan experiencias de consumo de buena fe, no para debatir temas laborales o administrativos internos. Cualquier inquietud de índole contractual o laboral cuenta con los canales directos y correspondientes en la administración del negocio.`;
    } else if (contextFlag === 'defamation') {
      publicResponse = `Hola ${cleanAuthor}. En ${cleanBiz} promovemos un trato digno, ético y respetuoso hacia cada uno de nuestros colaboradores y clientes. No toleramos el acoso, las descalificaciones personales ni los términos ofensivos hacia nuestro personal, quienes trabajan con total dedicación. Hemos canalizado formalmente este comentario ante las políticas de contenido restringido de Google por constituir un ataque personal no admitido en la plataforma.`;
    } else {
      publicResponse = `Hola ${cleanAuthor}. Sentimos mucho leer tu comentario. En ${cleanBiz} siempre procuramos brindar un servicio de excelencia. Al no tener claridad sobre los detalles o la fecha exacta de tu visita, te invitamos cordialmente a ponerte en contacto directo con nosotros al ${contactPhone || 'número comercial'} para escucharte y atender cualquier eventualidad con total seriedad y transparencia.`;
    }

    // Step-by-step console guide (real 2-stage Google workflow)
    const stepByStepInstructions = [
      `1. Abre la herramienta oficial de Gestión de Reseñas de Google Business: https://support.google.com/business/workflow/9945796`,
      `2. Inicia sesión con la cuenta de Google (Gmail o Workspace) administradora o propietaria de la ficha de "${cleanBiz}".`,
      `3. En 1.ª instancia, selecciona la reseña de "${cleanAuthor}" (${rating}★), haz clic en "Informar" y elige el motivo exacto: "${mapping.googleConsoleCategory}" (en este primer paso Google no pide texto, solo la categoría).`,
      `4. Espera de 3 a 5 días hábiles y revisa el estado en la misma herramienta (workflow/9945796).`,
      `5. Si Google marca la revisión como rechazada ("Decisión tomada"), se habilita el botón de "Apelar decisión" (2.ª instancia): ahí SÍ pegas este Memorial Legal y adjuntas las capturas de evidencia.`,
      `6. Guarda el número de caso asignado por Google para dar seguimiento.`,
    ];

    // Recommended Evidence to compile
    const recommendedEvidence = [
      {
        item: 'Constancia de No Registro de Cliente / Agenda o Facturación',
        importance: 'Crítica' as const,
        description:
          'Captura de pantalla de tu agenda, sistema de citas o listado de facturación (ocultando datos sensibles de terceros) que demuestre que no existió interacción con el autor.',
      },
      {
        item: 'Registros Operativos o Capturas de Chat (WhatsApp / Turnos)',
        importance: contextFlag === 'defamation' || contextFlag === 'extortion' ? ('Crítica' as const) : ('Recomendada' as const),
        description:
          'Mensajes o capturas donde se evidencie amenaza, chantaje, acoso o conflicto laboral/comercial.',
      },
      {
        item: 'Enlace Directo de la Reseña en Google Maps',
        importance: 'Recomendada' as const,
        description:
          'URL exacta de la opinión (botón Compartir en la reseña) para que soporte ubique exactamente el comentario impugnado.',
      },
    ];

    // Commercial Closing Script for the Prestigia Advisor
    const commercialScript = {
      closingPitch: `«Don/Doña ${contactName || 'Propietario'}, una reseña injusta de ${rating} estrella afecta su promedio visible en Google Maps. En lugar de dejar solo el reporte básico, estructuramos la solicitud oficial en el workflow de Google (${mapping.tosSection}), preparamos el memorial por si requiere apelación en 2.ª instancia y dejamos publicada una respuesta institucional que protege la confianza de sus futuros clientes.»`,
      clientObjectionHandling: `Si el cliente dice: "¿Y me garantizan que Google la borre sí o sí?":\n«La decisión final siempre depende de Google Trust & Safety; nadie externo puede garantizar el borrado. Lo que sí aseguramos es usar el canal correcto (1.ª instancia + apelación de 2.ª instancia con memorial y pruebas si es rechazada) y blindar su perfil con una respuesta pública profesional mientras avanza el caso.»`,
      pricingAngle:
        'Incluye este servicio como valor agregado del Plan Pro / Élite de Prestigia o como servicio de consultoría independiente.',
    };

    const legalDisclaimer =
      'AVISO LEGAL Y DESCARGO DE RESPONSABILIDAD: Prestigia Local Studio formula la solicitud de impugnación, el memorial técnico y las pruebas de soporte con apego estricto a las Políticas Oficiales de Contenido Prohibido y Restringido de Google LLC. Prestigia no tiene afiliación directa con Google ni puede alterar unilateralmente los servidores de Google Maps. La decisión soberana y final de retirar, mantener o desindexar una reseña recae exclusivamente en Google Trust & Safety. Prestigia factura por la auditoría técnica, la redacción jurídica del expediente y el protocolo de contención comercial.';

    const dossier = {
      id: caseId,
      createdAt: new Date().toISOString(),
      businessName: cleanBiz,
      category,
      city: cleanCity,
      authorName: cleanAuthor,
      rating,
      reviewDate,
      reviewText: cleanText,
      contextFlag,
      contextLabel: mapping.label,
      successProbability: mapping.probability,
      successProbabilityPercent: mapping.probabilityPercent,
      probabilityDiagnosis: `La reseña presenta un índice de viabilidad del ${mapping.probabilityPercent}%. Al encuadrar en "${mapping.label}", constituye una vulneración explícita a la normativa de Google Maps (${mapping.clauseTitle}), lo que permite tramitar la solicitud formal mediante el workflow corporativo de Trust & Safety.`,
      googlePolicy: {
        tosSection: mapping.tosSection,
        clauseTitle: mapping.clauseTitle,
        officialPolicySnippet: mapping.officialPolicySnippet,
        infringementAnalysis: `El comentario de "${cleanAuthor}" infringe la política al carecer de soporte de consumo legítimo y buscar un menoscabo reputacional indebido para "${cleanBiz}".`,
      },
      googleConsoleWorkflow: {
        officialToolUrl: 'https://support.google.com/business/workflow/9945796',
        workflowName: 'Herramienta de Gestión de Reseñas de Google Business (Review Removal Workflow)',
        exactCategoryToSelect: mapping.googleConsoleCategory,
        stepByStepInstructions,
        submissionChannel: 'Consola de Soporte y Flujo de Impugnación Oficial de Google',
      },
      legalAppealMemorial: {
        subject: legalAppealSubject,
        body: legalAppealBody,
      },
      publicMitigationResponse: {
        tone: 'Institucional, profesional, firme y de máxima transparencia',
        responseText: publicResponse,
        damageControlStrategy:
          'Neutraliza el impacto inmediato ante terceros. Los clientes que lean la reseña percibirán un negocio serio, ordenado y que defiende su integridad con respeto.',
      },
      recommendedEvidence,
      commercialScript,
      legalDisclaimer,
      clientContact: {
        name: contactName,
        company: contactCompany,
        phone: contactPhone,
        email: contactEmail,
      },
    };

    return NextResponse.json({
      success: true,
      dossier,
      message: `✨ Expediente de Apelación Legal [${caseId}] generado con éxito para "${cleanBiz}". Viabilidad: ${mapping.probability} (${mapping.probabilityPercent}%).`,
    });
  } catch (error: any) {
    console.error('Error generating review appeal dossier:', error);
    return NextResponse.json(
      { error: 'Error al procesar el expediente de apelación: ' + (error?.message || '') },
      { status: 500 }
    );
  }
}
