import fs from 'fs';
import { getSupabase } from './supabase';
import path from 'path';
import {
  Business,
  Branch,
  Feedback,
  BusinessStatus,
  GoogleReview,
  UserRole,
  ShiftIncident,
  SatisfactionCampaign,
  CampaignParticipant,
  BrandIdentity,
  FeedbackStatus,
  CommercialLead,
  TrafficVisit,
} from './types';

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? path.join('/tmp', 'prestigia-data') : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// In-process memory singleton cache to ensure immediate consistency
let memoryDb: DatabaseSchema | null = null;

export interface EmailDispatchRecord {
  id: string;
  templateId: 'welcome_credentials' | 'reactivation_winback' | 'monthly_report' | 'official_announcement' | 'billing_renewal' | 'custom';
  templateName: string;
  subject: string;
  recipientEmail: string;
  recipientName: string;
  businessName: string;
  status: 'sent' | 'queued' | 'failed';
  provider: string;
  sentAt: string;
  error?: string;
}

export interface StudioAdvisor {
  id: string;
  name: string;
  username: string;
  password: string;
  phone: string;
  role: 'admin' | 'advisor';
  accountType?: 'internal_advisor' | 'partner_agency' | 'founder' | 'director';
  planTier?: 'level_1' | 'level_2' | 'level_3' | 'founder' | 'courtesy';
  country?: string;
  city?: string;
  agencyName?: string;
  customLogoUrl?: string;
  monthlyFeeUsd?: number;
  licenseStatus?: 'active' | 'pending_payment' | 'suspended';
  active: boolean;
  planStartDate?: string;
  extraCredits?: {
    creates?: number;
    audits?: number;
    rescues?: number;
    appeals?: number;
    tools?: number;
  };
  maxCreatesMonthly?: number;
  maxAuditsMonthly?: number;
  maxRescuesMonthly?: number;
  maxAppealsMonthly?: number;
  maxToolsMonthly?: number;
  createdAt: string;
}

export interface StudioDossier {
  id: string;
  advisorId: string;
  advisorName: string;
  advisorPhone?: string;
  advisorType?: 'internal_advisor' | 'partner_agency' | 'founder';
  country?: string;
  clientName: string;
  // Contact & Client Contratante details
  contactName?: string;
  contactCompany?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactRole?: string;
  clientCountry?: string;
  clientCity?: string;
  category: string;
  city: string;
  neighborhood?: string;
  googleUrl?: string;
  mode: 'create' | 'audit' | 'rescue' | 'appeal' | 'tools' | 'prospect';
  businessModel?: 'storefront' | 'service_area';
  status: 'draft' | 'presented' | 'closed';
  deletedByAdvisor?: boolean;
  deletedAt?: string;
  // Commercial closing & monetization
  closingStatus?: 'prestigia_subscriber' | 'setup_paid' | 'proposal_sent' | 'negotiating' | 'lead_draft';
  setupFeeChargedUsd?: number;
  monthlyPlanUsd?: number;
  prestigiaPlan?: 'standard' | 'elite' | 'enterprise' | 'none';
  paymentMethod?: string;
  closingNotes?: string;
  data: any;
  createdAt: string;
  updatedAt: string;
}

export interface StudioLandingPage {
  id: string;
  slug: string;
  advisorId: string;
  advisorName: string;
  advisorPhone?: string;
  businessName: string;
  category: string;
  city: string;
  phone: string;
  whatsappMessage?: string;
  status: 'active' | 'suspended';
  theme: {
    primaryColor: string;
    accentColor: string;
    bgColor?: string;
    template: 'executive_dark' | 'medical_clean' | 'gourmet_warm' | 'high_impact_orange';
  };
  headline: string;
  subheadline: string;
  callToAction: string;
  offerBadge?: string;
  offerCountdownHours?: number;
  services: Array<{
    name: string;
    description: string;
    price?: string;
    tag?: string;
  }>;
  reviews: Array<{
    author: string;
    rating: number;
    text: string;
    date: string;
  }>;
  testimonials: Array<{
    name: string;
    role: string;
    quote: string;
  }>;
  features: {
    showLiveOpen: boolean;
    showUrgencyBanner: boolean;
    showFomoPopups: boolean;
    showReviewCarousel: boolean;
    showWazeButton: boolean;
    showPrestigiaBadge: boolean;
  };
  heroImage?: string;
  beforeAfter?: {
    beforeUrl: string;
    afterUrl: string;
    title?: string;
    labelBefore?: string;
    labelAfter?: string;
  };
  faqs?: Array<{
    question: string;
    answer: string;
  }>;
  statHighlights?: Array<{
    value: string;
    label: string;
  }>;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoldPaymentOrder {
  orderId: string;
  orderType: 'new_plan' | 'credit_reload';
  planTier?: 'level_1' | 'level_2' | 'level_3';
  reloadTab?: 'creates' | 'audits' | 'rescues' | 'appeals' | 'tools';
  advisorId?: string;
  advisorUsername?: string;
  desiredUsername?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerCountry?: string;
  currency: 'USD' | 'COP';
  amountUsd: number;
  chargedAmount: number;
  exchangeRateUsed?: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'failed' | 'voided';
  boldTransactionId?: string;
  paymentMethod?: string;
  provisionedAdvisorId?: string;
  provisionedUsername?: string;
  provisionedPassword?: string;
  fulfilledAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseSchema {
  businesses: Business[];
  feedbacks: Feedback[];
  googleReviews: GoogleReview[];
  incidents: ShiftIncident[];
  campaignParticipants?: CampaignParticipant[];
  masterSecurity?: MasterSecurityConfig;
  leads?: CommercialLead[];
  trafficVisits?: TrafficVisit[];
  emailDispatches?: EmailDispatchRecord[];
  exchangeRates?: ExchangeRatesRecord;
  studioAdvisors?: StudioAdvisor[];
  studioDossiers?: StudioDossier[];
  studioLandingPages?: StudioLandingPage[];
  boldOrders?: BoldPaymentOrder[];
}

export interface ExchangeRatesRecord {
  base: string;
  rates: Record<string, number>;
  lastUpdated: string;
  source: string;
}

export interface MasterSecurityConfig {
  masterKey: string;
  emergencyPhone: string;
  emergencyEmail: string;
  totpSecret?: string;
  twoFactorEnabled?: boolean;
  resendApiKey?: string;
  resendFromEmail?: string;
  brevoApiKey?: string;
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioFromPhone?: string;
  activeOtp?: {
    code: string;
    expiresAt: number;
    phone: string;
    email: string;
    consumed: boolean;
  };
  updatedAt: string;
}

const KV_REST_API_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_REST_API_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function syncWithRemoteKv(): Promise<void> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) return;
  try {
    const res = await fetch(`${KV_REST_API_URL}/get/prestigia_db`, {
      headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.result) {
        const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
        if (parsed && Array.isArray(parsed.businesses)) {
          memoryDb = parsed;
          try {
            if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
            fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
          } catch {}
        }
      }
    }
  } catch (err) {
    console.warn('[DB] KV fetch warning:', err);
  }
}

function ensureDbFile(): DatabaseSchema {
  if (memoryDb) {
    return memoryDb;
  }

  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (e) {}
  }

  // In serverless, populate /tmp/prestigia-data/db.json from the seed db.json bundled with the build
  if (IS_SERVERLESS && !fs.existsSync(DB_FILE) && fs.existsSync(SEED_DB_FILE)) {
    try {
      const seedRaw = fs.readFileSync(SEED_DB_FILE, 'utf-8');
      fs.writeFileSync(DB_FILE, seedRaw, 'utf-8');
    } catch (e) {
      console.error('Error seeding serverless db:', e);
    }
  }

  const fileToRead = fs.existsSync(DB_FILE) ? DB_FILE : SEED_DB_FILE;

  if (fs.existsSync(fileToRead)) {
    try {
      const raw = fs.readFileSync(fileToRead, 'utf-8');
      const parsed = JSON.parse(raw);
      if (!parsed.googleReviews) parsed.googleReviews = [];
      if (!parsed.incidents) parsed.incidents = [];
      if (!parsed.campaignParticipants) parsed.campaignParticipants = [];
      if (!parsed.leads) parsed.leads = [];
      if (!parsed.trafficVisits) parsed.trafficVisits = [];
      if (!parsed.studioDossiers) parsed.studioDossiers = [];
      if (!parsed.studioAdvisors || parsed.studioAdvisors.length === 0) {
        parsed.studioAdvisors = [
          {
            id: 'adv-luisma',
            name: 'Luisma • Director General & Founder',
            username: 'luisma',
            password: 'admin',
            phone: '+573058314049',
            role: 'admin',
            accountType: 'founder',
            licenseStatus: 'active',
            active: true,
            maxCreatesMonthly: 9999,
            maxAuditsMonthly: 9999,
            maxRescuesMonthly: 9999,
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ];
      }
      memoryDb = parsed;
      return memoryDb!;
    } catch (err) {
      console.error('Error reading db.json:', err);
    }
  }

  const emptyData: DatabaseSchema = { businesses: [], feedbacks: [], googleReviews: [], incidents: [] };
  memoryDb = emptyData;
  return emptyData;
}

function writeDbFile(data: DatabaseSchema): void {
  memoryDb = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err: any) {
    console.warn('[DB] writeDbFile warning:', err?.message);
  }

  // Background broadcast to remote KV if configured
  if (KV_REST_API_URL && KV_REST_API_TOKEN) {
    fetch(`${KV_REST_API_URL}/set/prestigia_db`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KV_REST_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(data)),
    }).catch((err) => console.warn('[DB] KV sync write warning:', err));
  }
}

function mapSupabaseBranch(br: any, fallbackCfg?: any): Branch {
  const schedObj = br.schedule && typeof br.schedule === 'object' ? br.schedule : {};
  const oauth = schedObj.__googleOAuth || null;
  const portalCfg = {
    ...(fallbackCfg && typeof fallbackCfg === 'object' ? fallbackCfg : {}),
    ...(schedObj.__portalConfig && typeof schedObj.__portalConfig === 'object' ? schedObj.__portalConfig : {}),
  };

  return {
    id: br.id,
    name: br.name,
    address: br.address || '',
    city: br.city || '',
    locality: br.locality || '',
    googleReviewUrl: br.google_review_url || '',
    googlePlaceId: br.google_place_id || undefined,
    googleBusinessStatus: br.google_business_status || (oauth?.refreshToken ? 'connected' : 'pending'),
    googleManagedBy: br.google_managed_by || undefined,
    googleAuditedAt: br.google_audited_at || undefined,
    googleAuditNotes: br.google_audit_notes || undefined,
    managerPhone: br.manager_phone || '',
    managerPassword: br.manager_password || undefined,
    managerUsername: br.manager_username || undefined,
    status: br.status || 'active',
    containmentMessage: br.containment_message || undefined,
    containmentEnabled: portalCfg.containmentEnabled !== undefined ? Boolean(portalCfg.containmentEnabled) : true,
    websiteUrl: portalCfg.websiteUrl ?? br.website_url ?? '',
    instagramUrl: portalCfg.instagramUrl ?? '',
    tiktokUrl: portalCfg.tiktokUrl ?? '',
    facebookUrl: portalCfg.facebookUrl ?? '',
    whatsappVipUrl: portalCfg.whatsappVipUrl ?? '',
    menuUrl: portalCfg.menuUrl ?? '',
    staffMembers: Array.isArray(portalCfg.staffMembers) ? portalCfg.staffMembers : undefined,
    managers: Array.isArray(portalCfg.managers) ? portalCfg.managers : undefined,
    customStaffRoles: Array.isArray(portalCfg.customStaffRoles) ? portalCfg.customStaffRoles : undefined,
    scheduleWeekdays: portalCfg.scheduleWeekdays ?? undefined,
    scheduleWeekends: portalCfg.scheduleWeekends ?? undefined,
    scheduleHolidays: portalCfg.scheduleHolidays ?? undefined,
    responseTimeSla: portalCfg.responseTimeSla ?? undefined,
    timezone: portalCfg.timezone ?? undefined,
    lastAuditUpdate: portalCfg.lastAuditUpdate ?? undefined,
    schedule: br.schedule || undefined,
    ...(oauth
      ? {
          googleAccessToken: oauth.accessToken,
          googleRefreshToken: oauth.refreshToken,
          googleConnectedEmail: oauth.connectedEmail,
          googleAccountId: oauth.accountId,
          googleLocationId: oauth.locationId,
        }
      : {}),
  } as any;
}

