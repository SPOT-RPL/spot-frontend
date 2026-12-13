import {Card, CardContent, CardHeader} from "@/components/card/Card.tsx";
import {Check, Filter, Search} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table.tsx";
import {Field, FieldLabel} from "@/components/ui/field.tsx";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination.tsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle
} from "@/components/ui/dialog.tsx";
import { useEffect, useState } from "react";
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
interface mataKuliahResponse {
  kode_mk: string;
  nama_mk: string;
  kelas: {
    id_kelas: number;
    nama_kelas: string;
  }[];
}
interface mataKuliahItem {
  kode_mk: string;
  title: string;
  classes: {
    id_kelas: number;
    nama_kelas: string;
  }[];
}
async function fetchMataKuliah() {
  const res = await apiFetch('/api/student/courses?taken=true');
  if (!res.ok) {
    throw new Error(`gagal memuat mata kuliah ${res.status}`);
  }
  const dataMatkul: mataKuliahResponse[] = await res.json();
  return dataMatkul.map((item) => ({
    kode_mk: item.kode_mk,
    title: item.nama_mk,
    classes: item.kelas.map((kelas) => ({
      id_kelas: kelas.id_kelas,
      nama_kelas: kelas.nama_kelas,
    })),
  }));
}

async function saveMataKuliah(classIds: number[]) {
  const res = await apiFetch(`/api/student/course-taken`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ classIds }),
  });
  if (!res.ok) {
    throw new Error(`Gagal menyimpan mata kuliah (${res.status})`);
  }
  return res.json();
}

