import { z } from "zod";
import type { StaffRole } from "@/data/kasmandi";

export const leadSubmissionSchema = z.object({
  projectId: z.string().min(1).default("kasmandi-kalan"),
  interestedPlotCode: z.string().max(32).optional(),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().min(8, "Please enter a valid phone number").max(20),
  whatsapp: z.string().trim().max(20).optional(),
  email: z.string().trim().email("Please enter a valid email").optional().or(z.literal("")),
  city: z.string().trim().max(80).default("Lucknow"),
  budget: z.string().trim().max(60).default("Not specified"),
  preferredPlotSize: z.string().trim().max(60).default("Any size"),
  purchaseTimeline: z.string().trim().max(60).default("1 – 3 months"),
  siteVisitPreference: z.string().trim().max(60).default("In-Person Visit"),
  preferredVisitDate: z.string().trim().max(20).optional(),
  preferredVisitSlot: z.string().trim().max(40).optional(),
  pickupRequired: z.boolean().optional(),
  pickupAddress: z.string().trim().max(240).optional(),
  message: z.string().trim().max(1000).optional(),
  source: z.string().trim().max(60).default("website"),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  utmTerm: z.string().trim().max(120).optional(),
  utmContent: z.string().trim().max(120).optional(),
  landingPage: z.string().trim().max(300).optional(),
  referrer: z.string().trim().max(300).optional(),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept privacy & contact consent to proceed.",
  }),
  // Honeypot spam trap — must always stay empty
  websiteUrl: z.string().max(0).optional(),
});

export type LeadSubmissionInput = z.infer<typeof leadSubmissionSchema>;

export const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  super_admin: ["*"],
  admin: [
    "leads.read",
    "leads.write",
    "inventory.read",
    "inventory.write",
    "staff.manage",
    "visits.manage",
    "bookings.manage",
    "payments.read",
    "campaigns.manage",
    "reports.view",
    "crm.manage",
    "audit.read",
  ],
  sales_manager: [
    "leads.read",
    "leads.write",
    "inventory.read",
    "visits.manage",
    "bookings.manage",
    "campaigns.manage",
    "reports.view",
  ],
  sales_executive: ["leads.read", "leads.write", "inventory.read", "visits.manage", "bookings.manage"],
  telecaller: ["leads.read", "leads.write", "visits.manage"],
  accounts: ["inventory.read", "bookings.manage", "payments.manage", "payments.read", "reports.view"],
  viewer: ["leads.read", "inventory.read", "reports.view"],
};

export function hasPermission(role: StaffRole, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role] ?? [];
  return perms.includes("*") || perms.includes(permission);
}

// Lightweight sliding-window spam guard for serverless/node environments
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const history = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxRequests) return false;
  history.push(now);
  rateBuckets.set(key, history);
  return true;
}
