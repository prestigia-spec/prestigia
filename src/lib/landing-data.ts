import {
  MessageCircle,
  Star,
  Sparkles,
  Brain,
  QrCode,
  Rocket,
  Gift,
  BarChart3,
  Building2,
} from 'lucide-react';
import { LandingLang } from './landing-translations';

export interface PortalModuleItem {
  id: number;
  title: string;
  shortName: string;
  tabKey: string;
  image: string;
  badge: string;
  badgeColor: string;
  icon: any;
  desc: string;
  benefit: string;
  tip: string;
}

export function getPortalModules(lang: LandingLang): PortalModuleItem[] {
  const isEn = lang === 'en';
  return [
    {
      id: 1,
      title: isEn ? 'Private In-Venue Containment Center' : 'Central de Contención & Incidentes en Sala',
      shortName: isEn ? '1. Private Containment' : '1. Contención Privada',
      tabKey: 'quejas',
      image: '/images/tour/01-contencion-privada.png',
      badge: isEn ? 'In-Venue Urgency • Zero Spam' : 'Urgencia en Sala • Cero Saturación',
      badgeColor: 'text-red-400 bg-red-500/10 border-red-500/20',
      icon: MessageCircle,
      desc: isEn
        ? 'Shielded vault holding all 1, 2, and 3-star ratings. Zero spam to personal WhatsApp or emails. Generates instant audible and visual alerts on the venue display with full audit tickets to resolve disputes on the spot.'
        : 'Bóveda blindada donde quedan retenidas todas las calificaciones de 1, 2 y 3 estrellas. Cero mensajes a WhatsApp ni correos personales para no saturar. Genera alertas sonoras y visuales en la pantalla del local con tickets de auditoría completa para resolver de inmediato.',
      benefit: isEn
        ? 'Neutralizes 100% of public Google Maps reputation damage before the guest even leaves your venue.'
        : 'Neutraliza el 100% del daño a la reputación pública en Google Maps antes de que el cliente salga del local.',
      tip: isEn
        ? 'Resolving incidents in under 15 minutes rescues 89% of dissatisfied guests.'
        : 'Atender el incidente en menos de 15 minutos rescata al 89% de clientes insatisfechos.',
    },
    {
      id: 2,
      title: isEn ? 'Google Maps Radar & Real-Time Monitoring' : 'Radar Google Maps & Monitoreo en Vivo',
      shortName: isEn ? '2. Google Radar' : '2. Radar Google',
      tabKey: 'radar',
      image: '/images/tour/02-radar-google.png',
      badge: isEn ? 'Google Maps • Real Time' : 'Google Maps • Tiempo Real',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      icon: Star,
      desc: isEn
        ? 'Monitors in real time all incoming public reviews on your Google Maps listing. Shows cumulative scores, pending count, and response velocity without leaving the system.'
        : 'Monitorea en tiempo real todas las opiniones públicas que ingresan a tu ficha de Google Maps. Muestra la calificación acumulada, conteo de reseñas pendientes y velocidad de respuesta de tu negocio.',
      benefit: isEn
        ? 'Executive oversight of your brand prestige without having to manually log into Google.'
        : 'Supervisión ejecutiva total del prestigio de tu negocio sin tener que entrar manualmente a Google.',
      tip: isEn
        ? 'Maintaining steady weekly reviews boosts organic visibility in local Google search up to 38%.'
        : 'Mantener un flujo regular de reseñas eleva la visibilidad orgánica en búsquedas locales de la zona hasta un 38%.',
    },
    {
      id: 3,
      title: isEn ? 'AI Response Dispatch Center' : 'Centro de Despacho & Asistente IA',
      shortName: isEn ? '3. AI Assistant' : '3. Asistente IA',
      tabKey: 'ia',
      image: '/images/tour/03-asistente-ia.png',
      badge: isEn ? 'Fast Dispatch • Multilingual' : 'Despacho Rápido • Multilingüe',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      icon: Sparkles,
      desc: isEn
        ? 'Artificial Intelligence engine drafting tailored official replies in 3 strategic tones (Warm, Corporate, Promotional) and auto-translating tourist reviews written in English or other languages.'
        : 'Motor de Inteligencia Artificial que redacta respuestas oficiales personalizadas en 3 tonos estratégicos (Cálido, Corporativo y Promocional) y traduce automáticamente reseñas de turistas escritas en inglés u otros idiomas.',
      benefit: isEn
        ? 'Saves weekly drafting hours and thousands of dollars in agency Community Management fees.'
        : 'Ahorra horas semanales de redacción y miles de dólares en agencias de Community Management.',
      tip: isEn
        ? 'Using the Promotional tone on 5★ reviews invites customers to try new seasonal products on their next visit.'
        : 'El tono Promocional en opiniones 5★ invita al cliente a probar una novedad en su próxima visita.',
    },
    {
      id: 4,
      title: isEn ? '360° AI Sentiment Matrix' : 'Matriz de Sentimiento 360° con IA',
      shortName: isEn ? '4. Sentiment 360°' : '4. Sentimiento 360°',
      tabKey: 'sentimiento',
      image: '/images/tour/04-sentimiento-360.png',
      badge: isEn ? 'Exclusive Pro & Elite' : 'Exclusivo Élite & Franquicias',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      icon: Brain,
      desc: isEn
        ? 'Multidimensional AI analytics auditing the 4 critical operational pillars: Product Quality, Staff Service, Waiting Times, and Venue Atmosphere.'
        : 'Analítica multidimensional con IA que audita los pilares críticos de la operación: Calidad del Producto, Atención del Personal, Tiempos de Espera, Ambiente e Higiene.',
      benefit: isEn
        ? 'Diagnoses root causes of operational friction weeks before they affect revenue.'
        : 'Diagnostica la causa raíz de cualquier problema operativo semanas antes de que impacte la facturación.',
      tip: isEn
        ? 'Compare shift scores to identify which operational hours need kitchen or floor reinforcement.'
        : 'Compara las métricas entre turnos para saber qué horarios requieren ajustes o refuerzos en sala.',
    },
    {
      id: 5,
      title: isEn ? 'Smart QR & Marketing Materials' : 'Smart QR & Material de Captación',
      shortName: isEn ? '5. Smart QR' : '5. Smart QR',
      tabKey: 'qr',
      image: '/images/tour/05-smart-qr.png',
      badge: isEn ? 'Printable Vector Assets' : 'Material Vectorial de Mesa',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      icon: QrCode,
      desc: isEn
        ? 'Download and configuration center for your venue Smart QRs. Export high-resolution vector codes for table talkers, bar acrylics, receipts, or bill folders.'
        : 'Centro de descarga y configuración de los Smart QRs para tu negocio. Exporta códigos vectoriales en alta resolución para habladores de mesa, acrílicos en barra, tarjetas o facturas.',
      benefit: isEn
        ? 'Customers do not need to download apps; scans directly with camera and loads in under 1 second.'
        : 'El cliente no tiene que descargar ninguna app; escanea con su cámara y carga en menos de 1 segundo.',
      tip: isEn
        ? 'Placing the Smart QR next to payment card terminals multiplies customer scans by 300%.'
        : 'Ubicar el Smart QR visible junto al datáfono o en el portacuentas multiplica los escaneos en un 300%.',
    },
    {
      id: 6,
      title: isEn ? '5-Star Customer Reactivation' : 'Reactivación de Clientes 5★',
      shortName: isEn ? '6. Reactivate 5★' : '6. Reactivar 5★',
      tabKey: 'reactivar',
      image: '/images/tour/06-reactivar-5-estrellas.png',
      badge: isEn ? 'Loyalty & Repeat Visits' : 'Fidelización & Recompra',
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      icon: Rocket,
      desc: isEn
        ? 'Exclusive loyalty module for customers who rated 4 or 5 stars. Send seasonal perks, updates, and invitations to bring them back.'
        : 'Módulo de fidelización exclusivo para clientes que calificaron 4 o 5 estrellas. Permite enviar beneficios exclusivos, novedades de temporada y recordatorios para asegurar su regreso.',
      benefit: isEn
        ? 'Turns casual diners and visitors into regular patrons without spending money on social ads.'
        : 'Convierte comensales y visitantes casuales en clientes frecuentes sin gastar en publicidad de redes sociales.',
      tip: isEn
        ? 'An invitation sent 20 days after their first visit elevates repurchase rates by 24%.'
        : 'Un mensaje con una invitación especial a los 20 días de la primera visita eleva la tasa de recompra un 24%.',
    },
    {
      id: 7,
      title: isEn ? 'VIP Giveaways & Prize Wheel' : 'Sorteos VIP & Motor de Ruleta',
      shortName: isEn ? '7. VIP Giveaways' : '7. Sorteos VIP',
      tabKey: 'sorteos',
      image: '/images/tour/07-sorteos-vip.png',
      badge: isEn ? 'Interactive Wheel • Legal Consent' : 'Ruleta Interactiva • Ley 1581',
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: Gift,
      desc: isEn
        ? 'Official gamification module with a prize wheel and monthly draws. Motivates guests to review from their phone to win perks, capturing verified WhatsApp data.'
        : 'Módulo de gamificación con ruleta de premios y sorteos mensuales oficiales. Motiva al cliente a calificar desde su celular para ganar incentivos, capturando su nombre y WhatsApp bajo Habeas Data legal.',
      benefit: isEn
        ? 'Multiplies review volume by 4 and builds your brand’s own verified customer phone database.'
        : 'Multiplica por 4 el volumen de calificaciones y construye una base de datos propia blindada para tu marca.',
      tip: isEn
        ? 'Offer a house appetizer or dessert as a prize; the venue cost is negligible compared to hundreds of registered patrons.'
        : 'Premia un bono o producto de la casa; el costo para el negocio es mínimo frente a cientos de clientes registrados.',
    },
    {
      id: 8,
      title: isEn ? 'Executive Reports & Staff Podium' : 'Reportes Ejecutivos & Podio de Personal',
      shortName: isEn ? '8. Reports' : '8. Reportes',
      tabKey: 'reportes',
      image: '/images/tour/08-reportes.png',
      badge: isEn ? 'Staff Audit • ROI Metrics' : 'Auditoría de Personal • Métricas ROI',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      icon: BarChart3,
      desc: isEn
        ? 'Protected revenue metrics against neutralized complaints, net retention rate, server score rankings, and executive PDF report export.'
        : 'Métricas de dinero protegido frente a quejas evitadas, tasa de retención neta, ranking de atención por colaborador y exportación de reportes ejecutivos en PDF.',
      benefit: isEn
        ? 'Accurately know which staff member to reward with bonuses and track the exact ROI of the system.'
        : 'Sabes con precisión matemática a qué colaborador premiar con incentivos y el retorno exacto de tu inversión.',
      tip: isEn
        ? 'Weekly recognition of top servers on the podium immediately boosts overall floor team morale.'
        : 'Reconocer semanalmente al colaborador que lidera el podio eleva la motivación de todo el personal.',
    },
    {
      id: 9,
      title: isEn ? 'Brand & Multi-Location Management' : 'Configuración de Marca & Multi-Sedes',
      shortName: isEn ? '9. Brand & Branches' : '9. Marca & Sedes',
      tabKey: 'perfil',
      image: '/images/tour/09-marca-sedes.png',
      badge: isEn ? 'Multi-Branch Switcher & Shifts' : 'Control Multisede & Turnos',
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: Building2,
      desc: isEn
        ? 'General administration hub where you manage multiple physical locations, assign shift managers, and configure brand visual identity.'
        : 'Panel de administración general donde gestionas múltiples sedes físicas, asignas administradores de turno independientes y personalizas la identidad visual de tu marca.',
      benefit: isEn
        ? 'Macro control for brand owners and restaurant groups without sharing master credentials.'
        : 'Control macro para propietarios y cadenas de locales sin necesidad de compartir contraseñas maestras.',
      tip: isEn
        ? 'Setting up each location with its dedicated team allows benchmarking consistent hospitality standards.'
        : 'Configurar cada sede con su propio equipo permite evaluar qué sucursal ofrece el servicio más consistente.',
    },
  ];
}