function mapSupabaseBusiness(bData: any, branchesData: any[]): Business {
  const brandingObj = bData.branding && typeof bData.branding === 'object' ? bData.branding : {};
  const branchConfigs = brandingObj.__branchConfigs && typeof brandingObj.__branchConfigs === 'object' ? brandingObj.__branchConfigs : {};
  const billingCfg = brandingObj.__billingConfig && typeof brandingObj.__billingConfig === 'object' ? brandingObj.__billingConfig : {};
  return {
    id: bData.id,
    name: bData.name,
    legalName: bData.legal_name || undefined,
    taxId: bData.tax_id || undefined,
    address: bData.address || undefined,
    ownerName: bData.owner_name,
    ownerPhone: bData.owner_phone,
    ownerEmail: bData.owner_email || undefined,
    plan: bData.plan || 'pro',
    status: bData.status || 'active',
    trialEndsAt: bData.trial_ends_at || new Date(Date.now() + 30 * 86400000).toISOString(),
    category: bData.category || 'General',
    country: bData.country || 'Colombia',
    createdAt: bData.created_at || new Date().toISOString(),
    password: bData.password,
    agreedMonthlyFeeCOP: billingCfg.agreedMonthlyFeeCOP !== undefined ? billingCfg.agreedMonthlyFeeCOP : undefined,
    agreedMonthlyFeeUSD: billingCfg.agreedMonthlyFeeUSD !== undefined ? billingCfg.agreedMonthlyFeeUSD : undefined,
    billingCycle: billingCfg.billingCycle || undefined,
    billingDay: billingCfg.billingDay || undefined,
    contractSignerName: billingCfg.contractSignerName || undefined,
    contractSignerPhone: billingCfg.contractSignerPhone || undefined,
    branding: brandingObj,
    baseline: bData.baseline || {},
    masterAddOns: bData.master_add_ons || {},
    customStaffRoles: bData.custom_staff_roles || [],
    branches: (branchesData || []).map((br: any) => mapSupabaseBranch(br, branchConfigs[br.id])),
  };
}

/**
 * Resolves a QR scan by either Branch ID (e.g. 'la-burguesia-chapinero') or Brand ID (e.g. 'la-burguesia')
 */
export async function getBranchOrBusiness(
  idOrSlug: string
): Promise<{ business: Business; branch: Branch } | null> {
  const target = idOrSlug.toLowerCase().trim();

  // Always prefer fresh Supabase Cloud state first so QR scans never read stale /tmp cache
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data: brRow } = await supabase
        .from('branches')
        .select('business_id')
        .ilike('id', target)
        .maybeSingle();
      const bizIdToLoad = brRow?.business_id || target;
      const { data: bData } = await supabase
        .from('businesses')
        .select('*')
        .ilike('id', bizIdToLoad)
        .maybeSingle();

      if (bData) {
        const { data: branchesData } = await supabase
          .from('branches')
          .select('*')
          .eq('business_id', bData.id);
        const freshBusiness = mapSupabaseBusiness(bData, branchesData || []);

        if (freshBusiness.branches.length > 0) {
          const matched = freshBusiness.branches.find((br) => br.id.toLowerCase() === target) || freshBusiness.branches[0];
          return { business: freshBusiness, branch: matched };
        }
      }
    }
  } catch {}

  await syncWithRemoteKv();
  const db = ensureDbFile();

  // 1. Look for direct branch ID match
  for (const business of db.businesses) {
    if (business.branches && business.branches.length > 0) {
      const foundBranch = business.branches.find(
        (br) => br.id.toLowerCase() === target
      );
      if (foundBranch) {
        return { business, branch: foundBranch };
      }
    }
  }

  // 2. Fallback: Check if target matches brand ID, return its first branch
  const foundBusiness = db.businesses.find(
    (b) => b.id.toLowerCase() === target
  );
  if (foundBusiness && foundBusiness.branches && foundBusiness.branches.length > 0) {
    return { business: foundBusiness, branch: foundBusiness.branches[0] };
  }

  return null;
}

export async function getBusinessById(id: string): Promise<Business | null> {
  await syncWithRemoteKv();
  const db = ensureDbFile();
  const targetId = id.toLowerCase().trim();

  // Supabase Cloud live first so portal reloads & PUTs always see persisted state
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data: bData } = await supabase.from('businesses').select('*').ilike('id', targetId).maybeSingle();
      if (bData) {
        const { data: branchesData } = await supabase.from('branches').select('*').eq('business_id', bData.id);
        const restoredBusiness = mapSupabaseBusiness(bData, branchesData || []);
        const idx = db.businesses.findIndex((b) => b.id.toLowerCase() === targetId);
        if (idx >= 0) db.businesses[idx] = restoredBusiness;
        else db.businesses.push(restoredBusiness);
        writeDbFile(db);
        return restoredBusiness;
      }
    }
  } catch {}

  const business = db.businesses.find(
    (b) => b.id.toLowerCase() === targetId
  );
  if (business) return business;

  return null;
}

export async function getAllBusinesses(): Promise<Business[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data: bList, error } = await supabase.from('businesses').select('*');
      if (!error && Array.isArray(bList) && bList.length > 0) {
        const { data: allBranches } = await supabase.from('branches').select('*');
        const cloudBusinesses = bList.map((bData: any) => {
          const bizBranches = (allBranches || []).filter(
            (br: any) => br.business_id.toLowerCase() === bData.id.toLowerCase()
          );
          return mapSupabaseBusiness(bData, bizBranches);
        });
        try {
          const db = ensureDbFile();
          db.businesses = cloudBusinesses;
          writeDbFile(db);
        } catch {}
        return cloudBusinesses;
      }
    }
  } catch (err) {
    console.warn('Supabase getAllBusinesses fallback:', err);
  }

  await syncWithRemoteKv();
  const db = ensureDbFile();
  return db.businesses;
}

export async function saveBusiness(business: Business): Promise<void> {
  const db = ensureDbFile();
  const index = db.businesses.findIndex((b) => b.id === business.id);
  if (index >= 0) {
    db.businesses[index] = business;
  } else {
    db.businesses.push(business);
  }
  writeDbFile(db);

  // Sync real-time to Supabase cloud
  try {
    const supabase = getSupabase();
    if (supabase) {
      const branchConfigs: Record<string, any> = {};
      const preparedBranches = (business.branches || []).map((br) => {
        const prevSched = (br as any).schedule && typeof (br as any).schedule === 'object' ? (br as any).schedule : {};
        const portalCfg = {
          websiteUrl: br.websiteUrl || '',
          instagramUrl: br.instagramUrl || '',
          tiktokUrl: br.tiktokUrl || '',
          facebookUrl: br.facebookUrl || '',
          whatsappVipUrl: br.whatsappVipUrl || '',
          menuUrl: br.menuUrl || '',
          staffMembers: br.staffMembers || [],
          managers: br.managers || [],
          customStaffRoles: br.customStaffRoles || [],
          scheduleWeekdays: br.scheduleWeekdays || '',
          scheduleWeekends: br.scheduleWeekends || '',
          scheduleHolidays: br.scheduleHolidays || '',
          responseTimeSla: br.responseTimeSla || '',
          containmentEnabled: br.containmentEnabled !== undefined ? Boolean(br.containmentEnabled) : true,
          timezone: br.timezone || '',
          lastAuditUpdate: br.lastAuditUpdate || '',
        };
        branchConfigs[br.id] = portalCfg;
        return { br, mergedSchedule: { ...prevSched, __portalConfig: portalCfg } };
      });

      let existingCloudBranding: Record<string, any> = {};
      try {
        const { data: existingRow } = await supabase
          .from('businesses')
          .select('branding')
          .eq('id', business.id)
          .maybeSingle();
        if (existingRow?.branding && typeof existingRow.branding === 'object') {
          existingCloudBranding = existingRow.branding as Record<string, any>;
        }
      } catch {}

      const mergedBranding = {
        ...existingCloudBranding,
        ...(business.branding || {}),
        __branchConfigs: branchConfigs,
        __billingConfig: {
          ...(existingCloudBranding.__billingConfig || {}),
          ...(business.agreedMonthlyFeeCOP !== undefined ? { agreedMonthlyFeeCOP: business.agreedMonthlyFeeCOP } : {}),
          ...(business.agreedMonthlyFeeUSD !== undefined ? { agreedMonthlyFeeUSD: business.agreedMonthlyFeeUSD } : {}),
          ...(business.billingCycle !== undefined ? { billingCycle: business.billingCycle } : {}),
          ...(business.billingDay !== undefined ? { billingDay: business.billingDay } : {}),
          ...(business.contractSignerName !== undefined ? { contractSignerName: business.contractSignerName } : {}),
          ...(business.contractSignerPhone !== undefined ? { contractSignerPhone: business.contractSignerPhone } : {}),
        },
      };

      const { data: bizRows, error: bizErr } = await supabase
        .from('businesses')
        .upsert({
          id: business.id,
          name: business.name,
          legal_name: business.legalName || null,
          tax_id: business.taxId || null,
          address: business.address || null,
          owner_name: business.ownerName,
          owner_phone: business.ownerPhone,
          owner_email: business.ownerEmail || null,
          plan: business.plan,
          status: business.status,
          category: business.category,
          country: business.country || 'Colombia',
          password: business.password,
          branding: mergedBranding,
          baseline: business.baseline || {},
          master_add_ons: business.masterAddOns || {},
          custom_staff_roles: business.customStaffRoles || [],
        })
        .select('id');

      if (bizErr || !bizRows || bizRows.length === 0) {
        const { data: updBizRows, error: updBizErr } = await supabase
          .from('businesses')
          .update({ branding: mergedBranding })
          .ilike('id', business.id)
          .select('id');
        if (updBizErr || !updBizRows || updBizRows.length === 0) {
          throw new Error(
            `Supabase businesses save failed: ${bizErr?.message || updBizErr?.message || '0 rows updated (RLS/Key)'}`
          );
        }
      }

      for (const { br, mergedSchedule } of preparedBranches) {
        const { error: upsertErr } = await supabase.from('branches').upsert({
          id: br.id,
          business_id: business.id,
          name: br.name,
          address: br.address || null,
          city: br.city,
          locality: br.locality,
          google_review_url: br.googleReviewUrl,
          google_place_id: br.googlePlaceId || null,
          manager_phone: br.managerPhone,
          manager_password: br.managerPassword || null,
          manager_username: br.managerUsername || null,
          status: br.status,
          containment_message: br.containmentMessage || null,
          schedule: mergedSchedule,
        });
        if (upsertErr) {
          console.error('Supabase branch upsert warning:', upsertErr.message);
          const { error: updErr } = await supabase.from('branches').update({ schedule: mergedSchedule }).eq('id', br.id);
          if (updErr) {
            console.error('Supabase branch schedule update warning:', updErr.message);
          }
        }
      }
    }
  } catch (err: any) {
    console.error('[DB] saveBusiness Supabase error:', err?.message);
    throw err;
  }
}

export async function updateBusinessStatus(
  id: string,
  status: BusinessStatus
): Promise<void> {
  const targetId = id.toLowerCase().trim();
  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase.from('businesses').update({ status }).ilike('id', targetId);
      await supabase.from('branches').update({ status }).ilike('business_id', targetId);
    } catch (err) {
      console.error('Supabase updateBusinessStatus error:', err);
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id.toLowerCase() === targetId);
  if (business) {
    business.status = status;
    if (Array.isArray(business.branches)) {
      business.branches.forEach((br) => {
        br.status = status;
      });
    }
    writeDbFile(db);
  }
}

export async function deleteBusiness(id: string): Promise<boolean> {
  const targetId = id.toLowerCase().trim();
  let deletedCloud = false;

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('branches').delete().ilike('business_id', targetId);
      const { error } = await supabase.from('businesses').delete().ilike('id', targetId);
      if (!error) deletedCloud = true;
    }
  } catch (err) {
    console.error('Supabase deleteBusiness error:', err);
  }

  const db = ensureDbFile();
  const index = db.businesses.findIndex((b) => b.id.toLowerCase() === targetId);
  if (index >= 0) {
    db.businesses.splice(index, 1);
    writeDbFile(db);
    return true;
  }

  return deletedCloud;
}

export async function archiveBusiness(id: string, reason?: string): Promise<Business | null> {
  const targetId = id.toLowerCase().trim();
  const business = await getBusinessById(targetId);
  if (!business) return null;

  business.status = 'suspended';
  (business as any).isArchived = true;
  (business as any).archivedAt = new Date().toISOString();
  if (reason) (business as any).archiveReason = reason;

  if (Array.isArray(business.branches)) {
    business.branches.forEach((br) => {
      br.status = 'suspended';
    });
  }

  await saveBusiness(business);
  return business;
}

function mapSupabaseFeedback(row: any): Feedback {
  return {
    id: row.id,
    businessId: row.business_id,
    businessName: row.business_name || '',
    branchId: row.branch_id || '',
    branchName: row.branch_name || '',
    rating: Number(row.rating || 1),
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    complaintReason: row.complaint_reason || '',
    attendedBy: row.attended_by || undefined,
    clubConsent: Boolean(row.club_consent),
    status: row.status || 'pending',
    createdAt: row.created_at || new Date().toISOString(),
    resolvedAt: row.resolved_at || undefined,
    resolvedBy: row.resolved_by || undefined,
    resolvedByRole: row.resolved_by_role || undefined,
    rescueMessage: row.rescue_message || undefined,
    category: row.category || undefined,
    country: row.country || undefined,
    city: row.city || undefined,
    locality: row.locality || undefined,
  };
}

