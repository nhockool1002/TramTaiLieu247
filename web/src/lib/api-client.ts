import { normalizeDocument, type TramDocument } from "@/lib/documents";
import { normalizeTaxonomyNode, type TaxonomyNode } from "@/lib/taxonomy";
import {
  normalizeComment,
  normalizeNotification,
  normalizeRelatedDocument,
  normalizeModerationLog,
  normalizeModerationQueueItem,
  normalizeAdminDocumentSummary,
  normalizeAdminUser,
  normalizeStatsOverview,
  normalizeSearchKeyword,
  normalizeTopDocument,
  normalizeImportLog,
  normalizeImportBatchStatus,
  normalizeDuplicateResult,
  normalizeSoftware,
  type DocumentComment,
  type NotificationItem,
  type RelatedDocument,
  type ModerationLogEntry,
  type ModerationQueueItem,
  type AdminDocumentSummary,
  type AdminUser,
  type AdminStatsOverview,
  type SearchKeywordStat,
  type TopDocumentStat,
  type ImportLogEntry,
  type ImportBatchStatus,
  type DuplicateCheckResult,
  type SoftwareItem,
} from "@/lib/types";

export class ApiClientError extends Error {}

async function unwrap<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(json?.message ?? "Đã xảy ra lỗi, thử lại sau.");
  }
  return json;
}

function items<T>(data: Record<string, unknown> | undefined, map: (raw: Record<string, unknown>) => T): T[] {
  const raw = Array.isArray(data?.items) ? (data!.items as Record<string, unknown>[]) : [];
  return raw.map(map);
}

export interface SearchResult {
  items: TramDocument[];
  page: number;
  total: number;
}

export interface SearchParams {
  q?: string;
  category?: string;
  subject?: string;
  format?: string;
  page?: number;
}

export async function searchDocuments(params: SearchParams): Promise<SearchResult> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category) qs.set("category", params.category);
  if (params.subject) qs.set("subject", params.subject);
  if (params.format) qs.set("format", params.format);
  if (params.page) qs.set("page", String(params.page));

  const res = await fetch(`/api/documents?${qs.toString()}`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  const rawItems = Array.isArray(data?.items) ? (data.items as Record<string, unknown>[]) : [];
  return {
    items: rawItems.map(normalizeDocument),
    page: typeof data?.page === "number" ? data.page : 1,
    total: typeof data?.total === "number" ? data.total : rawItems.length,
  };
}

export async function getDocumentDetail(slug: string): Promise<TramDocument> {
  const path = slug.startsWith("/") ? slug.slice(1) : slug;
  const res = await fetch(`/api/documents/detail/${path}`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeDocument(data ?? {});
}

export async function requestDownload(id: string): Promise<{ downloadUrl: string; expiresIn: number }> {
  const res = await fetch(`/api/documents/${encodeURIComponent(id)}/download`, { method: "POST" });
  const { data } = await unwrap<{ data: { download_url: string; expires_in: number } }>(res);
  return { downloadUrl: data.download_url, expiresIn: data.expires_in };
}

export async function fetchTaxonomy(): Promise<TaxonomyNode[]> {
  const res = await fetch(`/api/taxonomy`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  const rawItems = Array.isArray(data?.items) ? (data.items as Record<string, unknown>[]) : [];
  return rawItems.map(normalizeTaxonomyNode);
}

// ---- Document social features ----

export async function listComments(docId: string): Promise<DocumentComment[]> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/comments`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeComment);
}

export async function createComment(docId: string, content: string): Promise<DocumentComment> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeComment(data ?? {});
}

export async function toggleFavorite(docId: string): Promise<boolean> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/favorite`, { method: "POST" });
  const { data } = await unwrap<{ data: { favorited: boolean } }>(res);
  return data.favorited;
}

export async function rateDocument(docId: string, stars: number): Promise<{ ratingAvg: number; ratingCount: number }> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/rating`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stars }),
  });
  const { data } = await unwrap<{ data: { rating_avg: number; rating_count: number } }>(res);
  return { ratingAvg: data.rating_avg, ratingCount: data.rating_count };
}

export async function getRelatedDocuments(docId: string): Promise<RelatedDocument[]> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/related`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeRelatedDocument);
}

export async function reportDocumentCopyright(docId: string, reason: string, contactEmail?: string): Promise<void> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason, contact_email: contactEmail || undefined }),
  });
  await unwrap(res);
}

