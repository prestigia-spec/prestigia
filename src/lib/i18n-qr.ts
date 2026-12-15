/**
 * Shared ES -> EN localization helpers for dynamic QR business fields
 * (staff roles, campaign titles/rewards, and branch names).
 */

const ROLE_EXACT_MAP: Record<string, string> = {
  'mesera líder': 'Lead Server',
  'mesera lider': 'Lead Server',
  'mesero líder': 'Lead Server',
  'mesero lider': 'Lead Server',
  'mesero de salón': 'Dining Room Server',
  'mesero de salon': 'Dining Room Server',
  'mesera de salón': 'Dining Room Server',
  'mesera de salon': 'Dining Room Server',
  'anfitriona & barra': 'Hostess & Bar',
  'anfitrión & barra': 'Host & Bar',
  'anfitrion & barra': 'Host & Bar',
  'mesera & caja': 'Server & Cashier',
  'mesero & caja': 'Server & Cashier',
  'mesero': 'Server',
  'mesera': 'Server',
  'anfitriona': 'Hostess',
  'anfitrión': 'Host',
  'anfitrion': 'Host',
  'cajero': 'Cashier',
  'cajera': 'Cashier',
  'gerente de sede': 'Branch Manager',
  'gerente general': 'General Manager',
  'gerente': 'Manager',
  'administrador de turno': 'Shift Manager',
  'administradora de turno': 'Shift Manager',
  'administrador': 'Administrator',
  'administradora': 'Administrator',
  'capitán de sala & vip': 'Floor & VIP Captain',
  'capitan de sala & vip': 'Floor & VIP Captain',
  'capitán de meseros': 'Head Server',
  'capitan de meseros': 'Head Server',
  'jefe de barras & coctelería': 'Head Bartender & Mixology',
  'jefe de barras & cocteleria': 'Head Bartender & Mixology',
  'recepción & citas': 'Reception & Appointments',
  'recepcion & citas': 'Reception & Appointments',
  'recepcionista': 'Receptionist',
  'asesor de ventas': 'Sales Advisor',
  'asesora de ventas': 'Sales Advisor',
  'atención al cliente': 'Customer Service',
  'atencion al cliente': 'Customer Service',
  'atención en tienda': 'In-Store Service',
  'atencion en tienda': 'In-Store Service',
  'caja & facturación': 'Cashier & Billing',
  'caja & facturacion': 'Cashier & Billing',
  'encargado de turno': 'Shift Supervisor',
  'encargada de turno': 'Shift Supervisor',
  'encargado': 'Supervisor',
  'encargada': 'Supervisor',
  'especialista': 'Specialist',
  'estilista / especialista': 'Stylist / Specialist',
  'estilista': 'Stylist',
  'terapeuta': 'Therapist',
  'atención médica': 'Medical Care',
  'atencion medica': 'Medical Care',
  'servicio al huésped': 'Guest Services',
  'servicio al huesped': 'Guest Services',
  'chef': 'Chef',
  'cocinero': 'Cook',
  'cocinera': 'Cook',
  'barista': 'Barista',
  'domiciliario': 'Delivery Driver',
};

const ROLE_WORD_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bmeser[oa]s?\b/gi, 'Server'],
  [/\banfitri[oó]n(?:a)?\b/gi, 'Host'],
  [/\bbarra\b/gi, 'Bar'],
  [/\bcaja\b/gi, 'Cashier'],
  [/\bcajer[oa]\b/gi, 'Cashier'],
  [/\bl[ií]der\b/gi, 'Lead'],
  [/\bsal[oó]n\b/gi, 'Dining Room'],
  [/\bgerente\b/gi, 'Manager'],
  [/\badministrador(?:a)?\b/gi, 'Manager'],
  [/\bencargad[oa]\b/gi, 'Supervisor'],
  [/\bturno\b/gi, 'Shift'],
  [/\bsede\b/gi, 'Location'],
  [/\brecepci[oó]n\b/gi, 'Reception'],
  [/\bventas\b/gi, 'Sales'],
  [/\basesor(?:a)?\b/gi, 'Advisor'],
  [/\batenci[oó]n al cliente\b/gi, 'Customer Service'],
  [/\bcocina\b/gi, 'Kitchen'],
  [/\bde\b/gi, ''],
];

export function translateStaffRole(role: string | undefined, isEn: boolean): string {
  if (!role) return '';
  if (!isEn) return role;
  const trimmed = role.trim();
  const exact = ROLE_EXACT_MAP[trimmed.toLowerCase()];
  if (exact) return exact;

  let translated = trimmed;
  for (const [pattern, replacement] of ROLE_WORD_REPLACEMENTS) {
    translated = translated.replace(pattern, replacement);
  }
  return translated.replace(/\s{2,}/g, ' ').trim();
}

