import {
  saveBusiness,
  createFeedback,
  updateFeedbackStatus,
  upsertGoogleReviews,
  saveCampaign,
  addCampaignParticipant,
  saveBusinessBranding,
  clearCampaignParticipants,
} from '../src/lib/db';
import { getSupabase } from '../src/lib/supabase';
import { Business, GoogleReview, SatisfactionCampaign } from '../src/lib/types';

const BUSINESS_ID = 'restaurante-el-sabor-demo';
const BRANCH_ID = 'sede-principal-el-sabor';
const BUSINESS_NAME = 'Restaurante El Sabor';
const BRANCH_NAME = 'Sede Principal Zona G';
const OFFICIAL_EMAIL = 'notificaciones-prestigia@tssapps.com';
const WHATSAPP_PHONE = '+57 3058314049';
const WHATSAPP_DIGITS = '573058314049';

async function cleanupExistingDemoData() {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.from('feedbacks').delete().eq('business_id', BUSINESS_ID);
    await supabase.from('google_reviews').delete().eq('business_id', BUSINESS_ID);
    await supabase.from('campaign_participants').delete().eq('business_id', BUSINESS_ID);
  }
  await clearCampaignParticipants(BUSINESS_ID);
}

async function main() {
  console.log('🧹 Limpiando datos previos del restaurante demo (si existen)...');
  await cleanupExistingDemoData();

  const staffMembers = [
    { name: 'Camila Restrepo', role: 'Mesera Líder', joinedAt: '2026-08-10T10:00:00.000Z' },
    { name: 'Mateo Vargas', role: 'Mesero de Salón', joinedAt: '2026-08-15T10:00:00.000Z' },
    { name: 'Sofía Mendoza', role: 'Anfitriona & Barra', joinedAt: '2026-09-01T10:00:00.000Z' },
    { name: 'Julián Castro', role: 'Mesero', joinedAt: '2026-09-20T10:00:00.000Z' },
    { name: 'Valentina Rojas', role: 'Mesera & Caja', joinedAt: '2026-10-05T10:00:00.000Z' },
  ];

  const demoBusiness: Business = {
    id: BUSINESS_ID,
    name: BUSINESS_NAME,
    legalName: 'Gastronomía El Sabor Demo S.A.S.',
    taxId: '901.555.026-1',
    address: 'Calle 70 # 5-28, Zona G, Bogotá',
    ownerName: 'Administración El Sabor',
    ownerPhone: WHATSAPP_PHONE,
    ownerEmail: OFFICIAL_EMAIL,
    plan: 'elite',
    status: 'active',
    trialEndsAt: '2027-12-31T23:59:59.000Z',
    createdAt: '2026-08-01T12:00:00.000Z',
    password: 'admin',
    category: 'Restaurante / Gastronomía',
    country: 'CO',
    supportTicketsQuota: 4,
    supportTicketsUsed: 0,
    branding: {
      logoUrl: '/images/demo/restaurante-el-sabor-logo.jpg',
      primaryColor: '#F59E0B',
      accentColor: '#10B981',
    },
    baseline: {
      startDate: '2026-09-01',
      initialRating: 4.1,
      initialReviewCount: 42,
      initialReviews1to3: 9,
      initialReviews4to5: 33,
      initialRespondedReviews: 12,
      initialMonthlyComplaints: 14,
      averageTicketCOP: 68000,
      averageTicketUSD: 18,
      nicheCategory: 'Restaurante / Gastronomía',
      city: 'Bogotá',
      locality: 'Zona G / Chapinero',
      country: 'Colombia',
      isCalibrated: true,
      calibratedAt: '2026-09-01T12:00:00.000Z',
    },
    branches: [
      {
        id: BRANCH_ID,
        name: BRANCH_NAME,
        address: 'Calle 70 # 5-28, Zona G, Bogotá',
        city: 'Bogotá',
        locality: 'Chapinero',
        googlePlaceId: 'ChIJofHK33iPP44RG96WISaG-d8',
        googleReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJofHK33iPP44RG96WISaG-d8',
        managerPhone: WHATSAPP_PHONE,
        managerName: 'Administración El Sabor',
        managerRole: 'Gerente de Sede',
        managerEmail: OFFICIAL_EMAIL,
        managerUsername: 'admin-sede',
        managerPassword: 'admin',
        staffQuota: 15,
        managersQuota: 3,
        status: 'active',
        websiteUrl: 'https://prestigia.tssapps.com/r/' + BUSINESS_ID,
        instagramUrl: 'https://instagram.com',
        tiktokUrl: 'https://tiktok.com',
        facebookUrl: 'https://facebook.com',
        whatsappVipUrl: `https://wa.me/${WHATSAPP_DIGITS}?text=Hola%20${encodeURIComponent(BUSINESS_NAME)}%2C%20quiero%20confirmar%20mi%20registro%20en%20el%20Club%20VIP%20y%20Sorteo`,
        containmentEnabled: true,
        responseTimeSla: '< 15 min',
        containmentMessage:
          'Lamentamos mucho que tu experiencia en Restaurante El Sabor no haya sido perfecta. Nuestro equipo de gerencia ya recibió tu reporte y te contactará en menos de 15 minutos para compensarte.',
        staffMembers,
        googleBusinessStatus: 'pending',
        googleManagedBy: 'prestigia_central',
      },
    ],
  };

  console.log('🏪 Guardando negocio demo...');
  await saveBusiness(demoBusiness);
  await saveBusinessBranding(BUSINESS_ID, {
    logoUrl: '/images/demo/restaurante-el-sabor-logo.jpg',
    primaryColor: '#F59E0B',
    accentColor: '#10B981',
  });

  const campaign: SatisfactionCampaign = {
    id: `camp-${BUSINESS_ID}`,
    businessId: BUSINESS_ID,
    branchId: BRANCH_ID,
    campaignCode: 'SORTEO-EL-SABOR-DIC',
    campaignType: 'general',
    duration: '30_days',
    title: 'Cena VIP para 2 Personas + Postre de la Casa',
    reward: 'Cena completa para 2 personas (Entrada, 2 Platos Fuertes, 2 Bebidas y Postre)',
    winnersCount: 1,
    active: true,
    drawDate: '2026-12-31',
    terms: 'Válido para clientes registrados con calificación verificada vía Smart QR en Restaurante El Sabor.',
    updatedAt: new Date().toISOString(),
  };

  console.log('🎁 Creando sorteo activo...');
  await saveCampaign(BUSINESS_ID, campaign);

  // 10 QUEJAS (1-3★): 5 resueltas, 5 pendientes.
  // Todas asignadas a los 2 empleados con quejas: Julián Castro (5) y Valentina Rojas (5).
  const complaints = [
    // 5 Resueltas (3 de Julián, 2 de Valentina)
    {
      customerName: 'Carlos Mendoza',
      customerPhone: '+57 3102345601',
      rating: 2,
      attendedBy: 'Julián Castro',
      complaintReason: 'El plato fuerte tardó más de 40 minutos en llegar a la mesa.',
      resolved: true,
      rescueMessage:
        'Hola Carlos, te saluda Gerencia de Restaurante El Sabor. Mil disculpas por la demora; te enviamos un bono de cortesía del 30% para tu próxima visita.',
    },
    {
      customerName: 'Laura Jiménez',
      customerPhone: '+57 3113456702',
      rating: 1,
      attendedBy: 'Julián Castro',
      complaintReason: 'La carne llegó fría y no nos ofrecieron cambiarla a tiempo.',
      resolved: true,
      rescueMessage:
        'Hola Laura, lamentamos mucho el inconveniente con tu plato. Ya hablamos con cocina y queremos invitarte a cenar por cuenta de la casa este fin de semana.',
    },
    {
      customerName: 'Andrés Felipe Gómez',
      customerPhone: '+57 3124567803',
      rating: 3,
      attendedBy: 'Julián Castro',
      complaintReason: 'Se equivocaron en el acompañamiento de la orden y hubo que esperar el cambio.',
      resolved: true,
      rescueMessage:
        'Hola Andrés, gracias por avisarnos en privado. Te obsequiamos dos bebidas y postre en tu próxima reserva con nosotros.',
    },
    {
      customerName: 'Diana Marcela Torres',
      customerPhone: '+57 3135678904',
      rating: 2,
      attendedBy: 'Valentina Rojas',
      complaintReason: 'Nos cobraron un producto adicional en la cuenta por error en caja.',
      resolved: true,
      rescueMessage:
        'Hola Diana, ya realizamos la devolución inmediata del valor cobrado de más y te dejamos un cupón VIP por las molestias.',
    },
    {
      customerName: 'Ricardo Suárez',
      customerPhone: '+57 3146789005',
      rating: 3,
      attendedBy: 'Valentina Rojas',
      complaintReason: 'La mesa reservada no estaba lista al llegar y esperamos 20 minutos.',
      resolved: true,
      rescueMessage:
        'Hola Ricardo, disculpa la espera en recepción. Para tu próxima reserva tendrás mesa preferencial y entrada de cortesía.',
    },
    // 5 No Resueltas / Pendientes (2 de Julián, 3 de Valentina)
    {
      customerName: 'Paola Andrea Ruiz',
      customerPhone: '+57 3157890106',
      rating: 2,
      attendedBy: 'Julián Castro',
      complaintReason: 'El mesero olvidó traer las bebidas hasta después de servir el plato principal.',
      resolved: false,
    },
    {
      customerName: 'Felipe Morales',
      customerPhone: '+57 3168901207',
      rating: 1,
      attendedBy: 'Julián Castro',
      complaintReason: 'Mala actitud al solicitar la factura electrónica en la mesa.',
      resolved: false,
    },
    {
      customerName: 'Natalia Pardo',
      customerPhone: '+57 3179012308',
      rating: 2,
      attendedBy: 'Valentina Rojas',
      complaintReason: 'El datáfono falló dos veces y nos retuvieron mucho tiempo para pagar.',
      resolved: false,
    },
    {
      customerName: 'Sebastián Ortiz',
      customerPhone: '+57 3180123409',
      rating: 3,
      attendedBy: 'Valentina Rojas',
      complaintReason: 'El pedido para llevar venía incompleto, faltó una salsa y los cubiertos.',
      resolved: false,
    },
    {
      customerName: 'Mónica Herrera',
      customerPhone: '+57 3191234510',
      rating: 2,
      attendedBy: 'Valentina Rojas',
      complaintReason: 'La sopa estaba demasiado salada y no pasaron a preguntar cómo estaba todo.',
      resolved: false,
    },
  ];

  console.log('🛡️ Creando 10 quejas (5 resueltas, 5 pendientes) y registrándolas en Habeas Data...');
  for (const c of complaints) {
    const fb = await createFeedback({
      businessId: BUSINESS_ID,
      businessName: BUSINESS_NAME,
      branchId: BRANCH_ID,
      branchName: BRANCH_NAME,
      rating: c.rating,
      customerName: c.customerName,
      customerPhone: c.customerPhone,
      complaintReason: c.complaintReason,
      attendedBy: c.attendedBy,
      clubConsent: true,
      category: 'Restaurante / Gastronomía',
      country: 'Colombia',
      city: 'Bogotá',
      locality: 'Chapinero',
      status: 'pending',
    });

    if (c.resolved) {
      await updateFeedbackStatus(
        fb.id,
        'resolved',
        'Administración El Sabor',
        'owner',
        c.rescueMessage
      );
    }

    await addCampaignParticipant({
      businessId: BUSINESS_ID,
      businessName: BUSINESS_NAME,
      country: 'Colombia',
      city: 'Bogotá',
      locality: 'Chapinero',
      nicheCategory: 'Restaurante / Gastronomía',
      branchId: BRANCH_ID,
      branchName: BRANCH_NAME,
      customerName: c.customerName,
      customerPhone: c.customerPhone,
      rating: c.rating,
      customerComment: c.complaintReason,
      attendedBy: c.attendedBy,
    });
  }

  // 10 RESEÑAS POSITIVAS (4-5★): 5 resueltas (respondidas), 5 sin responder.
  // Distribuidas entre los 3 mejores empleados del podio:
  // Camila Restrepo (5), Mateo Vargas (3), Sofía Mendoza (2).
  const positiveReviews = [
    // 5 Respondidas (Camila x3, Mateo x2)
    {
      authorName: 'Valeria Quintero',
      customerPhone: '+57 3202345611',
      rating: 5,
      attendedBy: 'Camila Restrepo',
      relativeTime: 'hace 2 días',
      text: 'Excelente atención de Camila, la comida espectacular y el ambiente increíble. Volveremos sin duda.',
      answered: true,
      replyText:
        '¡Muchas gracias Valeria! Nos alegra muchísimo que hayas disfrutado la atención de Camila y nuestros platos. ¡Te esperamos pronto!',
    },
    {
      authorName: 'Santiago Bermúdez',
      customerPhone: '+57 3213456712',
      rating: 5,
      attendedBy: 'Camila Restrepo',
      relativeTime: 'hace 3 días',
      text: 'El lomo al trapo estaba en su punto perfecto y el servicio de primera. 100% recomendado.',
      answered: true,
      replyText:
        '¡Gracias Santiago por tu reseña de 5 estrellas! Nuestro equipo de cocina y salón estará feliz de recibirte nuevamente.',
    },
    {
      authorName: 'Mariana Cárdenas',
      customerPhone: '+57 3224567813',
      rating: 5,
      attendedBy: 'Camila Restrepo',
      relativeTime: 'hace 4 días',
      text: 'Celebramos nuestro aniversario y nos trataron como reyes. Camila estuvo súper pendiente de cada detalle.',
      answered: true,
      replyText:
        '¡Feliz aniversario Mariana! Qué honor ser parte de un momento tan especial. Gracias por elegirnos.',
    },
    {
      authorName: 'Alejandro Vélez',
      customerPhone: '+57 3235678914',
      rating: 5,
      attendedBy: 'Mateo Vargas',
      relativeTime: 'hace 5 días',
      text: 'Muy buena música, platos abundantes y Mateo nos recomendó el mejor corte de la carta.',
      answered: true,
      replyText:
        '¡Gracias Alejandro! Le pasaremos tu felicitación a Mateo. Aquí tienes siempre tu mesa lista.',
    },
    {
      authorName: 'Lucía Fernández',
      customerPhone: '+57 3246789015',
      rating: 5,
      attendedBy: 'Mateo Vargas',
      relativeTime: 'hace 6 días',
      text: 'Servicio rapidísimo, todo fresquísimo y los cócteles deliciosos. De los mejores de la Zona G.',
      answered: true,
      replyText:
        '¡Mil gracias Lucía! Comentarios como el tuyo nos motivan a seguir dando el mejor servicio cada día.',
    },
    // 5 Sin responder (Camila x2, Mateo x1, Sofía x2)
    {
      authorName: 'Daniela Ospina',
      customerPhone: '+57 3257890116',
      rating: 5,
      attendedBy: 'Camila Restrepo',
      relativeTime: 'hace 1 día',
      text: 'Todo estuvo maravilloso de principio a fin. El postre de maracuyá es obligatorio.',
      answered: false,
    },
    {
      authorName: 'Esteban Saldarriaga',
      customerPhone: '+57 3268901217',
      rating: 5,
      attendedBy: 'Camila Restrepo',
      relativeTime: 'hace 12 horas',
      text: 'Excelente relación calidad-precio y atención impecable de todo el personal.',
      answered: false,
    },
    {
      authorName: 'Carolina Mejía',
      customerPhone: '+57 3279012318',
      rating: 5,
      attendedBy: 'Mateo Vargas',
      relativeTime: 'hace 8 horas',
      text: 'Nos encantó el lugar, súper limpio y acogedor. Mateo muy amable todo el tiempo.',
      answered: false,
    },
    {
      authorName: 'Juan Pablo Díaz',
      customerPhone: '+57 3280123419',
      rating: 5,
      attendedBy: 'Sofía Mendoza',
      relativeTime: 'hace 5 horas',
      text: 'Los cócteles de autor preparados por Sofía son otro nivel. Muy recomendado para ir en pareja.',
      answered: false,
    },
    {
      authorName: 'Gabriela Londoño',
      customerPhone: '+57 3291234520',
      rating: 4,
      attendedBy: 'Sofía Mendoza',
      relativeTime: 'hace 2 horas',
      text: 'Muy buena experiencia en barra y excelente atención de Sofía al recibirnos.',
      answered: false,
    },
  ];

  console.log('⭐ Creando 10 reseñas positivas (5 respondidas, 5 sin responder) + Podio + Habeas Data...');
  const googleReviewsToUpsert: GoogleReview[] = [];

  for (let i = 0; i < positiveReviews.length; i++) {
    const r = positiveReviews[i];

    // 1. Registro en Google Reviews (5 respondidas, 5 sin responder)
    googleReviewsToUpsert.push({
      id: `grev-demo-${i + 1}`,
      businessId: BUSINESS_ID,
      branchId: BRANCH_ID,
      branchName: BRANCH_NAME,
      authorName: r.authorName,
      rating: r.rating,
      relativeTime: r.relativeTime,
      text: r.text,
      status: r.answered ? 'answered' : 'unanswered',
      replyText: r.answered ? r.replyText : undefined,
      repliedAt: r.answered ? new Date().toISOString() : undefined,
      repliedBy: r.answered ? 'Administración El Sabor (Dueño)' : undefined,
      repliedByRole: r.answered ? 'owner' : undefined,
      createdAt: new Date(Date.now() - (i + 1) * 3600 * 1000).toISOString(),
    });

    // 2. Registro en feedbacks 4-5★ para alimentar el Podio del Personal y Habeas Data (20 personas total)
    await createFeedback({
      businessId: BUSINESS_ID,
      businessName: BUSINESS_NAME,
      branchId: BRANCH_ID,
      branchName: BRANCH_NAME,
      rating: r.rating,
      customerName: r.authorName,
      customerPhone: r.customerPhone,
      complaintReason: r.text,
      attendedBy: r.attendedBy,
      clubConsent: true,
      category: 'Restaurante / Gastronomía',
      country: 'Colombia',
      city: 'Bogotá',
      locality: 'Chapinero',
      status: 'resolved',
    });

    // 3. Registro en Participantes del Sorteo (20 personas total)
    await addCampaignParticipant({
      businessId: BUSINESS_ID,
      businessName: BUSINESS_NAME,
      country: 'Colombia',
      city: 'Bogotá',
      locality: 'Chapinero',
      nicheCategory: 'Restaurante / Gastronomía',
      branchId: BRANCH_ID,
      branchName: BRANCH_NAME,
      customerName: r.authorName,
      customerPhone: r.customerPhone,
      rating: r.rating,
      customerComment: r.text,
      attendedBy: r.attendedBy,
    });
  }

  await upsertGoogleReviews(googleReviewsToUpsert);

  console.log('✅ ¡Restaurante demo creado con éxito!');
  console.log(`   - ID: ${BUSINESS_ID}`);
  console.log(`   - QR Cliente: https://prestigia.tssapps.com/r/${BUSINESS_ID}`);
  console.log(`   - Portal Login: usuario "admin" | clave "admin"`);
  console.log(`   - Quejas: 10 (5 resueltas, 5 pendientes)`);
  console.log(`   - Reseñas Google: 10 (5 respondidas, 5 sin responder)`);
  console.log(`   - Empleados: 5 (3 en Podio: Camila, Mateo, Sofía | 2 con quejas: Julián, Valentina)`);
  console.log(`   - Habeas Data / Sorteo: 20 participantes`);
}

main().catch((err) => {
  console.error('❌ Error creando restaurante demo:', err);
  process.exit(1);
});
