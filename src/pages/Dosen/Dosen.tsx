import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { getCard } from "@/config/cardStat.config.ts";
import Card from "@/components/card/Card";
import {
  fetchDashboardDosen,
  fetchPresentasiTerjadwalDosen,
} from "@/services/Dosen/jadwal";
import {
  CalendarArrowRightIcon,
  TimerReset,
  PresentationIcon,
  Clock3,
  Users,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext.tsx";

function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

function formatTanggalWaktuJam(waktu: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(waktu));
}

export default function Dosen() {
  const { user } = useAuth();
  const location = useLocation();
  const cardConfig = getCard("Dosen");
  const [dashboard, setDashboard] = useState<Awaited<
    ReturnType<typeof fetchDashboardDosen>
  > | null>(null);
  const [presentasiTerjadwal, setPresentasiTerjadwal] = useState<Awaited<
    ReturnType<typeof fetchPresentasiTerjadwalDosen>
  >>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoadingPresentasiTerjadwal, setIsLoadingPresentasiTerjadwal] =
    useState(true);
  const [errorPresentasiTerjadwal, setErrorPresentasiTerjadwal] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setDashboard(await fetchDashboardDosen());
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Gagal memuat dashboard dosen",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadPresentasiTerjadwal() {
      try {
        const data = await fetchPresentasiTerjadwalDosen();
        if (isActive) setPresentasiTerjadwal(data);
      } catch (error) {
        if (isActive) {
          setErrorPresentasiTerjadwal(
            error instanceof Error
              ? error.message
              : "Gagal memuat presentasi terjadwal",
          );
        }
      } finally {
        if (isActive) setIsLoadingPresentasiTerjadwal(false);
      }
    }

    void loadPresentasiTerjadwal();
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (location.hash !== "#presentasi-terjadwal") return;

    const frameId = window.requestAnimationFrame(() => {
      document
        .getElementById("presentasi-terjadwal")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash]);

  const statistics = [
    dashboard?.statistics.courses ?? 0,
    dashboard?.statistics.projects ?? 0,
    dashboard?.statistics.jadwal ?? 0,
  ];

  const potonganTanggal = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const tahun = Number(
    potonganTanggal.find((bagian) => bagian.type === "year")?.value,
  );
  const bulan = Number(
    potonganTanggal.find((bagian) => bagian.type === "month")?.value,
  );
  const hari = Number(
    potonganTanggal.find((bagian) => bagian.type === "day")?.value,
  );

  const hariIni = new Date(Date.UTC(tahun, bulan - 1, hari));
  const senin = new Date(hariIni);
  senin.setUTCDate(hariIni.getUTCDate() - ((hariIni.getUTCDay() + 6) % 7));

  const seninBerikutnya = new Date(senin);
  seninBerikutnya.setUTCDate(senin.getUTCDate() + 7);

  const tanggalSenin = senin.toISOString().slice(0, 10);
  const tanggalSeninBerikutnya = seninBerikutnya.toISOString().slice(0, 10);

  //fungsi logic aktivitas ambil maks 10 paling recent saja
  const aktivitasTerbaru = [...(dashboard?.activities ?? [])]
    .sort(
      (a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime(),
    )
    .slice(0, 10);

  const nomorKelompokByJadwalId = new Map(
    presentasiTerjadwal.map((jadwal) => [jadwal.id, jadwal.group] as const),
  );

  //fugnsi logic untuk memastikan jadwal yang muncul hanya jadwal minggu ini saja --> di DB udh di ambil per minggu aja btw jadi func ini bisa ilang/useless
  const jadwalMingguIni = (dashboard?.presentation ?? []).filter((jadwal) => {
    const tanggal = jadwal.date.slice(0, 10);
    return tanggal >= tanggalSenin && tanggal < tanggalSeninBerikutnya;
  }).map((jadwal) => ({
    ...jadwal,
    group: nomorKelompokByJadwalId.get(jadwal.id) ?? jadwal.group,
  }));

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 px-4 py-5 md:px-6 md:py-6">
      <header className="flex w-full items-center justify-between pt-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">
            Welcome Back, {dashboard?.nama_lengkap ?? user?.fullName}!
          </h1>
        </div>
      </header>

      <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-3">
        {error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          cardConfig.cards.map((card, index) => {
            const IconComponent = card.icon;
            const value = statistics[index] ?? 0;
            return (
              <Card key={card.title}>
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
                <Card.Footer to={card.path} />
              </Card>
            );
          })
        )}
      </section>

      <section className="w-full min-w-0">
        <div className="grid w-full grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          <Card padding="md" className="h-full min-w-0">
            <Card.Header title="Jadwal Presentasi Minggu Ini" />
            <Card.Content className="pb-4">
              <div className="max-h-[420px] overflow-y-auto pr-2">
                {isLoading || isLoadingPresentasiTerjadwal ? (
                  <p className="p-3 text-sm text-gray-500">
                    Memuat jadwal presentasi...
                  </p>
                ) : error ? (
                  <p className="p-3 text-sm text-red-500">{error}</p>
                ) : jadwalMingguIni.length ? (
                  jadwalMingguIni.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="mt-3 ml-2 mr-2 flex items-center gap-5 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs transition-colors hover:border-gray-300"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <PresentationIcon size={24} />
                      </div>

                      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-2">
                          <span className="truncate text-sm font-bold text-gray-900 md:text-base">
                            {jadwal.title}
                          </span>

                          <div className="flex flex-nowrap items-center gap-2 whitespace-nowrap text-gray-500">
                            <CalendarArrowRightIcon
                              size={16}
                              className="shrink-0"
                            />
                            <p className="whitespace-nowrap text-[11px] md:text-xs">
                              {formatTanggal(jadwal.date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex w-[100px] shrink-0 flex-col gap-2">
                          <div className="grid grid-cols-[14px_1fr] items-center gap-2">
                            <Users size={14} className="shrink-0" />
                            <span className="whitespace-nowrap text-left text-[11px] md:text-xs">
                              {jadwal.group}
                            </span>
                          </div>

                          <div className="grid grid-cols-[14px_1fr] items-center gap-2 text-gray-500">
                            <Clock3 size={14} className="shrink-0" />
                            <p className="whitespace-nowrap text-left text-[11px]">
                              {jadwal.startTime} - {jadwal.endTime}
                            </p>
                          </div>

                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    Belum ada jadwal presentasi minggu ini.
                  </p>
                )}
              </div>
            </Card.Content>
          </Card>

          <Card padding="md" className="h-full min-w-0">
            <Card.Header title="Aktivitas Terakhir" />
            <Card.Content className="pb-4">
              <div className="max-h-[420px] overflow-y-auto pr-2">
                {isLoading ? (
                  <p className="p-3 text-sm text-gray-500">
                    Memuat aktivitas...
                  </p>
                ) : error ? (
                  <p className="p-3 text-sm text-red-500">{error}</p>
                ) : aktivitasTerbaru.length ? (
                  aktivitasTerbaru.map((aktivitas) => (
                    <div
                      key={aktivitas.id}
                      className="mt-3 ml-2 mr-2 flex items-center gap-5 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs transition-colors hover:border-gray-300"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
                        <TimerReset size={24} />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[14px] font-semibold text-gray-900">
                          {aktivitas.title}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {aktivitas.detail}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {formatTanggalWaktuJam(aktivitas.datetime)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    Belum ada aktivitas terbaru.
                  </p>
                )}
              </div>
            </Card.Content>
          </Card>

          <Card
            id="presentasi-terjadwal"
            padding="md"
            className="h-full min-w-0 scroll-mt-6 xl:col-span-2"
          >
            <Card.Header title="Presentasi Terjadwal" />
            <Card.Content className="pb-4">
              <div className="max-h-[420px] overflow-y-auto pr-2">
                {isLoadingPresentasiTerjadwal ? (
                  <p className="p-3 text-sm text-gray-500">
                    Memuat presentasi terjadwal...
                  </p>
                ) : errorPresentasiTerjadwal ? (
                  <p className="p-3 text-sm text-red-500">
                    {errorPresentasiTerjadwal}
                  </p>
                ) : presentasiTerjadwal.length ? (
                  presentasiTerjadwal.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="mt-3 ml-2 mr-2 flex items-center gap-5 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs transition-colors hover:border-gray-300"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <PresentationIcon size={24} />
                      </div>

                      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-1.5">
                          <span className="truncate text-sm font-bold text-gray-900 md:text-base">
                            {jadwal.title}
                          </span>

                          <div className="flex flex-nowrap items-center gap-2 whitespace-nowrap text-gray-500">
                            <CalendarArrowRightIcon
                              size={16}
                              className="shrink-0"
                            />
                            <p className="whitespace-nowrap text-[11px] md:text-xs">
                              {formatTanggal(jadwal.date)}
                            </p>
                          </div>

                          <div className="grid grid-cols-[14px_1fr] items-center gap-2 text-gray-500">
                            <Users size={14} className="shrink-0" />
                            <span className="whitespace-nowrap text-left text-[11px] md:text-xs">
                              {jadwal.group}
                            </span>
                          </div>
                        </div>

                        <div className="flex w-[145px] shrink-0 flex-col gap-2">
                          <div className="grid grid-cols-[14px_1fr] items-center gap-2 text-gray-500">
                            <Clock3 size={14} className="shrink-0" />
                            <p className="whitespace-nowrap text-left text-[11px]">
                              {jadwal.startTime} - {jadwal.endTime}
                            </p>
                          </div>

                          <div className="grid grid-cols-[14px_1fr] items-center gap-2 text-gray-500">
                            <MapPin size={14} className="shrink-0" />
                            <span
                              className="truncate text-left text-[11px]"
                              title={jadwal.room}
                            >
                              {jadwal.room}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    Belum ada presentasi terjadwal.
                  </p>
                )}
              </div>
            </Card.Content>
          </Card>
        </div>
      </section>
    </div>
  );
}