const CAMPAIGN_PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/sorteo mensual vip:\s*/gi, 'VIP Monthly Giveaway: '],
  [/experiencia burger para 2/gi, 'Burger Experience for 2'],
  [/cena vip para 2 personas\s*\+\s*postre de la casa/gi, 'VIP Dinner for 2 + House Dessert'],
  [/cena completa para 2 personas/gi, 'Full Dinner for 2'],
  [/cena gourmet para 2/gi, 'Gourmet Dinner for 2'],
  [/postre de la casa/gi, 'House Dessert'],
  [/platos fuertes/gi, 'Main Courses'],
  [/plato fuerte/gi, 'Main Course'],
  [/entradas/gi, 'Appetizers'],
  [/entrada/gi, 'Appetizer'],
  [/bebidas/gi, 'Drinks'],
  [/bebida/gi, 'Drink'],
  [/postres/gi, 'Desserts'],
  [/postre/gi, 'Dessert'],
  [/para 2 personas/gi, 'for 2'],
  [/para dos personas/gi, 'for 2'],
  [/para (\d+) personas/gi, 'for $1'],
  [/cena vip/gi, 'VIP Dinner'],
  [/cena/gi, 'Dinner'],
  [/almuerzo/gi, 'Lunch'],
  [/desayuno/gi, 'Breakfast'],
  [/sorteo/gi, 'Giveaway'],
  [/premio/gi, 'Prize'],
  [/descuento del (\d+%)/gi, '$1 Discount'],
  [/descuento/gi, 'Discount'],
  [/bono de consumo/gi, 'Dining Voucher'],
  [/bono/gi, 'Voucher'],
  [/cortes[ií]a/gi, 'Complimentary'],
  [/gratis/gi, 'Free'],
  [/copa de vino/gi, 'Glass of Wine'],
  [/c[oó]cteles/gi, 'Cocktails'],
  [/c[oó]ctel/gi, 'Cocktail'],
  [/ y /gi, ' & '],
];

export function translateCampaignTitle(title: string | undefined, isEn: boolean): string {
  if (!title) return isEn ? 'Monthly Satisfaction Campaign' : 'Campaña de Satisfacción del Mes';
  if (!isEn) return title;

  let translated = title;
  for (const [pattern, replacement] of CAMPAIGN_PHRASE_REPLACEMENTS) {
    translated = translated.replace(pattern, replacement);
  }
  return translated;
}

export function translateCampaignReward(reward: string | undefined, isEn: boolean): string {
  if (!reward) return '';
  if (!isEn) return reward;
  if (reward.toLowerCase().includes('cena gourmet')) {
    return 'Gourmet Dinner for 2 (Signature Burgers + Cocktails + Dessert)';
  }

  let translated = reward;
  for (const [pattern, replacement] of CAMPAIGN_PHRASE_REPLACEMENTS) {
    translated = translated.replace(pattern, replacement);
  }
  return translated;
}

export function translateBranchName(branchName: string | undefined, isEn: boolean): string {
  if (!branchName) return '';
  if (!isEn) return branchName;

  const trimmed = branchName.trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'sede principal') return 'Main Location';
  if (lower.startsWith('sede principal ')) {
    const rest = trimmed.slice('Sede Principal '.length).trim();
    return rest ? `${rest} Main Location` : 'Main Location';
  }
  if (lower.startsWith('sede ')) {
    return `${trimmed.slice(5).trim()} Location`;
  }
  return trimmed;
}

export function translateContainmentMessage(
  message: string | undefined,
  businessName: string,
  isEn: boolean
): string {
  if (!message) return '';
  if (!isEn) return message;

  const lower = message.toLowerCase();
  if (
    lower.includes('lamentamos mucho que tu experiencia') ||
    lower.includes('equipo de gerencia ya recibió tu reporte')
  ) {
    const minutesMatch = message.match(/(\d+)\s*minutos?/i);
    const timePhrase = minutesMatch ? `within ${minutesMatch[1]} minutes` : 'shortly';
    return `We sincerely apologize that your experience at ${businessName} was not perfect. Our management team has already received your report and will contact you ${timePhrase} to make things right.`;
  }

  return message
    .replace(/lamentamos mucho que tu experiencia en/gi, 'We sincerely apologize that your experience at')
    .replace(/no haya sido perfecta\.?/gi, 'was not perfect.')
    .replace(/nuestro equipo de gerencia ya recibi[oó] tu reporte/gi, 'Our management team has already received your report')
    .replace(/y te contactar[aá] en menos de (\d+) minutos para compensarte\.?/gi, 'and will contact you within $1 minutes to make things right.')
    .replace(/para compensarte\.?/gi, 'to make things right.');
}
