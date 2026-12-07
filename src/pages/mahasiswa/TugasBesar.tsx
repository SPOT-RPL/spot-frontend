import {Search, Dot, UserRound, Filter, Check} from "lucide-react"
import {Input} from "@/components/ui/input.tsx"
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/card/Card.tsx";
import {useEffect, useState} from "react";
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
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink, PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination.tsx";
export default function TugasBesar(){
    const statusStyle={
        Terjadwal:{
            label:"Terjadwal",
            textStyle:"text-[#4D77D7]",
            bgStyle:"bg-[#DCECF8]",
            dotStyle:"text-[#4D77D7]",
        },
        Pendaftaran:{
            label: "Pendaftaran",
            textStyle:"text-[#92400E]",
            bgStyle:"bg-[#FFFBEB]",
            dotStyle:"text-[#F59E0B]",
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
        Selesai:{
            label: "Selesai",
            textStyle:"text-[#059669]",
            bgStyle:"bg-[#ECFDF5]",
            dotStyle:"text-[#28B676]",
        }
    }
    interface TugasBesarResponse{
        id_tubes:number;
        deskripsi: string;
        statusPendaftaran: TugasStatus;
        kelas: {
            matakuliah: {
                nama_mk: string;
            };
            dosen: {
                pengguna: {
                    nama_lengkap: string;
                };
            };
        };
    }
    interface tugasItem {
        id:number;
        subject: string
        lecturer: string
        deskripsi: string
        status: TugasStatus
    }
    async function fetchTugasBesar():Promise<tugasItem[]>{
        const res=await apiFetch(`/api/student/projects`)
        if(!res.ok){
            throw new Error(`gagal memuat tugas besar ${res.status}`)
        }
        const dataTubes:TugasBesarResponse[]=await res.json()
        return dataTubes.map((item)=>({
            id: item.id_tubes,
            subject: item.kelas.matakuliah.nama_mk,
            deskripsi: item.deskripsi,
            lecturer: item.kelas.dosen.pengguna.nama_lengkap,
            status: item.statusPendaftaran,
        }))
    }
    const [tugasBesar, setTugasBesar] = useState<tugasItem[]>([]);
    // search query
    const [searchQuery, setSearchQuery] = useState("");
    const query=searchQuery.trim().toLocaleLowerCase("id-ID");
    // filter tubes berdasarkan status
    type TugasStatus = keyof typeof statusStyle
    type StatusFilter = TugasStatus | "Semua Status";
    const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("Semua Status");
    const filteredTubes=tugasBesar.filter((item)=>{
        const matchesQuery=item.subject.toLocaleLowerCase("id-ID").includes(query)
        const matchesStatus=    selectedStatus==="Semua Status"||item.status===selectedStatus
        return matchesQuery && matchesStatus;
    });
    const countByStatus = (status: TugasStatus) =>
        tugasBesar.filter((item) => item.status === status).length;
    // pagination
    const pageSize = 6;
    const [currentPage, setCurrentPage] = useState(1);
    const totalTubes = filteredTubes.length;
    const totalPages = Math.max(1, Math.ceil(totalTubes / pageSize));
    const paginatedGroups = filteredTubes.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );
    const awal = totalTubes === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const akhir = Math.min(currentPage * pageSize, totalTubes);
    useEffect(() => {
        fetchTugasBesar()
            .then(setTugasBesar)
            .catch(console.error);
    }, []);
    function renderStatusOption(status: TugasStatus) {
        const isSelected = selectedStatus === status;
        const count = countByStatus(status);
        const style = statusStyle[status];

        return (
            <Button
                key={status}
                variant="ghost"
                className={`w-full flex justify-between px-2.5 py-2 ${
                    isSelected
                        ? "bg-[#EFF6FF] text-[#2563EB]"
                        : "bg-gray-200/20 hover:bg-gray-300/30"
                }`}
                onClick={() => {
                    setSelectedStatus(status);
                    setCurrentPage(1);
                }}
            >
            <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${style.dotStyle}`} />
                <span>{style.label}</span>
                {isSelected && (
                    <Check size={16} className="text-[#2563EB]" />
                )}
            </span>

                <span className="pr-1 text-gray-400">{count}</span>
            </Button>
        );
    }
    return(
        <div className="min-h-screen p-8 flex flex-col gap-8 w-full">
            <header className="flex items-center justify-between w-full">
                <div className="flex-1 w-full">
                    <h1 className="text-2xl font-bold tracking-wide">Tugas Besar</h1>
                    <p className="font-medium text-sm text-[#94A3B8] whitespace-nowrap">Pantau seluruh tugas besar yang dijadwalkan untukmu</p>
                </div>
                <div className="flex-1 flex gap-2 max-w-[350px]">
                    <div className="relative flex w-full items-center gap-3">
                        <Search className="w-5 h-5 absolute left-1.5 "/>
                        <Input type="search" value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} className="w-full text-right text-[#94A3B8]" placeholder="Cari mata kuliah tugasmu"/>
                    </div>
                    <div>
                        <Popover>
                            <PopoverTrigger
                                render={
                                    <Button variant={"secondary"}>
                                        <span className="flex items-center gap-2 bg-[#CBD5E1]/40 ">
                                            <Filter size={15}/>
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
                                            Pilih status tugas besar
                                        </PopoverDescription>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                                        onClick={() => {
                                            setSelectedStatus("Semua Status");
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
                                            selectedStatus === "Semua Status"
                                                ? "bg-[#EFF6FF] text-[#2563EB]"
                                                : "bg-gray-200/20 hover:bg-gray-300/30"
                                        }`}
                                        onClick={() => {
                                            setSelectedStatus("Semua Status");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <span className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-gray-400" />
                                            <span>Semua Status</span>
                                            {selectedStatus === "Semua Status" && (
                                                <Check size={16} className="text-[#2563EB]" />
                                            )}
                                        </span>
                                        <span className="pr-1 text-gray-400">{tugasBesar.length}</span>
                                    </Button>
                                    {renderStatusOption("Pendaftaran")}
                                    {renderStatusOption("Penjadwalan")}
                                    {renderStatusOption("Presentasi")}
                                    {renderStatusOption("Selesai")}
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
            </header>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {paginatedGroups.map((data, index)=>{
                    const statusConfig=statusStyle[data.status]
                    return(

                            <Card variant="outline" key={index}>
                                <CardContent className="gap-2 p-4">
                                    <CardHeader>
                                        <CardTitle size="md">Semester Ganjil 2024/2025</CardTitle>
                                        <div className={`flex items-center px-2.5 py-0.5 rounded-2xl font-semibold text-sm ${statusConfig.bgStyle} ${statusConfig.dotStyle}`}><Dot className="w-7 h-7"/><span className={statusConfig.textStyle}>{statusConfig.label}</span></div>
                                    </CardHeader>
                                    <h3 className="text-2xl font-bold tracking-wide capitalize">{data.subject}</h3>
                                    <CardDescription className="flex items-center gap-2 font-medium text-[#757575] text-sm"><UserRound className="w-4 h-4"/>{data.lecturer}</CardDescription>
                                    <CardDescription className="text-xs font-regular">{data.deskripsi}</CardDescription>
                                </CardContent>
                                <CardFooter className="border-t border-[#F1F5F9]" text="Lihat Detail" to={`/Mahasiswa/tugas-besar/${data.id}`}/>
                            </Card>
                    )
                })}
            </div>
            <div className="flex items-center justify-between w-full mt-auto shrink-0">
                <span className="text-sm">
                  Menampilkan <span className="font-semibold">{awal}</span> dari{" "}
                    <span className="font-semibold">{akhir}</span> dari <span className="font-semibold">{totalTubes}</span> tugas besar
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
        </div>
    )
}