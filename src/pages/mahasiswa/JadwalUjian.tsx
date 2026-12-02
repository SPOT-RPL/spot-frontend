import {Card, CardContent, CardHeader} from "@/components/card/Card.tsx";
import {Check, Filter, Funnel, Search} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {Table, TableBody, TableHead, TableCell, TableRow, TableHeader} from "@/components/ui/table.tsx";
import {
    Pagination,
    PaginationContent, PaginationEllipsis,
    PaginationItem,
    PaginationLink, PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import { useEffect, useState} from "react";
import {Field, FieldLabel} from "@/components/ui/field.tsx";
import {apiFetch} from "@/lib/apiFetch.ts";
import {Button} from "@/components/ui/button.tsx";
interface JadwalUjianRecord {
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    ruangan: {
        nama_ruangan: string;
    };
}

interface jadwalUjianResponse {
    kelas: {
        nama_kelas: string;
        matakuliah: {
            nama_mk: string;
            jadwalUjian: JadwalUjianRecord[];
        };
    };
}
interface jadwalUjianItem {
    title: string;
    class: string;
    date: string;
    startTime: string;
    endTime: string;
    room: string;
}
function formatTime(isoString: string):string{
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minute}`;
}
function formatDate(isoString: string):string{
    return new Date(isoString).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}
async function fetchJadwalUjian():Promise<jadwalUjianItem[]> {
    const res=await apiFetch(`/api/student/exam-schedules`)
    if(!res.ok){
        throw new Error(`gagal memuat jadwal ujian ${res.status}` )
    }
    const dataUjian:jadwalUjianResponse[]= await res.json();
    return dataUjian.flatMap((item)=>item.kelas.matakuliah.jadwalUjian.map((jadwal)=>({
        title:item.kelas.matakuliah.nama_mk,
        class:item.kelas.nama_kelas,
        date:formatDate(jadwal.tanggal),
        startTime:formatTime(jadwal.jam_mulai),
        endTime:formatTime(jadwal.jam_selesai),
        room:jadwal.ruangan.nama_ruangan,
    }) ))
}
export default function JadwalUjian() {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [jadwal, setJadwal]=useState<jadwalUjianItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const query=searchQuery.trim().toLocaleLowerCase("id-ID");
    const [selectedStatus, setSelectedStatus]=useState("Semua Kelas");
    const filteredJadwal = jadwal.filter((item) => {
        const jadwalSearched=item.title.toLocaleLowerCase("id-ID").includes(query);
        const statusSelected = selectedStatus=== "Semua Kelas" || item.class===selectedStatus;
        return jadwalSearched && statusSelected;
    });
    const isSelectedA=selectedStatus==="A";
    const isSelectedB=selectedStatus==="B";
    const jumlahKlsA=jadwal.filter((item) => item.class==="A").length;
    const jumlahKlsB=jadwal.filter((item) => item.class==="B").length;
    const totalSchedule=filteredJadwal.length;
    const totalPages=Math.max(1, Math.ceil(totalSchedule/pageSize));
    const paginatedJadwal=filteredJadwal.slice((currentPage-1)*pageSize,currentPage*pageSize);
    useEffect(()=>{
        fetchJadwalUjian().then(setJadwal).catch(console.error);
    },[]);
    return (
        <main className="flex flex-col gap-6 p-8">
            <header className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-wide">Jadwal Ujian</h1>
                <p className="text-sm font-medium text-[#94A3B8]">Lihat jadwal ujianmu di semester ini</p>
            </header>
            <div>
                <Card variant={"default"}>
                    <CardHeader className="text-base flex justify-between items-center">
                        <div className="relative flex items-center gap-3">
                            <Search className="w-4 h-4 absolute left-1.5 "/>
                            <Input type="search" value={searchQuery} onChange={(event)=>{setSearchQuery(event.target.value); setCurrentPage(1)}} className="pl-8 w-80 text-[#94A3B8] bg-white/75 border border-[#E2E8F0]" placeholder="Cari mata kuliah"/>
                        </div>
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
                                            Pilih Kelas Mata Kuliah
                                        </PopoverDescription>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                                        onClick={() => {
                                            setSelectedStatus("Semua Kelas");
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
                                        className="bg-gray-200/50 w-full flex px-2.5 py-2 justify-between"
                                        onClick={() => {
                                            setSelectedStatus("Semua Kelas");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <div className="flex flex-row items-center gap-2">
                                            <div className="w-2 h-2 rounded-sm bg-gray-400"></div>
                                            <div className="font-semibold text-xs text-gray-900">
                                                Semua Status
                                            </div>
                                        </div>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className={`w-full flex justify-between px-2.5 py-2 ${
                                            isSelectedA
                                                ? "bg-[#EFF6FF] text-[#2563EB]"
                                                : "bg-gray-200/20 hover:bg-gray-300/30"
                                        }`}
                                        onClick={() => {
                                            setSelectedStatus("A");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <div className="flex flex-row items-center gap-2">
                                            <div className="w-2 h-2 rounded-sm bg-yellow-400"></div>
                                            <div className="font-semibold text-xs text-gray-700">
                                                Kelas A
                                            </div>
                                            <div>
                                                {isSelectedA && <Check size={16} className="text-[#2563EB]" />}
                                            </div>
                                        </div>
                                        <div className="pr-1 text-gray-400">
                                            {jumlahKlsA}
                                        </div>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className={`w-full flex justify-between px-2.5 py-2 ${
                                            isSelectedB
                                                ? "bg-[#EFF6FF] text-[#2563EB]"
                                                : "bg-gray-200/20 hover:bg-gray-300/30"
                                        }`}
                                        onClick={() => {
                                            setSelectedStatus("B");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <div className="flex flex-row items-center gap-2">
                                            <div className="w-2 h-2 rounded-sm bg-blue-400"></div>
                                            <div className="font-semibold text-xs text-gray-700">
                                                Kelas B
                                            </div>
                                            <div>
                                                {isSelectedB && <Check size={16} className="text-[#2563EB]" />}
                                            </div>
                                        </div>
                                        <div className="pr-1 text-gray-400">{jumlahKlsB}</div>
                                    </Button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-8">
                        <Table>
                            <TableHeader>
                                <TableRow className="text-[15px] text-[#64748B] font-semibold">
                                    <TableHead>Mata Kuliah</TableHead>
                                    <TableHead>Kelas</TableHead>
                                    <TableHead>Hari, Tanggal</TableHead>
                                    <TableHead>Jam</TableHead>
                                    <TableHead>Lokasi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedJadwal.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.title}</TableCell>
                                        <TableCell>{item.class}</TableCell>
                                        <TableCell>{item.date}</TableCell>
                                        <TableCell>{item.startTime}-{item.endTime}</TableCell>
                                        <TableCell>{item.room}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                <Field orientation="horizontal"  className="w-fit">
                                    <FieldLabel htmlFor="totalRow">Tampilkan</FieldLabel>
                                        <Select value={String(pageSize)} onValueChange={(value)=>{
                                            if(value) {
                                                setPageSize(Number(value));
                                                setCurrentPage(1);
                                            }
                                        }}>
                                            <SelectTrigger  className="w-20" id="totalRow">
                                                <SelectValue/>
                                            </SelectTrigger>
                                            <SelectContent align="start">
                                                <SelectGroup>
                                                    <SelectItem value="10">10</SelectItem>
                                                    <SelectItem value="15">15</SelectItem>
                                                    <SelectItem value="20">20</SelectItem>
                                                    <SelectItem value="25">25</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    <span className="text-[#475569] font-medium text-sm whitespace-nowrap">dari {totalSchedule} data</span>
                                </Field>
                            </div>
                            <Pagination className="w-fit mx-0">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious href="#" onClick={(e)=>{e.preventDefault(); setCurrentPage((p)=>Math.max(1,p-1))}} className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}/>
                                    </PaginationItem>
                                    {Array.from({length:totalPages}, (_, i)=>i+1).map((page)=>(
                                        <PaginationItem><PaginationLink href="#" isActive={page===currentPage} onClick={(e)=>{e.preventDefault(); setCurrentPage(page)}} className="cursor-pointer">{page}</PaginationLink></PaginationItem>
                                    ))}
                                    <PaginationItem><PaginationNext href="#" onClick={(e)=>{e.preventDefault(); setCurrentPage((p)=>Math.min(totalPages, p+1))}} className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}/></PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}