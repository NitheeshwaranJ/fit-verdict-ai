const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

export type DocumentType = "profile" | "requirement";

export interface DocumentRecord {
  id: string;
  type: DocumentType;
  source: "file" | "text";
  file_name: string;
  content: string;
  created_at: string;
}

export type Verdict = "Qualified" | "Almost There" | "Not Yet";
export type AnalysisStatus = "pending" | "processing" | "complete" | "failed";

export interface AnalysisRecord {
  id: string;
  status: AnalysisStatus;
  verdict: Verdict | "";
  reasons: string[];
  error_message: string;
  profile_document: DocumentRecord;
  requirement_document: DocumentRecord;
  created_at: string;
  updated_at: string;
}

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = body?.error?.message || "Something went wrong. Please try again.";
    throw new ApiError(message, response.status, body?.error?.detail);
  }

  return body as T;
}

export async function uploadDocument(params: {
  type: DocumentType;
  file?: File;
  text?: string;
}): Promise<DocumentRecord> {
  const formData = new FormData();
  formData.append("type", params.type);
  if (params.file) {
    formData.append("file", params.file);
  } else if (params.text) {
    formData.append("text", params.text);
  }

  const response = await fetch(`${API_BASE_URL}/documents/upload/`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<DocumentRecord>(response);
}

export async function runAnalysis(params: {
  profileDocumentId: string;
  requirementDocumentId: string;
}): Promise<AnalysisRecord> {
  const response = await fetch(`${API_BASE_URL}/analyze/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profile_document_id: params.profileDocumentId,
      requirement_document_id: params.requirementDocumentId,
    }),
  });

  return handleResponse<AnalysisRecord>(response);
}

export async function getAnalysis(id: string): Promise<AnalysisRecord> {
  const response = await fetch(`${API_BASE_URL}/analysis/${id}/`);
  return handleResponse<AnalysisRecord>(response);
}
