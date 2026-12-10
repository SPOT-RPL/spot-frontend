import { useNavigate } from "react-router";
import Card from "@/components/card/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createProject, fetchKelasAjarDosen } from "@/services/Dosen/courses";
import type {
  CreateProjectRequest,
  KelasAjarDosenResponse,
} from "@/types/Dosen/dosen";
export default function TambahTugasBesar() {
  const navigate = useNavigate();
  const [kelasDosen, setKelasDosen] = useState<KelasAjarDosenResponse[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [submitResult, setSubmitResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchKelasAjarDosen()
      .then(setKelasDosen)
      .catch((error: unknown) =>
        setError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data daftar mata kuliah",
        ),
      )
      .finally(() => setIsLoadingCourses(false));
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const payload: CreateProjectRequest = {
      classId: Number(formData.get("classId")),
      description: String(formData.get("deskripsi")),
      startRegistrationTime: String(formData.get("tanggalMulai")),
      endRegistrationTime: String(formData.get("tanggalSelesai")),
      groupAmount: Number(formData.get("jumlahKelompok")),
      maxGroupSize: Number(formData.get("maksimalAnggota")),
    };

    setIsSaving(true);
    try {
      await createProject(payload);
      setSubmitResult({
        type: "success",
        message: "Tugas besar berhasil disimpan.",
      });
    } catch (error) {
      setSubmitResult({
        type: "error",
        message:
          error instanceof Error ? error.message : "Gagal menyimpan tugas besar",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="px-8 py-6 w-full flex flex-col gap-5">
      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-gray-500 hover:text-[#4D77D7]"
        >
          Kelola Tugas Besar
        </button>

        <span className="text-[#CBD5E1]">/</span>

        <span className="text-[#334155] font-medium">Tambah Tugas Besar</span>
      </div>

      <header className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(-1)}
          className="h-12 w-12 p-0 rounded-xl"
        >
          <ArrowLeft size={19} />
        </Button>

        <h1 className="text-3xl font-bold">Tambah Tugas Besar</h1>
      </header>

      <Card className="w-full min-h-[calc(100vh-150px)] flex flex-col bg-white border border-[#E2E8F0] shadow-none">
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
          <Card.Content className="flex-1 px-5 py-5 bg-white flex flex-col justify-start">
            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-[18px] font-semibold text-[#1E293B]">
                  Informasi Dasar
                </h2>

                <p className="text-[14px] text-gray-500">
                  Informasi umum mengenai mata kuliah dan rincian tugas besar
                </p>
              </div>

              <FieldGroup className="gap-4">
                <Field>
                  <Label className="text-[13px] font-bold text-[#334155]">
                    MATA KULIAH
                    <span className="text-red-500"> *</span>
                  </Label>

                  <div className="relative">
                    <select
                      name="classId"
                      required
                      defaultValue=""
                      disabled={isLoadingCourses || kelasDosen.length === 0}
                      className={`w-full h-9 px-3 pr-9 appearance-none rounded-lg border border-[#E2E8F0] bg-white text-sm ${isLoadingCourses ? "text-[#AAB7C9]" : "text-[#1E293B] invalid:text-[#AAB7C9]"} outline-none focus:ring-2 focus:ring-[#4D77D7]/20`}
                    >
                      <option value="" disabled hidden>
                        {isLoadingCourses
                          ? "Memuat mata kuliah..."
                          : "Pilih mata kuliah"}
                      </option>

                      {kelasDosen.map((kelas) => (
                        <option
                          key={kelas.id_kelas}
                          value={kelas.id_kelas}
                          className="text-black bg-white"
                        >
                          {kelas.matakuliah.nama_mk} - Kelas {kelas.nama_kelas}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                    />
                  </div>
                  {error && (
                    <p className="mt-1 text-sm text-red-600" role="alert">
                      {error}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label className="text-[13px] font-bold text-[#334155]">
                    DESKRIPSI
                    <span className="text-red-500"> *</span>
                  </Label>

                  <textarea
                    name="deskripsi"
                    required
                    placeholder="Contoh: Membuat diagram ERD dari studi kasus A"
                    className="w-full min-h-[100px] resize-y rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-[#94A3B8] focus:ring-2 focus:ring-[#4D77D7]/20"
                  />
                </Field>
              </FieldGroup>
            </section>

            <div className="w-full h-px bg-[#E2E8F0] my-5"/>

            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-[18px] font-semibold text-[#1E293B]">
                  Pengaturan Pendaftaran Kelompok
                </h2>

                <p className="text-[14px] text-gray-500">
                  Tentukan durasi pendaftaran, kuota kelompok, dan kapasitas
                  maksimal anggota
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <Field className="md:col-span-6">
                  <Label className="text-[13px] text-[#334155]">
                    Periode Pendaftaran
                    <span className="text-red-500"> *</span>
                  </Label>

                  <div className="flex items-center gap-2">
                    <Input
                      type="date"
                      name="tanggalMulai"
                      required
                      className="h-9 min-w-0"
                    />

                    <ArrowRight size={16} className="shrink-0 text-[#94A3B8]" />

                    <Input
                      type="date"
                      name="tanggalSelesai"
                      required
                      className="h-9 min-w-0"
                    />
                  </div>
                </Field>

                <Field className="md:col-span-3">
                  <Label className="text-[13px] text-[#334155]">
                    Jumlah Kelompok
                    <span className="text-red-500"> *</span>
                  </Label>

                  <Input
                    type="number"
                    name="jumlahKelompok"
                    min="1"
                    defaultValue={6}
                    required
                    className="h-9"
                  />
                </Field>

                <Field className="md:col-span-3">
                  <Label className="text-[13px] text-[#334155]">
                    Maksimal Anggota
                    <span className="text-red-500"> *</span>
                  </Label>

                  <Input
                    type="number"
                    name="maksimalAnggota"
                    min="1"
                    defaultValue={3}
                    required
                    className="h-9"
                  />
                </Field>
              </div>
            </section>
          </Card.Content>

          <Card.Footer className="mt-auto border-t border-[#E2E8F0] bg-white px-5 py-4 flex items-center justify-between">
            <p className="text-[13px] text-gray-500">
              Semua bidang dengan tanda <span className="text-red-500">*</span>{" "}
              wajib diisi
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                className="h-9 px-5 text-[14px] rounded-lg"
              >
                Batal
              </Button>
              
              <Button
                type="submit"
                variant="third"
                disabled={isSaving || isLoadingCourses || kelasDosen.length === 0}
                className="h-9 px-5 text-[14px] rounded-lg bg-[#4F75D9] text-white hover:bg-[#4166C5]"
              >
                {isSaving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </Card.Footer>
        </form>
      </Card>

      {submitResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="presentation"
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-result-title"
          >
            {submitResult.type === "success" ? (
              <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-green-600" />
            ) : (
              <XCircle className="mx-auto mb-3 h-12 w-12 text-red-600" />
            )}
            <h2 id="submit-result-title" className="text-lg font-semibold text-[#1E293B]">
              {submitResult.type === "success" ? "Berhasil disimpan" : "Gagal menyimpan"}
            </h2>
            <p className="mt-2 text-sm text-gray-600">{submitResult.message}</p>
            <Button
              type="button"
              variant="third"
              className="mt-5 h-9 px-5 text-sm bg-[#4F75D9] text-white hover:bg-[#4166C5]"
              onClick={() => {
                const succeeded = submitResult.type === "success";
                setSubmitResult(null);
                if (succeeded) navigate(-1);
              }}
            >
              {submitResult.type === "success" ? "Kembali" : "Tutup"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
