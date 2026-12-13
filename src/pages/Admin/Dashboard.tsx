import {
  ArrowRight,
  CalendarCheck,
  CalendarSync,
  CircleUserIcon,
  PlusIcon,
  UserRoundPen,
  type LucideIcon, ActivityIcon, BookOpenText, UsersRound,
  LogOut, LogIn,
} from "lucide-react";
import { useEffect, useState } from "react";
import Card from "@/components/card/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchStatistics } from "@/services/Admin/statisticService";
import type { StatisticResponse } from "@/types/Admin/statistics";
import { CARD_ITEMS } from "@/config/Admin/statisticConfig";
import {apiFetch} from "@/lib/apiFetch.ts";
import {useAuth} from "@/context/AuthContext.tsx";

type StatusTugasBesar =
  | "Pendaftaran"
  | "Penjadwalan"
  | "Presentasi"
  | "Selesai";
type StatusPendaftaran = "Terbuka" | "Tertutup";
type StatusPresentasi = "Terjadwal" | "Pendaftaran" | "Selesai" | "Batal";

interface Activity {
  icon: LucideIcon;
  colorIcon: string;
  colorBox: string;
  title: string;
  description: string;
  datetime: string;
}

interface Presentasi {
  mataKuliah: string;
  dosen: string;
  date: string;
  time: string;
  status: StatusPresentasi;
}

// TODO: implement log activity sama backend (perlu di benerin dulu)
const aktivitasData: Activity[] = [
  {
    icon: UserRoundPen,
    colorIcon: "text-green-800",
    colorBox: "bg-green-200",
    title: "Admin mengubah data dosen",
    description: "Aldo Bagaskara (Email: Aldo@unpar.ac.id)",
    datetime: "13 Oktober 2026 - 13.00 WIB",
  },
  {
    icon: CalendarCheck,
    colorIcon: "text-blue-800",
    colorBox: "bg-blue-200",
    title: "Menambahkan jadwal presentasi",
    description: "Mata Kuliah: Rekayasa Perangkat Lunak",
    datetime: "13 Oktober 2026 - 13.00 WIB",
  },
  {
    icon: CalendarSync,
    colorIcon: "text-yellow-800",
    colorBox: "bg-yellow-200",
    title: "Mengubah urutan presentasi",
    description: "Mata Kuliah: Teknik Presentasi",
    datetime: "13 Oktober 2026 - 13.00 WIB",
  },
  {
    icon: CircleUserIcon,
    colorIcon: "text-red-800",
    colorBox: "bg-red-200",
    title: "Menghapus data dosen",
    description: "Husnul Hakim (Email: husnul.hakim@unpar.ac.id)",
    datetime: "13 Oktober 2026 - 13.00 WIB",
  },
];

