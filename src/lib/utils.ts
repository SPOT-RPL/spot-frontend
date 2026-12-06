export { cn } from "cn";

export interface FormattedTimestamp {
  date: string;
  time: string;
}

export interface StatusBadgeInfo {
  label: string;
  className: string;
  dotClassName: string;
}

/**
 * Memformat string tanggal menjadi tanggal (DD-MM-YYYY,) dan jam (HH.mm).
 */
export function formatTimestamp(dateString?: string): FormattedTimestamp {
  if (!dateString) return { date: "-", time: "" };
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return { date: dateString, time: "" };

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return {
    date: `${day}-${month}-${year},`,
    time: `${hours}.${minutes}`,
  };
}

/**
 * Mengecek apakah status akun tergolong aktif.
 */
export function isAccountActive(status?: string): boolean {
  const normalized = (status || "").toLowerCase();
  return normalized === "aktif" || normalized === "active";
}

/**
 * Mengembalikan label dan class styling badge berdasarkan status akun.
 */
export function getStatusBadge(status: string): StatusBadgeInfo {
  const normalized = (status || "").toLowerCase();

  if (isAccountActive(normalized)) {
    return {
      label: "Active",
      className: "bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]",
      dotClassName: "bg-[#10B981]",
    };
  }

  if (normalized === "suspended") {
    return {
      label: "Suspended",
      className: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
      dotClassName: "bg-[#EF4444]",
    };
  }

  return {
    label: "Inactive",
    className: "bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]",
    dotClassName: "bg-[#94A3B8]",
  };
}
