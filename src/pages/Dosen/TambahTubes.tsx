import { useNavigate } from "react-router";

import Card from "@/components/card/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";

import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

export default function TambahTugasBesar() {
  const navigate = useNavigate();

  const mataKuliah = [
    "Rekayasa Perangkat Lunak",
    "Basis Data",
    "Pemrograman Berbasis Web",
    "Keamanan Informasi",
    "Sistem Operasi",
  ];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    console.log("Data Tugas Besar:", Object.fromEntries(formData.entries()));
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
                      name="mataKuliah"
                      required
                      defaultValue=""
                      className="w-full h-9 px-3 pr-9 appearance-none rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#1E293B] invalid:text-[#AAB7C9] outline-none focus:ring-2 focus:ring-[#4D77D7]/20"
                    >
                      <option value="" 
                      disabled 
                      hidden 
                      className="text-black">
                        Contoh: Basis Data
                      </option>

                      {mataKuliah.map((matkul) => (
                        <option 
                        key={matkul} 
                        value={matkul}
                        className="text-black bg-white"
                        >
                          {matkul}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                    />
                  </div>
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
              
              {/* nanti nambah data ke db berarti */}
              <Button
                type="submit"
                variant="third"
                className="h-9 px-5 text-[14px] rounded-lg bg-[#4F75D9] text-white hover:bg-[#4166C5]"
              >
                Simpan
              </Button>
            </div>
          </Card.Footer>
        </form>
      </Card>
    </div>
  );
}
