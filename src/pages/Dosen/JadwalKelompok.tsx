  import {
    KalenderTubes,
    type ModalJadwal,
  } from "@/components/calendar/KalenderTubes.tsx";
  import { addDays, addWeeks, startOfWeek } from "date-fns";
  import { useCallback, useState } from "react";
  import { useParams, useSearchParams } from "react-router";
  import {
    deleteJadwalPresentasiKelompok,
    fetchJadwalKalenderKelompok,
    saveJadwalPresentasiKelompok,
  } from "@/services/Dosen/projects";
  import { fetchRooms } from "@/services/Dosen/room";
  import type { CardJadwal } from "@/types/cardJadwal.types.ts";
  import type { RuanganResponse } from "@/types/Dosen/dosen";
  import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
  } from "@/components/ui/dialog";
  import { Button } from "@/components/ui/button";
  import {
    ArrowRight,
    CalendarPlus,
    ChevronLeft,
    ChevronRight,
    Trash2,
    TriangleAlert,
  } from "lucide-react";

function formatTanggalMinggu(tanggal: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(tanggal);
}

export default function JadwalKelompok() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const projectId = Number(id);
  const groupId = Number(searchParams.get("groupId"));
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPresentation, setSelectedPresentation] =
    useState<CardJadwal | null>(null);
  const [isCancellingPresentation, setIsCancellingPresentation] = useState(false);
  const [isSavingPresentation, setIsSavingPresentation] = useState(false);
  const [scheduleRefresh, setScheduleRefresh] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<ModalJadwal | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");
  const [rooms, setRooms] = useState<RuanganResponse[]>([]);
  const [hasLoadedRooms, setHasLoadedRooms] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [weekStart, setWeekStart] = useState(() => {
    const dateFromUrl = searchParams.get("date");
    const parsedDate = dateFromUrl ? new Date(`${dateFromUrl}T12:00:00`) : new Date();
    const initialDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    return startOfWeek(initialDate, { weekStartsOn: 1 });
  });
  const weekEnd = addDays(weekStart, 5);

    const loadJadwal = useCallback(async (): Promise<CardJadwal[]> => {
      if (!projectId || !groupId) {
        throw new Error("ID tugas besar atau kelompok tidak ditemukan.");
      }

      return fetchJadwalKalenderKelompok(projectId, groupId);
    }, [projectId, groupId, scheduleRefresh]);

    async function cancelPresentationSchedule() {
      if (!groupId) return;
      setIsCancellingPresentation(true);
      try {
        await deleteJadwalPresentasiKelompok(groupId);
        setSelectedPresentation(null);
        setScheduleRefresh((current) => current + 1);
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : "Gagal membatalkan jadwal presentasi",
        );
      } finally {
        setIsCancellingPresentation(false);
      }
    }

    async function savePresentationSchedule() {
      const roomId = Number(room);
      if (!projectId || !groupId || !selectedDate || !roomId) return;

      setIsSavingPresentation(true);
      try {
        await saveJadwalPresentasiKelompok(groupId, {
          date: selectedDate,
          startTime,
          endTime,
          roomId,
        });
        setIsDialogOpen(false);
        setScheduleRefresh((current) => current + 1);
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : "Gagal menyimpan jadwal presentasi",
        );
      } finally {
        setIsSavingPresentation(false);
      }
    }

  async function savePresentationSchedule() {
    const roomId = Number(room);
    if (
      !projectId ||
      !groupId ||
      !selectedDate ||
      !roomId ||
      !isValidTime(startTime) ||
      !isValidTime(endTime) ||
      duration <= 0
    ) return;

      const endHour = Math.floor(totalMinutes / 60);
      const endMinute = totalMinutes % 60;

      return `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`;
    }

    function openScheduleDialog(slot: ModalJadwal) {
      setSelectedSlot(slot);
      setSelectedDate("");
      setStartTime(slot.startTime);
      setEndTime(addOneHour(slot.startTime));
      setRoom("");
      setIsDialogOpen(true);

<<<<<<< Updated upstream
      if (!hasLoadedRooms) {
        setIsLoadingRooms(true);
        fetchRooms()
          .then((data) => {
            setRooms(data);
            setHasLoadedRooms(true);
          })
          .catch((error) => {
            window.alert(
              error instanceof Error ? error.message : "Gagal mengambil ruangan",
            );
          })
          .finally(() => setIsLoadingRooms(false));
      }
=======
    const endHour = Math.floor(totalMinutes / 60);
    const endMinute = totalMinutes % 60;

    return `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`;
  }

  function openScheduleDialog(slot: ModalJadwal) {
    setSelectedSlot(slot);
    setSelectedDate("");
    setStartTime(slot.startTime);
    setEndTime(addOneHour(slot.startTime));
    setRoom("");
    setIsDialogOpen(true);

    if (!hasLoadedRooms) {
      setIsLoadingRooms(true);
      fetchRooms()
        .then((data) => {
          setRooms(data);
          setHasLoadedRooms(true);
        })
        .catch((error) => {
          window.alert(
            error instanceof Error ? error.message : "Gagal mengambil ruangan",
          );
        })
        .finally(() => setIsLoadingRooms(false));
>>>>>>> Stashed changes
    }

  const isValidTime = (time: string) =>
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);

  const duration = (() => {
    if (!isValidTime(startTime) || !isValidTime(endTime)) return 0;
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    return endHour * 60 + endMinute - (startHour * 60 + startMinute);
  })();

    function formatDuration(minutes: number): string {
      return `${minutes} menit`;
    }

    return (
      <div className="relative flex flex-col gap-8 p-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-wide">Jadwal Kelompok</h1>
        </header>

        <main>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 px-1">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 shrink-0 rounded-sm border border-gray-300 bg-white" />
                <span className="text-sm text-500">Tidak ada bentrok jadwal</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-3 w-3 shrink-0 rounded-sm border border-[#FDE68A] bg-[#FFFBEB]" />
                <span className="text-sm text-500">Terdapat bentrok jadwal</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-[#475569]">
              <Button
                type="button"
                variant="outline"
                aria-label="Minggu sebelumnya"
                onClick={() => setWeekStart((current) => addWeeks(current, -1))}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="whitespace-nowrap">
                {formatTanggalMinggu(weekStart)} – {formatTanggalMinggu(weekEnd)}
              </span>
              <Button
                type="button"
                variant="outline"
                aria-label="Minggu berikutnya"
                onClick={() => setWeekStart((current) => addWeeks(current, 1))}
                className="h-8 w-8 p-0"
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
          <KalenderTubes
            fetchSchedules={loadJadwal}
            onSlotClick={openScheduleDialog}
            onPresentationClick={setSelectedPresentation}
            weekStart={weekStart}
          />
        </main>

        <Dialog
          open={selectedPresentation !== null}
          onOpenChange={(open) => {
            if (!open && !isCancellingPresentation) setSelectedPresentation(null);
          }}
        >
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>Jadwal Presentasi Kelompok</DialogTitle>
              <DialogDescription>
                {selectedPresentation?.title}
              </DialogDescription>
            </DialogHeader>
            {selectedPresentation && (
              <div className="space-y-2 text-sm text-[#475569]">
                <p>{selectedPresentation.participant}</p>
                <p>
                  {selectedPresentation.date} · {selectedPresentation.startTime}–
                  {selectedPresentation.endTime}
                </p>
                <p>{selectedPresentation.location}</p>
              </div>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="destructive"
                disabled={isCancellingPresentation}
                onClick={cancelPresentationSchedule}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {isCancellingPresentation ? "Membatalkan..." : "Batalkan Jadwal Presentasi"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog untuk mengatur jadwal presentasi */}
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);

            if (!open) {
              setSelectedSlot(null);
              setSelectedDate("");
              setStartTime("");
              setEndTime("");
              setRoom("");
            }
          }}
        >
          <DialogContent className="max-h-[90vh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[500px]">
            <DialogHeader className="border-b px-7 pb-5 pt-7">
              <DialogTitle className="text-xl font-bold">
                Tambah Jadwal Presentasi
              </DialogTitle>

<<<<<<< Updated upstream
              <DialogDescription className="text-sm text-gray-500">
                Atur tanggal dan waktu pelaksanaan presentasi tugas besar.
              </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 overflow-y-auto px-7 py-6">
              <div className="flex flex-col gap-5">
                <section className="flex flex-col gap-4">
                  <h3 className="font-semibold">Detail Jadwal</h3>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="schedule-date" className="text-sm font-medium">
                      Tanggal
                    </label>
=======
          if (!open) {
            setSelectedSlot(null);
            setSelectedDate("");
            setStartTime("");
            setEndTime("");
            setRoom("");
          }
        }}
      >
        <DialogContent className="max-h-[90vh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[500px]">
          <DialogHeader className="border-b px-7 pb-5 pt-7">
            <DialogTitle className="text-xl font-bold">
              Tambah Jadwal Presentasi
            </DialogTitle>

            <DialogDescription className="text-sm text-gray-500">
              Atur tanggal dan waktu pelaksanaan presentasi tugas besar.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 overflow-y-auto px-7 py-6">
            <div className="flex flex-col gap-5">
              <section className="flex flex-col gap-4">
                <h3 className="font-semibold">Detail Jadwal</h3>
                <div className="flex flex-col gap-2">
                  <label htmlFor="schedule-date" className="text-sm font-medium">
                    Tanggal
                  </label>
                  <input
                    id="schedule-date"
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium">Waktu</label>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
>>>>>>> Stashed changes
                    <input
                      id="schedule-date"
                      type="date"
                      value={selectedDate}
                      onChange={(event) => setSelectedDate(event.target.value)}
                      className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

