import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";

import Card from "@/components/card/Card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Search,
  Plus,
  Check,
  Users,
  UserRoundPlus,
  CalendarDays,
  Clock3,
  MapPin,
  Trash2,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type StatusPendaftaran =
  | "Pendaftaran Dibuka"
  | "Pendaftaran Ditutup"
  | "Belum Dibuka";

type MahasiswaKelompok = {
  id: number;
  npm: string;
  nama: string;
  initial: string;
  role: string;
};

type JadwalPresentasi = {
  tanggal: string;
  jamMulai: string;
  ruangan: string;
};

type Kelompok = {
  id: number;
  nama: string;
  anggota: MahasiswaKelompok[];
  kapasitas: number;
  jadwal: JadwalPresentasi | null;
};

type PengaturanTubes = {
  statusPendaftaran: StatusPendaftaran;
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahKelompok: number;
  maksimalAnggota: number;
};

type DetailTubesData = {
  id: number;
  mataKuliah: string;
  dosen: string;
  waktu: string;
  kelas: string;
  statusPendaftaran: StatusPendaftaran;
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahKelompok: number;
  maksimalAnggota: number;
  kelompok: Kelompok[];
};

const daftarMahasiswaDummy = [
  {
    id: 1,
    npm: "230711001",
    nama: "Kumara Ivan Anuraga",
    role: "Ketua Kelompok",
  },
  {
    id: 2,
    npm: "230711002",
    nama: "Muhammad Farrell Putra Rifani",
    role: "Anggota",
  },
  { id: 3, npm: "230711003", nama: "Hansel Melkior Leslie", role: "Anggota" },
  { id: 4, npm: "230711004", nama: "Aditya Pratama", role: "Ketua Kelompok" },
  { id: 5, npm: "230711005", nama: "Budi Santoso", role: "Anggota" },
  { id: 6, npm: "230711006", nama: "Clara Febriani", role: "Ketua Kelompok" },
  { id: 7, npm: "230711007", nama: "Daniel Wijaya", role: "Ketua Kelompok" },
  { id: 8, npm: "230711008", nama: "Evan Alexander", role: "Anggota" },
  { id: 9, npm: "230711009", nama: "Farhan Ramadhan", role: "Anggota" },
  { id: 10, npm: "230711010", nama: "Gabriella Putri", role: "Ketua Kelompok" },
  { id: 11, npm: "230711011", nama: "Hendra Setiawan", role: "Anggota" },
  { id: 12, npm: "230711012", nama: "Indra Kurniawan", role: "Ketua Kelompok" },
  { id: 13, npm: "230711013", nama: "Jessica Natalia", role: "Anggota" },
  { id: 14, npm: "230711014", nama: "Kevin Jonathan", role: "Ketua Kelompok" },
  { id: 15, npm: "230711015", nama: "Laura Amanda", role: "Anggota" },
  {
    id: 16,
    npm: "230711016",
    nama: "Michael Fernando",
    role: "Ketua Kelompok",
  },
  { id: 17, npm: "230711017", nama: "Nadia Putri", role: "Anggota" },
  { id: 18, npm: "230711018", nama: "Oscar William", role: "Ketua Kelompok" },
  { id: 19, npm: "230711019", nama: "Putri Maharani", role: "Anggota" },
  { id: 20, npm: "230711020", nama: "Rafael Christian", role: "Anggota" },
];

const buatInitial = (nama: string) =>
  nama
    .split(" ")
    .slice(0, 2)
    .map((kata) => kata[0])
    .join("")
    .toUpperCase();

const buatKelompokDummy = (
  jumlahKelompok: number,
  seed: number,
  kapasitas: number,
): Kelompok[] => {
  return Array.from({ length: jumlahKelompok }, (_, index) => {
    const polaAnggota = [kapasitas, Math.max(1, kapasitas - 1), 1];
    const jumlahAnggota = polaAnggota[index % polaAnggota.length];

    const anggota = Array.from({ length: jumlahAnggota }, (_, memberIndex) => {
      const mahasiswa =
        daftarMahasiswaDummy[
          (seed + index * kapasitas + memberIndex) % daftarMahasiswaDummy.length
        ];

      return {
        id: mahasiswa.id,
        npm: mahasiswa.npm,
        nama: mahasiswa.nama,
        initial: buatInitial(mahasiswa.nama),
        role: memberIndex === 0 ? "Ketua Kelompok" : "Anggota",
      };
    });

    return {
      id: index + 1,
      nama: `Kelompok ${index + 1}`,
      anggota,
      kapasitas,
      jadwal:
        seed === 0 && index === 0
          ? {
              tanggal: "2026-10-29",
              jamMulai: "09:30",
              ruangan: "Labkom 19",
            }
          : null,
    };
  });
};

