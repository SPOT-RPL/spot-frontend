import {Card, CardContent, CardHeader} from "@/components/ui/Card.tsx";
import {Funnel, Search} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table.tsx";
import {Field, FieldLabel} from "@/components/ui/field.tsx";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink, PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination.tsx";
import {useEffect, useState} from "react";
interface mataKuliahResponse{
    kode_mk:string;
    nama_mk:string;
    kelas:{
        id_kelas:number;
        nama_kelas:string;
    }[];
}
interface mataKuliahItem{
    kode_mk:string;
    title:string;
    classes:{
        id_kelas:number;
        nama_kelas:string;
    }[];
}
async function fetchMataKuliah(token:string){
    const res=await fetch(`/api/mahasiswa/courses?taken=true`, { headers: {
            Authorization: `Bearer ${token}`,
        },});
    if(!res.ok){
        throw new Error(`gagal memuat mata kuliah ${res.status}`);
    }
    const dataMatkul:mataKuliahResponse[]=await res.json();
    return dataMatkul.map((item)=>({
        kode_mk: item.kode_mk,
        title: item.nama_mk,
        classes: item.kelas.map((kelas) => ({
            id_kelas: kelas.id_kelas,
            nama_kelas: kelas.nama_kelas,
        })),
    }));
}
async function saveMataKuliah(token:string, classIds:number[]){
    const res = await fetch(`/api/mahasiswa/course-taken`, {
        method:"POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({classIds})
    })
    if (!res.ok) {
        throw new Error(`Gagal menyimpan mata kuliah (${res.status})`);
    }
    return res.json();
}

export default function MataKuliah() {
    const accessToken="";
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [mataKuliah, setMataKuliah]=useState<mataKuliahItem[]>([]);
    const [selectedClasses, setSelectedClasses] = useState<Record<string, string>>({});
    const [checkedCourses, setCheckedCourses] = useState<Record<string, boolean>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);
    useEffect(() => {
        if (!accessToken) return;

        fetchMataKuliah(accessToken)
            .then(setMataKuliah)
            .catch(console.error);
    }, [accessToken]);

    async function handleSave() {
        const classIds = mataKuliah
            .filter((item) => checkedCourses[item.kode_mk])
            .map((item) => Number(selectedClasses[item.kode_mk]))
            .filter(Number.isInteger);

        if (classIds.length === 0) {
            setSaveError("Pilih kelas dan centang mata kuliah yang ingin diambil.");
            setSaveMessage(null);
            return;
        }

        try {
            setIsSaving(true);
            setSaveError(null);
            setSaveMessage(null);
            const result = await saveMataKuliah(accessToken, classIds);
            setSaveMessage(`${result.count} kelas berhasil disimpan.`);
            setCheckedCourses({});
        } catch (error) {
            setSaveError(error instanceof Error ? error.message : "Gagal menyimpan mata kuliah.");
        } finally {
            setIsSaving(false);
        }
    }

    const totalMatkul=mataKuliah.length;
    const totalPages=Math.max(1, Math.ceil(totalMatkul/pageSize));
    const paginatedMatkul=mataKuliah.slice((currentPage-1)*pageSize,currentPage*pageSize);
    return(
        <main className="flex flex-col p-8 gap-8">
            <header className="flex flex-col gap-1">
                <h1 className="font-bold text-2xl tracking-wide">Mata Kuliah</h1>
                <p className="text-sm font-medium text-[#94A3B8]">Lihat dan tambahkan mata kuliahmu semester ini</p>
            </header>
            <div>
                <Card variant={"default"}>
                    <CardHeader className="text-base flex justify-between items-center">
                        <div className="relative flex items-center gap-3">
                            <Search className="w-4 h-4 absolute left-1.5 "/>
                            <Input type="search" className="pl-8 w-80 text-[#94A3B8] bg-white/75 border border-[#E2E8F0]" placeholder="Cari mata kuliah"/>
                        </div>
                        <div className="ml-3">
                            <Select>
                                <SelectTrigger icon={<Funnel className="w-4 h-4 text-black"/>} className="bg-[#CBD5E1]/60">
                                    <SelectValue className="font-semibold text-[#1E1E1E]">Filter</SelectValue>
                                </SelectTrigger>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-8">
                        <Table>
                            <TableHeader>
                                <TableRow className="text-[15px] text-[#64748B] font-semibold">
                                    <TableHead>Mata Kuliah</TableHead>
                                    <TableHead>Kelas</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedMatkul.map((item, index) => {
                                    const selectedClass = selectedClasses[item.kode_mk] ?? "";
                                    const selectedClassName = item.classes.find(
                                        (kelas) => String(kelas.id_kelas) === selectedClass,
                                    )?.nama_kelas;
                                    return(
                                        <TableRow key={item.kode_mk}>
                                            <TableCell>{item.title}</TableCell>
                                            <TableCell>
                                                <Select value={selectedClass} onValueChange={(value)=>{
                                                    if(value) {
                                                        setSelectedClasses((prev)=>({...prev, [item.kode_mk]:value}))
                                                    }
                                                }}>
                                                    <SelectTrigger className="w-20 mx-auto">
                                                        <SelectValue placeholder="Pilih kelas">
                                                            {selectedClassName ?? "Pilih kelas"}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent align="start" className="w-20 min-w-0">
                                                        {item.classes.map((kelas)=>(
                                                            <SelectItem className="w-full px-3 py-2" key={kelas.id_kelas} value={String(kelas.id_kelas)}>{kelas.nama_kelas}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    disabled={!selectedClass}
                                                    checked={checkedCourses[item.kode_mk]}
                                                    onChange={(event)=>setCheckedCourses((prev)=>({...prev, [item.kode_mk]:event.target.checked}))}
                                                    className="size-4 accent-[#3B82F6] cursor-pointer disabled:cursor-not-allowed"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>

                        <div className="flex items-center justify-end gap-3">
                            {saveError && <span className="text-sm text-red-600">{saveError}</span>}
                            {saveMessage && <span className="text-sm text-green-700">{saveMessage}</span>}
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={isSaving}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSaving ? "Menyimpan..." : "Simpan"}
                            </button>
                        </div>

                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                <Field orientation="horizontal"  className="w-fill">
                                    <FieldLabel htmlFor="totalRow">Tampilkan</FieldLabel>
                                    <Select value={String(pageSize)} onValueChange={(value)=>{
                                        if(value) {
                                            setPageSize(Number(value));
                                            setCurrentPage(1);
                                        }
                                    }}>
                                        <SelectTrigger className="w-15" id="totalRow">
                                            <SelectValue/>
                                        </SelectTrigger>
                                        <SelectContent align="start" className="w-20 min-w-0">
                                            <SelectGroup>
                                                <SelectItem value="10">10</SelectItem>
                                                <SelectItem value="15">15</SelectItem>
                                                <SelectItem value="20">20</SelectItem>
                                                <SelectItem value="25">25</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <span className="text-[#475569] font-medium text-sm whitespace-nowrap">dari {totalMatkul} data</span>
                                </Field>
                            </div>
                            <Pagination className="w-fit mx-0">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious href="#" onClick={(e)=>{e.preventDefault(); setCurrentPage((p)=>Math.max(1,p-1))}} className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}/>
                                    </PaginationItem>
                                    {Array.from({length:totalPages}, (_, i)=>i+1).map((page)=>(
                                        <PaginationItem key={page}><PaginationLink href="#" isActive={page===currentPage} onClick={(e)=>{e.preventDefault(); setCurrentPage(page)}} className="cursor-pointer">{page}</PaginationLink></PaginationItem>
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