export async function getModerationLog(docId: string): Promise<ModerationLogEntry[]> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}/moderation-log`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeModerationLog);
}

// ---- Collaborator: submit & manage documents ----

export interface UploadUrlResult {
  uploadUrl: string;
  r2Key: string;
  expiresIn: number;
}

export async function createUploadUrl(file: { name: string; size: number; type: string }): Promise<UploadUrlResult> {
  const res = await fetch(`/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file_name: file.name, file_size: file.size, content_type: file.type }),
  });
  const { data } = await unwrap<{ data: { upload_url: string; r2_key: string; expires_in: number } }>(res);
  return { uploadUrl: data.upload_url, r2Key: data.r2_key, expiresIn: data.expires_in };
}

export interface CreateDocumentInput {
  title: string;
  description: string;
  level: string;
  subject: string;
  documentType: string;
  schoolYear?: string;
  hasAnswer: boolean;
  r2Key: string;
  coverImageR2Key?: string;
  sourceName?: string;
  sourceUrl?: string;
}

export async function createDocument(input: CreateDocumentInput): Promise<{ id: string; status: string }> {
  const res = await fetch(`/api/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: input.title,
      description: input.description,
      level: input.level,
      subject: input.subject,
      document_type: input.documentType,
      school_year: input.schoolYear || undefined,
      has_answer: input.hasAnswer,
      r2_key: input.r2Key,
      cover_image_r2_key: input.coverImageR2Key || undefined,
      source_name: input.sourceName || undefined,
      source_url: input.sourceUrl || undefined,
    }),
  });
  const { data } = await unwrap<{ data: { id: string; status: string } }>(res);
  return data;
}

export async function deleteDocument(id: string): Promise<void> {
  const res = await fetch(`/api/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
  await unwrap(res);
}

// ---- Favorites & notifications ----

export async function listMyFavorites(): Promise<TramDocument[]> {
  const res = await fetch(`/api/users/me/favorites`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeDocument);
}

export async function listMyNotifications(): Promise<NotificationItem[]> {
  const res = await fetch(`/api/users/me/notifications`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeNotification);
}

export async function markNotificationRead(id: string): Promise<void> {
  const res = await fetch(`/api/users/me/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
  await unwrap(res);
}

export async function requestCollaborator(reason?: string, schoolOrOrg?: string): Promise<{ status: string }> {
  const res = await fetch(`/api/users/me/collaborator-request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason: reason || undefined, school_or_org: schoolOrOrg || undefined }),
  });
  const { data } = await unwrap<{ data: { status: string } }>(res);
  return data;
}

// ---- Software marketplace ----

export async function listSoftware(): Promise<SoftwareItem[]> {
  const res = await fetch(`/api/software`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeSoftware);
}