export function getLiveTickerItems(lang: LandingLang) {
  const isEn = lang === 'en';
  if (isEn) {
    return [
      {
        icon: '🔥',
        brand: 'Founders Launch Offer',
        event: 'From $35/mo (60-day plan) · 10% OFF paying 2 months upfront',
        time: 'Until Dec 31',
        type: 'positive',
        tag: 'Founders Open',
      },
      {
        icon: '🔍',
        brand: 'Live Google Maps Auditor',
        event: 'Check how many 5★ reviews your profile needs in seconds',
        time: 'Free Tool',
        type: 'growth',
        tag: 'Live Audit',
      },
      {
        icon: '🛡️',
        brand: 'Smart QR Shield (1–3★)',
        event: 'Contains negative feedback privately before it reaches Google',
        time: 'Active Protection',
        type: 'shield',
        tag: '0% Public Damage',
      },
      {
        icon: '🎁',
        brand: 'VIP Giveaways & WhatsApp',
        event: 'Build your owned customer database with full data consent',
        time: 'Pro & Elite',
        type: 'data',
        tag: 'Owned List',
      },
      {
        icon: '💼',
        brand: 'Independent Professionals',
        event: 'Verified 5★ Google profile builds trust when clients search you',
        time: '$35 USD/mo',
        type: 'positive',
        tag: 'Personal Brand',
      },
    ];
  }
  return [
    {
      icon: '🔥',
      brand: 'Plan Fundadores Abierto',
      event: 'Desde $35/mes (60 días) · 10% OFF pagando los 2 meses juntos',
      time: 'Hasta 31 Dic',
      type: 'positive',
      tag: 'Lanzamiento',
    },
    {
      icon: '🔍',
      brand: 'Auditor Google Maps Gratis',
      event: 'Descubre cuántas reseñas 5★ necesita tu ficha para subir hoy',
      time: 'En Vivo',
      type: 'growth',
      tag: 'Auditoría Gratis',
    },
    {
      icon: '🛡️',
      brand: 'Escudo Smart QR (1 a 3★)',
      event: 'Contiene quejas en privado antes de que salgan a Google Maps',
      time: 'Protección 24/7',
      type: 'shield',
      tag: '0% Daño Público',
    },
    {
      icon: '🎁',
      brand: 'Sorteos VIP & Base Propia',
      event: 'Captura WhatsApp de clientes felices con Habeas Data',
      time: 'Planes Pro & Élite',
      type: 'data',
      tag: 'Base Propia',
    },
    {
      icon: '💼',
      brand: 'Profesionales Independientes',
      event: 'Una ficha verificada 5★ multiplica tu confianza al buscarte en Google',
      time: '$35 USD/mes',
      type: 'positive',
      tag: 'Marca Personal',
    },
  ];
}