export async function createFeedback(
  data: Omit<Feedback, 'id' | 'createdAt' | 'status'> & { staffAttended?: string; status?: FeedbackStatus }
): Promise<Feedback> {
  const db = ensureDbFile();
  const attendedBy = data.attendedBy || data.staffAttended;
  const newFeedback: Feedback = {
    ...data,
    attendedBy,
    id: `fb-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    status: data.status || (Number(data.rating) >= 4 ? 'resolved' : 'pending'),
    createdAt: new Date().toISOString(),
  };

  db.feedbacks.unshift(newFeedback);
  writeDbFile(db);

  // Sync real-time to Supabase (awaited so Vercel doesn't drop the write)
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('feedbacks').insert({
        id: newFeedback.id,
        business_id: newFeedback.businessId,
        business_name: newFeedback.businessName,
        branch_id: newFeedback.branchId,
        branch_name: newFeedback.branchName,
        rating: newFeedback.rating,
        customer_name: newFeedback.customerName,
        customer_phone: newFeedback.customerPhone,
        complaint_reason: newFeedback.complaintReason || null,
        attended_by: newFeedback.attendedBy || null,
        club_consent: Boolean(newFeedback.clubConsent),
        status: newFeedback.status,
        created_at: newFeedback.createdAt,
        category: newFeedback.category || 'General',
        country: newFeedback.country || 'Colombia',
        city: newFeedback.city || 'Bogotá',
        locality: newFeedback.locality || 'Centro',
      });
    }
  } catch {}

  return newFeedback;
}

export async function getFeedbacksByBusinessId(
  businessId: string,
  branchId?: string
): Promise<Feedback[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      let query = supabase
        .from('feedbacks')
        .select('*')
        .ilike('business_id', businessId.trim())
        .order('created_at', { ascending: false });
      if (branchId && branchId !== 'all') {
        query = query.ilike('branch_id', branchId.trim());
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        return data.map(mapSupabaseFeedback);
      }
    }
  } catch {}

  const db = ensureDbFile();
  return db.feedbacks
    .filter((f) => {
      if (f.businessId !== businessId) return false;
      if (branchId && branchId !== 'all' && f.branchId !== branchId) return false;
      return true;
    })
    .map((f) => ({
      ...f,
      attendedBy: f.attendedBy || (f as any).staffAttended,
    }));
}

export async function updateFeedbackStatus(
  id: string,
  status: 'pending' | 'resolved',
  resolvedBy?: string,
  resolvedByRole?: UserRole,
  rescueMessage?: string
): Promise<boolean> {
  let updatedRemote = false;
  const resolvedAt = status === 'resolved' ? new Date().toISOString() : undefined;

  try {
    const supabase = getSupabase();
    if (supabase) {
      const patch: Record<string, any> = { status };
      if (status === 'resolved') {
        patch.resolved_at = resolvedAt;
        if (resolvedBy) patch.resolved_by = resolvedBy;
        if (resolvedByRole) patch.resolved_by_role = resolvedByRole;
        if (rescueMessage) patch.rescue_message = rescueMessage;
      }
      const { data, error } = await supabase
        .from('feedbacks')
        .update(patch)
        .eq('id', id)
        .select('id');
      if (!error && data && data.length > 0) {
        updatedRemote = true;
      } else if (error) {
        // Fallback if optional columns like resolved_by/rescue_message don't exist in SQL
        const { data: minData } = await supabase
          .from('feedbacks')
          .update({ status })
          .eq('id', id)
          .select('id');
        if (minData && minData.length > 0) updatedRemote = true;
      }
    }
  } catch {}

  const db = ensureDbFile();
  const item = db.feedbacks.find((f) => f.id === id);
  if (item) {
    item.status = status;
    if (status === 'resolved') {
      item.resolvedAt = resolvedAt;
      if (resolvedBy) item.resolvedBy = resolvedBy;
      if (resolvedByRole) item.resolvedByRole = resolvedByRole;
      if (rescueMessage) item.rescueMessage = rescueMessage;
    }
    writeDbFile(db);
    return true;
  }
  return updatedRemote;
}

export async function getGoogleReviews(
  businessId: string,
  branchId?: string
): Promise<GoogleReview[]> {
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        const list: GoogleReview[] = Array.isArray(brandingObj.__googleReviews) ? brandingObj.__googleReviews : [];
        return list.filter((r) => !branchId || branchId === 'all' || r.branchId === branchId);
      }
    } catch (err) {
      console.warn('Supabase getGoogleReviews fallback:', err);
    }
  }

  await syncWithRemoteKv();
  const db = ensureDbFile();
  return db.googleReviews.filter((r) => {
    if (r.businessId !== businessId) return false;
    if (branchId && branchId !== 'all' && r.branchId !== branchId) return false;
    return true;
  });
}

export async function upsertGoogleReviews(reviews: GoogleReview[]): Promise<number> {
  if (!reviews || reviews.length === 0) return 0;

  const supabase = getSupabase();
  if (supabase) {
    try {
      const byBiz = new Map<string, GoogleReview[]>();
      for (const rev of reviews) {
        if (!rev.businessId) continue;
        const arr = byBiz.get(rev.businessId) || [];
        arr.push(rev);
        byBiz.set(rev.businessId, arr);
      }

      let addedOrUpdated = 0;
      for (const [bizId, incoming] of Array.from(byBiz.entries())) {
        const { data: bRow } = await supabase
          .from('businesses')
          .select('branding')
          .eq('id', bizId)
          .maybeSingle();
        if (bRow) {
          const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
          const existing: GoogleReview[] = Array.isArray(brandingObj.__googleReviews) ? [...brandingObj.__googleReviews] : [];
          for (const rev of incoming) {
            const idx = existing.findIndex((r) => r.id === rev.id);
            if (idx >= 0) {
              existing[idx] = { ...existing[idx], ...rev };
            } else {
              existing.unshift(rev);
            }
            addedOrUpdated++;
          }
          brandingObj.__googleReviews = existing.slice(0, 500);
          await supabase.from('businesses').update({ branding: brandingObj }).eq('id', bizId);
        }
      }
      if (addedOrUpdated > 0) return addedOrUpdated;
    } catch (err) {
      console.warn('Supabase upsertGoogleReviews fallback:', err);
    }
  }

  await syncWithRemoteKv();
  const db = ensureDbFile();
  if (!db.googleReviews) db.googleReviews = [];

  let addedOrUpdated = 0;
  for (const rev of reviews) {
    const idx = db.googleReviews.findIndex((r) => r.id === rev.id);
    if (idx >= 0) {
      db.googleReviews[idx] = { ...db.googleReviews[idx], ...rev };
    } else {
      db.googleReviews.unshift(rev);
    }
    addedOrUpdated++;
  }
  writeDbFile(db);
  return addedOrUpdated;
}

export async function updateGoogleReviewReply(
  reviewId: string,
  replyText: string,
  repliedBy?: string,
  repliedByRole?: UserRole
): Promise<boolean> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: rows } = await supabase.from('businesses').select('id, branding');
      if (Array.isArray(rows)) {
        for (const row of rows) {
          const brandingObj = (row?.branding && typeof row.branding === 'object' ? { ...row.branding } : {}) as Record<string, any>;
          const list: GoogleReview[] = Array.isArray(brandingObj.__googleReviews) ? [...brandingObj.__googleReviews] : [];
          const idx = list.findIndex((r) => r.id === reviewId);
          if (idx >= 0) {
            list[idx] = {
              ...list[idx],
              status: 'answered',
              replyText,
              repliedAt: new Date().toISOString(),
              ...(repliedBy ? { repliedBy } : {}),
              ...(repliedByRole ? { repliedByRole } : {}),
            };
            brandingObj.__googleReviews = list;
            await supabase.from('businesses').update({ branding: brandingObj }).eq('id', row.id);
            return true;
          }
        }
      }
    } catch (err) {
      console.warn('Supabase updateGoogleReviewReply fallback:', err);
    }
  }

  const db = ensureDbFile();
  const review = db.googleReviews.find((r) => r.id === reviewId);
  if (review) {
    review.status = 'answered';
    review.replyText = replyText;
    review.repliedAt = new Date().toISOString();
    if (repliedBy) review.repliedBy = repliedBy;
    if (repliedByRole) review.repliedByRole = repliedByRole;
    writeDbFile(db);
    return true;
  }
  return false;
}

export async function getPortalCrmData(businessId: string): Promise<{
  contacts: any[] | null;
  pastGiveaways: any[] | null;
}> {
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        return {
          contacts: Array.isArray(brandingObj.__reactivationContacts) ? brandingObj.__reactivationContacts : null,
          pastGiveaways: Array.isArray(brandingObj.__pastGiveaways) ? brandingObj.__pastGiveaways : null,
        };
      }
    } catch (err) {
      console.warn('Supabase getPortalCrmData fallback:', err);
    }
  }
  return { contacts: null, pastGiveaways: null };
}

export async function savePortalCrmData(
  businessId: string,
  payload: { contacts?: any[]; pastGiveaways?: any[] }
): Promise<boolean> {
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        if (Array.isArray(payload.contacts)) {
          brandingObj.__reactivationContacts = payload.contacts.slice(0, 1000);
        }
        if (Array.isArray(payload.pastGiveaways)) {
          brandingObj.__pastGiveaways = payload.pastGiveaways.slice(0, 100);
        }
        const { error } = await supabase.from('businesses').update({ branding: brandingObj }).eq('id', businessId);
        if (!error) return true;
      }
    } catch (err) {
      console.warn('Supabase savePortalCrmData error:', err);
    }
  }
  return false;
}

export async function getAllFeedbacks(): Promise<Feedback[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('feedbacks')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map(mapSupabaseFeedback);
      }
    }
  } catch {}

  const db = ensureDbFile();
  return db.feedbacks.map((f) => ({
    ...f,
    attendedBy: f.attendedBy || (f as any).staffAttended,
  }));
}

export async function getShiftIncidents(
  businessId: string,
  branchId?: string
): Promise<ShiftIncident[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        const list: ShiftIncident[] = Array.isArray(brandingObj.__shiftIncidents) ? brandingObj.__shiftIncidents : [];
        return list.filter((inc) => !branchId || branchId === 'all' || inc.branchId === branchId);
      }
    } catch (err) {
      console.warn('Supabase getShiftIncidents fallback:', err);
    }
  }

  const db = ensureDbFile();
  const rawIncidents = [
    ...(db.incidents || []),
    ...((db as any).shiftIncidents || [])
  ];

  const seenIds = new Set<string>();
  const merged: ShiftIncident[] = [];

  for (const inc of rawIncidents) {
    if (!inc || !inc.id || seenIds.has(inc.id)) continue;
    seenIds.add(inc.id);
    merged.push({
      id: inc.id,
      businessId: inc.businessId || businessId,
      branchId: inc.branchId || 'main',
      branchName: inc.branchName || 'Sede Principal',
      description: inc.description || (inc as any).title || 'Novedad de turno',
      registeredBy: inc.registeredBy || (inc as any).authorName || 'Encargado de Turno',
      createdAt: inc.createdAt || new Date().toISOString(),
      status: inc.status || 'handled',
      staffMember: inc.staffMember || (inc as any).authorName || undefined,
      incidentType: inc.incidentType || (inc as any).type || undefined,
    });
  }

  return merged.filter((inc) => {
    if (inc.businessId !== businessId) return false;
    if (branchId && branchId !== 'all' && inc.branchId !== branchId) return false;
    return true;
  });
}

export async function createShiftIncident(
  data: Omit<ShiftIncident, 'id' | 'createdAt'>
): Promise<ShiftIncident> {
  const newIncident: ShiftIncident = {
    ...data,
    id: `inc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase && data.businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', data.businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        const existing: ShiftIncident[] = Array.isArray(brandingObj.__shiftIncidents) ? brandingObj.__shiftIncidents : [];
        brandingObj.__shiftIncidents = [newIncident, ...existing].slice(0, 200);
        await supabase.from('businesses').update({ branding: brandingObj }).eq('id', data.businessId);
        return newIncident;
      }
    } catch (err) {
      console.warn('Supabase createShiftIncident fallback:', err);
    }
  }

  const db = ensureDbFile();
  if (!db.incidents) db.incidents = [];
  db.incidents.unshift(newIncident);
  writeDbFile(db);
  return newIncident;
}

export async function getCampaign(
  businessId: string,
  branchId?: string
): Promise<SatisfactionCampaign | null> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        if (branchId && branchId !== 'all' && brandingObj.__branchCampaigns?.[branchId]) {
          return brandingObj.__branchCampaigns[branchId] as SatisfactionCampaign;
        }
        if (brandingObj.__campaign) {
          return brandingObj.__campaign as SatisfactionCampaign;
        }
        return null;
      }
    } catch (err) {
      console.warn('Supabase getCampaign fallback:', err);
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) return null;

  // 1. If branchId requested and a branch-specific campaign exists, return it
  if (branchId && business.branchCampaigns?.[branchId]) {
    return business.branchCampaigns[branchId];
  }

  // 2. Otherwise return general brand campaign
  return business.campaign || null;
}