const dataDetailTubes: DetailTubesData[] = [
  {
    id: 1,
    mataKuliah: "Rekayasa Perangkat Lunak",
    dosen: "Vania Natali S.Kom., M.T.",
    waktu: "Belum Terjadwal",
    kelas: "Kelas A",
    statusPendaftaran: "Pendaftaran Dibuka",
    tanggalMulai: "2026-09-28",
    tanggalSelesai: "2026-10-02",
    jumlahKelompok: 6,
    maksimalAnggota: 3,
    kelompok: buatKelompokDummy(6, 0, 3),
  },
  {
    id: 2,
    mataKuliah: "Basis Data",
    dosen: "Gede Karya",
    waktu: "Belum Terjadwal",
    kelas: "Kelas A",
    statusPendaftaran: "Pendaftaran Ditutup",
    tanggalMulai: "2026-09-28",
    tanggalSelesai: "2026-10-02",
    jumlahKelompok: 6,
    maksimalAnggota: 3,
    kelompok: buatKelompokDummy(6, 3, 3),
  },
  {
    id: 3,
    mataKuliah: "Pemrograman Berbasis Web",
    dosen: "Bagoes",
    waktu: "Belum Terjadwal",
    kelas: "Kelas A",
    statusPendaftaran: "Belum Dibuka",
    tanggalMulai: "2026-11-05",
    tanggalSelesai: "2026-11-10",
    jumlahKelompok: 5,
    maksimalAnggota: 4,
    kelompok: buatKelompokDummy(5, 6, 4),
  },
  {
    id: 4,
    mataKuliah: "Keamanan Informasi",
    dosen: "Mariskha",
    waktu: "Belum Terjadwal",
    kelas: "Kelas A",
    statusPendaftaran: "Belum Dibuka",
    tanggalMulai: "2026-11-10",
    tanggalSelesai: "2026-11-15",
    jumlahKelompok: 4,
    maksimalAnggota: 4,
    kelompok: buatKelompokDummy(4, 9, 4),
  },
  {
    id: 5,
    mataKuliah: "Sistem Operasi",
    dosen: "Elisati Hulu",
    waktu: "Belum Terjadwal",
    kelas: "Kelas A",
    statusPendaftaran: "Pendaftaran Dibuka",
    tanggalMulai: "2026-11-20",
    tanggalSelesai: "2026-11-27",
    jumlahKelompok: 6,
    maksimalAnggota: 3,
    kelompok: buatKelompokDummy(6, 12, 3),
  },
];

const buatPengaturanAwal = (data: DetailTubesData): PengaturanTubes => ({
  statusPendaftaran: data.statusPendaftaran,
  tanggalMulai: data.tanggalMulai,
  tanggalSelesai: data.tanggalSelesai,
  jumlahKelompok: data.jumlahKelompok,
  maksimalAnggota: data.maksimalAnggota,
});