export function getShowcaseNiches(lang: LandingLang) {
  const isEn = lang === 'en';
  return [
    {
      id: 'gastronomia',
      name: isEn ? 'Culinary & Bars' : 'Gastronomía & Bares',
      icon: '🍔',
      badge: isEn ? 'Restaurants, Gastro-Pubs, Cafés & Lounges' : 'Restaurantes, Bares, Cafés & Gastrobares',
      headline: isEn
        ? 'Eliminate food or delay complaints before they ever reach the internet'
        : 'Elimina las quejas de platos o demoras antes de que lleguen a internet',
      pain: isEn
        ? 'An upset diner over a cold dish pays the bill, leaves silently, and destroys your weekend reputation with a 1★ Google Maps review.'
        : 'Un cliente enojado por un plato frío o demora paga la cuenta, se va en silencio y destruye tu reputación con 1★ en Google Maps un domingo.',
      solution: isEn
        ? 'The Smart QR on the table gives immediate confidential vent. System alerts management instantly so floor captains resolve issues before the guest departs.'
        : 'El Smart QR en mesa o servilletero le ofrece desahogo inmediato. El sistema te avisa al instante y el capitán de turno soluciona el reclamo antes de que el cliente se levante.',
      metrics: [
        { label: isEn ? 'Average Rating Rise' : 'Subida Promedio', val: '+1.1★' },
        { label: isEn ? 'Contained Complaints' : 'Quejas Contenidas', val: '99.2%' },
        { label: isEn ? 'Monthly Data Capture' : 'Base de Datos Mes', val: isEn ? '+380 guests' : '+380 clientes' },
      ],
      qrDemoText: isEn ? 'Rate your table experience' : 'Califica tu experiencia en mesa',
    },
    {
      id: 'salud',
      name: isEn ? 'Healthcare & Dentistry' : 'Clínicas & Odontología',
      icon: '🦷',
      badge: isEn ? 'Doctors, Dentists, Surgeons & Aesthetics' : 'Médicos, Dentistas, Cirujanos & Estética Médica',
      headline: isEn
        ? 'Multiply private patients through verified direct 5★ recommendations'
        : 'Multiplica pacientes particulares por recomendación directa de 5★',
      pain: isEn
        ? 'In healthcare, a single negative review scares away dozens of high-ticket patients (orthodontics, implants, surgeries).'
        : 'En el sector salud, 1 sola reseña negativa aleja a decenas de pacientes con tratamientos de alto ticket (ortodoncias, cirugías, implantes).',
      solution: isEn
        ? 'After consultation, patients scan the QR at reception and post a 5★ testimonial in 10 seconds validating clinical excellence.'
        : 'Tras finalizar la consulta, el paciente escanea el QR en recepción y en 10 segundos deja su testimonio 5★ verificando la excelencia de tu servicio profesional.',
      metrics: [
        { label: isEn ? 'New Inquiries from Maps' : 'Citas Nuevas Maps', val: '+3.4x' },
        { label: isEn ? 'Trust Index' : 'Índice de Confianza', val: '99.8%' },
        { label: isEn ? 'Legal Compliance' : 'Protección Legal', val: '100% Consent' },
      ],
      qrDemoText: isEn ? 'Rate your medical care today' : 'Califica tu atención médica hoy',
    },
    {
      id: 'estetica',
      name: isEn ? 'Beauty & Wellness Spas' : 'Belleza & Spas',
      icon: '💇',
      badge: isEn ? 'Salons, Barbershops, Spas & Wellness Centers' : 'Salones, Barberías, Spas & Centros de Estética',
      headline: isEn
        ? 'Build an owned customer list to pack appointment books on slow weekdays'
        : 'Crea tu propia base de datos comercial para llenar la agenda los días lentos',
      pain: isEn
        ? 'You serve hundreds of clients monthly but have no organized WhatsApp database to blast seasonal promotions on slow days.'
        : 'Atiendes cientos de clientes al mes pero no tienes sus números de WhatsApp organizados para escribirles promociones en días de baja afluencia.',
      solution: isEn
        ? 'With the VIP prize wheel, clients happily register their phone number under legal compliance to win complimentary perks.'
        : 'Con el módulo de sorteos VIP, tus clientes registran su número felizmente bajo la Ley de Habeas Data para ganar premios de la casa.',
      metrics: [
        { label: isEn ? 'Customers in Database' : 'Clientes en Base', val: '500+ / venue' },
        { label: isEn ? 'Booking Reactivation' : 'Reactivación Agenda', val: '+38%' },
        { label: isEn ? '5★ Reviews' : 'Reseñas 5★', val: isEn ? '+95 / mo' : '+95 / mes' },
      ],
      qrDemoText: isEn ? 'Enter the beauty draw' : 'Participa en el sorteo de belleza',
    },
    {
      id: 'automotriz',
      name: isEn ? 'Automotive & Detailing' : 'Automotriz & Talleres',
      icon: '🚗',
      badge: isEn ? 'Auto Garages, Detailing Centers & Dealerships' : 'Talleres Mecánicos, Detailing & Concesionarios',
      headline: isEn
        ? 'Rank #1 in your city and win corporate fleet maintenance contracts'
        : 'Posiciónate de #1 en tu ciudad y gana contratos corporativos de flotas',
      pain: isEn
        ? 'Car owners distrust unknown mechanics unless backed by an avalanche of stellar reviews and real workshop photos.'
        : 'Los conductores desconfían de los talleres mecánicos desconocidos a menos que tengan una avalancha de reseñas impecables y fotos reales.',
      solution: isEn
        ? 'Upon handing over car keys, customers scan the Smart QR to confirm satisfaction on Google Maps, building unbeatable authority.'
        : 'Al entregar las llaves del vehículo, el cliente escanea el QR y confirma su satisfacción en Google Maps, generando autoridad comercial insuperable.',
      metrics: [
        { label: isEn ? 'Local Search Rank' : 'Posición Local', val: isEn ? 'Top 1 in City' : 'Top 1 en Ciudad' },
        { label: isEn ? 'Garage Inflow' : 'Tráfico de Taller', val: '+45%' },
        { label: isEn ? 'Private Containment' : 'Contención Privada', val: '100%' },
      ],
      qrDemoText: isEn ? 'Rate your vehicle handover' : 'Valora la entrega de tu vehículo',
    },
    {
      id: 'hoteleria',
      name: isEn ? 'Hotels & Hospitality' : 'Hoteles & Hospedaje',
      icon: '🏨',
      badge: isEn ? 'Boutique Hotels, Glampings & Luxury Resorts' : 'Hoteles Boutique, Glampings & Alojamientos',
      headline: isEn
        ? 'Increase direct bookings without relying on high OTA commissions'
        : 'Aumenta tus reservas directas sin depender de las comisiones de Booking',
      pain: isEn
        ? 'Third-party OTA commissions eat up to 20% of every night, and minor room details quickly turn into public negative reviews.'
        : 'Las comisiones de plataformas intermediarias te quitan hasta un 20% de cada noche, y cualquier detalle en habitación termina en queja pública.',
      solution: isEn
        ? 'During check-out, guests rate their stay. Minor feedback is handled in private; delighted guests catapult your 5★ global rank.'
        : 'Durante el check-out, el huésped califica. Si hubo algún detalle, se atiende privadamente; si fue perfecto, catapulta tu perfil internacional 5★.',
      metrics: [
        { label: isEn ? 'Commission Savings' : 'Ahorro Comisiones', val: isEn ? 'Up to 20%' : 'Hasta 20%' },
        { label: isEn ? 'Organic Google Guests' : 'Turistas de Google', val: '+52%' },
        { label: isEn ? 'Global Reputation' : 'Reputación Global', val: '4.9★' },
      ],
      qrDemoText: isEn ? 'Rate your stay with us' : 'Califica tu estancia con nosotros',
    },
    {
      id: 'independientes',
      name: isEn ? 'Independent Professionals' : 'Profesionales Independientes',
      icon: '💼',
      badge: isEn
        ? 'Lawyers, Accountants, Doctors, Architects, Consultants & Technicians'
        : 'Abogados, Contadores, Médicos, Arquitectos, Asesores & Técnicos',
      headline: isEn
        ? 'Build instant trust when clients search for your services on Google'
        : 'Genera confianza inmediata cuando buscan tus servicios en Google',
      pain: isEn
        ? 'When people search Google for a lawyer, accountant, doctor, or specialist, they skip profiles without reviews. Without a verified Google listing and 5★ social proof, clients pick someone else.'
        : 'Cuando alguien busca un abogado, contador, médico o técnico en Google, descarta a quien no tiene ficha ni reseñas. Sin respaldo visible, pierdes clientes frente a otros profesionales.',
      solution: isEn
        ? 'Your verified Google profile paired with a personal Smart QR (shared via WhatsApp, card, or office) turns every happy client into a 5★ testimonial—making you the most trusted choice in search.'
        : 'Tener tu ficha de Google activa y tu Smart QR personal (en tarjeta, WhatsApp o consultorio) convierte cada servicio exitoso en una reseña 5★, haciéndote mucho más confiable al buscarte en Google.',
      metrics: [
        { label: isEn ? 'Search Trust Boost' : 'Confianza en Google', val: '+4.2x' },
        { label: isEn ? 'Direct Inquiries' : 'Consultas Directas', val: '+60%' },
        { label: isEn ? 'Private Issue Shield' : 'Escudo Privado', val: '100%' },
      ],
      qrDemoText: isEn ? 'Rate my professional service' : 'Califica mi servicio profesional',
    },
    {
      id: 'comercio',
      name: isEn ? 'Retail & Local Stores' : 'Comercio & Retail',
      icon: '🛍️',
      badge: isEn
        ? 'Boutiques, Pharmacies, Hardware, Eyewear & Electronics'
        : 'Tiendas, Boutiques, Farmacias, Ferreterías & Ópticas',
      headline: isEn
        ? 'Turn walk-in buyers into repeat shoppers and dominate neighborhood search'
        : 'Convierte compradores ocasionales en clientes recurrentes y lidera tu zona',
      pain: isEn
        ? 'Shoppers check Google Maps before visiting a store for price, warranty, or stock. A few angry checkout reviews cost hundreds of walk-in sales.'
        : 'Los compradores revisan Google Maps antes de ir a una tienda. Unas pocas reseñas negativas en caja o postventa frenan cientos de visitas.',
      solution: isEn
        ? 'Place Smart QR stands at checkout counters with VIP prize draws: happy buyers leave 5★ in seconds while stock or return complaints stay private.'
        : 'Coloca tu Smart QR en caja con sorteos VIP: los compradores felices dejan 5★ en segundos y cualquier reclamo por cambio o garantía se resuelve en privado.',
      metrics: [
        { label: isEn ? 'Store Footfall' : 'Visitas al Local', val: '+41%' },
        { label: isEn ? 'Repeat Buyers' : 'Recompra VIP', val: '+35%' },
        { label: isEn ? 'Complaints Shielded' : 'Quejas Contenidas', val: '99%' },
      ],
      qrDemoText: isEn ? 'Rate your shopping experience' : 'Califica tu compra en tienda',
    },
    {
      id: 'fitness',
      name: isEn ? 'Gyms & Wellness' : 'Gimnasios & Bienestar',
      icon: '🏋️',
      badge: isEn
        ? 'Gyms, CrossFit Boxes, Yoga, Pilates & Personal Trainers'
        : 'Gimnasios, CrossFit, Yoga, Pilates & Entrenadores',
      headline: isEn
        ? 'Pack memberships year-round with unstoppable 5★ community proof'
        : 'Llena tus membresías todo el año con prueba social 5★ imparable',
      pain: isEn
        ? 'Prospects compare nearby gyms on Google Maps before signing up. One complaint about equipment or scheduling drops conversion.'
        : 'Quien busca entrenar compara gimnasios en Google Maps antes de inscribirse. Una queja por horarios o máquinas frena nuevas membresías.',
      solution: isEn
        ? 'Capture member satisfaction at reception or after class, grow your WhatsApp database for promo renewals, and fix service friction privately.'
        : 'Mide la satisfacción al salir de clase o en recepción, crea tu base de WhatsApp para renovaciones y resuelve cualquier detalle de servicio en privado.',
      metrics: [
        { label: isEn ? 'New Memberships' : 'Nuevos Inscritos', val: '+48%' },
        { label: isEn ? 'Coach Leaderboard' : 'Podio Coaches', val: 'En Vivo' },
        { label: isEn ? 'Member Retention' : 'Retención Mensual', val: '+29%' },
      ],
      qrDemoText: isEn ? 'Rate your training session' : 'Califica tu entrenamiento hoy',
    },
    {
      id: 'veterinaria',
      name: isEn ? 'Vets & Pet Care' : 'Veterinarias & Mascotas',
      icon: '🐾',
      badge: isEn
        ? 'Vet Clinics, Pet Groomers, Boarding & Pet Shops'
        : 'Clínicas Veterinarias, Peluquerías Caninas & Pet Shops',
      headline: isEn
        ? 'Become the #1 trusted vet and grooming clinic for pet parents'
        : 'Conviértete en la veterinaria #1 de confianza para dueños de mascotas',
      pain: isEn
        ? 'Pet owners only trust top-rated clinics with their pets. A single emotional complaint online hurts bookings for months.'
        : 'Los dueños de mascotas solo confían en clínicas con reputación impecable. Una sola reseña negativa emocional afecta citas durante meses.',
      solution: isEn
        ? 'When handing back a happy pet after grooming or consultation, owners scan the QR to share 5★ photos on Google Maps and join VIP pet perks.'
        : 'Al entregar la mascota tras consulta o baño, el dueño escanea el QR, sube su experiencia 5★ a Google y queda en tu base VIP para recordatorios.',
      metrics: [
        { label: isEn ? 'Trust in Google' : 'Confianza Local', val: '4.9★' },
        { label: isEn ? 'Monthly Appointments' : 'Citas Mensuales', val: '+55%' },
        { label: isEn ? 'Private Resolution' : 'Resolución Privada', val: '100%' },
      ],
      qrDemoText: isEn ? 'Rate your pet’s care today' : 'Califica la atención a tu mascota',
    },
    {
      id: 'hogar_inmobiliaria',
      name: isEn ? 'Real Estate & Home Services' : 'Inmobiliarias & Servicios Hogar',
      icon: '🏠',
      badge: isEn
        ? 'Real Estate Agents, Remodeling, Plumbing, Electrical & Cleaning'
        : 'Inmobiliarias, Remodelación, Plomería, Electricidad & Limpieza',
      headline: isEn
        ? 'Win high-value contracts with verified Google reviews after every job'
        : 'Cierra contratos de alto valor con reseñas verificadas tras cada servicio',
      pain: isEn
        ? 'Clients inviting technicians or brokers into their home or property demand verified reputation before calling.'
        : 'Nadie deja entrar a su casa o confía una propiedad sin revisar antes la reputación del profesional o empresa en Google.',
      solution: isEn
        ? 'Technicians and agents send the Smart QR link on WhatsApp right upon job completion—building an unbeatable 5★ track record on Google.'
        : 'Al terminar la visita o entrega, el asesor o técnico envía el Smart QR por WhatsApp y acumula reseñas 5★ reales que multiplican llamadas.',
      metrics: [
        { label: isEn ? 'High-Ticket Leads' : 'Contactos Calificados', val: '+64%' },
        { label: isEn ? 'Technician Podium' : 'Podio de Técnicos', val: 'Tiempo Real' },
        { label: isEn ? 'Zero Public Damage' : 'Daño Público', val: '0%' },
      ],
      qrDemoText: isEn ? 'Rate the completed service' : 'Califica el servicio realizado',
    },
  ];
}