export async function saveCampaign(
  businessId: string,
  campaignData: Partial<SatisfactionCampaign>,
  branchId?: string
): Promise<SatisfactionCampaign> {
  const targetBranch = branchId && branchId !== 'all' ? branchId : undefined;

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('id, name, branding')
        .eq('id', businessId)
        .maybeSingle();

      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        const defaultReward = bRow.name
          ? `Bono de Experiencia VIP en ${bRow.name} valorado en $150.000 COP`
          : 'Bono de Experiencia VIP / Compra valorado en $150.000 COP';
        const defaultTerms = 'Válido para clientes registrados este mes que califiquen su experiencia.';

        const existing = targetBranch
          ? brandingObj.__branchCampaigns?.[targetBranch] || brandingObj.__campaign || {
              id: `camp-${targetBranch}-${Date.now()}`,
              businessId,
              branchId: targetBranch,
              title: 'Campaña de Satisfacción del Mes',
              reward: defaultReward,
              active: false,
              drawDate: '',
              terms: defaultTerms,
            }
          : brandingObj.__campaign || {
              id: `camp-${Date.now()}`,
              businessId,
              title: 'Campaña de Satisfacción del Mes',
              reward: defaultReward,
              active: false,
              drawDate: '',
              terms: defaultTerms,
            };

        const updated: SatisfactionCampaign = {
          ...existing,
          ...campaignData,
          businessId,
          branchId: targetBranch,
          updatedAt: new Date().toISOString(),
        };

        if (targetBranch) {
          brandingObj.__branchCampaigns = {
            ...(brandingObj.__branchCampaigns || {}),
            [targetBranch]: updated,
          };
        } else {
          brandingObj.__campaign = updated;
        }

        const { error: updErr } = await supabase
          .from('businesses')
          .update({ branding: brandingObj })
          .eq('id', businessId);

        if (updErr) {
          throw new Error(`Supabase saveCampaign failed: ${updErr.message}`);
        }
        return updated;
      }
    } catch (err) {
      console.error('Supabase saveCampaign error:', err);
      throw err;
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) throw new Error('Business not found');

  const defaultReward = business.name
    ? `Bono de Experiencia VIP en ${business.name} valorado en $150.000 COP`
    : 'Bono de Experiencia VIP / Compra valorado en $150.000 COP';
  const defaultTerms = 'Válido para clientes registrados este mes que califiquen su experiencia.';

  const existing = targetBranch
    ? business.branchCampaigns?.[targetBranch] || business.campaign || {
        id: `camp-${targetBranch}-${Date.now()}`,
        businessId,
        branchId: targetBranch,
        title: 'Campaña de Satisfacción del Mes',
        reward: defaultReward,
        active: false,
        drawDate: '',
        terms: defaultTerms,
      }
    : business.campaign || {
        id: `camp-${Date.now()}`,
        businessId,
        title: 'Campaña de Satisfacción del Mes',
        reward: defaultReward,
        active: false,
        drawDate: '',
        terms: defaultTerms,
      };

  const updated: SatisfactionCampaign = {
    ...existing,
    ...campaignData,
    businessId,
    branchId: targetBranch,
    updatedAt: new Date().toISOString(),
  };

  if (targetBranch) {
    if (!business.branchCampaigns) business.branchCampaigns = {};
    business.branchCampaigns[targetBranch] = updated;
  } else {
    business.campaign = updated;
  }

  writeDbFile(db);
  return updated;
}

export async function getBusinessBranding(businessId: string): Promise<BrandIdentity | null> {
  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow && bRow.branding && typeof bRow.branding === 'object') {
        const b = bRow.branding as Record<string, any>;
        return {
          logoUrl: b.logoUrl || '',
          primaryColor: b.primaryColor || '#6366F1',
          accentColor: b.accentColor || '#4F46E5',
          ...(b.customDomain ? { customDomain: b.customDomain } : {}),
        } as BrandIdentity;
      }
    } catch (err) {
      console.warn('Supabase getBusinessBranding fallback:', err);
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  return business?.branding || null;
}

export async function saveBusinessBranding(
  businessId: string,
  branding: BrandIdentity
): Promise<BrandIdentity> {
  const cleanVisual: BrandIdentity = {
    logoUrl: branding.logoUrl || '',
    primaryColor: branding.primaryColor || '#6366F1',
    accentColor: branding.accentColor || '#4F46E5',
    ...((branding as any).customDomain ? { customDomain: (branding as any).customDomain } : {}),
  };

  const supabase = getSupabase();
  if (supabase && businessId) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();

      if (bRow) {
        const existingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        const merged = {
          ...existingObj,
          ...cleanVisual,
        };
        const { error: updErr } = await supabase
          .from('businesses')
          .update({ branding: merged })
          .eq('id', businessId);
        if (updErr) {
          throw new Error(`Supabase saveBusinessBranding failed: ${updErr.message}`);
        }
        return cleanVisual;
      }
    } catch (err) {
      console.error('Supabase saveBusinessBranding error:', err);
      throw err;
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) throw new Error('Business not found');

  business.branding = {
    ...business.branding,
    ...cleanVisual,
  };

  writeDbFile(db);
  return cleanVisual;
}

export interface OutboundClickEvent {
  category: 'menu' | 'social';
  channel: string;
  branchId?: string;
  timestamp: string;
}

export async function recordOutboundClick(
  businessId: string,
  branchId: string | undefined,
  category: 'menu' | 'social',
  channel: string
): Promise<OutboundClickEvent | null> {
  const event: OutboundClickEvent = {
    category,
    channel: (channel || category).slice(0, 60),
    branchId: branchId && branchId !== 'all' ? branchId : undefined,
    timestamp: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        const existing: OutboundClickEvent[] = Array.isArray(brandingObj.__outboundClicks) ? brandingObj.__outboundClicks : [];
        const updated = [...existing, event].slice(-2000);
        brandingObj.__outboundClicks = updated;

        const { error: updErr } = await supabase
          .from('businesses')
          .update({ branding: brandingObj })
          .eq('id', businessId);
        if (updErr) {
          console.warn('Supabase recordOutboundClick error:', updErr.message);
        }
        return event;
      }
    } catch (err) {
      console.warn('Supabase recordOutboundClick fallback:', err);
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) return null;
  const bAny = business as any;
  const brandingObj = (bAny.branding && typeof bAny.branding === 'object' ? { ...bAny.branding } : {}) as Record<string, any>;
  const existing: OutboundClickEvent[] = Array.isArray(brandingObj.__outboundClicks) ? brandingObj.__outboundClicks : [];
  brandingObj.__outboundClicks = [...existing, event].slice(-2000);
  bAny.branding = brandingObj;
  writeDbFile(db);
  return event;
}

export async function getOutboundClicks(businessId: string, branchId?: string): Promise<OutboundClickEvent[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        const list: OutboundClickEvent[] = Array.isArray(brandingObj.__outboundClicks) ? brandingObj.__outboundClicks : [];
        return list.filter((ev) => !branchId || branchId === 'all' || !ev.branchId || ev.branchId === branchId);
      }
    } catch (err) {
      console.warn('Supabase getOutboundClicks fallback:', err);
    }
  }

  const db = ensureDbFile();
  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) return [];
  const brandingObj = ((business as any).branding && typeof (business as any).branding === 'object' ? (business as any).branding : {}) as Record<string, any>;
  const list: OutboundClickEvent[] = Array.isArray(brandingObj.__outboundClicks) ? brandingObj.__outboundClicks : [];
  return list.filter((ev) => !branchId || branchId === 'all' || !ev.branchId || ev.branchId === branchId);
}

export async function getCampaignParticipants(businessId: string, branchId?: string): Promise<CampaignParticipant[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? bRow.branding : {}) as Record<string, any>;
        const list: CampaignParticipant[] = Array.isArray(brandingObj.__campaignParticipants) ? brandingObj.__campaignParticipants : [];
        return list.filter((p) => {
          if (branchId && branchId !== 'all' && p.branchId !== branchId) return false;
          return true;
        });
      }
    } catch (err) {
      console.warn('Supabase getCampaignParticipants fallback:', err);
    }
  }

  const db = ensureDbFile();
  return (db.campaignParticipants || []).filter((p) => {
    if (p.businessId !== businessId) return false;
    if (branchId && branchId !== 'all' && p.branchId !== branchId) return false;
    return true;
  });
}

export async function addCampaignParticipant(
  data: Omit<CampaignParticipant, 'id' | 'registeredAt'>
): Promise<CampaignParticipant> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', data.businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        const list: CampaignParticipant[] = Array.isArray(brandingObj.__campaignParticipants) ? [...brandingObj.__campaignParticipants] : [];
        const existing = list.find(
          (p) => p.customerPhone.replace(/[^0-9]/g, '') === data.customerPhone.replace(/[^0-9]/g, '')
        );
        if (existing) return existing;

        const newParticipant: CampaignParticipant = {
          ...data,
          id: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          registeredAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        };
        list.unshift(newParticipant);
        brandingObj.__campaignParticipants = list;

        await supabase
          .from('businesses')
          .update({ branding: brandingObj })
          .eq('id', data.businessId);
        return newParticipant;
      }
    } catch (err) {
      console.error('Supabase addCampaignParticipant error:', err);
    }
  }

  const db = ensureDbFile();
  if (!db.campaignParticipants) db.campaignParticipants = [];

  const existing = db.campaignParticipants.find(
    (p) =>
      p.businessId === data.businessId &&
      p.customerPhone.replace(/[^0-9]/g, '') === data.customerPhone.replace(/[^0-9]/g, '')
  );
  if (existing) {
    return existing;
  }

  const newParticipant: CampaignParticipant = {
    ...data,
    id: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    registeredAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };

  db.campaignParticipants.unshift(newParticipant);
  writeDbFile(db);
  return newParticipant;
}

export async function markCampaignWinner(
  participantId: string,
  notifiedAt?: string
): Promise<CampaignParticipant | null> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRows } = await supabase.from('businesses').select('id, branding');
      if (Array.isArray(bRows)) {
        for (const row of bRows) {
          const brandingObj = (row.branding && typeof row.branding === 'object' ? { ...row.branding } : {}) as Record<string, any>;
          const list: CampaignParticipant[] = Array.isArray(brandingObj.__campaignParticipants) ? [...brandingObj.__campaignParticipants] : [];
          const idx = list.findIndex((p) => p.id === participantId);
          if (idx !== -1) {
            list[idx] = {
              ...list[idx],
              isWinner: true,
              ...(notifiedAt ? { winnerNotifiedAt: notifiedAt } : {}),
            };
            brandingObj.__campaignParticipants = list;
            await supabase.from('businesses').update({ branding: brandingObj }).eq('id', row.id);
            return list[idx];
          }
        }
      }
    } catch (err) {
      console.error('Supabase markCampaignWinner error:', err);
    }
  }

  const db = ensureDbFile();
  if (!db.campaignParticipants) return null;
  const participant = db.campaignParticipants.find((p) => p.id === participantId);
  if (participant) {
    participant.isWinner = true;
    if (notifiedAt) participant.winnerNotifiedAt = notifiedAt;
    writeDbFile(db);
    return participant;
  }
  return null;
}

export async function clearCampaignParticipants(businessId: string): Promise<void> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: bRow } = await supabase
        .from('businesses')
        .select('branding')
        .eq('id', businessId)
        .maybeSingle();
      if (bRow) {
        const brandingObj = (bRow.branding && typeof bRow.branding === 'object' ? { ...bRow.branding } : {}) as Record<string, any>;
        brandingObj.__campaignParticipants = [];
        await supabase.from('businesses').update({ branding: brandingObj }).eq('id', businessId);
        return;
      }
    } catch (err) {
      console.error('Supabase clearCampaignParticipants error:', err);
    }
  }

  const db = ensureDbFile();
  if (db.campaignParticipants) {
    db.campaignParticipants = db.campaignParticipants.filter((p) => p.businessId !== businessId);
    writeDbFile(db);
  }
}

export async function getAllCampaignParticipants(): Promise<CampaignParticipant[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: rows } = await supabase.from('businesses').select('branding');
      if (Array.isArray(rows) && rows.length > 0) {
        const all: CampaignParticipant[] = [];
        for (const r of rows) {
          const list = r?.branding?.__campaignParticipants;
          if (Array.isArray(list)) all.push(...list);
        }
        return all;
      }
    } catch (err) {
      console.warn('Supabase getAllCampaignParticipants fallback:', err);
    }
  }
  const db = ensureDbFile();
  return db.campaignParticipants || [];
}

export async function getAllGoogleReviews(): Promise<GoogleReview[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: rows } = await supabase.from('businesses').select('branding');
      if (Array.isArray(rows) && rows.length > 0) {
        const all: GoogleReview[] = [];
        for (const r of rows) {
          const list = r?.branding?.__googleReviews;
          if (Array.isArray(list)) all.push(...list);
        }
        return all;
      }
    } catch (err) {
      console.warn('Supabase getAllGoogleReviews fallback:', err);
    }
  }
  const db = ensureDbFile();
  return db.googleReviews || [];
}

export async function updateBusinessMasterPlanAndAddons(
  businessId: string,
  plan: import('./types').BusinessPlan,
  masterAddOns: import('./types').MasterAddOns,
  status?: 'active' | 'suspended'
): Promise<Business | null> {
  const business = await getBusinessById(businessId);
  if (!business) return null;
  business.plan = plan;
  business.masterAddOns = masterAddOns;
  if (status) {
    business.status = status;
  }
  await saveBusiness(business);
  return business;
}

export async function updateBusinessBaseline(
  businessId: string,
  baseline: import('./types').DayOneBaseline,
  branchId?: string
): Promise<Business | null> {
  const business = await getBusinessById(businessId);
  if (!business) return null;
  if (branchId && branchId !== 'all') {
    const branch = business.branches?.find((br) => br.id === branchId);
    if (branch) {
      branch.baseline = baseline;
    }
  } else {
    business.baseline = baseline;
  }
  await saveBusiness(business);
  return business;
}