const formatTanggalJadwal = (tanggal: string) => {
  if (!tanggal) return "";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${tanggal}T00:00:00`));
};

const tambahSatuJam = (jam: string) => {
  if (!jam) return "";

  const [hours, minutes] = jam.split(":").map(Number);
  const totalMinutes = (hours * 60 + minutes + 60) % (24 * 60);
  const endHours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const endMinutes = (totalMinutes % 60).toString().padStart(2, "0");
  return `${endHours}:${endMinutes}`;
};

const buatKelompokKosong = (id: number, kapasitas: number): Kelompok => ({
  id,
  nama: `Kelompok ${id}`,
  anggota: [],
  kapasitas,
  jadwal: null,
});

export default function DetailTubes() {
  const navigate = useNavigate();
  const { id } = useParams();
  const detailTubes = dataDetailTubes.find((item) => item.id === Number(id));
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"kelompok" | "pengaturan">(
    "kelompok",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [kelompokList, setKelompokList] = useState<Kelompok[]>(
    detailTubes?.kelompok ?? [],
  );
  const initialSettings = detailTubes
    ? buatPengaturanAwal(detailTubes)
    : {
        statusPendaftaran: "Belum Dibuka" as StatusPendaftaran,
        tanggalMulai: "",
        tanggalSelesai: "",
        jumlahKelompok: 0,
        maksimalAnggota: 3,
      };

  const [savedSettings, setSavedSettings] =
    useState<PengaturanTubes>(initialSettings);
  const [draftSettings, setDraftSettings] =
    useState<PengaturanTubes>(initialSettings);

  const [isSettingsSuccessOpen, setIsSettingsSuccessOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Kelompok | null>(null);

  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState("");

  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState<JadwalPresentasi>({
    tanggal: "2026-10-29",
    jamMulai: "09:30",
    ruangan: "",
  });

  useEffect(() => {
    const data = dataDetailTubes.find((item) => item.id === Number(id));
    setSearch("");
    setCurrentPage(1);
    setActiveTab("kelompok");
    setIsEditDialogOpen(false);
    setIsAddMemberDialogOpen(false);
    setIsScheduleDialogOpen(false);
    setEditingGroup(null);

    if (data) {
      const initial = buatPengaturanAwal(data);
      setKelompokList(
        data.kelompok.map((group) => ({
          ...group,
          anggota: group.anggota.map((member) => ({ ...member })),
        })),
      );
      setSavedSettings(initial);
      setDraftSettings(initial);
    }
  }, [id]);

  if (!detailTubes) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-20">
        <h2 className="text-lg font-semibold text-[#1E293B]">
          Tugas Besar Tidak Ditemukan
        </h2>
        <Button variant="outline" onClick={() => navigate(-1)} className="mt-4">
          Kembali
        </Button>
      </div>
    );
  }

  const filteredKelompok = kelompokList.filter((group) => {
    const keyword = search.toLowerCase();
    const cocokNamaKelompok = group.nama.toLowerCase().includes(keyword);
    const cocokNamaAnggota = group.anggota.some((member) =>
      member.nama.toLowerCase().includes(keyword),
    );

    return keyword === "" || cocokNamaKelompok || cocokNamaAnggota;
  });

  const totalPages = Math.ceil(filteredKelompok.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredKelompok.length);
  const currentKelompok = filteredKelompok.slice(startIndex, endIndex);

  const statusStyle =
    savedSettings.statusPendaftaran === "Pendaftaran Dibuka"
      ? "bg-[#FFF7E8] text-[#B45309]"
      : savedSettings.statusPendaftaran === "Belum Dibuka"
        ? "bg-[#DBEAFE] text-[#2563EB]"
        : "bg-[#F1F5F9] text-[#64748B]";

  const statusDot =
    savedSettings.statusPendaftaran === "Pendaftaran Dibuka"
      ? "bg-[#F59E0B]"
      : savedSettings.statusPendaftaran === "Belum Dibuka"
        ? "bg-[#3B82F6]"
        : "bg-[#94A3B8]";

  const selectedStudents = new Set(
    editingGroup?.anggota.map((member) => member.nama) ?? [],
  );
  const availableStudents = daftarMahasiswaDummy.filter(
    (student) => !selectedStudents.has(student.nama),
  );

  const openEditGroup = (groupId: number) => {
    const group = kelompokList.find((item) => item.id === groupId);
    if (!group) return;

    setEditingGroup({
      ...group,
      anggota: group.anggota.map((member) => ({ ...member })),
      jadwal: group.jadwal ? { ...group.jadwal } : null,
    });
    setIsEditDialogOpen(true);
  };

  const handleAddMember = () => {
    if (!editingGroup || !selectedStudent) return;
    if (editingGroup.anggota.length >= editingGroup.kapasitas) return;

    const mahasiswa = daftarMahasiswaDummy.find(
      (student) => student.nama === selectedStudent,
    );

    if (!mahasiswa) return;

    const newMember: MahasiswaKelompok = {
      ...mahasiswa,
      initial: buatInitial(mahasiswa.nama),
      role: editingGroup.anggota.length === 0 ? "Ketua Kelompok" : "Anggota",
    };

    setEditingGroup((current) =>
      current
        ? { ...current, anggota: [...current.anggota, newMember] }
        : current,
    );
    setSelectedStudent("");
    setIsAddMemberDialogOpen(false);
  };

  const handleRemoveMember = (memberId: number) => {
    setEditingGroup((current) => {
      if (!current) return current;

      const anggotaBaru = current.anggota
        .filter((member) => member.id !== memberId)
        .map((member, index) => ({
          ...member,
          role: index === 0 ? "Ketua Kelompok" : "Anggota",
        }));

      return { ...current, anggota: anggotaBaru };
    });
  };

  const handleSaveGroup = () => {
    if (!editingGroup) return;

    setKelompokList((current) =>
      current.map((group) =>
        group.id === editingGroup.id ? editingGroup : group,
      ),
    );
    setIsEditDialogOpen(false);
    setEditingGroup(null);
  };

  const openScheduleDialog = () => {
    if (!editingGroup) return;

    setScheduleDraft(
      editingGroup.jadwal
        ? { ...editingGroup.jadwal }
        : {
            tanggal: "2026-10-29",
            jamMulai: "09:30",
            ruangan: "",
          },
    );
    setIsScheduleDialogOpen(true);
  };

  const handleSaveSchedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingGroup) return;

    setEditingGroup((current) =>
      current ? { ...current, jadwal: { ...scheduleDraft } } : current,
    );
    setIsScheduleDialogOpen(false);
  };

  const handleRemoveSchedule = () => {
    setEditingGroup((current) =>
      current ? { ...current, jadwal: null } : current,
    );
    setIsScheduleDialogOpen(false);
  };

  const handleSaveSettings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (draftSettings.tanggalSelesai < draftSettings.tanggalMulai) {
      window.alert("Tanggal selesai harus setelah tanggal mulai.");
      return;
    }

    const kelompokYangAkanDihapus = kelompokList.slice(
      draftSettings.jumlahKelompok,
    );
    if (kelompokYangAkanDihapus.some((group) => group.anggota.length > 0)) {
      window.alert(
        "Jumlah kelompok tidak bisa dikurangi karena kelompok yang akan dihapus masih memiliki anggota.",
      );
      return;
    }

    if (
      kelompokList.some(
        (group) => group.anggota.length > draftSettings.maksimalAnggota,
      )
    ) {
      window.alert(
        "Maksimal anggota tidak bisa dikurangi sebelum anggota kelompok disesuaikan.",
      );
      return;
    }

    setSavedSettings({ ...draftSettings });
    setCurrentPage(1);

    setKelompokList((current) => {
      const updated = current
        .slice(0, draftSettings.jumlahKelompok)
        .map((group) => {
          const anggota = group.anggota
            .slice(0, draftSettings.maksimalAnggota)
            .map((member, index) => ({
              ...member,
              role: index === 0 ? "Ketua Kelompok" : "Anggota",
            }));

          return {
            ...group,
            kapasitas: draftSettings.maksimalAnggota,
            anggota,
          };
        });

      let nextId =
        updated.reduce((highest, group) => Math.max(highest, group.id), 0) + 1;

      while (updated.length < draftSettings.jumlahKelompok) {
        updated.push(buatKelompokKosong(nextId, draftSettings.maksimalAnggota));
        nextId += 1;
      }
      return updated;
    });
    setIsSettingsSuccessOpen(true);
    console.log("Pengaturan Tugas Besar:", draftSettings);
  };

  const handleCancelSettings = () => {
    setDraftSettings({
      statusPendaftaran: savedSettings.statusPendaftaran,
      tanggalMulai: savedSettings.tanggalMulai,
      tanggalSelesai: savedSettings.tanggalSelesai,
      jumlahKelompok: savedSettings.jumlahKelompok,
      maksimalAnggota: savedSettings.maksimalAnggota,
    });
  };

  const toggleRegistration = () => {
    setDraftSettings((current) => ({
      ...current,
      statusPendaftaran:
        current.statusPendaftaran === "Pendaftaran Dibuka"
          ? "Pendaftaran Ditutup"
          : "Pendaftaran Dibuka",
    }));
  };

  return (
    <div className="flex min-h-screen w-full flex-col gap-4 bg-white px-8 py-6">
      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          className="text-[#94A3B8] hover:text-[#4D77D7]"
          onClick={() => navigate(-1)}
        >
          Tugas Besar
        </button>

        <span className="text-[#CBD5E1]">/</span>
        <span className="font-medium text-[#334155]">Kelompok</span>
      </div>

      <Card variant="outline" className="w-full rounded-xl shadow-none">
        <Card.Content className="grid grid-cols-1 p-0 sm:grid-cols-2 lg:grid-cols-5">
          <div className="border-b border-[#E2E8F0] px-4 py-3 lg:border-b-0 lg:border-r">
            <p className="text-[16px] tracking-wider text-[#64748B]">
              MATA KULIAH
            </p>
            <p className="text-[14px] font-semibold text-[#334155]">
              {detailTubes.mataKuliah}
            </p>
          </div>

          <div className="border-b border-[#E2E8F0] px-4 py-3 lg:border-b-0 lg:border-r">
            <p className="text-[16px] tracking-wider text-[#64748B]">DOSEN</p>
            <p className="text-[14px] font-semibold text-[#334155]">
              {detailTubes.dosen}
            </p>
          </div>

          <div className="border-b border-[#E2E8F0] px-4 py-3 lg:border-b-0 lg:border-r">
            <p className="text-[16px] tracking-wider text-[#64748B]">WAKTU</p>
            <p className="text-[14px] font-semibold text-[#334155]">
              {detailTubes.waktu}
            </p>
          </div>

          <div className="border-b border-[#E2E8F0] px-4 py-3 lg:border-b-0 lg:border-r">
            <p className="text-[16px] tracking-wider text-[#64748B]">KELAS</p>
            <p className="text-[14px] font-semibold text-[#334155]">
              {detailTubes.kelas}
            </p>
          </div>

          <div className="px-4 py-3">
            <p className="text-[16px] tracking-wider text-[#64748B]">STATUS</p>
            <Badge
              className={`mt-1 rounded-full border-0 px-2 py-1 text-[14px] font-medium ${statusStyle}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
              {savedSettings.statusPendaftaran}
            </Badge>
          </div>
        </Card.Content>
      </Card>

      <div className="h-px w-full bg-[#E2E8F0]" />

      <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
        {activeTab === "kelompok" ? (
          <div className="relative w-full md:max-w-[300px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <Input
              type="text"
              className="h-9 rounded-lg pl-8 text-xs"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari Kelompok atau Mahasiswa"
            />
          </div>
        ) : (
          <div />
        )}

        <div className="flex w-full items-center gap-1 rounded-lg bg-[#F1F5F9] p-1 md:w-auto">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveTab("pengaturan")}
            className={`h-8 flex-1 rounded-md text-[11px] md:w-[175px] ${
              activeTab === "pengaturan"
                ? "bg-white text-[#334155] shadow-sm"
                : "text-[#64748B]"
            }`}
          >
            <UserRoundPlus
              size={13}
              className={
                activeTab === "pengaturan" ? "text-[#2563EB]" : "text-[#64748B]"
              }
            />{" "}
            Pengaturan Pendaftaran
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveTab("kelompok")}
            className={`h-8 flex-1 rounded-md text-[11px] md:w-[150px] ${
              activeTab === "kelompok"
                ? "bg-white text-[#334155] shadow-sm"
                : "text-[#64748B]"
            }`}
          >
            <Users
              size={13}
              className={
                activeTab === "kelompok" ? "text-[#2563EB]" : "text-[#64748B]"
              }
            />{" "}
            Daftar Kelompok
            <span className="ml-1 rounded-full bg-[#E2E8F0] px-1.5 py-0.5 text-[9px]">
              {kelompokList.length}
            </span>
          </Button>
        </div>
      </div>

      {activeTab === "kelompok" && (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {currentKelompok.map((group) => {
              const totalAnggota = group.anggota.length;
              const penuh = totalAnggota >= group.kapasitas;
              const badgeAnggota = penuh
                ? "bg-[#D1FAE5] text-[#059669]"
                : totalAnggota <= 1
                  ? "bg-[#FFF7E8] text-[#B45309]"
                  : "bg-[#DBEAFE] text-[#2563EB]";

              return (
                <Card
                  key={group.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white shadow-none"
                >
                  <Card.Content className="flex flex-col gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-[#334155]">
                        {group.nama}
                      </h3>
                      <Badge
                        className={`shrink-0 rounded-full border-0 px-2 py-1 text-[11px] font-medium ${badgeAnggota}`}
                      >
                        {totalAnggota}/{group.kapasitas} Anggota
                      </Badge>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {group.anggota.map((member, index) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-2 rounded-md border border-[#F1F5F9] bg-[#FAFBFC] px-2 py-1.5"
                        >
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-medium ${
                              index % 3 === 0
                                ? "bg-[#DBEAFE] text-[#2563EB]"
                                : index % 3 === 1
                                  ? "bg-[#E0E7FF] text-[#6366F1]"
                                  : "bg-[#F3E8FF] text-[#9333EA]"
                            }`}
                          >
                            {member.initial}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-[#334155]">
                              {member.nama}
                            </p>
                            <p className="text-[12px] text-[#94A3B8]">
                              {member.role}
                            </p>
                          </div>
                        </div>
                      ))}

                      {Array.from(
                        { length: Math.max(0, group.kapasitas - totalAnggota) },
                        (_, index) => (
                          <Button
                            key={`empty-${group.id}-${index}`}
                            type="button"
                            variant="outline"
                            onClick={() => openEditGroup(group.id)}
                            className="h-9 w-full rounded-md border-dashed border-[#CBD5E1] bg-white text-[11px] font-normal text-[#94A3B8] hover:bg-[#F8FAFC] hover:text-[#4D77D7]"
                          >
                            <Plus size={12} />
                            Tambahkan Anggota
                          </Button>
                        ),
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => openEditGroup(group.id)}
                        className="h-auto p-0 text-[12px] font-medium text-[#64748B] hover:bg-transparent hover:text-[#4D77D7]"
                      >
                        Lihat Detail
                      </Button>

                      {penuh ? (
                        <span className="flex items-center gap-1 text-[12px] font-medium text-[#10B981]">
                          <Check size={12} /> Lengkap
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-[#2563EB]">
                          Terbuka
                        </span>
                      )}
                    </div>
                  </Card.Content>
                </Card>
              );
            })}

            {filteredKelompok.length === 0 && (
              <div className="col-span-full py-12 text-center text-sm text-[#94A3B8]">
                Kelompok atau mahasiswa tidak ditemukan.
              </div>
            )}
          </div>
          <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="text-[12px] text-[#64748B]">
              Menampilkan{" "}
              <span className="font-medium text-[#334155]">
                {filteredKelompok.length === 0 ? 0 : startIndex + 1}
                {"–"}
                {endIndex}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-[#334155]">
                {filteredKelompok.length}
              </span>{" "}
              Kelompok
            </div>

            {totalPages > 0 && (
              <Pagination className="mx-0 w-fit">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      aria-label="Halaman sebelumnya"
                      onClick={(event) => {
                        event.preventDefault();
                        setCurrentPage((page) => Math.max(1, page - 1));
                      }}
                      className={
                        currentPage === 1
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={page === currentPage}
                        aria-label={`Halaman ${page}`}
                        aria-current={page === currentPage ? "page" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage(page);
                        }}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      aria-label="Halaman berikutnya"
                      onClick={(event) => {
                        event.preventDefault();
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1),
                        );
                      }}
                      className={
                        currentPage === totalPages
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </>
      )}

      {activeTab === "pengaturan" && (
        <Card className="flex min-h-[610px] w-full flex-col rounded-xl border border-[#E2E8F0] bg-white shadow-none">
          <form onSubmit={handleSaveSettings} className="flex flex-1 flex-col">
            <Card.Content className="flex flex-1 flex-col justify-start gap-8  p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-semibold text-[#1E293B]">
                      Pengaturan Pendaftaran Kelompok
                    </h2>
                    <Badge
                      className={`border-0 ${
                        draftSettings.statusPendaftaran === "Pendaftaran Dibuka"
                          ? "bg-[#D1FAE5] text-[#047857]"
                          : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          draftSettings.statusPendaftaran ===
                          "Pendaftaran Dibuka"
                            ? "bg-[#10B981]"
                            : "bg-[#94A3B8]"
                        }`}
                      />
                      {draftSettings.statusPendaftaran === "Pendaftaran Dibuka"
                        ? "Pendaftaran Dibuka"
                        : "Pendaftaran Ditutup"}
                    </Badge>
                  </div>
                  <p className="max-w-[600px] text-[12px] text-[#64748B]">
                    Atur periode pendaftaran, jumlah kuota kelompok, dan
                    ketentuan pembagian mahasiswa.
                  </p>
                </div>

                <div className="flex min-w-[245px] items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] px-4 py-3 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold text-[#1E293B]">
                      Pendaftaran Dibuka
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      Mahasiswa dapat mendaftar/bergabung
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      draftSettings.statusPendaftaran === "Pendaftaran Dibuka"
                    }
                    aria-label="Aktifkan pendaftaran"
                    onClick={toggleRegistration}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      draftSettings.statusPendaftaran === "Pendaftaran Dibuka"
                        ? "bg-[#2563EB]"
                        : "bg-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        draftSettings.statusPendaftaran === "Pendaftaran Dibuka"
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <section className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <label className="text-md font-semibold text-[#1E293B]">
                    Periode Pendaftaran <span className="text-red-500">*</span>
                  </label>
                  <div className="flex max-w-[680px] items-center gap-2">
                    <Input
                      type="date"
                      required
                      value={draftSettings.tanggalMulai}
                      onChange={(event) =>
                        setDraftSettings((current) => ({
                          ...current,
                          tanggalMulai: event.target.value,
                        }))
                      }
                      className="h-10 min-w-0"
                    />
                    <ArrowRight size={18} className="shrink-0 text-[#94A3B8]" />
                    <Input
                      type="date"
                      required
                      min={draftSettings.tanggalMulai}
                      value={draftSettings.tanggalSelesai}
                      onChange={(event) =>
                        setDraftSettings((current) => ({
                          ...current,
                          tanggalSelesai: event.target.value,
                        }))
                      }
                      className="h-10 min-w-0"
                    />
                  </div>
                  <p className="text-[12px] text-[#94A3B8]">
                    Rentang waktu resmi mahasiswa dapat membentuk atau memilih
                    kelompok secara mandiri di portal SPOT.
                  </p>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="text-md font-semibold text-[#1E293B]">
                    Jumlah Kelompok <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={draftSettings.jumlahKelompok}
                      onChange={(event) =>
                        setDraftSettings((current) => ({
                          ...current,
                          jumlahKelompok: Number(event.target.value),
                        }))
                      }
                      className="h-10 w-full appearance-none rounded-lg border border-[#CBD5E1] bg-white px-3 pr-9 text-sm text-[#1E293B] outline-none focus:ring-2 focus:ring-[#4D77D7]/20"
                    >
                      {[3, 4, 5, 6, 7, 8, 9, 10].map((amount) => (
                        <option key={amount} value={amount}>
                          {amount} Kelompok
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                    />
                  </div>
                  <p className="text-[12px] text-[#94A3B8]">
                    Total kuota kelompok yang dibuka pada pendaftaran kelas ini.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-md font-semibold text-[#1E293B]">
                    Maksimal Anggota per Kelompok{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={draftSettings.maksimalAnggota}
                      onChange={(event) =>
                        setDraftSettings((current) => ({
                          ...current,
                          maksimalAnggota: Number(event.target.value),
                        }))
                      }
                      className="h-10 w-full appearance-none rounded-lg border border-[#CBD5E1] bg-white px-3 pr-9 text-sm text-[#1E293B] outline-none focus:ring-2 focus:ring-[#4D77D7]/20"
                    >
                      {[2, 3, 4, 5, 6].map((amount) => (
                        <option key={amount} value={amount}>
                          {amount} Mahasiswa
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                    />
                  </div>
                  <p className="text-[12px] text-[#94A3B8]">
                    Kapasitas maksimum mahasiswa dalam setiap kelompok.
                  </p>
                </div>
              </div>
            </Card.Content>

            <Card.Footer className="mt-auto flex items-center justify-end gap-2 border-t border-[#E2E8F0] px-5 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelSettings}
                className="h-9 rounded-lg px-5 text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="h-9 rounded-lg px-5 text-xs"
              >
                <Check size={15} />
                Simpan Pengaturan
              </Button>
            </Card.Footer>
          </form>
        </Card>
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-[560px] gap-4 overflow-y-auto p-6">
          {editingGroup && (
            <>
              <DialogHeader className="border-b border-[#F1F5F9] pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <DialogTitle className="text-xl">
                    {editingGroup.nama}
                  </DialogTitle>
                  <Badge className="border-0 bg-[#EFF6FF] text-[11px] text-[#2563EB]">
                    {detailTubes.kelas}
                  </Badge>
                </div>  
                <DialogDescription>
                  Tambahkan anggota baru ke kelompok, atur jadwal presentasi,
                  atau kelola status.
                </DialogDescription>
              </DialogHeader>

              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <CalendarDays size={16} />
                    </span>
                    <h3 className="text-sm font-semibold text-[#1E293B]">
                      Status Jadwal Presentasi
                    </h3>
                  </div>
                  <span className="text-[13px] text-[#94A3B8]">
                    Durasi: 60 Menit
                  </span>
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:flex-row sm:items-center sm:justify-between">
                  {editingGroup.jadwal ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <Badge className="w-fit border-0 bg-[#D1FAE5] text-[10px] text-[#047857]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        Sudah Terjadwal
                      </Badge>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <Clock3 size={14} className="text-[#059669]" />
                        <span className="font-medium text-[#334155]">
                          {formatTanggalJadwal(editingGroup.jadwal.tanggal)}
                        </span>
                        <span className="text-[#94A3B8]">|</span>
                        <span className="font-semibold text-[#059669]">
                          {editingGroup.jadwal.jamMulai} -{" "}
                          {tambahSatuJam(editingGroup.jadwal.jamMulai)} WIB
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5 text-[10px] text-[#64748B]">
                        <MapPin size={14} className="mt-0.5 shrink-0" />
                        <span>{editingGroup.jadwal.ruangan}</span>
                      </div>
                    </div>
                  ) : (
                    <Badge className="w-fit border border-[#FDE68A] bg-[#FEF3C7] px-3 py-2 text-[11px] font-medium text-[#92400E]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                      Status Alternatif: Belum Ditentukan
                    </Badge>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={openScheduleDialog}
                    className="h-9 shrink-0 rounded-lg border-[#E2E8F0] bg-white px-3 text-[12px]"
                  >
                    Atur Jadwal
                    <ArrowRight size={14} />
                  </Button>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B]">
                      Anggota Kelompok
                    </h3>
                    <p className="text-[12px] text-[#94A3B8]">
                      Total {editingGroup.anggota.length} Mahasiswa terdaftar
                      dalam kelompok ini
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      editingGroup.anggota.length >= editingGroup.kapasitas
                    }
                    onClick={() => {
                      setSelectedStudent("");
                      setIsAddMemberDialogOpen(true);
                    }}
                    className="h-9 rounded-lg border-[#E2E8F0] bg-white px-3 text-[12px]"
                  >
                    <Plus size={14} />
                    Tambah Anggota
                  </Button>
                </div>

                <div className="flex flex-col gap-2">
                  {editingGroup.anggota.map((member, index) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2.5"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                          index % 3 === 0
                            ? "bg-[#DBEAFE] text-[#2563EB]"
                            : index % 3 === 1
                              ? "bg-[#E0E7FF] text-[#4F46E5]"
                              : "bg-[#F3E8FF] text-[#9333EA]"
                        }`}
                      >
                        {member.initial}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#1E293B]">
                          {member.nama}
                        </p>
                        <p className="text-[12px] text-[#94A3B8]">
                          {member.role}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Hapus ${member.nama} dari kelompok`}
                        onClick={() => handleRemoveMember(member.id)}
                        className="h-8 w-8 rounded-md p-0 text-[#F43F5E] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  ))}

                  {editingGroup.anggota.length < editingGroup.kapasitas && (
                    <div className="flex min-h-12 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] text-[11px] font-semibold tracking-[0.35em] text-[#94A3B8]">
                      BELUM TERISI
                    </div>
                  )}
                </div>
              </section>

              <DialogFooter className="flex-row justify-end border-t border-[#F1F5F9] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="h-9 rounded-lg px-4 text-xs"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleSaveGroup}
                  className="h-9 rounded-lg px-4 text-xs"
                >
                  <Check size={14} />
                  Simpan Data
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isAddMemberDialogOpen}
        onOpenChange={setIsAddMemberDialogOpen}
      >
        <DialogContent className="max-w-[420px] gap-4">
          <DialogHeader>
            <DialogTitle>Tambah Anggota</DialogTitle>
            <DialogDescription>
              Pilih mahasiswa yang akan ditambahkan ke{" "}
              {editingGroup?.nama ?? "kelompok"}.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-[#334155]">
              MAHASISWA
            </label>
            <div className="relative">
              <select
                value={selectedStudent}
                onChange={(event) => setSelectedStudent(event.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3 pr-9 text-sm text-[#1E293B] outline-none focus:ring-2 focus:ring-[#4D77D7]/20"
              >
                <option value="" disabled>
                  Pilih mahasiswa
                </option>
                {availableStudents.map((student) => (
                  <option key={student.id} value={student.nama}>
                    {student.nama}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              />
            </div>
            {availableStudents.length === 0 && (
              <p className="text-xs text-[#94A3B8]">
                Tidak ada mahasiswa lain yang tersedia.
              </p>
            )}
          </div>

          <DialogFooter className="flex-row justify-end">
            <Button
              type="button"
              variant="outline"
              className="text-xs"
              onClick={() => setIsAddMemberDialogOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="primary"
              className="text-xs"
              disabled={
                !selectedStudent ||
                !editingGroup ||
                editingGroup.anggota.length >= editingGroup.kapasitas
              }
              onClick={handleAddMember}
            >
              <Plus size={14} />
              Tambahkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isScheduleDialogOpen}
        onOpenChange={setIsScheduleDialogOpen}
      >
        <DialogContent className="max-w-[440px] gap-4">
          <DialogHeader>
            <DialogTitle>Atur Jadwal Presentasi</DialogTitle>
            <DialogDescription>
              Tentukan tanggal, jam mulai, dan ruangan presentasi untuk{" "}
              {editingGroup?.nama ?? "kelompok ini"}. Durasi presentasi adalah
              60 menit.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveSchedule} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                TANGGAL PRESENTASI
              </label>
              <Input
                type="date"
                required
                value={scheduleDraft.tanggal}
                onChange={(event) =>
                  setScheduleDraft((current) => ({
                    ...current,
                    tanggal: event.target.value,
                  }))
                }
                className="h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                JAM MULAI
              </label>
              <Input
                type="time"
                required
                value={scheduleDraft.jamMulai}
                onChange={(event) =>
                  setScheduleDraft((current) => ({
                    ...current,
                    jamMulai: event.target.value,
                  }))
                }
                className="h-10"
              />
              <p className="text-[10px] text-[#94A3B8]">
                Jam selesai otomatis dihitung 60 menit setelah jam mulai.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                RUANGAN
              </label>
              <Input
                type="text"
                required
                value={scheduleDraft.ruangan}
                onChange={(event) =>
                  setScheduleDraft((current) => ({
                    ...current,
                    ruangan: event.target.value,
                  }))
                }
                placeholder="Contoh: Ruang TA 1"
                className="h-10"
              />
            </div>

            <DialogFooter className="flex-row justify-between">
              {editingGroup?.jadwal && (
                <Button
                  type="button"
                  variant="ghost"
                  className="mr-auto text-xs text-[#E11D48] hover:bg-[#FFF1F2] hover:text-[#BE123C]"
                  onClick={handleRemoveSchedule}
                >
                  Hapus Jadwal
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                className="text-xs"
                onClick={() => setIsScheduleDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" className="text-xs">
                <Check size={14} />
                Simpan Jadwal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isSettingsSuccessOpen}
        onOpenChange={setIsSettingsSuccessOpen}
      >
        <DialogContent className="max-w-[400px] gap-4 p-6">
          <div className="flex flex-col items-center gap-3 py-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D1FAE5]">
              <Check size={28} className="text-[#059669]" />
            </div>

            <DialogHeader className="items-center">
              <DialogTitle className="text-lg font-semibold">
                Pengaturan Berhasil Disimpan
              </DialogTitle>

              <DialogDescription className="text-center">
                Pengaturan pendaftaran tugas besar berhasil diperbarui.
              </DialogDescription>
            </DialogHeader>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => setIsSettingsSuccessOpen(false)}
            >
              Mengerti
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