<<<<<<< Updated upstream
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">
                      Waktu (format 24 jam)
                    </label>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <select
                        value={startTime}
                        onChange={(event) => setStartTime(event.target.value)}
                        className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm"
=======
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="schedule-room" className="text-sm font-medium">
                    Ruangan
                  </label>
                  <select
                    id="schedule-room"
                    value={room}
                    onChange={(event) => setRoom(event.target.value)}
                    disabled={isLoadingRooms || rooms.length === 0}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {isLoadingRooms
                        ? "Memuat ruangan..."
                        : rooms.length
                          ? "Pilih ruangan"
                          : "Ruangan belum tersedia"}
                    </option>
                    {rooms.map((ruangan) => (
                      <option
                        key={ruangan.id_ruangan}
                        value={String(ruangan.id_ruangan)}
>>>>>>> Stashed changes
                      >
                        {timeOptions.map((time) => (
                          <option key={`start-${time}`} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-5 w-5 text-gray-400"
                      />
                      <select
                        value={endTime}
                        onChange={(event) => setEndTime(event.target.value)}
                        className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm"
                      >
                        {timeOptions.map((time) => (
                          <option key={`end-${time}`} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm text-gray-500">
                      Durasi: {duration > 0 ? formatDuration(duration) : "-"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="schedule-room" className="text-sm font-medium">
                      Ruangan
                    </label>
                    <select
                      id="schedule-room"
                      value={room}
                      onChange={(event) => setRoom(event.target.value)}
                      disabled={isLoadingRooms || rooms.length === 0}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">
                        {isLoadingRooms
                          ? "Memuat ruangan..."
                          : rooms.length
                            ? "Pilih ruangan"
                            : "Ruangan belum tersedia"}
                      </option>
                      {rooms.map((ruangan) => (
                        <option
                          key={ruangan.id_ruangan}
                          value={String(ruangan.id_ruangan)}
                        >
                          {ruangan.nama_ruangan}
                        </option>
                      ))}
                    </select>
                  </div>
                </section>

                {selectedSlot?.isConflict && (
                  <section className="max-h-36 overflow-y-auto rounded-xl border border-amber-200 bg-amber-50 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="flex items-center gap-3">
                      <TriangleAlert className="h-5 w-5 shrink-0 text-amber-700" />
                      <p className="text-sm font-semibold text-amber-900">
                        Terdapat anggota kelompok yang bentrok
                      </p>
                    </div>
                    <div className="mt-3 flex flex-col gap-3">
                      {selectedSlot.conflictingSchedules.map((schedule, index) => (
                        <div
                          key={`${schedule.participant}-${schedule.title}-${index}`}
                          className="w-full rounded-lg border border-amber-200 bg-white/50 px-2 py-4"
                        >
                          <p className="text-sm font-semibold text-amber-900">
                            {schedule.participant}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-amber-800">
                            Memiliki jadwal{" "}
                            <span className="font-semibold">{schedule.title}</span>{" "}
                            pada pukul{" "}
                            <span className="font-semibold">
                              {schedule.startTime} – {schedule.endTime}
                            </span>
                            {schedule.location && ` di ${schedule.location}`}.
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

          <DialogFooter className="border-t bg-gray-50 px-7 py-5 sm:justify-end">
            <DialogClose
              render={
                <Button variant="outline" className="rounded-xl px-5">
                  Batal
                </Button>
              }
            />
            <Button
              disabled={
                !selectedDate ||
                !isValidTime(startTime) ||
                !isValidTime(endTime) ||
                !Number.isInteger(Number(room)) ||
                Number(room) <= 0 ||
                duration <= 0 ||
                isSavingPresentation
              }
              className="rounded-xl bg-blue-600 px-5 hover:bg-blue-700"
              onClick={savePresentationSchedule}
            >
              <span className="flex items-center gap-2">
                <CalendarPlus className="h-4 w-4" />
                {isSavingPresentation ? "Menyimpan..." : "Jadwalkan"}
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
