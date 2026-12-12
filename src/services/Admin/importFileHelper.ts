import { apiFetch } from "@/lib/apiFetch";

interface ImportErrorResponse {
  message?: string;
  error?: string;
  failures?: unknown;
}

function buildImportErrorMessage(
  data: ImportErrorResponse | null,
  status: number,
): string {
  const baseMessage = data?.message || data?.error || `HTTP ${status}`;

  if (Array.isArray(data?.failures) && data.failures.length > 0) {
    return `${baseMessage} (Baris gagal: ${data.failures.join(", ")})`;
  }

  return baseMessage;
}

async function downloadExcelResponse(
  response: Response,
  fallbackFilename: string,
): Promise<void> {
  const disposition = response.headers.get("Content-Disposition");
  let filename = fallbackFilename;

  if (disposition && disposition.includes("filename=")) {
    filename = disposition
      .split("filename=")[1]
      .split(";")[0]
      .replace(/['"]/g, "")
      .trim();
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename || fallbackFilename;
  document.body.appendChild(a);
  a.click();

  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function postImportFile(
  endpoint: string,
  file: File,
  fallbackExcelFilename?: string,
): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiFetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = (await response
      .json()
      .catch(() => null)) as ImportErrorResponse | null;
    throw new Error(buildImportErrorMessage(data, response.status));
  }

  if (fallbackExcelFilename) {
    await downloadExcelResponse(response, fallbackExcelFilename);
  }
}