export default function MataKuliah() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [mataKuliah, setMataKuliah] = useState<mataKuliahItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const query=searchQuery.trim().toLocaleLowerCase("id-ID");
  const [selectedClasses, setSelectedClasses] = useState<
    Record<string, string>
  >({});
  const [checkedCourses, setCheckedCourses] = useState<Record<string, boolean>>(
    {},
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [savedCourseCodes, setSavedCourseCodes] = useState<Set<string>>(new Set());
  const selectedCourses=mataKuliah.filter((item) =>
      checkedCourses[item.kode_mk] && selectedClasses[item.kode_mk] &&
      !savedCourseCodes.has(item.kode_mk)
  )
  interface takenCourseResponse {
    kode_mk: string;
    kelas: {
      id_kelas: number;
      nama_kelas: string;
    }[];
  }

  useEffect(() => {
    async function loadCourses() {
      const [allCourses, savedResponse] = await Promise.all([
        fetchMataKuliah(),
        apiFetch("/api/student/courses"),
      ]);

      if (!savedResponse.ok) {
        throw new Error(`Gagal memuat mata kuliah tersimpan (${savedResponse.status})`);
      }

      const savedCourses: takenCourseResponse[] = await savedResponse.json();

      const savedClasses = Object.fromEntries(
          savedCourses.map((course) => [
            course.kode_mk,
            String(course.kelas[0].id_kelas),
          ]),
      );

      const savedChecks = Object.fromEntries(
          savedCourses.map((course) => [course.kode_mk, true]),
      );

      setMataKuliah(allCourses);
      setSelectedClasses(savedClasses);
      setCheckedCourses(savedChecks);
      setSavedCourseCodes(new Set(savedCourses.map((course) => course.kode_mk)));
    }

    loadCourses().catch(console.error);
  }, []);
  function handleSaveClick() {
    if (selectedCourses.length === 0) {
      setSaveError("Pilih kelas dan centang mata kuliah yang ingin diambil.");
      setSaveMessage(null);
      return;
    }

    setSaveError(null);
    setSaveMessage(null);
    setIsConfirmOpen(true);
  }
    async function confirmSave() {
    const coursesToSave=selectedCourses;
      const classIds = coursesToSave
          .map((item) => Number(selectedClasses[item.kode_mk]))
          .filter(Number.isInteger);
      const savedCodes= coursesToSave.map((item)=>item.kode_mk);
      try {
        setIsSaving(true);
        const result = await saveMataKuliah(classIds);

        setSaveMessage(`${result.count} kelas berhasil disimpan.`);
        setCheckedCourses((previous)=>({
          ...previous,
          ...Object.fromEntries(savedCodes.map((code)=>[code, true])),
        }));
        setSavedCourseCodes((previous) => {
          const next = new Set(previous);
          savedCodes.forEach((code) => next.add(code));
          return next;
        });
        setIsConfirmOpen(false);
      } catch (error) {
        setSaveError(
            error instanceof Error ? error.message : "Gagal menyimpan mata kuliah.",
        );
      } finally {
        setIsSaving(false);
      }
  }
  // filter
  const [selectedStatus, setSelectedStatus]=useState("Semua Kelas");
  const filteredMatkul = mataKuliah.filter((item) => {
    const jadwalSearched=item.title.toLocaleLowerCase("id-ID").includes(query);
    const chosenClass = item.classes.find(
        (kelas) => String(kelas.id_kelas) === selectedClasses[item.kode_mk],
    )?.nama_kelas;
    const matchesClass =
        selectedStatus === "Semua Kelas" ||
        chosenClass === selectedStatus;
    return jadwalSearched && matchesClass;
  });
  const isSelectedA=selectedStatus==="A";
  const isSelectedB=selectedStatus==="B";
  const jumlahKlsA = mataKuliah.filter((item) =>
      item.classes.some(
          (kelas) =>
              kelas.nama_kelas === "A",
      ),
  ).length;
  const jumlahKlsB = mataKuliah.filter((item) =>
      item.classes.some(
          (kelas) =>
              kelas.nama_kelas === "B",
      ),
  ).length;
  // pagination
  const totalMatkul = filteredMatkul.length;
  const totalPages = Math.max(1, Math.ceil(totalMatkul / pageSize));
  const paginatedMatkul = filteredMatkul.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  return (
    <main className="flex flex-col p-8 gap-8 min-h-screen">
      {/*dialog konfirmasi*/}
      <Dialog open={isConfirmOpen}
              onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi pilihan mata kuliah</DialogTitle>
            <DialogDescription>
              Anda akan menyimpan {selectedCourses.length} mata kuliah untuk semester ini:
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border bg-slate-50 p-4">
            {selectedCourses.map((item) => {
              const namaKelas = item.classes.find(
                  (kelas)=>String(kelas.id_kelas)===selectedClasses[item.kode_mk],
              )?.nama_kelas;
              return(
                  <p key={item.kode_mk}>
                    {item.title}<span className="text-slate-500"> (kelas {namaKelas})</span>
                  </p>
              )
            })}
          </div>
          <DialogFooter>
            <button type="button" onClick={()=>setIsConfirmOpen(false)} disabled={isSaving}>Batal</button>
            <button
                type="button"
                onClick={confirmSave}
                disabled={isSaving}
            >
              {isSaving ? "Menyimpan..." : "Simpan"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <header className="flex flex-col gap-1">
        <h1 className="font-bold text-2xl tracking-wide">Mata Kuliah</h1>
        <p className="text-sm font-medium text-[#94A3B8]">
          Lihat dan tambahkan mata kuliahmu semester ini
        </p>
      </header>
      <div>
        <Card variant={"default"}>
          <CardHeader className="text-base flex justify-between items-center">
            <div className="relative flex items-center gap-3">
              <Search className="w-4 h-4 absolute left-1.5 " />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => {setSearchQuery(e.target.value); setCurrentPage(1)}}
                className="pl-8 w-80 text-[#94A3B8] bg-white/75 border border-[#E2E8F0]"
                placeholder="Cari mata kuliah"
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
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-8 px-6 py-4">
            <Table>
              <TableHeader>
                <TableRow className="text-[15px] text-[#64748B] font-semibold">
                  <TableHead>Mata Kuliah</TableHead>
                  <TableHead>Kelas</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMatkul.map((item) => {
                  const selectedClass = selectedClasses[item.kode_mk] ?? "";
                  const selectedClassName = item.classes.find(
                    (kelas) => String(kelas.id_kelas) === selectedClass,
                  )?.nama_kelas;
                  const isSaved = savedCourseCodes.has(item.kode_mk);
                  return (
                    <TableRow key={item.kode_mk}>
                      <TableCell>{item.title}</TableCell>
                      <TableCell>
                        <Select
                          value={selectedClass}
                          disabled={isSaved}
                          onValueChange={(value) => {
                            if (value) {
                              setSelectedClasses((prev) => ({
                                ...prev,
                                [item.kode_mk]: value,
                              }));
                            }
                          }}
                        >
                          <SelectTrigger className="w-30 mx-auto">
                            <SelectValue placeholder="Pilih Kelas">
                              {selectedClassName}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent align="start" className="w-30 min-w-0">
                            {item.classes.map((kelas) => (
                              <SelectItem
                                className="w-full px-3 py-2 hover:bg-[#2563EB]/10 focus:bg-[#F1F7FF]"
                                key={kelas.id_kelas}
                                value={String(kelas.id_kelas)}
                              >
                                {kelas.nama_kelas}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={Boolean(checkedCourses[item.kode_mk])}
                          disabled={!selectedClass || isSaved}
                          onChange={(event) =>
                              setCheckedCourses((prev) => ({
                                ...prev,
                                [item.kode_mk]: event.target.checked,
                              }))
                          }
                          className="size-4 accent-[#3B82F6] cursor-pointer disabled:cursor-not-allowed"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div className="flex items-center justify-end gap-3 shrink-0">
              {saveError && (
                <span className="text-sm text-red-600">{saveError}</span>
              )}
              {saveMessage && (
                <span className="text-sm text-green-700">{saveMessage}</span>
              )}
              <button
                type="button"
                onClick={handleSaveClick}
                disabled={isSaving}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>

            <div className="flex items-center justify-between w-full mt-auto shrink-0">
              <div className="flex items-center gap-2">
                <Field orientation="horizontal" className="w-fill">
                  <FieldLabel htmlFor="totalRow">Tampilkan</FieldLabel>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(value) => {
                      if (value) {
                        setPageSize(Number(value));
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger className="w-15" id="totalRow">
                      <SelectValue />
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
                  <span className="text-[#475569] font-medium text-sm whitespace-nowrap">
                    dari {totalMatkul} data
                  </span>
                </Field>
              </div>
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
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