export async function getMasterSecuritySettings(): Promise<MasterSecurityConfig> {
  const defaultSec: MasterSecurityConfig = {
    masterKey: 'PRESTIGIA-MASTER-2026',
    emergencyPhone: '+57 305 831 4049',
    emergencyEmail: 'prestigiaprincipal@gmail.com',
    totpSecret: 'JBSWY3DPEHPK3PXP',
    twoFactorEnabled: false,
    resendApiKey: process.env.RESEND_API_KEY,
    resendFromEmail: process.env.RESEND_FROM_EMAIL || 'Prestigia Enterprise <onboarding@resend.dev>',
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data: row } = await supabase
        .from('commercial_leads')
        .select('notes')
        .eq('id', '__master_security_config__')
        .maybeSingle();
      if (row?.notes) {
        const parsed = JSON.parse(row.notes);
        return {
          ...defaultSec,
          ...parsed,
          resendApiKey: parsed.resendApiKey || process.env.RESEND_API_KEY,
        };
      }
    } catch (err) {
      console.warn('Supabase getMasterSecuritySettings fallback:', err);
    }
  }

  const db = ensureDbFile();
  if (!db.masterSecurity) {
    db.masterSecurity = defaultSec;
  }
  if (db.masterSecurity.twoFactorEnabled === undefined) {
    db.masterSecurity.twoFactorEnabled = false;
  }
  if (!db.masterSecurity.totpSecret || db.masterSecurity.totpSecret.includes('PRESTIGIA-TOTP')) {
    db.masterSecurity.totpSecret = 'JBSWY3DPEHPK3PXP';
  }
  if (!db.masterSecurity.resendApiKey && process.env.RESEND_API_KEY) {
    db.masterSecurity.resendApiKey = process.env.RESEND_API_KEY;
  }
  if (!db.masterSecurity.emergencyEmail || db.masterSecurity.emergencyEmail.includes('info@prestigia')) {
    db.masterSecurity.emergencyEmail = 'prestigiaprincipal@gmail.com';
  }
  return db.masterSecurity;
}

export async function updateMasterSecuritySettings(settings: Partial<MasterSecurityConfig>): Promise<MasterSecurityConfig> {
  const current = await getMasterSecuritySettings();
  const updated: MasterSecurityConfig = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase.from('commercial_leads').upsert({
        id: '__master_security_config__',
        created_at: updated.updatedAt,
        full_name: 'Prestigia Master Security',
        business_name: '__system__',
        phone: updated.emergencyPhone || '+57 305 831 4049',
        email: updated.emergencyEmail || 'prestigiaprincipal@gmail.com',
        status: 'system',
        notes: JSON.stringify(updated),
      });
    } catch (err) {
      console.warn('Supabase updateMasterSecuritySettings fallback:', err);
    }
  }

  const db = ensureDbFile();
  db.masterSecurity = updated;
  writeDbFile(db);
  return updated;
}

// =========================================================================
// COMMERCIAL LEADS & TRAFFIC ANALYTICS
// =========================================================================

export async function recordTrafficVisit(
  visit: Omit<TrafficVisit, 'id' | 'timestamp'>
): Promise<TrafficVisit> {
  const now = Date.now();
  const actionType = visit.action || 'view';
  // Evitar inflar la base con recargas o clics repetidos del mismo usuario
  const dedupeWindowMs =
    actionType === 'lead_submit'
      ? 0
      : actionType === 'view' || actionType === 'pageview'
      ? 30 * 60 * 1000
      : 5 * 60 * 1000;

  const newVisit: TrafficVisit = {
    ...visit,
    id: `visit-${now}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date(now).toISOString(),
  };

  if (dedupeWindowMs > 0) {
    const cutoffIso = new Date(now - dedupeWindowMs).toISOString();

    try {
      const db = ensureDbFile();
      if (Array.isArray(db.trafficVisits)) {
        const recentLocal = db.trafficVisits.find(
          (v) =>
            v.ip === newVisit.ip &&
            (v.action || 'view') === actionType &&
            (v.path || '/') === (newVisit.path || '/') &&
            v.os === newVisit.os &&
            v.browser === newVisit.browser &&
            v.timestamp >= cutoffIso
        );
        if (recentLocal) {
          return recentLocal;
        }
      }
    } catch {
      // ignore local read error
    }

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data: recentSb } = await supabase
          .from('traffic_visits')
          .select('id, timestamp')
          .eq('ip', newVisit.ip)
          .eq('action', actionType)
          .eq('path', newVisit.path || '/')
          .eq('os', newVisit.os)
          .eq('browser', newVisit.browser)
          .gte('timestamp', cutoffIso)
          .limit(1);

        if (Array.isArray(recentSb) && recentSb.length > 0) {
          return {
            ...newVisit,
            id: recentSb[0].id,
            timestamp: recentSb[0].timestamp,
          };
        }
      }
    } catch {
      // ignore supabase dedupe check error
    }
  }

  try {
    const db = ensureDbFile();
    if (!db.trafficVisits) db.trafficVisits = [];
    db.trafficVisits.unshift(newVisit);
    if (db.trafficVisits.length > 1000) {
      db.trafficVisits = db.trafficVisits.slice(0, 1000);
    }
    writeDbFile(db);
  } catch (err) {
    console.warn('[recordTrafficVisit] local file write skipped:', err);
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('traffic_visits').insert({
        id: newVisit.id,
        timestamp: newVisit.timestamp,
        ip: newVisit.ip,
        country: newVisit.country,
        country_code: newVisit.countryCode,
        city: newVisit.city,
        region: newVisit.region || null,
        device_type: newVisit.deviceType,
        device_brand: newVisit.deviceBrand,
        os: newVisit.os,
        browser: newVisit.browser,
        path: newVisit.path,
        referrer: newVisit.referrer,
        action: newVisit.action,
      });
    }
  } catch (sbErr) {
    console.error('[recordTrafficVisit] Supabase insert error:', sbErr);
  }

  return newVisit;
}

export async function getAllTrafficVisits(): Promise<TrafficVisit[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('traffic_visits')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(1000);
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((d: any): TrafficVisit => ({
          id: d.id,
          timestamp: d.timestamp,
          ip: d.ip || '127.0.0.1',
          country: d.country || 'Colombia',
          countryCode: d.country_code || d.countryCode || 'CO',
          city: d.city || 'Desconocida',
          region: d.region || undefined,
          deviceType: d.device_type || d.deviceType || 'desktop',
          deviceBrand: d.device_brand || d.deviceBrand || 'PC',
          os: d.os || 'Windows',
          browser: d.browser || 'Chrome',
          path: d.path || '/',
          referrer: d.referrer || 'Directo',
          action: d.action || 'view',
        }));
      }
    }
  } catch (sbErr) {
    console.error('[getAllTrafficVisits] Supabase fetch error:', sbErr);
  }

  const db = ensureDbFile();
  return db.trafficVisits || [];
}

export async function saveCommercialLead(
  lead: Omit<CommercialLead, 'id' | 'createdAt' | 'status'>
): Promise<CommercialLead> {
  const newLead: CommercialLead = {
    ...lead,
    id: `lead-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
    status: 'new',
  };

  try {
    const db = ensureDbFile();
    if (!db.leads) db.leads = [];
    db.leads.unshift(newLead);
    writeDbFile(db);
  } catch (err) {
    console.warn('[saveCommercialLead] local file write skipped:', err);
  }

  // Sync real-time to Supabase
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('commercial_leads').insert({
        id: newLead.id,
        created_at: newLead.createdAt,
        full_name: newLead.fullName,
        business_name: newLead.businessName,
        category: newLead.category || null,
        city: newLead.city || 'Bogotá',
        country: newLead.country || 'Colombia',
        phone: newLead.phone,
        email: newLead.email || null,
        branch_count: Number(newLead.branchCount) || 1,
        preferred_time: newLead.preferredTime || null,
        primary_goal: newLead.primaryGoal || null,
        status: newLead.status,
        ip: newLead.ip || null,
        device: newLead.device || null,
        notes: newLead.notes || null,
      });
    }
  } catch (sbErr) {
    console.error('[saveCommercialLead] Supabase insert error:', sbErr);
  }

  return newLead;
}

export async function getAllCommercialLeads(): Promise<CommercialLead[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('commercial_leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data
          .filter((d: any) => d.id !== '__master_security_config__')
          .map((d: any): CommercialLead => ({
          id: d.id,
          createdAt: d.created_at || d.createdAt,
          fullName: d.full_name || d.fullName,
          businessName: d.business_name || d.businessName,
          category: d.category,
          city: d.city,
          country: d.country,
          countryCode: d.country_code || d.countryCode,
          phone: d.phone,
          email: d.email,
          branchCount: d.branch_count || d.branchCount,
          preferredTime: d.preferred_time || d.preferredTime,
          primaryGoal: d.primary_goal || d.primaryGoal,
          status: d.status || 'new',
          notes: d.notes,
          ip: d.ip,
          device: d.device,
        }));
      }
    }
  } catch {}

  const db = ensureDbFile();
  return db.leads || [];
}

export async function updateCommercialLeadStatus(
  id: string,
  status: CommercialLead['status']
): Promise<boolean> {
  const db = ensureDbFile();
  if (!db.leads) return false;
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return false;
  lead.status = status;
  writeDbFile(db);

  // Sync status to Supabase
  try {
    const supabase = getSupabase();
    if (supabase) {
      Promise.resolve(supabase.from('commercial_leads').update({ status }).eq('id', id)).catch(() => {});
    }
  } catch {}

  return true;
}

export async function deleteCommercialLead(id: string): Promise<boolean> {
  try {
    const db = ensureDbFile();
    if (db.leads) {
      db.leads = db.leads.filter((l) => l.id !== id);
      writeDbFile(db);
    }
  } catch (err) {
    console.warn('[deleteCommercialLead] local file write error:', err);
  }

  // Delete from Supabase
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('commercial_leads').delete().eq('id', id);
    }
  } catch (sbErr) {
    console.error('[deleteCommercialLead] Supabase delete error:', sbErr);
  }

  return true;
}

