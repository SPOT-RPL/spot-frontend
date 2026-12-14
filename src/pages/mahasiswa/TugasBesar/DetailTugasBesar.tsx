import {Card, CardContent, CardFooter, CardHeader} from "@/components/card/Card.tsx";
import {
  Calendar,
  Check,
  CircleExclamationPoint,
  Clock,
  Dot,
  Filter,
  LoaderCircle,
  MapPin,
  Plus,
  Search, X
} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {useEffect, useState} from "react";
import {useParams} from "react-router";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination.tsx";
import {apiFetch} from "@/lib/apiFetch.ts";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
} from "@/components/ui/popover.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {useAuth} from "@/context/AuthContext.tsx";
import {format, isValid, parseISO} from "date-fns";
import {id} from "date-fns/locale";
export default function DetailTugasBesar() {
  // style status
  const statusStyle = {
    Pendaftaran: {
      label: "Pendaftaran",
      textStyle: "text-[#92400E]",
      bgStyle: "bg-[#FFFBEB]",
      dotStyle: "text-[#F59E0B]",
    },
    Penjadwalan: {
      label: "Penjadwalan",
      textStyle: "text-[#4D77D7]",
      bgStyle: "bg-[#DCECF8]",
      dotStyle: "text-[#4D77D7]",
    },
    Presentasi: {
      label: "Presentasi",
      textStyle: "text-[#4D77D7]",
      bgStyle: "bg-[#DCECF8]",
      dotStyle: "text-[#4D77D7]",
    },
    Selesai: {
      label: "Selesai",
      textStyle: "text-[#059669]",
      bgStyle: "bg-[#ECFDF5]",
      dotStyle: "text-[#28B676]",
    },
  };
  type TugasStatus = keyof typeof statusStyle;
  interface detailTubesResponse {
    id_tubes: number;
    id_kelas: number;
    jumlah_kel: number;
    maksimal_kel: number;
    pendaftaran_mulai: string;
    pendaftaran_akhir: string;
    status_tugas_besar: TugasStatus;
    status_pendaftaran:"Terbuka" | "Tertutup";
    kelas: {
      nama_kelas: string;
      matakuliah: {
        nama_mk: string;
      };
      dosen: {
        pengguna: {
          nama_lengkap: string;
        };
      };
    };
    kelompok: kelompokResponse[];
  }
  interface kelompokResponse {
    id_kelompok: number;
    statusKelompok: "Terbuka" | "Kurang" | "Penuh";
    anggotaKelompok: anggotaKelompokResponse[];
  }
  interface anggotaKelompokResponse {
    npm_mahasiswa: string;
    mahasiswa: {
      pengguna: {
        nama_lengkap: string;
        email?: string;
      };
    };
  }
  interface jadwalPresentasiResponse {
      tanggal: string;
      jam_mulai: string;
      jam_selesai: string;
      kelompok: {
        id_tubes: number;
        id_kelompok:number;
        tugasBesar: {
          status_tugas_besar: TugasStatus;
        };
      };
      ruangan:{
        nama_ruangan: string;
      }
  }
  function formatTanggalPresentasi(value: string): string {
    const tanggal = parseISO(value);

    if (!isValid(tanggal)) {
      return "Tanggal tidak tersedia";
    }

    return format(tanggal, "EEEE, d MMMM yyyy", { locale: id });
  }
  function hitungDurasiPresentas(mulai:string, selesai:string): number | null{
    const parseMenit=(waktu:string)=>{
      const [jam, menit]=waktu.split(":").map(Number);
      if (jam > 23 || menit > 59) return null;
      return jam * 60 + menit;
    }
    const menitMulai = parseMenit(mulai);
    const menitSelesai = parseMenit(selesai);
    if (menitMulai === null || menitSelesai === null) return null;
    const selisih = (menitSelesai - menitMulai + 24 * 60) % (24 * 60);
    return selisih > 0 ? selisih : null;
  }
  type statusKelompok = "Terbuka" | "Kurang" | "Penuh";
  type filterKelompok = statusKelompok | "Semua Status";

  //State dan hooks
  const { projectId } = useParams();
  const [detailTubes, setDetail] = useState<detailTubesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [joinGroup, setJoinGroup] = useState<number | null>(null);
  const [kelompok, setKelompok] = useState<kelompokResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupStatus, setSelectedGroupStatus] = useState<filterKelompok>("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [jadwalPresentasi, setJadwalPresentasi] = useState<jadwalPresentasiResponse[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<kelompokResponse | null>(null);
  const [notification, setNotification] = useState<string|null>(null);
  const jadwalKelompokTerpilih = selectedGroup ? jadwalPresentasi.find((item) => item.kelompok.id_kelompok === selectedGroup.id_kelompok) : undefined;
  const {user}=useAuth();
  //Fetch
  async function fetchDetailTubes(id: string): Promise<detailTubesResponse> {
    const res = await apiFetch(`/api/projects/${id}`);
    if (!res.ok) {
      throw new Error(`gagal memuat detail tugas besar ${res.status}`);
    }
    return res.json();
  }
  async function joinKelompok(groupId: number) {
    const res = await apiFetch(`/api/student/group/${groupId}`, {
      method: "PUT",
    });
    const body=await res.json().catch(()=>({}));

    if (!res.ok) {
      return {ok: false as const, message:body.message};
    }
    return {ok : true as const};
  }
  async function fetchJadwalPresentasiKelompok():Promise<jadwalPresentasiResponse[]> {
    const res=await apiFetch('/api/student/presentation-schedules');
    if (!res.ok) {
      throw new Error(`gagal memuat jadwal presentasimu ${res.status}`);
    }
    return res.json();
  }
  async function handleJoinGroup(groupId: number) {
    try {
      setJoinGroup(groupId);
      const result = await joinKelompok(groupId);
      if(!result.ok) {
        const message=result.message==="Registration is closed"?
            "pendaftaran kelompok sudah ditutup.":
            result.message==="Group is full"?
            "Kelompok ini sudah penuh.":"gagal bergabung ke kelompok";
        setNotification(message);
        return;
      }
      setNotification("Berhasil bergabung ke kelompok");
      const updatedDetail = await fetchDetailTubes(projectId!);
      setDetail(updatedDetail);
      const updateKelompok=await fetchKelompok(projectId!);
      setKelompok(updateKelompok)
    } catch {
      setNotification("Terjadi gangguan, silahkan coba lagi");
    } finally {
      setJoinGroup(null);
    }
  }
  async function fetchKelompok(projectId: string): Promise<kelompokResponse[]> {
    const res = await apiFetch(`/api/projects/${projectId}/groups`);

    if (!res.ok) {
      throw new Error(`Gagal memuat kelompok (${res.status})`);
    }

    return res.json();
  }
  useEffect(() => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }
    Promise.all([
      fetchDetailTubes(projectId),
      fetchKelompok(projectId),
      fetchJadwalPresentasiKelompok(),
    ])
        .then(([detail, groups, schedules]) => {
          setDetail(detail);
          setKelompok(groups);
          setJadwalPresentasi(schedules.filter((item)=>item.kelompok.id_tubes===Number(projectId)));
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
  }, [projectId]);
  // loading
  if (isLoading) {
    return (
      <main className="absolute inset-0 bg-white/50 z-50 flex items-center justify-center backdrop-blur-[1px]">
        <LoaderCircle className="animate-spin" />
      </main>
    );
  }
  if (!detailTubes) {
    return <main className="p-8">Detail tugas besar tidak ditemukan.</main>;
  }

  // Filter kelompok
  // search query
  // urutkan kelompok untuk membuat tampilan perpindahan sesuai database
  const kelompokTerurut = [...kelompok].sort(
      (a, b) => a.id_kelompok - b.id_kelompok
  );
  const query=searchQuery.trim().toLocaleLowerCase("id-ID");
  const getGroupStatus = (group: kelompokResponse): statusKelompok => {
    const jumlahAnggota = group.anggotaKelompok.length;

    if (jumlahAnggota === 0) return "Terbuka";
    if (jumlahAnggota >= detailTubes.maksimal_kel) return "Penuh";
    return "Kurang";
  };
  const filteredKelompok=kelompokTerurut.filter((item) => {
    const matchesName=query===""||item.anggotaKelompok.some((anggota)=>
    anggota.mahasiswa.pengguna.nama_lengkap.toLowerCase().includes(query));
    const matchesStatus=selectedGroupStatus==="Semua Status"||getGroupStatus(item)===selectedGroupStatus
    return matchesName && matchesStatus;
  })
  const countByStatus = (status: statusKelompok) =>
      kelompok.filter((group) => getGroupStatus(group) === status).length;
  const isSelectedStatus = (status: filterKelompok) =>
      selectedGroupStatus === status;
  //#endregion

  //Data detail dan pagination
  const { status_tugas_besar } = detailTubes;
  const statusConfig = statusStyle[status_tugas_besar];
  // pagination
  const pageSize = 6;
  const totalGroups = filteredKelompok.length;
  const totalPages = Math.max(1, Math.ceil(totalGroups / pageSize));
  const paginatedGroups = filteredKelompok.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const awal = totalGroups === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const akhir = Math.min(currentPage * pageSize, totalGroups);
  const initialNama=(nama:string)=>
      nama.trim().split(/\s+/).filter(Boolean).slice(0,2).map((kata)=>kata[0]).join("").toUpperCase();
  const pendaftaranBerakhir = Date.now() > new Date(detailTubes.pendaftaran_akhir).getTime();
  const pendaftaranBelumMulai = Date.now() < new Date(detailTubes.pendaftaran_mulai).getTime();
  const isRegistrationOpen =
    detailTubes.status_tugas_besar === "Pendaftaran" &&
    detailTubes.status_pendaftaran === "Terbuka" &&
    !pendaftaranBerakhir &&
    !pendaftaranBelumMulai;
  // Tampilan detail tugas besar
  return (
      <Dialog open={selectedGroup !== null} onOpenChange={(open) => {if (!open) setSelectedGroup(null);}}>
        <main className="p-8 flex flex-col min-h-screen gap-8 relative">
          {/*notifikasi join kelompok*/}
          {notification && (
              <div role="alert" className="fixed right-4 top-4 z-[60] flex items-center gap-2 mb-4 rounded-lg bg-[#FFF9EB] border-[#F5E5B8] p-3 shadow-[0_2px_5px_-5px_rgba(120, 100, 50, 0.08)]">
                <span className="bg-[#FFF0C2] p-1 flex items-center justify-center"><CircleExclamationPoint className="w-5 h-5 text-[#E5A72E]"/></span>
                <div className="border-l border-[#EAC36A] h-5"></div>
                <span className="font-semibold text-md text-[#292929]">{notification}</span>
                <button type="button" onClick={() => setNotification(null)} className="ml-3">
                  <X className="w-5 h-5 text-[#858585]"/>
                </button>
              </div>
          )}
          {/*ringkasan info tubes*/}
          <div className="grid grid-cols-5 border-1 border-[#E5E7EB] rounded-xl  w-full">
            <div className="flex flex-col gap-1 p-4 border-r border-[#E5E7EB]">
              <span className="text-sm font-medium tracking-wider text-[#64748B]">
                Mata Kuliah
              </span>
              <span className="text-md font-semibold text-[#1E293B]">
                {detailTubes.kelas.matakuliah.nama_mk} ({detailTubes.kelas.nama_kelas})
              </span>
            </div>
            {/*dosen*/}
            <div className="flex flex-col gap-1 p-4 border-r border-[#E5E7EB]">
              <span className="text-sm font-medium tracking-wider text-[#64748B]">
                Dosen
              </span>
              <span className="text-md font-semibold text-[#1E293B]">
                {detailTubes.kelas.dosen.pengguna.nama_lengkap}
              </span>
            </div>
            {/*waktu*/}
            <div className="flex flex-col gap-1 p-4 border-r border-[#E5E7EB]">
              <span className="text-sm tracking-wider uppercase font-medium tracking-wider text-[#64748B]">
                Waktu
              </span>
              <span className="text-md font-semibold text-[#1E293B]">
                {jadwalPresentasi.length===0? "Belum terjadwal":jadwalPresentasi.map((item)=>`${item.tanggal.slice(0,10)}, ${item.jam_mulai}-${item.jam_selesai}`).join(", ")}
              </span>
            </div>
            {/*kelas*/}
            <div className="flex flex-col gap-1 p-4 border-r border-[#E5E7EB]">
              <span className="text-sm font-medium tracking-wider text-[#64748B]">
                Status pendaftaran
              </span>
              <span className="text-md font-semibold text-[#1E293B]">
                {detailTubes.status_pendaftaran}
              </span>
            </div>
            {/*status*/}
            <div className="flex flex-col gap-1 p-4">
              <span className="text-sm font-medium tracking-wider text-[#64748B]">
                Status
              </span>
              <span
                className={`w-fit flex items-center gap-2 text-md font-semibold text-[#1E293B] px-2.5 py-0.5 rounded-2xl ${statusConfig.textStyle} ${statusConfig.bgStyle} ${statusConfig.dotStyle}`}
              >
                <Dot className="w-7 h-7" />
                {statusConfig.label}
              </span>
            </div>
          </div>
          {/*separator*/}
          <div className="w-full h-[1.65px] border-2 border-[#F1F5F9] rounded-lg"></div>
          {/*data kelompok*/}
          <section className="flex min-h-0 flex-col flex-1">
            {/*search & filter*/}
            <Card variant={"none"}>
              <CardHeader className="text-base flex justify-between items-center">
                <div className="relative flex items-center gap-3">
                  <Search className="w-4 h-4 absolute left-1.5 " />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(event)=>{
                      setSearchQuery(event.target.value);
                      setCurrentPage(1)
                    }}
                    placeholder="cari nama mahasiswa"
                    className="pl-8 w-80 text-[#94A3B8] bg-white/75 border border-[#E2E8F0]"
                  />
                </div>
                <div className="ml-3">
                  <Popover>
                    <PopoverTrigger
                        render={
                          <Button variant="secondary">
                        <span className="flex items-center text-[#1e1e1e] gap-2 font-bold">
                          <Filter size={15} />
                          Filter
                        </span>
                          </Button>
                        }
                    />

                    <PopoverContent align="end">
                      <PopoverHeader className="flex flex-row justify-between items-center">
                        <div>
                          <PopoverTitle>Filter Status</PopoverTitle>
                          <PopoverDescription>
                            Pilih status kelompok
                          </PopoverDescription>
                        </div>

                        <Button
                            variant="ghost"
                            className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                            onClick={() => {
                              setSelectedGroupStatus("Semua Status");
                              setCurrentPage(1);
                            }}
                        >
                          RESET
                        </Button>
                      </PopoverHeader>

                      <div className="w-full bg-gray-200 h-px rounded-sm my-1"></div>
                      <div className="flex w-full gap-0.5 flex-col">
                        <Button
                            variant="ghost"
                            className={`w-full flex justify-between px-2.5 py-2 ${
                              isSelectedStatus("Semua Status")
                                ? "bg-[#EFF6FF] text-[#2563EB]"
                                : "bg-gray-200/20 hover:bg-gray-300/30"
                            }`}
                            onClick={() => {
                              setSelectedGroupStatus("Semua Status");
                              setCurrentPage(1);
                            }}
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-400" />
                            <span className="font-semibold text-xs">Semua Status</span>
                            {isSelectedStatus("Semua Status") && (
                              <Check size={16} className="text-[#2563EB]" />
                            )}
                          </span>
                          <span className="pr-1 text-gray-400">{kelompok.length}</span>
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full flex justify-between px-2.5 py-2 ${
                                isSelectedStatus("Terbuka")
                                    ? "bg-[#EFF6FF] text-[#2563EB]"
                                    : "bg-gray-200/20 hover:bg-gray-300/30"
                            }`}
                            onClick={() => {
                              setSelectedGroupStatus("Terbuka");
                              setCurrentPage(1);
                            }}
                        >
                          <div className="flex flex-row items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                            <div className="font-semibold text-xs text-gray-700">
                              Terbuka
                            </div>
                            <div>
                              {isSelectedStatus("Terbuka") && <Check size={16} className="text-[#2563EB]" />}
                            </div>
                          </div>
                          <div className="pr-1 text-gray-400">
                            {countByStatus("Terbuka")}
                          </div>
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full flex justify-between px-2.5 py-2 ${
                                isSelectedStatus("Kurang")
                                    ? "bg-[#EFF6FF] text-[#2563EB]"
                                    : "bg-gray-200/20 hover:bg-gray-300/30"
                            }`}
                            onClick={() => {
                              setSelectedGroupStatus("Kurang");
                              setCurrentPage(1);
                            }}
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-400" />
                            <span className="font-semibold text-xs text-gray-700">Kurang</span>
                            {isSelectedStatus("Kurang") && (
                              <Check size={16} className="text-[#2563EB]" />
                            )}
                          </span>
                          <span className="pr-1 text-gray-400">{countByStatus("Kurang")}</span>
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full flex justify-between px-2.5 py-2 ${
                                isSelectedStatus("Penuh")
                                    ? "bg-[#EFF6FF] text-[#2563EB]"
                                    : "bg-gray-200/20 hover:bg-gray-300/30"
                            }`}
                            onClick={() => {
                              setSelectedGroupStatus("Penuh");
                              setCurrentPage(1);
                            }}
                        >
                          <div className="flex flex-row items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                            <div className="font-semibold text-xs text-gray-700">
                              Penuh
                            </div>
                            <div>
                              {isSelectedStatus("Penuh") && <Check size={16} className="text-[#2563EB]" />}
                            </div>
                          </div>
                          <div className="pr-1 text-gray-400">{countByStatus("Penuh")}</div>
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                {paginatedGroups.map((data) => {
                  const anggotaDiKelompok = data.anggotaKelompok.some((anggota) =>
                    anggota.mahasiswa.pengguna.email && user?.email
                      ? anggota.mahasiswa.pengguna.email === user.email
                      : anggota.mahasiswa.pengguna.nama_lengkap === user?.fullName
                  );
                  const nomorKelompok=kelompokTerurut.findIndex((item)=>item.id_kelompok===data.id_kelompok)+1;
                  const emptySlot = Math.max(
                    0,
                    detailTubes.maksimal_kel - data.anggotaKelompok.length,
                  );
                  const sisaSlot =
                    data.anggotaKelompok.length === detailTubes.maksimal_kel ? "status kuota penuh" : `tersisa ${detailTubes.maksimal_kel - data.anggotaKelompok.length} slot anggota`;
                  const statusKelompok = getGroupStatus(data);
                  const statusLabel = statusKelompok === "Penuh" ? "Lengkap" : statusKelompok;
                  const statusClass = statusKelompok === "Terbuka" ? "text-[#4D77D7] bg-[#DCECF8]"
                      : statusKelompok === "Kurang" ? "text-[#92400E] bg-[#FFFBEB]" : "text-[#059669] bg-[#ECFDF5]";
                  return (
                    <Card
                      key={data.id_kelompok}
                      variant={"outline"}
                      className="p-6 max-w-[365px]"
                    >
                      <CardHeader className=" shrink-0 pb-2 flex justify-between items-center">
                        <span className="font-semibold text-md text-lg flex items-center gap-2">
                          Kelompok {nomorKelompok}
                          {anggotaDiKelompok && (!isRegistrationOpen || jadwalPresentasi.length > 0) && (
                              <button type="button" className="text-left text-sm font-semibold bg-[#EFF6FF] p-2 rounded-xl" onClick={() => setSelectedGroup(data)}><Calendar className="w-5 h-5 text-[#4D77D7]"/></button>
                          )}
                        </span>
                        <span
                          className={`font-medium px-2 py-1 rounded-2xl text-xs ${statusClass}`}
                        >
                          {data.anggotaKelompok.length}/{detailTubes.maksimal_kel}{" "}
                          Anggota
                        </span>
                      </CardHeader>
                      <CardContent variant={"none"} className="flex-1 justify-start flex flex-col gap-2 w-full">
                        {data.anggotaKelompok.map((anggota, index) => {
                            const nama=anggota.mahasiswa.pengguna.nama_lengkap
                            return(
                              <div key={index} className="shrink-0 bg-[#F9FAFB] border border-[#F3F4F6] rounded-lg px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-sm font-semibold text-[#2563EB]">
                                    {initialNama(nama)}
                                  </div>
                                  <span className="text-sm font-semibold capitalize">
                                    {nama}
                                  </span>
                                </div>
                              </div>
                            )
                        })}
                        {Array.from({ length: emptySlot }, (_, slotIndex) => {
                          const isJoiningGroup = joinGroup === data.id_kelompok;

                          return (
                            <button
                              key={`${data.id_kelompok}-slot-${slotIndex}`}
                              type="button"
                              disabled={joinGroup !== null || !isRegistrationOpen}
                              className="flex items-center gap-2 text-[#9CA3AF] font-medium justify-center text-sm border-2 border-dashed border-[#D1D5DB] p-2 disabled:cursor-not-allowed disabled:opacity-60"
                              onClick={() => handleJoinGroup(data.id_kelompok)}
                            >
                              {isJoiningGroup ? (
                                <>
                                  <LoaderCircle className="w-5 h-5 animate-spin" />
                                  Loading...
                                </>
                              ) : !isRegistrationOpen ? (
                                <span>Slot Kosong</span>
                              ) : (
                                <>
                                  <Plus className="w-5 h-5" />
                                  Masuk Kelompok
                                </>
                              )}
                            </button>
                          );
                        })}
                      </CardContent>
                      <CardFooter className="mt-auto shrink-0 flex justify-between items-center w-full border-t border-[#F3F4F6]">
                        <span className="text-[#9CA3AF] text-sm">{sisaSlot}</span>
                        <span
                          className={`font-semibold text-sm bg-transparent ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </CardFooter>
                    </Card>
                  );
                })}
              </CardContent>
              <div className="flex items-center justify-between w-full mt-auto shrink-0 pt-4">
                <span className="text-sm">
                  Menampilkan <span className="font-semibold">{awal}</span>–
                  <span className="font-semibold">{akhir}</span> dari{" "}
                  <span className="font-semibold">{totalGroups}</span> kelompok
                </span>
                <Pagination className="w-fit mx-0">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage((p) => Math.max(1, p - 1));
                        }}
                        className={
                          currentPage === 1
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={page === currentPage}
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(page);
                            }}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage((p) => Math.min(totalPages, p + 1));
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
              </div>
            </Card>
          </section>
        </main>
        <DialogContent>
          <DialogHeader className="flex flex-column">
            <DialogTitle className="leading-tight">
              Jadwal Presentasi Kelompok
            </DialogTitle>
            <DialogDescription className="leading-5">
              Lihat detail jadwal presentasimu di sini
            </DialogDescription>
          </DialogHeader>
          {jadwalKelompokTerpilih ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-semibold"><span className="bg-[#EFF6FF] rounded-lg p-1"><Calendar className="w-5 h-5 text-[#2563EB] "/></span> Status Jadwal Presentasi </span>
                  <span className="text-[#94A3B8]">Durasi : {hitungDurasiPresentas(jadwalKelompokTerpilih.jam_mulai, jadwalKelompokTerpilih.jam_selesai)} menit</span>
                </div>
                  <div className="flex flex-col gap-2 bg-[#F8FAFC]/80 border-[#E2E8F0] px-4 py-3 rounded-xl">
                    <span className="flex items-center w-fit rounded-2xl px-2 py-1 bg-[#D1FAE5] border border-[#A7F3D0] text-[#065F46] font-semibold text-xs"><Dot className="text-[#059669]"/>Sudah Terjadwal</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-5 h-5 text-[#059669]"/>
                      <p className="font-semibold">{formatTanggalPresentasi(jadwalKelompokTerpilih.tanggal)} | <span className="text-[#047857] font-semibold">{jadwalKelompokTerpilih.jam_mulai} - {jadwalKelompokTerpilih.jam_selesai}</span></p>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-5 h-5 text-[#64748B]"/>
                      <p className="text-[#475569]">{jadwalKelompokTerpilih.ruangan.nama_ruangan}</p>
                    </span>
                  </div>
              </>
          ):(
              <p>Belum Terjadwal</p>
            )}
        </DialogContent>
      </Dialog>
  );
}
