import type { ModuleKey } from "./modules";

/**
 * Short question names shown instead of raw tree keys (for example in saved responses).
 * Every name is sourced: the app's labels, the decision-tree PDFs, the Lyssikatos
 * dissertation, then published standards (AACE 18R-97, ASTM E1527-21, AIA).
 * Keys without a confirmed source are left out on purpose, so the screen falls back
 * to the full question text. See the Terminology page of the RAS design system.
 */
const CONTRACT_DOCUMENT_TERMS: Record<string, string> = {
  package_complete: "CD package",
  bond_included: "P&P bond / Subguard",
  insurance_ok: "Insurance certificates",
  owner_gc_related: "Owner & GC related",
  contract_version: "Contract status",
  clauses_review: "Contract clauses",
  bidding_documents: "Bid documents",
  site_requirements: "Site plans",
  geotech_review: "Geotech coordination",
  specs_coordination: "Specifications coordination",
  submittal_requirements: "Submittals & shop drawings",
  contract_type: "Contract type",
  contract_form: "Contract form",
  executed: "Contract executed",
};

const TERMS: Record<ModuleKey, Record<string, string>> = {
  permits: {
    permits_required: "Building permits",
    zoning_compliance: "Land use approvals",
    utility_capacity: "Will-serve letters (utilities)",
    agency_approvals: "Agency approvals (MUA, DOT, transit)",
    timeline_impact: "Permit dates in schedule",
  },
  budget: {
    budget_complete: "Hard cost budget",
    estimate_level: "Estimate class",
    contingency: "Hard cost contingency",
    allowances: "Allowances",
    change_order_history: "Change order history",
  },
  geotech: {
    report_provided: "Geotechnical report",
    borehole_data: "Investigation scope (borings, CPTs)",
    subsurface_complexity: "Subsurface conditions",
    groundwater: "Dewatering",
    contamination: "Contamination",
    recommendation: "Recommendations in CDs",
  },
  environmental: {
    esa_provided: "Phase I ESA",
    contamination: "Areas of concern (AOCs)",
    wetlands: "Wetlands",
    asbestos_lead: "ACM & lead",
    stormwater: "Stormwater",
    remediation_plan: "Remedial action work plan (RAWP)",
  },
  construction_docs: CONTRACT_DOCUMENT_TERMS,
  contract: CONTRACT_DOCUMENT_TERMS,
  schedule: {
    schedule_prepared: "Schedule submitted",
    coordinated: "Duration vs. contract",
    duration_feasible: "Duration feasibility",
    cpm_format: "CPM format",
    critical_path_float: "Critical path & float",
    monitoring_control: "Monitoring & control",
    ntp: "Notice to Proceed (NTP)",
    tax_credit: "Tax-credit timing (LIHTC)",
  },
  development_team: {
    team_experience: "Development team experience",
    contractor_track_record: "GC history & reputation",
    design_team_stability: "A/E team",
  },
  project_characteristics: {
    project_type: "Project type",
    site_constraints: "Site constraints",
    utilities: "Utilities",
  },
};

/** The sourced short name for a question, or the full question text when none is confirmed. */
export const questionName = (
  moduleKey: ModuleKey,
  nodeId: string,
  prompt: string,
): string => TERMS[moduleKey][nodeId] ?? prompt;