export function getFaqs(lang: LandingLang) {
  const isEn = lang === 'en';
  if (isEn) {
    return [
      {
        q: 'Does Google penalize or ban the use of this system?',
        a: 'Not at all. Prestigia strictly complies with official Google Maps guidelines and international data protection laws (GDPR, CCPA). Satisfied customers who post reviews do so directly from their own verified Google accounts voluntarily and legitimately.',
      },
      {
        q: 'Do my guests or staff need to install any mobile apps?',
        a: 'Zero apps required. Everything runs instantly via standard phone cameras and mobile web browsers. Scanning the Smart QR with any iOS or Android smartphone loads the experience in less than 1 second.',
      },
      {
        q: 'How does 1 to 3-star complaint containment work?',
        a: 'When a guest rates 1, 2, or 3 stars, the Google Maps link is kept hidden. An internal feedback screen opens, triggering an immediate audible/visual alert inside your Client Portal. Management resolves the issue at the table before the customer leaves.',
      },
      {
        q: 'How long does onboarding and technical setup take?',
        a: 'Full setup is completed within 48 business hours. We configure your business listing, customize brand materials, generate your vector Smart QRs, and train your management team via private onboarding.',
      },
      {
        q: 'Are there forced long-term contracts or lock-in penalties?',
        a: 'No forced lock-in contracts. We believe in earning your business through measurable monthly ROI. You can pause or adjust your plan with standard 30-day notice without penalties.',
      },
      {
        q: 'How does customer phone number data collection work legally?',
        a: 'Patrons willingly register their name and WhatsApp to participate in official VIP monthly draws or spin the prize wheel under explicit privacy policy consent. This builds your brand’s own direct marketing asset.',
      },
      {
        q: 'How does multi-location management work for restaurant chains or franchises?',
        a: 'From the Client Portal dock, brand directors toggle between specific locations or access the consolidated Macro view to compare staff performance and overall reputation across all venues.',
      },
      {
        q: 'How does the 60-day Founders Plan work and what happens afterward?',
        a: 'Through December 31, you get our special Founders launch rate for your first 60 days (monthly or 10% OFF paying both months upfront, with zero lock-in contracts). Starting January 1, Presale rates apply, and once 1-Click Reply activates upon passing Google security review, regular pricing (higher) takes effect.',
      },
      {
        q: 'How does 1-Click Google Reply work and why does it require security review?',
        a: 'From day one, our AI Assistant drafts personalized replies in 3 tones ready to copy (Pro, Elite, and Enterprise plans). For account security and Google validation policies, direct 1-click publishing inside Prestigia unlocks automatically upon passing Google security review.',
      },
      {
        q: 'Does Prestigia work for independent professionals (doctors, lawyers, consultants)?',
        a: 'Yes! Our Independent Plan ($35 USD/mo Founders rate) is designed specifically for solo professionals. Having a verified Google profile with 5★ reviews multiplies client trust when people search for your services on Google.',
      },
    ];
  }
  return [
    {
      q: '¿Google penaliza o bloquea el uso de este sistema?',
      a: 'En absoluto. Prestigia cumple al 100% con las directrices oficiales de Google Maps y las normativas internacionales de protección de datos (RGPD y Ley 1581 de Habeas Data). Los clientes satisfechos que publican su opinión lo hacen directamente desde su propia cuenta de Google de forma 100% legítima y voluntaria.',
    },
    {
      q: '¿Mis clientes o mis empleados tienen que descargar alguna aplicación?',
      a: 'Cero aplicaciones. Todo funciona de forma instantánea a través de la cámara del celular y el navegador web. Al escanear el Smart QR con cualquier teléfono (iPhone o Android), la experiencia carga en menos de 1 segundo.',
    },
    {
      q: '¿Cómo funciona la contención de quejas de 1 a 3 estrellas?',
      a: 'Cuando un cliente marca 1, 2 o 3 estrellas, el sistema oculta Google Maps y abre una pantalla interna confidencial. En ese mismo instante se genera una alerta sonora y visual en tu Portal Clientes para que el administrador atienda al comensal en mesa antes de que se marche.',
    },
    {
      q: '¿Cuánto tiempo toma la instalación y puesta en marcha?',
      a: 'El despliegue técnico toma menos de 48 horas hábiles. Configuramos tu ficha, personalizamos tu marca, generamos tus artes Smart QR en alta resolución y capacitamos a tu equipo en una sesión ejecutiva privada.',
    },
    {
      q: '¿Hay contratos de permanencia forzosa o penalidades?',
      a: 'Cero contratos forzosos. Creemos en retenerte por los resultados financieros que ves mes a mes. Puedes cancelar o pausar el servicio en cualquier momento con un aviso de 30 días sin cargos ocultos.',
    },
    {
      q: '¿Cómo funciona la captura legal de datos de clientes?',
      a: 'Los comensales ingresan su nombre y WhatsApp para participar en la ruleta de premios o sorteos VIP bajo autorización explícita de tratamiento de datos. Esto construye una base de datos propia blindada para tu negocio.',
    },
    {
      q: '¿Cómo funciona el control multisede para cadenas y franquicias?',
      a: 'Desde el panel central conmutas entre sucursales individuales o activas la vista "Todas las Sedes" para comparar el podio de atención de meseros y la calificación promedio entre tus diferentes locales.',
    },
    {
      q: '¿Cómo funciona el Plan Fundadores de 60 días y qué pasa después?',
      a: 'Hasta el 31 de diciembre accedes a la tarifa especial de Fundadores por tus primeros 60 días (pago mensual o con 10% de descuento pagando los 2 meses juntos, sin contratos forzosos). Desde el 1 de enero aplica tarifa Preventa (60 días) y, al habilitarse la Respuesta en 1 Clic tras pasar la revisión de seguridad ante Google, aplicará la tarifa regular (mayor).',
    },
    {
      q: '¿Cómo funciona la Respuesta en 1 Clic en Google y por qué requiere revisión de seguridad?',
      a: 'Desde el día 1 cuentas con el Asistente IA que redacta respuestas en 3 tonos listas para copiar (planes Pro, Élite y Empresarial). Por seguridad y políticas de validación de Google, la publicación directa en 1 clic desde Prestigia se habilita al completar la revisión de seguridad ante Google.',
    },
    {
      q: '¿Prestigia sirve para profesionales independientes (médicos, abogados, técnicos)?',
      a: 'Sí. Contamos con el Plan Independiente ($35 USD/mes en Fundadores) pensado para profesionales con ficha de Google. Tener reseñas 5★ verificadas multiplica la confianza cuando un cliente busca tus servicios en Google.',
    },
  ];
}

