// Shared, tolerant normalizers for the backend's remaining response shapes —
// same philosophy as documents.ts/taxonomy.ts: fill safe fallbacks instead of
// trusting the (sometimes incomplete) auto-generated example payloads.

function str(raw: unknown, fallback = ""): string {
  return typeof raw === "string" ? raw : fallback;
}
function num(raw: unknown, fallback = 0): number {
  return typeof raw === "number" ? raw : fallback;
}
function bool(raw: unknown, fallback = false): boolean {
  return typeof raw === "boolean" ? raw : fallback;
}
function strArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
}

export interface DocumentComment {
  id: string;
  content: string;
  createdAt: string;
  userDisplayName: string;
}
export function normalizeComment(raw: Record<string, unknown>): DocumentComment {
  return {
    id: str(raw.id),
    content: str(raw.content),
    createdAt: str(raw.created_at),
    userDisplayName: str(raw.user_display_name, "Thành viên"),
  };
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
export function normalizeNotification(raw: Record<string, unknown>): NotificationItem {
  return {
    id: str(raw.id),
    type: str(raw.type),
    message: str(raw.message),
    isRead: bool(raw.is_read),
    createdAt: str(raw.created_at),
  };
}

export interface RelatedDocument {
  id: string;
  slug: string;
  title: string;
}
export function normalizeRelatedDocument(raw: Record<string, unknown>): RelatedDocument {
  return { id: str(raw.id), slug: str(raw.slug), title: str(raw.title, "Tài liệu") };
}

export interface ModerationLogEntry {
  step: string;
  decision: string;
  by: string;
  at: string;
}
export function normalizeModerationLog(raw: Record<string, unknown>): ModerationLogEntry {
  return { step: str(raw.step), decision: str(raw.decision), by: str(raw.by), at: str(raw.at) };
}

export interface ModerationQueueItem {
  id: string;
  title: string;
  status: string;
  uploaderId: string;
  source?: string;
  copyrightRisk?: string;
}
export function normalizeModerationQueueItem(raw: Record<string, unknown>): ModerationQueueItem {
  return {
    id: str(raw.id),
    title: str(raw.title, "Tài liệu chưa đặt tên"),
    status: str(raw.status),
    uploaderId: str(raw.uploader_id),
    source: typeof raw.source === "string" ? raw.source : undefined,
    copyrightRisk: typeof raw.copyright_risk === "string" ? raw.copyright_risk : undefined,
  };
}

export interface AdminDocumentSummary {
  id: string;
  title: string;
  status: string;
  uploaderId: string;
}
export function normalizeAdminDocumentSummary(raw: Record<string, unknown>): AdminDocumentSummary {
  return {
    id: str(raw.id),
    title: str(raw.title, "Tài liệu chưa đặt tên"),
    status: str(raw.status),
    uploaderId: str(raw.uploader_id),
  };
}

export interface AdminUser {
  userId: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
  createdAt: string;
}
export function normalizeAdminUser(raw: Record<string, unknown>): AdminUser {
  return {
    userId: str(raw.user_id),
    email: str(raw.email),
    displayName: str(raw.display_name, "Thành viên"),
    role: str(raw.role, "member"),
    status: str(raw.status, "active"),
    createdAt: str(raw.created_at),
  };
}

export interface AdminStatsOverview {
  totalUsers: number;
  totalDocuments: number;
  totalSoftware: number;
  pendingModeration: number;
  totalDownloads30d: number;
}
export function normalizeStatsOverview(raw: Record<string, unknown>): AdminStatsOverview {
  return {
    totalUsers: num(raw.total_users),
    totalDocuments: num(raw.total_documents),
    totalSoftware: num(raw.total_software),
    pendingModeration: num(raw.pending_moderation),
    totalDownloads30d: num(raw.total_downloads_30d),
  };
}

export interface SearchKeywordStat {
  keyword: string;
  count: number;
}
export function normalizeSearchKeyword(raw: Record<string, unknown>): SearchKeywordStat {
  return { keyword: str(raw.keyword), count: num(raw.count) };
}

export interface TopDocumentStat {
  id: string;
  title: string;
  downloadCountInRange: number;
}
export function normalizeTopDocument(raw: Record<string, unknown>): TopDocumentStat {
  return {
    id: str(raw.id),
    title: str(raw.title, "Tài liệu"),
    downloadCountInRange: num(raw.download_count_in_range),
  };
}

export interface ImportLogEntry {
  batchId: string;
  createdAt: string;
  total: number;
  createdDocuments: number;
  skippedDuplicate: number;
}
export function normalizeImportLog(raw: Record<string, unknown>): ImportLogEntry {
  return {
    batchId: str(raw.batch_id),
    createdAt: str(raw.created_at),
    total: num(raw.total),
    createdDocuments: num(raw.created_documents),
    skippedDuplicate: num(raw.skipped_duplicate),
  };
}

export interface ImportBatchItem {
  documentId?: string;
  sourceUrl?: string;
  status?: string;
}
export interface ImportBatchStatus {
  batchId: string;
  status: string;
  total: number;
  createdDocuments: number;
  skippedDuplicate: number;
  items: ImportBatchItem[];
}
export function normalizeImportBatchStatus(raw: Record<string, unknown>): ImportBatchStatus {
  const rawItems = Array.isArray(raw.items) ? (raw.items as Record<string, unknown>[]) : [];
  return {
    batchId: str(raw.batch_id),
    status: str(raw.status, "unknown"),
    total: num(raw.total),
    createdDocuments: num(raw.created_documents),
    skippedDuplicate: num(raw.skipped_duplicate),
    items: rawItems.map((it) => ({
      documentId: typeof it.document_id === "string" ? it.document_id : undefined,
      sourceUrl: typeof it.source_url === "string" ? it.source_url : undefined,
      status: typeof it.status === "string" ? it.status : undefined,
    })),
  };
}

export interface DuplicateCheckResult {
  sourceUrl: string;
  isDuplicate: boolean;
  matches: unknown[];
}
export function normalizeDuplicateResult(raw: Record<string, unknown>): DuplicateCheckResult {
  return {
    sourceUrl: str(raw.source_url),
    isDuplicate: bool(raw.is_duplicate),
    matches: Array.isArray(raw.matches) ? raw.matches : [],
  };
}

export interface SoftwareItem {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  platforms: string[];
  pricingModel: string;
  ratingAvg: number;
  description?: string;
  officialUrl?: string;
  offlineSupport?: boolean;
  vietnameseSupport?: boolean;
  formatCompatibility: string[];
  pros: string[];
  cons: string[];
}
export function normalizeSoftware(raw: Record<string, unknown>): SoftwareItem {
  return {
    id: str(raw.id),
    slug: str(raw.slug, str(raw.id)),
    name: str(raw.name, "Phần mềm"),
    logoUrl: typeof raw.logo_url === "string" ? raw.logo_url : undefined,
    platforms: strArray(raw.platforms),
    pricingModel: str(raw.pricing_model, "free"),
    ratingAvg: num(raw.rating_avg),
    description: typeof raw.description === "string" ? raw.description : undefined,
    officialUrl: typeof raw.official_url === "string" ? raw.official_url : undefined,
    offlineSupport: typeof raw.offline_support === "boolean" ? raw.offline_support : undefined,
    vietnameseSupport: typeof raw.vietnamese_support === "boolean" ? raw.vietnamese_support : undefined,
    formatCompatibility: strArray(raw.format_compatibility),
    pros: strArray(raw.pros),
    cons: strArray(raw.cons),
  };
}
