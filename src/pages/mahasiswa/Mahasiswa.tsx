import type {CardConfig} from "@/types/CardStat.types.ts";
import {createContext, useContext, useEffect, useMemo, useState} from "react";
import {getCard} from "@/config/cardStat.config.ts";
import {useAuth} from "@/context/AuthContext.tsx";
import {Card, CardContent, CardHeader} from "@/components/card/Card.tsx";
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from "@/components/ui/popover";
import {Calendar, CalendarDayButton} from "@/components/ui/calendar.tsx";
import {addMonths, subMonths, format, parseISO, formatDistanceToNow, isValid} from "date-fns";
import {
    ChevronLeft,
    ChevronRight,
    LogIn,
    LogOut,
    Activity as ActivityIcon,
    UsersRound, BookOpenText
} from "lucide-react";
import {apiFetch} from "@/lib/apiFetch.ts";
import {id} from "date-fns/locale";
import type {DayButton} from "react-day-picker";
const statusStyle={
    Pendaftaran:{
        label: "Pendaftaran",
        textStyle:"text-[#92400E]",
        bgStyle:"bg-[#FFFBEB]",
        dotStyle:"bg-[#F59E0B]",
    },
    Penjadwalan: {
        label: "Penjadwalan",
        textStyle: "text-[#4D77D7]",
        bgStyle: "bg-[#DCECF8]",
        dotStyle: "bg-[#4D77D7]",
    },
    Presentasi: {
        label: "Presentasi",
        textStyle: "text-[#4D77D7]",
        bgStyle: "bg-[#DCECF8]",
        dotStyle: "bg-[#4D77D7]",
    },
    Selesai:{
        label: "Selesai",
        textStyle:"text-[#059669]",
        bgStyle:"bg-[#ECFDF5]",
        dotStyle:"bg-[#28B676]",
    }
}
const eventStyle = {
    Pendaftaran: statusStyle.Pendaftaran,
    Presentasi: statusStyle.Presentasi,
} as const;
type TugasStatus = keyof typeof statusStyle
interface jadwalPresentasiResponse{
    tanggal:string,
    jam_mulai:string,
    jam_selesai:string,
    kelompok:{
        tugasBesar:{
            pendaftaran_akhir:string,
            status_tugas_besar:TugasStatus,
            status_pendaftaran:"Terbuka"|"Tertutup",
            kelas:{
                nama_kelas: string;
                matakuliah: {
                    nama_mk: string;
                };
                dosen:{
                    pengguna:{
                        nama_lengkap:string,
                    }
                }
            },
        }
    },
    ruangan:{
        nama_ruangan:string,
    }
}
interface jadwalPresentasiItem{
    tanggal:string,
    jam_mulai:string,
    jam_selesai:string,
    status:TugasStatus,
    pendaftaranAkhir:string,
    namaMk:string,
    dosen:string,
    ruangan:string,
}
interface mataKuliahDiambil{
    kelas:{
        id_kelas:number;
        nama_kelas:string;
    }
}
interface tugasBesarMatkul{
    id_tubes:number;
}
interface kelompokTubesResponse{
    anggotaKelompok:{
        mahasiswa:{
            pengguna:{
                email:string,
            }
        }
    }[]
}
async function fetchMataKuliah():Promise<mataKuliahDiambil[]>{
    const res=await apiFetch("/api/student/courses");
    if(!res.ok){
        throw new Error("gagal mengambil jumlah mata kuliah");
    }
    const data:mataKuliahDiambil[]=await res.json();
    return data;
}
async function fetchTugasBesar():Promise<tugasBesarMatkul[]>{
    const res=await apiFetch("/api/student/projects");
    if(!res.ok){
        throw new Error("gagal mengambil jumlah tugas besar");
    }
    const data:tugasBesarMatkul[]=await res.json();
    return data;
}

async function fetchJadwalKelompok():Promise<jadwalPresentasiItem[]> {
    const res=await apiFetch("/api/student/presentation-schedules")
    if(!res.ok){
        throw new Error(`gagal memuat jadwal presentasi ${res.status}`);
    }
    const data:jadwalPresentasiResponse[]=await res.json()
    return data.map((item)=>({
        tanggal:item.tanggal,
        jam_mulai:item.jam_mulai,
        jam_selesai:item.jam_selesai,
        pendaftaranAkhir:item.kelompok.tugasBesar.pendaftaran_akhir,
        status:item.kelompok.tugasBesar.status_tugas_besar,
        namaMk:item.kelompok.tugasBesar.kelas.matakuliah.nama_mk,
        dosen:item.kelompok.tugasBesar.kelas.dosen.pengguna.nama_lengkap,
        ruangan:item.ruangan.nama_ruangan,
    }))
}
interface jadwalPerHari{
    tanggal:string,
    status:TugasStatus,
    namaMk:string,
    jenis: "Presentasi" | "Pendaftaran",
    jam_mulai?: string | null,
    jam_selesai?: string | null,
    ruangan?: string,
}
interface CalendarPopoverContextValue {
    eventsByDate: Record<string, jadwalPerHari[]>;
    openPopoverDate: string | null;
    onPopoverOpenChange: (dayKey: string, date: Date, open: boolean) => void;
}
const CalendarPopoverContext = createContext<CalendarPopoverContextValue | null>(null);