export async function getSoftwareDetail(slug: string): Promise<SoftwareItem> {
  const res = await fetch(`/api/software/${encodeURIComponent(slug)}`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeSoftware(data ?? {});
}

export async function compareSoftware(ids: string[]): Promise<SoftwareItem[]> {
  const res = await fetch(`/api/software/compare?ids=${encodeURIComponent(ids.join(","))}`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeSoftware);
}

export async function createSoftwareReview(softwareId: string, title: string, content: string): Promise<void> {
  const res = await fetch(`/api/software/${encodeURIComponent(softwareId)}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content }),
  });
  await unwrap(res);
}

export async function rateSoftware(softwareId: string, stars: number): Promise<{ ratingAvg: number; ratingCount: number }> {
  const res = await fetch(`/api/software/${encodeURIComponent(softwareId)}/rating`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stars }),
  });
  const { data } = await unwrap<{ data: { rating_avg: number; rating_count: number } }>(res);
  return { ratingAvg: data.rating_avg, ratingCount: data.rating_count };
}

// ---- Moderation (editor/admin) ----

export async function listModerationQueue(): Promise<ModerationQueueItem[]> {
  const res = await fetch(`/api/moderation/documents`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeModerationQueueItem);
}

export async function editorReviewDocument(
  id: string,
  decision: "approve" | "reject",
  rejectReason?: string
): Promise<{ id: string; status: string }> {
  const res = await fetch(`/api/moderation/documents/${encodeURIComponent(id)}/editor-review`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, reject_reason: rejectReason || undefined }),
  });
  const { data } = await unwrap<{ data: { id: string; status: string } }>(res);
  return data;
}

export async function adminReviewDocument(
  id: string,
  decision: "publish" | "reject",
  rejectReason?: string
): Promise<{ id: string; status: string }> {
  const res = await fetch(`/api/moderation/documents/${encodeURIComponent(id)}/admin-review`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, reject_reason: rejectReason || undefined }),
  });
  const { data } = await unwrap<{ data: { id: string; status: string } }>(res);
  return data;
}

// ---- Admin ----

export async function adminListUsers(): Promise<AdminUser[]> {
  const res = await fetch(`/api/admin/users`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeAdminUser);
}

export async function adminSetUserStatus(id: string, status: "active" | "locked", reason?: string) {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, reason: reason || undefined }),
  });
  await unwrap(res);
}

export async function adminUpdateUserRole(id: string, role: "member" | "collaborator" | "editor" | "admin") {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  await unwrap(res);
}

export async function adminListDocuments(): Promise<AdminDocumentSummary[]> {
  const res = await fetch(`/api/admin/documents`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeAdminDocumentSummary);
}

export async function adminStatsOverview(): Promise<AdminStatsOverview> {
  const res = await fetch(`/api/admin/stats/overview`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeStatsOverview(data ?? {});
}

export async function adminStatsSearchKeywords(): Promise<SearchKeywordStat[]> {
  const res = await fetch(`/api/admin/stats/search-keywords`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeSearchKeyword);
}

export async function adminStatsTopDocuments(): Promise<TopDocumentStat[]> {
  const res = await fetch(`/api/admin/stats/top-documents`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeTopDocument);
}

export async function adminCreateTaxonomyNode(name: string, level: number, parentId?: string): Promise<TaxonomyNode> {
  const res = await fetch(`/api/admin/taxonomy`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, level, parent_id: parentId || undefined }),
  });
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeTaxonomyNode(data ?? {});
}

export async function adminUpdateTaxonomyNode(id: string, name?: string, parentId?: string): Promise<TaxonomyNode> {
  const res = await fetch(`/api/admin/taxonomy/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name || undefined, parent_id: parentId || undefined }),
  });
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeTaxonomyNode(data ?? {});
}

export async function adminDeleteTaxonomyNode(id: string): Promise<void> {
  const res = await fetch(`/api/admin/taxonomy/${encodeURIComponent(id)}`, { method: "DELETE" });
  await unwrap(res);
}

export async function adminCreateSoftware(input: Record<string, unknown>): Promise<{ id: string; slug: string }> {
  const res = await fetch(`/api/admin/software`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const { data } = await unwrap<{ data: { id: string; slug: string } }>(res);
  return data;
}

export async function adminUpdateSoftware(id: string, input: Record<string, unknown>): Promise<void> {
  const res = await fetch(`/api/admin/software/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  await unwrap(res);
}

export async function adminDeleteSoftware(id: string): Promise<void> {
  const res = await fetch(`/api/admin/software/${encodeURIComponent(id)}`, { method: "DELETE" });
  await unwrap(res);
}

export async function adminConfigWebhook(webhookUrl: string, notifyEmail: string, events: string[]): Promise<void> {
  const res = await fetch(`/api/admin/notifications/webhook-config`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ webhook_url: webhookUrl || undefined, notify_email: notifyEmail || undefined, events }),
  });
  await unwrap(res);
}

export async function adminListImportLogs(): Promise<ImportLogEntry[]> {
  const res = await fetch(`/api/admin/import/logs`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return items(data, normalizeImportLog);
}

export async function adminCheckDuplicates(
  candidates: { source_url: string; title?: string }[]
): Promise<DuplicateCheckResult[]> {
  const res = await fetch(`/api/admin/import/check-duplicate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: candidates }),
  });
  const { data } = await unwrap<{ data: { results: Record<string, unknown>[] } }>(res);
  return (data.results ?? []).map(normalizeDuplicateResult);
}

export async function adminImportDocumentsBulk(
  candidates: Record<string, unknown>[]
): Promise<{ batchId: string; accepted: number; rejected: number; status: string }> {
  const res = await fetch(`/api/admin/import/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: candidates }),
  });
  const { data } = await unwrap<{ data: { batch_id: string; accepted: number; rejected: number; status: string } }>(res);
  return { batchId: data.batch_id, accepted: data.accepted, rejected: data.rejected, status: data.status };
}

export async function adminGetImportBatchStatus(batchId: string): Promise<ImportBatchStatus> {
  const res = await fetch(`/api/admin/import/batches/${encodeURIComponent(batchId)}`);
  const { data } = await unwrap<{ data: Record<string, unknown> }>(res);
  return normalizeImportBatchStatus(data ?? {});
}