const jadwalPresentasiData: Presentasi[] = [
  {
    mataKuliah: "Rekayasa Perangkat Lunak (Kelas A)",
    dosen: "Vania Natali, S.Kom., M.T.",
    date: "Kamis, 24 Oktober 2026",
    time: "09:00 - 10.30",
    status: "Pendaftaran",
  },
  {
    mataKuliah: "Rekayasa Perangkat Lunak (Kelas A)",
    dosen: "Vania Natali, S.Kom., M.T.",
    date: "Kamis, 24 Oktober 2026",
    time: "09:00 - 10.30",
    status: "Terjadwal",
  },
  {
    mataKuliah: "Rekayasa Perangkat Lunak (Kelas A)",
    dosen: "Vania Natali, S.Kom., M.T.",
    date: "Kamis, 24 Oktober 2026",
    time: "09:00 - 10.30",
    status: "Selesai",
  },
  {
    mataKuliah: "Rekayasa Perangkat Lunak (Kelas A)",
    dosen: "Vania Natali, S.Kom., M.T.",
    date: "Kamis, 24 Oktober 2026",
    time: "09:00 - 10.30",
    status: "Batal",
  },
];
const statusBadgeMapping = {
  Pendaftaran: { badge: "yellow" },
  Penjadwalan: { badge: "blue" },
  Presentasi: { badge: "blue" },
  Selesai: { badge: "green" },
} satisfies Record<StatusTugasBesar, { badge: BadgeVariant }>;
interface jadwalPresentasiResponse {
  tanggal:string,
  jam_mulai:string,
  jam_selesai:string,
  kelompok:{
    tugasBesar:{
      status_pendaftaran: StatusPendaftaran,
      status_tugas_besar: StatusTugasBesar,
      kelas:{
        nama_kelas:string,
        matakuliah:{
          nama_mk:string,
        }
        dosen:{
          pengguna:{
            nama_lengkap:string,
          }
        }
      }
    }
  }
}
async function fetchPresentation(): Promise<jadwalPresentasiResponse[]> {
  const response=await apiFetch("/api/admin/presentation-schedule")
  if(!response.ok){
    throw new Error(response.statusText);
  }
  return response.json();
}
interface latestActivityResponse{
  jenis_aktivitas: string;
  waktu:string;
  detail:string;
  pengguna:{
    nama_lengkap:string;
  }|null;
}
async function fetchActivity(): Promise<latestActivityResponse[]>{
  const response=await apiFetch("/api/admin/latest-activity");
  if(!response.ok){
    throw new Error(response.statusText);
  }
  return response.json();
}
export default function Admin() {
  const [statistic, setStatistic] = useState<StatisticResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState("");
  const [activities, setActivities] = useState<latestActivityResponse[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [presentationSchedule, setPresentationSchedule] = useState<jadwalPresentasiResponse[]>([]);
  useEffect(()=>{
    fetchActivity().then(setActivities).catch((error)=>console.log("gagal memuat aktivitas", error))
        .finally(()=>setActivityLoading(false))
  },[]);
  useEffect(()=>{
    fetchPresentation().then(setPresentationSchedule).catch((error)=>console.log("gagal memuat jadwal presentasi",error))
        .finally(()=>setPresentationSchedule([]))
  },[])
  useEffect(() => {
    const loadStatistic = async () => {
      try {
        const data = await fetchStatistics();
        setStatistic(data);
      } catch (err: any) {
        setError(err instanceof Error ? err.message : "Gagal memuat data");
      } finally {
        setIsLoading(false);
      }
    };

    loadStatistic();
  }, []);

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  // const statusBadgeMapping = {
  //   Terjadwal: {
  //     badge: "blue",
  //     dotColor: "bg-blue-800",
  //   },
  //   Pendaftaran: {
  //     badge: "yellow",
  //     dotColor: "bg-yellow-800",
  //   },
  //   Selesai: {
  //     badge: "green",
  //     dotColor: "bg-green-800",
  //   },
  //   Batal: {
  //     badge: "red",
  //     dotColor: "bg-red-800",
  //   },
  // } satisfies Record<
  //   StatusPresentasi,
  //   { badge: BadgeVariant; dotColor: string }
  // >;
  function getActivityFormat(type:string, name?:string, email?:string, originalDetail?: string){
    const studentName=name?.trim() || "Mahasiswa";
    const accountEmail=email?.trim() || "Email akun";
    if(type==="Logged In"){
      return{
        title:`${studentName} logged in`,
        detail: `${accountEmail} logged in`,
        Icon:LogIn,
        iconColor: "text-emerald-700",
        iconBg: "bg-emerald-100",
      }
    }
    if(type==="Logged Out"){
      return{
        title:`${studentName} logged out`,
        detail: `${accountEmail} logged out`,
        Icon:LogOut,
        iconColor: "text-red-600",
        iconBg: "bg-red-100",
      }
    }
    if(type==="Join Group"){
      return{
        title:`${studentName} Bergabung ke kelompok`,
        detail: `Anda berhasil bergabung ke kelompok`,
        Icon:UsersRound,
        iconColor: "text-[#4D77D7]",
        iconBg: "bg-[#3B82F6]/20",
      }
    }
    if(type==="Updated profile"){
      return{
        title:`${studentName} mengambil mata kuliah`,
        detail: `Anda berhasil mengambil mata kuliah`,
        Icon:BookOpenText,
        iconColor: "text-[#5C9371]",
        iconBg: "bg-[#5C9371]/30",
      }
    }
    return {
      title: type,
      Icon: ActivityIcon,
      detail: originalDetail || "",
      iconColor: "text-blue-700",
      iconBg: "bg-blue-100",
    };
  }
  const {user} = useAuth();
  function formatTanggalAktivitas(waktu: string): string {
    const tanggal = new Date(waktu);

    const tanggalIndonesia = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }).format(tanggal);

    const jamIndonesia = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(tanggal);

    return `${tanggalIndonesia} - ${jamIndonesia} WIB`;
  }
  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="font-semibold text-sm text-gray-400">
            Pantau sistem dan masukkan data jadwal
          </p>
        </div>
        <Button variant="third">
          <PlusIcon size={4} /> Tambah Akun
        </Button>
      </header>

      <section className="w-full flex-1 min-h-0 overflow-hidden grid grid-cols-4 gap-6">
        {CARD_ITEMS.map((card) => {
          const IconComponent = card.icon;
          const value = statistic ? statistic[card.key] : 0;
          return (
            <Card key={card.key}>
              <Card.Content className="p-3">
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#545454] ">
                    {card.title}
                  </span>
                  <div className="w-8 h-8 flex justify-center items-center bg-[#E2E8F0] rounded-lg">
                    <IconComponent size={20} />
                  </div>
                </div>
                <div className="text-5xl font-extrabold text-[#1E1E1E]">
                  {isLoading ? (
                    <span className="inline-block w-16 h-12 bg-gray-200 animate-pulse rounded" />
                  ) : (
                    value
                  )}
                </div>
                <div className="text-xs font-medium text-[#757575]">
                  {card.unit}
                </div>
              </Card.Content>
              <Card.Footer to={card.path}></Card.Footer>
            </Card>
          );
        })}
      </section>

      <section className="w-full flex flex-col gap-8 min-h-screen">
        <div className="w-full grid grid-cols-2 gap-6">
          <Card padding="md" className="h-full">
            <Card.Header
              title="Aktivitas Terakhir"
              action={
                <ArrowRight className="w-4-h-4 text-gray-500 hover:text-gray-900 transition-colors" />
              }
              actionTo="aktivitas"
            />
            <Card.Content className="flex flex-col gap-3">
              {activities.map((item, idx) => {
                const {title, Icon, detail, iconColor, iconBg}=getActivityFormat(item.jenis_aktivitas, user?.fullName, user?.email,
                    item.detail);
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex items-center gap-5 hover:border-gray-300 transition-colors shadow-2xs"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                    >
                      <Icon
                        className={`w-5 h-5 ${iconColor}`}
                      />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-bold text-base text-gray-900 truncate">
                        {title}
                      </span>
                      <div className="text-sm text-gray-600 truncate mt-0.5">
                        <div className="flex items-center gap-2">
                          {detail}
                        </div>
                      </div>
                      <div className="text-[10px] font-semibold text-indigo-300 mt-2">
                        {formatTanggalAktivitas(item.waktu)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card.Content>
          </Card>
          <Card padding="md" className="h-full">
            <Card.Header
              title="Jadwal Presentasi"
              action={
                <ArrowRight className="w-4-h-4 text-gray-500 hover:text-gray-900 transition-colors" />
              }
              actionTo="jadwal-presentasi"
            />
            <Card.Content>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mata Kuliah</TableHead>
                    <TableHead>Dosen Pengampu</TableHead>
                    <TableHead>Jadwal</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {presentationSchedule.map((jadwal, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{jadwal.kelompok.tugasBesar.kelas.matakuliah.nama_mk}</TableCell>
                      <TableCell>{jadwal.kelompok.tugasBesar.kelas.dosen.pengguna.nama_lengkap}</TableCell>
                      <TableCell>
                        <div>{jadwal.jam_mulai}</div>
                        <div>{jadwal.jam_selesai}</div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            statusBadgeMapping[jadwal.kelompok.tugasBesar.status_tugas_besar].badge}
                        >
                          {jadwal.kelompok.tugasBesar.status_tugas_besar}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card.Content>
          </Card>
        </div>
      </section>
    </div>
  );
}
