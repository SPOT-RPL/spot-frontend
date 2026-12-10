import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Check, CheckCircle2, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export interface CreatedAccountInfo {
  roleLabel: "Mahasiswa" | "Dosen";
  identifierLabel: "NPM" | "NIDN";
  identifier: string;
  nama_lengkap: string;
  email: string;
  password: string;
}

interface CreatedAccountDialogProps {
  account: CreatedAccountInfo | null;
  onClose: () => void;
}

export function CreatedAccountDialog({
  account,
  onClose,
}: CreatedAccountDialogProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyPassword = async () => {
    if (!account?.password) return;
    try {
      await navigator.clipboard.writeText(account.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AlertDialog
      open={Boolean(account)}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setCopied(false);
          onClose();
        }
      }}
    >
      <AlertDialogContent className="sm:max-w-md p-6">
        {account && (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-[#ECFDF5] text-[#10B981]">
                <CheckCircle2 />
              </AlertDialogMedia>
              <AlertDialogTitle>
                Akun {account.roleLabel} Berhasil Dibuat
              </AlertDialogTitle>
              <AlertDialogDescription>
                Simpan dan salin password {" "}
                {account.roleLabel.toLowerCase()} yang baru ditambahkan.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="flex flex-col gap-3 text-sm">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[#64748B]">Nama Lengkap</span>
                  <span className="font-semibold text-[#1E293B] text-right">
                    {account.nama_lengkap}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#64748B]">
                    {account.identifierLabel}
                  </span>
                  <span className="font-semibold text-[#1E293B] text-right">
                    {account.identifier}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#64748B]">Email</span>
                  <span className="font-medium text-[#334155] text-right break-all">
                    {account.email}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#CBD5E1] bg-white p-3.5 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Password
                  </span>
                  <code className="font-mono text-sm font-bold text-[#0F172A] break-all">
                    {account.password || "-"}
                  </code>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyPassword}
                  disabled={!account.password}
                  className="shrink-0 h-8 px-3 text-xs"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-[#10B981]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      Salin
                    </>
                  )}
                </Button>
              </div>
            </div>

            <AlertDialogFooter className="-mx-6 -mb-6 mt-1 px-6 py-4">
              <AlertDialogAction
                variant="primary"
                onClick={() => {
                  setCopied(false);
                  onClose();
                }}
              >
                Selesai
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