export async function deleteCommercialLeadsByFriend(friendCode: string): Promise<number> {
  const all = await getAllCommercialLeads();
  const targetCode = friendCode.toLowerCase().trim();

  const toDelete = all.filter((lead) => {
    let ref = 'directo';
    if (lead.notes) {
      try {
        const parsed = JSON.parse(lead.notes);
        if (parsed.referredBy) ref = String(parsed.referredBy).toLowerCase().trim();
      } catch {
        const m = lead.notes.match(/referredBy["']?:\s*["']?([a-zA-Z0-9_-]+)/);
        if (m && m[1]) ref = m[1].toLowerCase().trim();
      }
    } else if (lead.primaryGoal && lead.primaryGoal.includes('Ref:')) {
      const parts = lead.primaryGoal.split('Ref:');
      if (parts[1]) ref = parts[1].trim().toLowerCase();
    }
    return ref === targetCode;
  });

  for (const item of toDelete) {
    await deleteCommercialLead(item.id);
  }

  return toDelete.length;
}

export async function getAllEmailDispatches(): Promise<EmailDispatchRecord[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data } = await supabase
        .from('master_security_settings')
        .select('resend_api_key')
        .eq('id', 'email_dispatches')
        .maybeSingle();
      if (data?.resend_api_key) {
        const parsed = JSON.parse(data.resend_api_key);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {}
  const db = ensureDbFile();
  return db.emailDispatches || [];
}

export async function saveEmailDispatch(
  record: Omit<EmailDispatchRecord, 'id' | 'sentAt'>
): Promise<EmailDispatchRecord> {
  const existing = await getAllEmailDispatches();
  const newRecord: EmailDispatchRecord = {
    ...record,
    id: `disp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    sentAt: new Date().toISOString(),
  };
  const updated = [newRecord, ...existing].slice(0, 200);
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('master_security_settings').upsert({
        id: 'email_dispatches',
        resend_api_key: JSON.stringify(updated),
      });
    }
  } catch {}
  const db = ensureDbFile();
  db.emailDispatches = updated;
  writeDbFile(db);
  return newRecord;
}

export async function getExchangeRates(forceRefresh = false): Promise<ExchangeRatesRecord> {
  const db = ensureDbFile();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const existing = db.exchangeRates;
  const isFresh = existing && existing.lastUpdated && (now - new Date(existing.lastUpdated).getTime() < ONE_DAY_MS);

  if (!forceRefresh && isFresh && existing.rates && existing.rates.COP) {
    return existing;
  }

  // Fetch updated daily TRM from open central-bank rate provider
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        const newRecord: ExchangeRatesRecord = {
          base: 'USD',
          rates: {
            USD: 1,
            COP: Math.round(data.rates.COP || 4150),
            CLP: Math.round(data.rates.CLP || 980),
            MXN: Number((data.rates.MXN || 18.5).toFixed(2)),
            EUR: Number((data.rates.EUR || 0.90).toFixed(4)),
            BRL: Number((data.rates.BRL || 5.5).toFixed(2)),
            PEN: Number((data.rates.PEN || 3.75).toFixed(2)),
          },
          lastUpdated: new Date().toISOString(),
          source: 'Open Exchange Rates (TRM Oficial Diaria)',
        };
        db.exchangeRates = newRecord;
        writeDbFile(db);
        return newRecord;
      }
    }
  } catch (e: any) {
    console.warn('Could not refresh exchange rates, using fallback:', e?.message);
  }

  // Fallback if network failed
  return existing || {
    base: 'USD',
    rates: { USD: 1, COP: 4150, CLP: 985, MXN: 18.6, EUR: 0.90 },
    lastUpdated: new Date().toISOString(),
    source: 'Tasa Referencial de Respaldo',
  };
}

export async function updateBranchGoogleTokens(
  branchOrBusinessId: string,
  tokens: {
    accessToken?: string;
    refreshToken?: string;
    connectedEmail?: string;
    accountId?: string;
    locationId?: string;
  }
): Promise<boolean> {
  await getAllBusinesses();
  const db = ensureDbFile();
  const target = branchOrBusinessId.toLowerCase().trim();
  let updated = false;

  for (const b of db.businesses) {
    if (b.branches) {
      for (const br of b.branches) {
        if (br.id.toLowerCase() === target || b.id.toLowerCase() === target) {
          br.googleBusinessStatus = 'connected';
          br.googleManagedBy = 'client_self_service';
          (br as any).googleAccessToken = tokens.accessToken;
          if (tokens.refreshToken) (br as any).googleRefreshToken = tokens.refreshToken;
          if (tokens.connectedEmail) (br as any).googleConnectedEmail = tokens.connectedEmail;
          if (tokens.accountId) (br as any).googleAccountId = tokens.accountId;
          if (tokens.locationId) (br as any).googleLocationId = tokens.locationId;
          br.googleAuditedAt = new Date().toISOString();
          br.googleAuditNotes = `Vinculado exitosamente vía Google OAuth (${tokens.connectedEmail || 'Gmail'})`;
          updated = true;

          const existingSchedule = ((br as any).schedule && typeof (br as any).schedule === 'object') ? (br as any).schedule : {};
          const mergedSchedule = {
            ...existingSchedule,
            __googleOAuth: {
              accessToken: tokens.accessToken || existingSchedule.__googleOAuth?.accessToken,
              refreshToken: tokens.refreshToken || existingSchedule.__googleOAuth?.refreshToken,
              connectedEmail: tokens.connectedEmail || existingSchedule.__googleOAuth?.connectedEmail,
              accountId: tokens.accountId || existingSchedule.__googleOAuth?.accountId,
              locationId: tokens.locationId || existingSchedule.__googleOAuth?.locationId,
              updatedAt: new Date().toISOString(),
            },
          };
          (br as any).schedule = mergedSchedule;

          const supabase = getSupabase();
          if (supabase) {
            try {
              await supabase.from('branches').update({
                google_business_status: 'connected',
                google_managed_by: 'client_self_service',
                google_audited_at: new Date().toISOString(),
                google_audit_notes: `OAuth Vinculado: ${tokens.connectedEmail || 'OK'}`,
                schedule: mergedSchedule,
              }).eq('id', br.id);
            } catch {}
          }
        }
      }
    }
  }

  if (updated) {
    writeDbFile(db);
  }
  return updated;
}

// =========================================================================
// PRESTIGIA LOCAL STUDIO: ADVISORS & DOSSIERS STORAGE
// =========================================================================

export async function getAllStudioAdvisors(): Promise<StudioAdvisor[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('studio_advisors').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped: StudioAdvisor[] = data.map((a: any): StudioAdvisor => {
          let cleanLicenseStatus = a.license_status || a.licenseStatus || 'active';
          let metaObj: any = {};
          if (cleanLicenseStatus && typeof cleanLicenseStatus === 'string' && cleanLicenseStatus.includes('::meta::')) {
            const [status, metaRaw] = cleanLicenseStatus.split('::meta::');
            cleanLicenseStatus = status;
            try {
              metaObj = JSON.parse(metaRaw);
            } catch {}
          }

          const rawFee = a.monthly_fee_usd !== undefined && a.monthly_fee_usd !== null
            ? a.monthly_fee_usd
            : a.monthlyFeeUsd;
          const fee = (rawFee !== undefined && rawFee !== null && rawFee !== '' && !isNaN(Number(rawFee)))
            ? Number(rawFee)
            : undefined;

          const isMaster = a.role === 'admin' || a.id === 'adv-luisma' || a.account_type === 'founder' || a.accountType === 'founder';
          const rawTier = a.plan_tier || a.planTier || metaObj.planTier;
          const resolvedTier: 'level_1' | 'level_2' | 'level_3' | 'founder' | 'courtesy' = isMaster
            ? 'founder'
            : (rawTier === 'courtesy' || fee === 0
              ? 'courtesy'
              : rawTier === 'level_3' || (fee !== undefined && fee >= 140)
              ? 'level_3'
              : rawTier === 'level_2' || (fee !== undefined && fee >= 90)
              ? 'level_2'
              : 'level_1');

          const defaultQuotaByTier = isMaster ? 9999 : (resolvedTier === 'level_3' ? 30 : resolvedTier === 'level_2' ? 20 : resolvedTier === 'courtesy' ? 3 : 10);
          const defaultFeeByTier = resolvedTier === 'level_3' ? 140 : resolvedTier === 'level_2' ? 90 : resolvedTier === 'courtesy' ? 0 : 49;
          const effectiveFee = fee !== undefined ? fee : defaultFeeByTier;

          return {
            id: a.id,
            name: a.name,
            username: a.username,
            password: a.password,
            phone: a.phone,
            role: a.role,
            accountType: a.account_type || a.accountType,
            planTier: resolvedTier,
            country: a.country,
            city: a.city,
            monthlyFeeUsd: effectiveFee,
            licenseStatus: cleanLicenseStatus,
            active: Boolean(a.active),
            planStartDate: a.plan_start_date || a.planStartDate || metaObj.planStartDate || a.created_at || a.createdAt,
            extraCredits: a.extra_credits || a.extraCredits || metaObj.extraCredits || {},
            maxCreatesMonthly: Number(a.max_creates_monthly ?? a.maxCreatesMonthly ?? metaObj.maxCreates ?? defaultQuotaByTier),
            maxAuditsMonthly: Number(a.max_audits_monthly ?? a.maxAuditsMonthly ?? metaObj.maxAudits ?? defaultQuotaByTier),
            maxRescuesMonthly: Number(a.max_rescues_monthly ?? a.maxRescuesMonthly ?? metaObj.maxRescues ?? defaultQuotaByTier),
            maxAppealsMonthly: Number(a.max_appeals_monthly ?? a.maxAppealsMonthly ?? metaObj.maxAppeals ?? defaultQuotaByTier),
            maxToolsMonthly: Number(a.max_tools_monthly ?? a.maxToolsMonthly ?? metaObj.maxTools ?? defaultQuotaByTier),
            createdAt: a.created_at || a.createdAt,
          };
        });

        // Merge local/seed studioAdvisors (e.g. demo_inversionista) if not present in Supabase
        const db = ensureDbFile();
        if (db.studioAdvisors && Array.isArray(db.studioAdvisors)) {
          for (const localAdv of db.studioAdvisors) {
            if (!mapped.some((m) => m.username.toLowerCase() === localAdv.username.toLowerCase())) {
              mapped.push(localAdv);
            }
          }
        }

        return mapped.sort((a, b) => {
          const aIsMaster = a.id === 'adv-luisma' || a.accountType === 'founder' || a.username?.toLowerCase() === 'luisma';
          const bIsMaster = b.id === 'adv-luisma' || b.accountType === 'founder' || b.username?.toLowerCase() === 'luisma';
          if (aIsMaster && !bIsMaster) return -1;
          if (!aIsMaster && bIsMaster) return 1;
          return 0;
        });
      }
    }
  } catch {}

  const db = ensureDbFile();
  if (!db.studioAdvisors || db.studioAdvisors.length === 0) {
    db.studioAdvisors = [
      {
        id: 'adv-luisma',
        name: 'Luisma • Director General & Founder',
        username: 'luisma',
        password: 'admin',
        phone: '+573058314049',
        role: 'admin',
        accountType: 'founder',
        licenseStatus: 'active',
        active: true,
        maxCreatesMonthly: 9999,
        maxAuditsMonthly: 9999,
        maxRescuesMonthly: 9999,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ];
    writeDbFile(db);
  }

  // Strict Rule: Only Luisma can be Founder / Dirección General. All others are internal_advisor or partner_agency.
  let modified = false;
  db.studioAdvisors.forEach((a) => {
    const isLuisma = a.id === 'adv-luisma' || a.username.toLowerCase() === 'luisma';
    if (!isLuisma) {
      if (a.accountType === 'director' || a.accountType === 'founder') {
        a.accountType = 'internal_advisor';
        modified = true;
      }
    } else {
      if (a.accountType !== 'founder' || !a.active || a.licenseStatus !== 'active') {
        a.accountType = 'founder';
        a.active = true;
        a.licenseStatus = 'active';
        modified = true;
      }
    }
  });
  if (modified) writeDbFile(db);

  return (db.studioAdvisors || []).sort((a, b) => {
    const aIsMaster = a.id === 'adv-luisma' || a.accountType === 'founder' || a.username?.toLowerCase() === 'luisma';
    const bIsMaster = b.id === 'adv-luisma' || b.accountType === 'founder' || b.username?.toLowerCase() === 'luisma';
    if (aIsMaster && !bIsMaster) return -1;
    if (!aIsMaster && bIsMaster) return 1;
    return 0;
  });
}

export async function saveStudioAdvisor(advisor: StudioAdvisor): Promise<void> {
  const db = ensureDbFile();
  if (!db.studioAdvisors) db.studioAdvisors = [];
  const idx = db.studioAdvisors.findIndex(
    (a) => a.id === advisor.id || a.username.toLowerCase() === advisor.username.toLowerCase()
  );

  const isLuisma = advisor.id === 'adv-luisma' || advisor.username.toLowerCase() === 'luisma';
  const sanitizedAdvisor = { ...advisor };

  if (isLuisma) {
    sanitizedAdvisor.id = 'adv-luisma';
    sanitizedAdvisor.username = 'luisma';
    sanitizedAdvisor.accountType = 'founder';
    sanitizedAdvisor.role = 'admin';
    sanitizedAdvisor.active = true;
    sanitizedAdvisor.licenseStatus = 'active';
  } else {
    // Under no circumstances can any other account be director or founder
    if (sanitizedAdvisor.accountType === 'director' || sanitizedAdvisor.accountType === 'founder') {
      sanitizedAdvisor.accountType = 'internal_advisor';
    }
  }

  if (idx >= 0) {
    db.studioAdvisors[idx] = { ...db.studioAdvisors[idx], ...sanitizedAdvisor };
  } else {
    db.studioAdvisors.push(sanitizedAdvisor);
  }
  writeDbFile(db);

  // Sync with Supabase PostgreSQL if table is configured
  try {
    const supabase = getSupabase();
    if (supabase) {
      const packedMeta = JSON.stringify({
        planTier: sanitizedAdvisor.planTier,
        maxCreates: sanitizedAdvisor.maxCreatesMonthly,
        maxAudits: sanitizedAdvisor.maxAuditsMonthly,
        maxRescues: sanitizedAdvisor.maxRescuesMonthly,
        maxAppeals: sanitizedAdvisor.maxAppealsMonthly,
        maxTools: sanitizedAdvisor.maxToolsMonthly,
        extraCredits: sanitizedAdvisor.extraCredits || {},
        planStartDate: sanitizedAdvisor.planStartDate,
      });
      const cleanBaseStatus = (sanitizedAdvisor.licenseStatus || 'active').split('::meta::')[0];
      const licenseStatusWithMeta = `${cleanBaseStatus}::meta::${packedMeta}`;

      await supabase.from('studio_advisors').upsert({
        id: sanitizedAdvisor.id,
        name: sanitizedAdvisor.name,
        username: sanitizedAdvisor.username,
        password: sanitizedAdvisor.password,
        phone: sanitizedAdvisor.phone,
        role: sanitizedAdvisor.role,
        account_type: sanitizedAdvisor.accountType,
        country: sanitizedAdvisor.country,
        city: sanitizedAdvisor.city,
        monthly_fee_usd: sanitizedAdvisor.monthlyFeeUsd,
        license_status: licenseStatusWithMeta,
        active: sanitizedAdvisor.active,
        max_creates_monthly: sanitizedAdvisor.maxCreatesMonthly,
        max_audits_monthly: sanitizedAdvisor.maxAuditsMonthly,
        max_rescues_monthly: sanitizedAdvisor.maxRescuesMonthly,
        updated_at: new Date().toISOString(),
      });
    }
  } catch {}
}

export async function deleteStudioAdvisor(advisorId: string): Promise<boolean> {
  const db = ensureDbFile();
  if (!db.studioAdvisors) return false;
  // Never delete master admin
  const target = db.studioAdvisors.find((a) => a.id === advisorId);
  if (target?.role === 'admin' || target?.username === 'admin') return false;
  db.studioAdvisors = db.studioAdvisors.filter((a) => a.id !== advisorId);
  writeDbFile(db);

  try {
    const supabase = getSupabase();
    if (supabase) {
      Promise.resolve(supabase.from('studio_advisors').delete().eq('id', advisorId)).catch(() => {});
    }
  } catch {}

  return true;
}

export async function getAllStudioDossiers(): Promise<StudioDossier[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('studio_dossiers').select('*');
      if (!error && Array.isArray(data)) {
        const mapped: StudioDossier[] = data.map((d: any) => ({
          id: d.id,
          advisorId: d.advisor_id || d.advisorId,
          advisorName: d.advisor_name || d.advisorName,
          advisorPhone: d.advisor_phone || d.advisorPhone,
          advisorType: d.advisor_type || d.advisorType,
          country: d.country,
          clientName: d.client_name || d.clientName,
          contactName: d.contact_name || d.contactName,
          contactCompany: d.contact_company || d.contactCompany,
          contactPhone: d.contact_phone || d.contactPhone,
          contactEmail: d.contact_email || d.contactEmail,
          contactRole: d.contact_role || d.contactRole,
          clientCountry: d.client_country || d.clientCountry,
          clientCity: d.client_city || d.clientCity,
          category: d.category,
          city: d.city,
          neighborhood: d.neighborhood,
          googleUrl: d.google_url || d.googleUrl,
          mode: d.mode,
          businessModel: d.business_model || d.businessModel,
          status: d.status,
          deletedByAdvisor: Boolean(d.deleted_by_advisor ?? d.deletedByAdvisor),
          deletedAt: d.deleted_at || d.deletedAt,
          closingStatus: d.closing_status || d.closingStatus,
          setupFeeChargedUsd: Number(d.setup_fee_charged_usd ?? d.setupFeeChargedUsd ?? 0),
          monthlyPlanUsd: Number(d.monthly_plan_usd ?? d.monthlyPlanUsd ?? 0),
          prestigiaPlan: d.prestigia_plan || d.prestigiaPlan,
          paymentMethod: d.payment_method || d.paymentMethod,
          closingNotes: d.closing_notes || d.closingNotes,
          data: d.data,
          createdAt: d.created_at || d.createdAt,
          updatedAt: d.updated_at || d.updatedAt,
        }));
        // Synchronize local JSON cache with Supabase records
        const db = ensureDbFile();
        db.studioDossiers = mapped;
        writeDbFile(db);
        return mapped;
      }
    }
  } catch (err) {
    console.error('Error fetching studio dossiers from Supabase:', err);
  }

  const db = ensureDbFile();
  if (!db.studioDossiers) {
    db.studioDossiers = [];
    writeDbFile(db);
  }
  return db.studioDossiers || [];
}

export async function saveStudioDossier(dossier: StudioDossier): Promise<void> {
  const db = ensureDbFile();
  if (!db.studioDossiers) db.studioDossiers = [];
  const idx = db.studioDossiers.findIndex((d) => d.id === dossier.id);
  if (idx >= 0) {
    db.studioDossiers[idx] = { ...dossier, updatedAt: new Date().toISOString() };
  } else {
    db.studioDossiers.unshift(dossier);
  }
  writeDbFile(db);

  // Sync with Supabase PostgreSQL if table is configured
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('studio_dossiers').upsert({
        id: dossier.id,
        advisor_id: dossier.advisorId,
        advisor_name: dossier.advisorName,
        advisor_phone: dossier.advisorPhone,
        advisor_type: dossier.advisorType,
        country: dossier.country,
        client_name: dossier.clientName,
        contact_name: dossier.contactName,
        contact_company: dossier.contactCompany,
        contact_phone: dossier.contactPhone,
        contact_email: dossier.contactEmail,
        contact_role: dossier.contactRole,
        category: dossier.category,
        city: dossier.city,
        neighborhood: dossier.neighborhood,
        google_url: dossier.googleUrl,
        mode: dossier.mode,
        business_model: dossier.businessModel,
        status: dossier.status,
        deleted_by_advisor: Boolean(dossier.deletedByAdvisor),
        deleted_at: dossier.deletedAt || null,
        closing_status: dossier.closingStatus,
        setup_fee_charged_usd: dossier.setupFeeChargedUsd,
        monthly_plan_usd: dossier.monthlyPlanUsd,
        prestigia_plan: dossier.prestigiaPlan,
        payment_method: dossier.paymentMethod,
        closing_notes: dossier.closingNotes,
        data: dossier.data,
        updated_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error('Error saving studio dossier to Supabase:', err);
  }
}

export async function deleteStudioDossier(dossierId: string, isPermanentPurge: boolean = false): Promise<boolean> {
  const db = ensureDbFile();
  if (!db.studioDossiers) db.studioDossiers = [];
  if (isPermanentPurge) {
    db.studioDossiers = db.studioDossiers.filter((d) => d.id !== dossierId);
  } else {
    const item = db.studioDossiers.find((d) => d.id === dossierId);
    if (item) {
      item.deletedByAdvisor = true;
      item.deletedAt = new Date().toISOString();
    }
  }
  writeDbFile(db);

  try {
    const supabase = getSupabase();
    if (supabase) {
      if (isPermanentPurge) {
        const { error } = await supabase.from('studio_dossiers').delete().eq('id', dossierId);
        if (error) {
          console.error('Supabase purge error:', error);
          return false;
        }
      } else {
        const { error } = await supabase.from('studio_dossiers').update({
          deleted_by_advisor: true,
          deleted_at: new Date().toISOString(),
        }).eq('id', dossierId);
        if (error) {
          console.error('Supabase soft-delete error:', error);
          return false;
        }
      }
    }
  } catch (err) {
    console.error('Error deleting studio dossier:', err);
    return false;
  }

  return true;
}

export async function restoreStudioDossier(dossierId: string): Promise<boolean> {
  const db = ensureDbFile();
  if (!db.studioDossiers) db.studioDossiers = [];
  const item = db.studioDossiers.find((d) => d.id === dossierId);
  if (item) {
    item.deletedByAdvisor = false;
    delete item.deletedAt;
    writeDbFile(db);
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('studio_dossiers').update({
        deleted_by_advisor: false,
        deleted_at: null,
      }).eq('id', dossierId);
      if (error) {
        console.error('Supabase restore error:', error);
        return false;
      }
    }
  } catch (err) {
    console.error('Error restoring studio dossier:', err);
    return false;
  }

  return true;
}

export const SEED_STUDIO_LANDING_PAGES: StudioLandingPage[] = [
  {
    id: 'lp-sonrisas-01',
    slug: 'clinica-dental-sonrisas',
    advisorId: 'adv-luisma',
    advisorName: 'Luisma • Director General',
    advisorPhone: '+573058314049',
    businessName: 'Clínica Dental Estética Sonrisas',
    category: 'Odontología & Estética Dental',
    city: 'Medellín • El Poblado',
    phone: '+573058314049',
    whatsappMessage: 'Hola Clínica Sonrisas, vi su página web oficial y deseo agendar una valoración odontológica con escaneo 3D.',
    status: 'active',
    theme: {
      primaryColor: '#059669',
      accentColor: '#10B981',
      bgColor: '#030712',
      template: 'medical_clean',
    },
    headline: 'La Sonrisa que Siempre Soñaste en Medellín',
    subheadline: 'Especialistas en Diseño de Sonrisa 3D, Ortodoncia Invisible e Implantes sin dolor. Tecnología digital avanzada en El Poblado.',
    callToAction: 'Agendar Valoración 3D por WhatsApp',
    offerBadge: '⚡ OFERTA EXCLUSIVA HOY: 40% OFF en Escaneo 3D y Diagnóstico',
    offerCountdownHours: 4,
    services: [
      {
        name: 'Diseño de Sonrisa Digital 3D',
        description: 'Carillas cerámicas y resina de alta estética con simulación digital previa para visualizar tu resultado antes de iniciar.',
        price: 'Desde $180 USD',
        tag: 'Más Solicitado',
      },
      {
        name: 'Ortodoncia Invisible (Alineadores)',
        description: 'Dientes alineados sin alambres ni brackets visibles. Cómodos, removibles y prácticamente imperceptibles.',
        price: 'Financiación 0%',
        tag: 'Alta Tecnología',
      },
      {
        name: 'Blanqueamiento Láser Clínico',
        description: 'Aclara hasta 4 tonos en una sola sesión de 45 minutos con tecnología fría que no causa sensibilidad.',
        price: 'Promoción $89 USD',
        tag: 'Sesión Única',
      },
      {
        name: 'Implantes Dentales Guiados por Computador',
        description: 'Recupera tus dientes fijos con microcirugía guiada en 3D, máxima precisión y recuperación rápida.',
        price: 'Valoración Gratuita',
        tag: 'Cirugía Avanzada',
      },
    ],
    reviews: [
      {
        author: 'Carolina Restrepo V.',
        rating: 5,
        text: '¡La mejor experiencia odontológica de mi vida! El diseño de sonrisa quedó 100% natural y la atención del equipo en El Poblado es insuperable. Totalmente recomendados.',
        date: 'Hace 3 días',
      },
      {
        author: 'Juan Felipe Echeverry',
        rating: 5,
        text: 'Inicié el tratamiento de alineadores invisibles hace 4 meses y el cambio es impresionante. No se notan para nada y no tuve dolor. Instalaciones 5 estrellas.',
        date: 'Hace 1 semana',
      },
      {
        author: 'Mariana Gómez S.',
        rating: 5,
        text: 'Me hice el blanqueamiento láser y quedé fascinada con los resultados en menos de una hora. Cero sensibilidad. La puntualidad y la limpieza son de 10.',
        date: 'Hace 2 semanas',
      },
    ],
    testimonials: [
      {
        name: 'Dra. Valentina Morales',
        role: 'Paciente VIP • Medellín',
        quote: 'Prestigia y Clínica Sonrisas superaron todas mis expectativas. Recomiendo a ojos cerrados a todo su equipo médico.',
      },
      {
        name: 'Carlos Mario Henao',
        role: 'Empresario • Medellín',
        quote: 'Excelente tecnología digital. El escaneo 3D me mostró exactamente cómo quedaría mi sonrisa antes de empezar.',
      },
    ],
    features: {
      showLiveOpen: true,
      showUrgencyBanner: true,
      showFomoPopups: true,
      showReviewCarousel: true,
      showWazeButton: true,
      showPrestigiaBadge: true,
    },
    heroImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
    beforeAfter: {
      beforeUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
      afterUrl: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80',
      title: 'Caso Clínico: Carillas Cerámicas & Diseño de Sonrisa 3D',
      labelBefore: 'Antes: Desalineación y Tono Opaco',
      labelAfter: 'Después: Sonrisa Natural y Armónica',
    },
    statHighlights: [
      { value: '4.9 ★', label: 'Google Maps' },
      { value: '+1,850', label: 'Pacientes Satisfechos' },
      { value: '100%', label: 'Tecnología Sin Dolor' },
      { value: '12 Años', label: 'Trayectoria Clínica' },
    ],
    faqs: [
      {
        question: '¿La valoración inicial y el escaneo 3D tienen algún costo?',
        answer: 'Durante esta semana la consulta de valoración con escaneo intraoral 3D está 100% bonificada al reservar tu turno por WhatsApp.',
      },
      {
        question: '¿Los tratamientos de diseño o implantes duelen?',
        answer: 'Absolutamente no. Empleamos tecnología de anestesia digital computarizada sin jeringa y microcirugía guiada en 3D para una experiencia placentera y libre de molestias.',
      },
      {
        question: '¿Tienen opciones de financiación o facilidades de pago?',
        answer: 'Sí, disponemos de planes de financiación directa sin intereses, cuotas mensuales y recibimos todas las tarjetas de crédito y transferencias bancarias.',
      },
      {
        question: '¿Cuentan con parqueadero en la clínica?',
        answer: 'Sí, contamos con bahía privada y parqueadero subterráneo con vigilancia las 24 horas para todos nuestros pacientes en El Poblado.',
      },
    ],
    address: 'Calle 10A # 36-24, El Poblado, Medellín, Antioquia',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'lp-autospa-02',
    slug: 'autospa-detailing-cali',
    advisorId: 'adv-luisma',
    advisorName: 'Luisma • Director General',
    advisorPhone: '+573058314049',
    businessName: 'AutoSpa Premium Detailing & Cerámico',
    category: 'Estética Automotriz & Detailing',
    city: 'Cali • Granada',
    phone: '+573058314049',
    whatsappMessage: 'Hola AutoSpa Cali, vi su página web y deseo agendar un tratamiento cerámico 9H con cupón de descuento.',
    status: 'active',
    theme: {
      primaryColor: '#D97706',
      accentColor: '#F59E0B',
      bgColor: '#030712',
      template: 'executive_dark',
    },
    headline: 'El Brillo Espejo y Protección Cerámica 9H que tu Auto Merece',
    subheadline: 'Corrección de pintura en 3 pasos, recubrimiento cerámico garantizado por 5 años y detailing de interiores a vapor en Cali.',
    callToAction: 'Reservar Cupo Cerámico por WhatsApp',
    offerBadge: '🔥 CUPOS LIMITADOS: 25% OFF en Cerámico 9H + Lavado de Motor Gratis',
    offerCountdownHours: 3,
    services: [
      {
        name: 'Recubrimiento Cerámico 9H (5 Años)',
        description: 'Protección hidrofóbica extrema contra rayos UV, lluvia ácida y rayones superficiales con acabado espejo.',
        price: 'Desde $190 USD',
        tag: 'Servicio Estrella',
      },
      {
        name: 'Corrección de Pintura en 3 Pasos',
        description: 'Eliminación del 95% de micro-rayones (swirls), marcas de agua y hologramas devolviendo la profundidad del color.',
        price: 'Cotización Inmediata',
        tag: 'Alta Precisión',
      },
      {
        name: 'Detailing Interior a Vapor & Desinfección',
        description: 'Limpieza profunda de tapicería de cuero o tela, techos y alfombras con extracción y eliminación de olores al 99.9%.',
        price: '$65 USD',
        tag: 'Higiene Total',
      },
    ],
    reviews: [
      {
        author: 'Andrés Camilo P.',
        rating: 5,
        text: 'Le aplicaron cerámico 9H a mi camioneta y quedó mejor que recién salida de concesionario. El agua resbala sola. 100% recomendados en Granada.',
        date: 'Hace 4 días',
      },
      {
        author: 'Guillermo Henao',
        rating: 5,
        text: 'Excelente servicio y puntualidad. El detailing interior dejó la tapicería de cuero como nueva y el olor a nuevo volvió. Gran trabajo.',
        date: 'Hace 2 semanas',
      },
    ],
    testimonials: [
      {
        name: 'Santiago Arango',
        role: 'Cliente Frecuente BMW',
        quote: 'El mejor taller de detailing en Cali. Cuidan cada milímetro de la pintura con la máxima dedicación.',
      },
    ],
    features: {
      showLiveOpen: true,
      showUrgencyBanner: true,
      showFomoPopups: true,
      showReviewCarousel: true,
      showWazeButton: true,
      showPrestigiaBadge: true,
    },
    heroImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80',
    beforeAfter: {
      beforeUrl: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=80',
      afterUrl: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=80',
      title: 'Corrección de Pintura en 3 Pasos + Sellado Nanocerámico 9H',
      labelBefore: 'Antes: Pintura Opaca y Swirls',
      labelAfter: 'Después: Brillo Espejo Wet Look',
    },
    statHighlights: [
      { value: '5.0 ★', label: 'Google Maps' },
      { value: '9H Real', label: 'Dureza Nanocerámica' },
      { value: '5 Años', label: 'Garantía Escrita' },
      { value: '+920', label: 'Vehículos Tratados' },
    ],
    faqs: [
      {
        question: '¿Cuánto tiempo dura la aplicación del cerámico 9H?',
        answer: 'El proceso toma entre 24 y 36 horas en cabina hermética climatizada para asegurar el secado y curado molecular con lámparas infrarrojas.',
      },
      {
        question: '¿Cómo mantengo el recubrimiento cerámico?',
        answer: 'Entregamos un kit de mantenimiento de champú pH neutro y un sellador express. El lavado toma la mitad de tiempo ya que la suciedad resbala sola.',
      },
    ],
    address: 'Av. 9 Norte # 14N-32, Barrio Granada, Cali, Valle',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function getAllStudioLandingPages(): Promise<StudioLandingPage[]> {
  const db = ensureDbFile();
  if (!db.studioLandingPages || db.studioLandingPages.length === 0) {
    db.studioLandingPages = SEED_STUDIO_LANDING_PAGES;
    writeDbFile(db);
  }
  return db.studioLandingPages;
}

export async function getStudioLandingPageBySlug(slug: string): Promise<StudioLandingPage | null> {
  const pages = await getAllStudioLandingPages();
  const match = pages.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
  return match || null;
}

export async function saveStudioLandingPage(page: StudioLandingPage): Promise<void> {
  const db = ensureDbFile();
  if (!db.studioLandingPages) db.studioLandingPages = [];
  const idx = db.studioLandingPages.findIndex((p) => p.id === page.id || p.slug === page.slug);
  if (idx >= 0) {
    db.studioLandingPages[idx] = { ...page, updatedAt: new Date().toISOString() };
  } else {
    db.studioLandingPages.unshift(page);
  }
  writeDbFile(db);
}

export async function deleteStudioLandingPage(idOrSlug: string): Promise<boolean> {
  const db = ensureDbFile();
  if (!db.studioLandingPages) return false;
  db.studioLandingPages = db.studioLandingPages.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug);
  writeDbFile(db);
  return true;
}

// =========================================================================
// BOLD PAYMENT GATEWAY: ORDERS & AUTOMATIC FULFILLMENT
// =========================================================================

export async function saveBoldPaymentOrder(order: BoldPaymentOrder): Promise<void> {
  const updatedOrder: BoldPaymentOrder = {
    ...order,
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = ensureDbFile();
    if (!db.boldOrders) db.boldOrders = [];
    const idx = db.boldOrders.findIndex((o) => o.orderId === updatedOrder.orderId);
    if (idx >= 0) {
      db.boldOrders[idx] = updatedOrder;
    } else {
      db.boldOrders.unshift(updatedOrder);
    }
    writeDbFile(db);
  } catch (e) {
    console.warn('[saveBoldPaymentOrder] local db fallback skip:', e);
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('commercial_leads').upsert({
        id: updatedOrder.orderId,
        created_at: updatedOrder.createdAt,
        full_name: updatedOrder.buyerName,
        business_name: 'BOLD_CHECKOUT_ORDER',
        category: updatedOrder.planTier || updatedOrder.reloadTab || 'bold_payment',
        city: 'Bold Checkout',
        country: updatedOrder.buyerCountry || 'Colombia',
        phone: updatedOrder.buyerPhone,
        email: updatedOrder.buyerEmail,
        branch_count: updatedOrder.chargedAmount,
        preferred_time: updatedOrder.currency,
        primary_goal: updatedOrder.orderType,
        status: updatedOrder.status,
        notes: JSON.stringify(updatedOrder),
      });
    }
  } catch (err) {
    console.error('[saveBoldPaymentOrder] Supabase upsert error:', err);
  }
}

export async function getBoldPaymentOrderById(orderId: string): Promise<BoldPaymentOrder | null> {
  if (!orderId) return null;

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('commercial_leads')
        .select('notes')
        .eq('id', orderId)
        .limit(1)
        .maybeSingle();

      if (!error && data?.notes) {
        try {
          const parsed = JSON.parse(data.notes) as BoldPaymentOrder;
          if (parsed && parsed.orderId === orderId) {
            return parsed;
          }
        } catch {}
      }
    }
  } catch (err) {
    console.error('[getBoldPaymentOrderById] Supabase lookup error:', err);
  }

  try {
    const db = ensureDbFile();
    const localMatch = (db.boldOrders || []).find((o) => o.orderId === orderId);
    return localMatch || null;
  } catch {
    return null;
  }
}

export async function fulfillBoldPaymentOrder(
  orderId: string,
  boldMeta?: { transactionId?: string; paymentMethod?: string }
): Promise<{ ok: boolean; alreadyFulfilled?: boolean; order?: BoldPaymentOrder; error?: string }> {
  const order = await getBoldPaymentOrderById(orderId);
  if (!order) {
    return { ok: false, error: 'Order not found' };
  }

  if (order.fulfilledAt && order.status === 'approved') {
    return { ok: true, alreadyFulfilled: true, order };
  }

  const advisors = await getAllStudioAdvisors();
  const now = new Date().toISOString();

  if (order.orderType === 'new_plan') {
    const tier: 'level_1' | 'level_2' | 'level_3' = order.planTier || 'level_1';
    const quotaByTier = tier === 'level_3' ? 30 : tier === 'level_2' ? 20 : 10;
    const feeByTier = tier === 'level_3' ? 140 : tier === 'level_2' ? 90 : 49;

    const rawUsername = (order.desiredUsername || order.buyerEmail.split('@')[0] || order.buyerName || 'asesor')
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    let finalUsername = rawUsername.length >= 3 ? rawUsername : `asesor_${Date.now().toString().slice(-4)}`;

    const existingWithUsername = advisors.find((a) => a.username.toLowerCase() === finalUsername);
    if (existingWithUsername && existingWithUsername.id !== order.provisionedAdvisorId) {
      finalUsername = `${finalUsername}_${Math.floor(100 + Math.random() * 899)}`;
    }

    const generatedPassword =
      order.provisionedPassword || `Prg$${Math.floor(100000 + Math.random() * 899999)}`;
    const advisorId = order.provisionedAdvisorId || `adv-${Date.now()}`;

    const newAdvisor: StudioAdvisor = {
      id: advisorId,
      name: order.buyerName,
      username: finalUsername,
      password: generatedPassword,
      phone: order.buyerPhone,
      role: 'advisor',
      accountType: tier === 'level_1' ? 'internal_advisor' : 'partner_agency',
      planTier: tier,
      country: order.buyerCountry || 'Colombia',
      monthlyFeeUsd: feeByTier,
      licenseStatus: 'active',
      active: true,
      planStartDate: now,
      maxCreatesMonthly: quotaByTier,
      maxAuditsMonthly: quotaByTier,
      maxRescuesMonthly: quotaByTier,
      maxAppealsMonthly: quotaByTier,
      maxToolsMonthly: quotaByTier,
      extraCredits: { creates: 0, audits: 0, rescues: 0, appeals: 0, tools: 0 },
      createdAt: now,
    };

    await saveStudioAdvisor(newAdvisor);

    order.provisionedAdvisorId = advisorId;
    order.provisionedUsername = finalUsername;
    order.provisionedPassword = generatedPassword;
  } else if (order.orderType === 'credit_reload') {
    const targetTab = order.reloadTab || 'creates';
    const targetAdvisor = advisors.find(
      (a) =>
        (order.advisorId && a.id === order.advisorId) ||
        (order.advisorUsername && a.username.toLowerCase() === order.advisorUsername.toLowerCase())
    );

    if (!targetAdvisor) {
      return { ok: false, error: 'Target advisor account not found for credit reload' };
    }

    const currentExtra = targetAdvisor.extraCredits || {};
    const updatedAdvisor: StudioAdvisor = {
      ...targetAdvisor,
      extraCredits: {
        ...currentExtra,
        [targetTab]: (currentExtra[targetTab] || 0) + 10,
      },
    };
    await saveStudioAdvisor(updatedAdvisor);
    order.provisionedAdvisorId = targetAdvisor.id;
    order.provisionedUsername = targetAdvisor.username;
  }

  order.status = 'approved';
  order.fulfilledAt = now;
  if (boldMeta?.transactionId) order.boldTransactionId = boldMeta.transactionId;
  if (boldMeta?.paymentMethod) order.paymentMethod = boldMeta.paymentMethod;

  await saveBoldPaymentOrder(order);

  // Notificación automática al correo oficial de Prestigia vía Resend
  try {
    const { sendTransactionalEmail } = await import('@/lib/notifications');
    const adminEmail = process.env.ADMIN_ALERT_EMAIL || 'prestigiaprincipal@gmail.com';
    const planName =
      order.orderType === 'credit_reload'
        ? `Recarga +10 Créditos (${order.reloadTab || 'pestaña'})`
        : order.planTier === 'level_3'
        ? 'Plan Súper Agencias ($140 USD)'
        : order.planTier === 'level_2'
        ? 'Plan Agencias Partner ($90 USD)'
        : 'Plan Asesor Independiente ($49 USD)';

    const amountFormatted =
      order.currency === 'COP'
        ? `$${Number(order.chargedAmount || 0).toLocaleString('es-CO')} COP`
        : `$${order.amountUsd} USD`;

    await sendTransactionalEmail({
      to: adminEmail,
      subject: `🚨 ¡NUEVA VENTA CONFIRMADA BOLD! ${order.buyerName} • ${amountFormatted}`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0B0F19; color: #FFFFFF; padding: 24px; border-radius: 16px;">
          <h2 style="color: #10B981; margin-top: 0;">⚡ ¡Nueva Venta Aprobada en Prestigia!</h2>
          <p style="color: #94A3B8; font-size: 14px;">Bold acaba de procesar y confirmar un pago con éxito:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #131B2E; border-radius: 12px; overflow: hidden;">
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">Cliente:</td>
              <td style="padding: 12px 16px; color: #FFFFFF; font-weight: bold; font-size: 14px;">${order.buyerName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">Plan / Producto:</td>
              <td style="padding: 12px 16px; color: #38BDF8; font-weight: bold;">${planName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">Monto Cobrado:</td>
              <td style="padding: 12px 16px; color: #10B981; font-weight: bold; font-size: 16px;">${amountFormatted}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">WhatsApp del Cliente:</td>
              <td style="padding: 12px 16px; color: #F59E0B; font-weight: bold;">${order.buyerPhone}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">Correo del Cliente:</td>
              <td style="padding: 12px 16px; color: #FFFFFF;">${order.buyerEmail}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">Usuario Asignado:</td>
              <td style="padding: 12px 16px; color: #A78BFA; font-family: monospace; font-weight: bold;">@${order.provisionedUsername || 'n/a'}</td>
            </tr>
            <tr>
              <td style="padding: 12px 16px; color: #94A3B8; font-size: 13px;">ID Orden:</td>
              <td style="padding: 12px 16px; color: #64748B; font-family: monospace; font-size: 11px;">${order.orderId}</td>
            </tr>
          </table>

          <div style="margin-top: 24px; text-align: center;">
            <a href="https://wa.me/${order.buyerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
              `¡Hola ${order.buyerName}! Te saluda Luisma de Prestigia. Veo que acabas de activar tu ${planName}. ¡Bienvenido a la red oficial! Aquí estoy para ayudarte a configurar tus primeros clientes.`
            )}" 
               style="background: #10B981; color: #022C22; font-weight: bold; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">
              💬 Enviar Bienvenida por WhatsApp al Cliente
            </a>
          </div>
        </div>
      `,
    });
  } catch (notifyErr) {
    console.warn('[fulfillBoldPaymentOrder] Email notification skip:', notifyErr);
  }

  return { ok: true, alreadyFulfilled: false, order };
}