export interface SuccessCase {
  id: string;
  country: string;
  countryCode: string;
  flag: string;
  emoji: string;
  brand: string;
  city: string;
  category: string;
  badgeStyle: string;
  quote: string;
  author: string;
  authorRole: string;
  metricVal: string;
  metricLabel: string;
  metricColor: string;
}

export function getSuccessCases(lang: LandingLang): SuccessCase[] {
  const isEn = lang === 'en';
  const modelLabel = isEn ? 'Model Scenario' : 'Escenario Modelo';
  const modelRole = isEn ? 'Projected Industry Impact' : 'Proyección Operativa';
  return [
    {
      id: 'gastro-latam',
      country: 'LATAM',
      countryCode: 'co',
      flag: '🇨🇴',
      emoji: '🍔',
      brand: isEn ? 'Restaurants & Gastrobars' : 'Restaurantes & Gastrobares',
      city: isEn ? 'Bogota, Medellin & CDMX' : 'Bogotá, Medellín & CDMX',
      category: isEn ? 'Hospitality • 1–3 Locations' : 'Gastronomía • 1–3 Sedes',
      badgeStyle: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      quote: isEn
        ? 'Smart QR at the table intercepts cold-dish or delay complaints in private before guests leave, while routing 4–5★ diners to Google Maps with VIP house giveaways.'
        : 'El Smart QR en mesa intercepta quejas por demoras o platos antes de que el cliente salga del local, y dirige las experiencias 4–5★ a Google Maps con sorteos VIP de la casa.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '+1.0★',
      metricLabel: isEn ? '60–90 Day Target' : 'Meta 60–90 Días',
      metricColor: 'text-emerald-400',
    },
    {
      id: 'salud-latam',
      country: 'LATAM',
      countryCode: 'co',
      flag: '🇨🇴',
      emoji: '🦷',
      brand: isEn ? 'Medical & Dental Clinics' : 'Clínicas & Odontología',
      city: isEn ? 'High-Ticket Healthcare' : 'Salud & Consulta Privada',
      category: isEn ? 'Specialized Clinics' : 'Consultorios Especializados',
      badgeStyle: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      quote: isEn
        ? 'In healthcare, a single 1★ review costs dozens of high-ticket treatments. Front-desk QR containment resolves waiting-room friction privately and multiplies 5★ patient proof.'
        : 'En salud, una sola reseña de 1★ frena decenas de tratamientos. El QR en recepción resuelve demoras en privado y multiplica testimonios 5★ de pacientes reales.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '+3.4x',
      metricLabel: isEn ? 'Trust & Inquiries' : 'Confianza & Citas',
      metricColor: 'text-blue-400',
    },
    {
      id: 'independientes-global',
      country: 'USA & LATAM',
      countryCode: 'us',
      flag: '🇺🇸',
      emoji: '💼',
      brand: isEn ? 'Independent Professionals' : 'Profesionales Independientes',
      city: isEn ? 'Lawyers, Doctors & Consultants' : 'Abogados, Médicos & Asesores',
      category: isEn ? 'Verified Google Profile' : 'Ficha Google Verificada',
      badgeStyle: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      quote: isEn
        ? 'Clients searching Google for a specialist pick professionals with active 5★ profiles. Sharing your Smart QR on WhatsApp builds unstoppable authority and trust.'
        : 'Quien busca un profesional en Google elige al que tiene ficha verificada y reseñas 5★. Compartir tu Smart QR por WhatsApp te da confianza inmediata frente a colegas.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '+4.2x',
      metricLabel: isEn ? 'Search Credibility' : 'Credibilidad Google',
      metricColor: 'text-emerald-400',
    },
    {
      id: 'dental-usa',
      country: 'USA',
      countryCode: 'us',
      flag: '🇺🇸',
      emoji: '✨',
      brand: isEn ? 'Aesthetic & Family Practices' : 'Estética & Salud Familiar',
      city: isEn ? 'Miami, Orlando & Houston' : 'Miami, Orlando & Houston',
      category: isEn ? 'Bilingual US Hispanic Market' : 'Mercado Hispano EE. UU.',
      badgeStyle: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      quote: isEn
        ? 'Full bilingual EN/ES flow lets Hispanic and English-speaking clinics collect Google reviews effortlessly—at a fraction of the $299–$599/mo cost of US legacy tools.'
        : 'Flujo bilingüe EN/ES ideal para clínicas y negocios hispanos en EE. UU. que buscan subir en Google Maps sin pagar $299–$599 USD/mes en plataformas tradicionales.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '80%+',
      metricLabel: isEn ? 'Cost Savings vs US' : 'Ahorro vs EE. UU.',
      metricColor: 'text-amber-400',
    },
    {
      id: 'franquicias-eu',
      country: isEn ? 'Europe' : 'Europa',
      countryCode: 'es',
      flag: '🇪🇸',
      emoji: '🍷',
      brand: isEn ? 'Multi-Location Chains' : 'Cadenas & Franquicias',
      city: isEn ? 'Madrid, Barcelona & LATAM' : 'Madrid, Barcelona & LATAM',
      category: isEn ? 'Multi-Branch Control • 5+ Venues' : 'Control Multisede • 5+ Sedes',
      badgeStyle: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      quote: isEn
        ? 'Compare branch ratings, monitor shift-by-shift staff leaderboards, and keep TV Wallboards live across every location from one centralized headquarters console.'
        : 'Compara calificaciones entre sucursales, audita el podio de atención por turno y conecta pantallas TV Wallboard en vivo desde un solo panel maestro.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '100%',
      metricLabel: isEn ? 'Branch Visibility' : 'Control Multisede',
      metricColor: 'text-emerald-400',
    },
    {
      id: 'estetica-vip',
      country: isEn ? 'Europe' : 'Europa',
      countryCode: 'es',
      flag: '🇪🇸',
      emoji: '💎',
      brand: isEn ? 'Beauty Salons & Spas' : 'Salones, Barberías & Spas',
      city: isEn ? 'Appointment-Driven Venues' : 'Negocios por Agenda',
      category: isEn ? 'VIP Giveaways & Database' : 'Sorteos VIP & Base Propia',
      badgeStyle: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      quote: isEn
        ? 'Every happy client who joins the VIP giveaway registers their WhatsApp with legal consent—giving you an owned audience to fill slow weekdays on demand.'
        : 'Cada cliente feliz que participa en el sorteo VIP deja su WhatsApp con autorización legal, creando una base propia para llenar tu agenda los días lentos.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '500+',
      metricLabel: isEn ? 'VIP Contacts / Venue' : 'Contactos VIP / Sede',
      metricColor: 'text-purple-400',
    },
    {
      id: 'automotriz-cl',
      country: 'LATAM',
      countryCode: 'cl',
      flag: '🇨🇱',
      emoji: '🏎️',
      brand: isEn ? 'Auto Garages & Detailing' : 'Talleres & Detailing Automotriz',
      city: isEn ? 'Santiago, Lima & Quito' : 'Santiago, Lima & Quito',
      category: isEn ? 'High-Trust Mechanical Service' : 'Servicio Técnico de Confianza',
      badgeStyle: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      quote: isEn
        ? 'Drivers only trust workshops backed by dozens of recent 5★ reviews. Scanning the QR at key handover builds undeniable local authority and wins fleet contracts.'
        : 'Los conductores solo confían su vehículo a talleres con reseñas 5★ recientes. Escanear el QR al entregar llaves posiciona tu taller como el #1 de la ciudad.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: 'Top 3',
      metricLabel: isEn ? 'Local Maps Goal' : 'Meta Google Maps',
      metricColor: 'text-amber-400',
    },
    {
      id: 'hoteleria-pa',
      country: isEn ? 'Tourism' : 'Turismo',
      countryCode: 'pa',
      flag: '🇵🇦',
      emoji: '🏨',
      brand: isEn ? 'Boutique Hotels & Glampings' : 'Hoteles Boutique & Glampings',
      city: isEn ? 'Panama, Costa Rica & Caribbean' : 'Panamá, Costa Rica & Caribe',
      category: isEn ? 'Direct Bookings & Hospitality' : 'Reservas Directas & Turismo',
      badgeStyle: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      quote: isEn
        ? 'Check-out Smart QR catches room issues before they hit Booking or Google, while delighted travelers boost your 5★ ranking and book direct without 20% OTA fees.'
        : 'El QR en check-out resuelve detalles de habitación en privado y convierte a huéspedes felices en reseñas 5★ para atraer reservas directas sin pagar 20% a OTAs.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '20%',
      metricLabel: isEn ? 'OTA Fee Savings' : 'Ahorro Comisiones',
      metricColor: 'text-emerald-400',
    },
    {
      id: 'veterinaria-global',
      country: 'LATAM',
      countryCode: 'co',
      flag: '🐾',
      emoji: '🩺',
      brand: isEn ? 'Vet Clinics & Pet Grooming' : 'Veterinarias & Pet Shops',
      city: isEn ? 'Pet Care & Wellness' : 'Cuidado Animal & Peluquería',
      category: isEn ? 'High-Sensitivity Niche' : 'Nicho de Alta Sensibilidad',
      badgeStyle: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      quote: isEn
        ? 'Pet parents check reviews carefully before trusting anyone with their pets. Private containment protects your clinic while happy owners share 5★ photos.'
        : 'Los dueños de mascotas revisan cada reseña antes de elegir clínica. La contención privada protege tu reputación mientras clientes felices suben fotos 5★.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '99%',
      metricLabel: isEn ? 'Private Containment' : 'Contención Privada',
      metricColor: 'text-cyan-400',
    },
    {
      id: 'hogar-servicios',
      country: 'USA & LATAM',
      countryCode: 'us',
      flag: '🏠',
      emoji: '🔧',
      brand: isEn ? 'Real Estate & Home Services' : 'Inmobiliarias & Servicios Hogar',
      city: isEn ? 'Brokers, Remodeling & Techs' : 'Agentes, Remodelación & Técnicos',
      category: isEn ? 'Field & On-Site Services' : 'Servicios en Sitio & Campo',
      badgeStyle: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      quote: isEn
        ? 'Send your Smart QR link via WhatsApp right after finishing a repair or property tour—turning every completed job into verified 5★ Google proof.'
        : 'Envía tu enlace Smart QR por WhatsApp al terminar una instalación o visita inmobiliaria y convierte cada trabajo cumplido en prueba social 5★ en Google.',
      author: modelLabel,
      authorRole: modelRole,
      metricVal: '+64%',
      metricLabel: isEn ? 'Qualified Calls' : 'Llamadas Calificadas',
      metricColor: 'text-emerald-400',
    },
  ];
}