function CalendarPopoverDayButton(props: React.ComponentProps<typeof DayButton>) {
    const context = useContext(CalendarPopoverContext);

    if (!context) {
        throw new Error("CalendarPopoverDayButton harus berada di dalam CalendarPopoverContext");
    }

    const dayKey = format(props.day.date, "yyyy-MM-dd");
    const dayEvents = context.eventsByDate[dayKey] ?? [];
    const isOpen = context.openPopoverDate === dayKey;

    return (
        <Popover
            open={isOpen}
            onOpenChange={(open) =>
                context.onPopoverOpenChange(dayKey, props.day.date, open)
            }
        >
            <PopoverTrigger
                render={
                    <CalendarDayButton
                        locale={id}
                        {...props}
                        children={
                            <>
                                <span>{props.children}</span>
                                {dayEvents.length > 0 && (
                                    <>
                                        <span className="flex items-center gap-1">
                                            {dayEvents.slice(0, 3).map((event, index) => (
                                                <span
                                                    key={`${event.status}-${event.namaMk}-${index}`}
                                                    title={eventStyle[event.jenis].label}
                                                    className={`size-2 rounded-full ${eventStyle[event.jenis].dotStyle}`}
                                                />
                                            ))}
                                        </span>
                                        <span
                                            className={`h-1 w-3/4 rounded-full ${
                                                eventStyle[dayEvents[0].jenis].dotStyle
                                            }`}
                                        />
                                    </>
                                )}
                            </>
                        }
                    />
                }
            />
            <PopoverContent
                align="start"
                side="right"
                className="w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
            >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-semibold">
                        {format(props.day.date, "EEEE, d MMM", {locale: id})}
                    </h3>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                        {dayEvents.length} Acara
                    </span>
                </div>
                {dayEvents.length === 0 ? (
                    <p className="py-4 text-sm text-slate-500">
                        Tidak ada jadwal pada tanggal ini.
                    </p>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {dayEvents.map((jadwal) => {
                            const eventBadge = eventStyle[jadwal.jenis];
                            return (
                                <article
                                    key={`${jadwal.namaMk}-${jadwal.jam_mulai}`}
                                    className="flex flex-col gap-1 py-3"
                                >
                                    <h4 className="font-semibold text-slate-800">
                                        {jadwal.namaMk}
                                    </h4>
                                    <p className="text-sm text-slate-500">
                                        {jadwal.jenis === "Pendaftaran"
                                            ? "Batas akhir pendaftaran"
                                            : jadwal.jam_mulai
                                                ? `${jadwal.jam_mulai}${
                                                    jadwal.jam_selesai
                                                        ? ` - ${jadwal.jam_selesai}`
                                                        : ""
                                                } WIB`
                                                : "Jam belum tersedia"}
                                    </p>
                                    <span
                                        className={`w-fit rounded-full px-2 py-0.5 text-xs ${eventBadge.bgStyle} ${eventBadge.textStyle}`}
                                    >
                                        {eventBadge.label}
                                    </span>
                                </article>
                            );
                        })}
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}

const calendarComponents = {DayButton: CalendarPopoverDayButton};

interface projectPendaftaranResponse {
    pendaftaran_akhir: string;
    kelas: {
        matakuliah: {
            nama_mk: string;
        };
    };
}
interface aktivitasMahasiswa{
    id_aktivitas:number,
    jenis_aktivitas:string,
    detail:string,
    waktu:string,
}
async function fetchAktivitasMahasiswa():Promise<aktivitasMahasiswa[]> {
    const res=await  apiFetch("/api/student/activities")
    if(!res.ok){
        throw new Error(`gagal memuat aktivitas ${res.status}`);
    }
    const dataAktivitas:aktivitasMahasiswa[]=await res.json();
    return dataAktivitas;
}
async function fetchPendaftaranEvents(): Promise<jadwalPerHari[]> {
    const res = await apiFetch("/api/student/projects");
    if (!res.ok) {
        throw new Error("gagal memuat tanggal pendaftaran " + res.status);
    }

    const projects: projectPendaftaranResponse[] = await res.json();
    return projects.map((project) => ({
        tanggal: project.pendaftaran_akhir.slice(0, 10),
        status: "Pendaftaran" as const,
        namaMk: project.kelas.matakuliah.nama_mk,
        jenis: "Pendaftaran" as const,
    }));
}
function formatWaktuAktivitas(waktu: string): string {
    const tanggalAktivitas = parseISO(waktu);

    if (!isValid(tanggalAktivitas)) {
        return "Waktu tidak tersedia";
    }

    return formatDistanceToNow(tanggalAktivitas, {
        addSuffix: true,
        locale: id,
    });
}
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
    if(type==="Join Group" || type==="Joined Project Group" || type==="Bergabung Kelompok"){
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
export default function Mahasiswa() {
    const role="Mahasiswa"
    const {user} = useAuth();
    const cardConfig: CardConfig = useMemo(()=> getCard(role), [role]);
    const [month, setMonth] = useState<Date>(new Date());
    const monthLabel = month.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
    });
    const [activity, setActivity] = useState<aktivitasMahasiswa[]>([]);
    const [schedule, setSchedule] = useState<jadwalPresentasiItem[]>([])
    const [registrationEvents, setRegistrationEvents] = useState<jadwalPerHari[]>([])
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [openPopoverDate, setOpenPopoverDate] = useState<string | null>(null);
    const [mataKuliah, setMataKuliah] = useState<mataKuliahDiambil[]>([]);
    const [tugasBesar, setTugasBesar] = useState<tugasBesarMatkul[]>([]);
    const [joinedProjectIds, setJoinedProjectIds] = useState<number[]>([]);
    const stats={
        mataKuliahAktif:mataKuliah.length,
        tugasBesarAktif:tugasBesar.length,
        presentasiTerjadwal:schedule.length,
        kelompokDiikuti:`${joinedProjectIds.length}/${tugasBesar.length}`
    }
    const cardsWithStats = cardConfig.cards.map((card) => ({
        ...card,
        statistic: card.statKey ? stats[card.statKey] : card.statistic,
    }));
    const eventsByDate = useMemo(() => {
        const events: jadwalPerHari[] = [
            ...schedule.map((item) => ({
                tanggal: item.tanggal.slice(0, 10),
                status: item.status,
                namaMk: item.namaMk,
                jenis: "Presentasi" as const,
                jam_mulai: item.jam_mulai,
                jam_selesai: item.jam_selesai,
                ruangan: item.ruangan,
            })),
            ...registrationEvents,
        ];

        return events.reduce<Record<string, jadwalPerHari[]>>((groups, event) => {
            (groups[event.tanggal] ??= []).push(event);
            return groups;
        }, {});
    }, [schedule, registrationEvents]);
    const calendarPopoverContext = useMemo<CalendarPopoverContextValue>(() => ({
        eventsByDate,
        openPopoverDate,
        onPopoverOpenChange: (dayKey, date, open) => {
            setOpenPopoverDate(open ? dayKey : null);
            if (open) setSelectedDate(date);
        },
    }), [eventsByDate, openPopoverDate]);
    // fetch data untuk statistik mata kuliah, tugas besar dan presentasi terjadwal
    useEffect(() => {
        let cancelled = false;

        async function fetchCardStats() {
            try {
                const [courses, projects, presentations] = await Promise.all([
                    fetchMataKuliah(),
                    fetchTugasBesar(),
                    fetchJadwalKelompok(),
                ]);

                if (cancelled) return;

                setMataKuliah(courses);
                setTugasBesar(projects);
                setSchedule(presentations);
            } catch (error) {
                console.error("Gagal memuat statistik dashboard:", error);
            }
        }

        void fetchCardStats();

        return () => {
            cancelled = true;
        };
    }, []);
    // fetch event pendaftaran
    useEffect(() => {
        fetchPendaftaranEvents()
            .then(setRegistrationEvents)
            .catch(console.error);
    }, []);
    // fetch histori aktivitas mahasiswa
    useEffect(()=>{
        fetchAktivitasMahasiswa().then(setActivity).catch(console.error)
    },[])
    useEffect(() => {
        if (!user?.email) return;

        let cancelled = false;

        async function fetchJoinedProjects() {
            try {
                const results = await Promise.all(
                    tugasBesar.map(async (project) => {
                        const res = await apiFetch(
                            `/api/projects/${project.id_tubes}/groups`
                        );

                        if (!res.ok) {
                            throw new Error(
                                `Gagal mengambil kelompok untuk tubes ${project.id_tubes}`
                            );
                        }

                        const groups: kelompokTubesResponse[] = await res.json();

                        const joined = groups.some((group) =>
                            group.anggotaKelompok.some(
                                (member) => member.mahasiswa.pengguna.email === user?.email
                            )
                        );

                        return joined ? project.id_tubes : null;
                    })
                );

                if (!cancelled) {
                    setJoinedProjectIds(
                        results.filter((id): id is number => id !== null)
                    );
                }
            } catch (error) {
                console.error(error);
            }
        }

        void fetchJoinedProjects();

        return () => {
            cancelled = true;
        };
    }, [tugasBesar, user?.email]);
    return(
        <div className="flex flex-col p-8 gap-8">
            <header className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-wide capitalize">Welcome back, {user?.fullName}!</h1>
                <p className="text-[#94A3B8] font-medium text-sm">Jangan lupa perhatikan jadwalmu minggu ini!</p>
            </header>
            <div className="grid grid-cols-4 gap-6">
                {cardsWithStats.map((card) => {
                    const IconComponent = card.icon;
                    return (
                        <Card key={card.statKey ?? card.title}>
                            <Card.Content className="p-3">
                                <div className="flex justify-between items-center w-full gap-2">
                                    <span className="text-xs font-bold tracking-widest uppercase text-[#545454]">
                                        {card.title}
                                    </span>
                                    <div className="w-8 h-8 flex justify-center items-center bg-[#E2E8F0] rounded-lg shrink-0">
                                        <IconComponent size={20} />
                                    </div>
                                </div>
                                <div className="text-5xl font-extrabold text-[#1E1E1E]">
                                    {card.statistic}
                                </div>
                                <div className="text-xs font-medium text-[#757575]">
                                    {card.unit}
                                </div>
                            </Card.Content>
                            <Card.Footer to={card.path} />
                        </Card>
                    );
                })}
            </div>
            <div className="flex items-stretch gap-8 w-full">
                <Card variant={"default"} className="w-full">
                    <CardHeader className="flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                            <h3 className="font-bold text-lg">Jadwal Presentasi</h3>
                            <p className="text-sm text-[#94A3B8] font-medium">daftar jadwal dan agenda presentasi bulan ini</p>
                        </div>
                        <span className="text-sm whitespace-nowrap font-semibold">{monthLabel}</span>
                        <button type={"button"} onClick={()=>setMonth((prev)=> subMonths(prev,1))} className="p-1.5 bg-white border border-[#E2E8F0] rounded-lg hover:bg-gray-50 cursor-pointer">
                            <ChevronLeft className="w-5 h-5"/>
                        </button>
                        <button type={"button"} onClick={()=>setMonth((next)=> addMonths(next,1))} className="p-1.5 bg-white border border-[#E2E8F0] rounded-lg hover:bg-gray-50 cursor-pointer">
                            <ChevronRight className="w-5 h-5"/>
                        </button>

                    </CardHeader>
                    <CardContent className="w-full">
                        <div>
                            <CalendarPopoverContext.Provider value={calendarPopoverContext}>
                                <Calendar
                                    mode="single"
                                    required
                                    components={calendarComponents}
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    month={month}
                                    onMonthChange={setMonth}
                                    fixedWeeks
                                    className="[--cell-size:--spacing(6)]"
                                    classNames={{
                                        nav: "hidden",
                                        month_caption: "hidden",
                                        day_button: "border-2 border-transparent",
                                        selected:
                                            "border-blue-500 bg-transparent text-slate-900 hover:bg-transparent hover:text-slate-900",
                                    }}
                                />
                            </CalendarPopoverContext.Provider>
                        </div>
                    </CardContent>
                </Card>
                <Card variant={"default"} className="w-full h-[607px] overflow-hidden">
                    <CardHeader>
                        <h3 className="font-bold text-lg">Aktivitas Terakhir</h3>
                    </CardHeader>
                    <CardContent className="min-h-0 flex-1 overflow-y-auto w-full flex flex-col gap-2 items-stretch justify-start">
                        {activity.length === 0 ? (
                            <div className="rounded-xl bg-white p-6 text-center text-slate-500">
                                Belum ada aktivitas.
                            </div>
                        ) : (
                            activity.map((data) => {
                                const {title, Icon, detail, iconColor, iconBg}=getActivityFormat(data.jenis_aktivitas, user?.fullName, user?.email,
                                    data.detail);
                                return(
                                    <div key={data.id_aktivitas} className="w-full px-3 py-5 flex items-start gap-4 md:gap-6">
                                        <div className={`h-12 w-12 shrink-0 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
                                            <Icon className="w-6 h-6"/>
                                        </div>
                                        <div className="min-w-0 flex-1 flex flex-col gap-1">
                                            <h4 className="font-semibold text-md leading-snug">{title}</h4>
                                            <p className="text-sm font-medium text-slate-500">{detail}</p>
                                        </div>
                                        <time dateTime={data.waktu} className="shrink-0 whitespace-nowrap text-xs text-[#94A3B8]">
                                            {formatWaktuAktivitas(data.waktu)}
                                        </time>
                                    </div>
                                )
                            })
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
