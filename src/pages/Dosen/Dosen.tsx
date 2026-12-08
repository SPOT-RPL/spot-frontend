import { useEffect, useState } from "react";
import { getCard } from "@/config/cardStat.config.ts";
import Card from "@/components/card/Card";
import { StatCard } from "@/components/card/StatCard";
import { fetchDashboardDosen } from "@/services/Dosen/jadwal";
import {
  CalendarArrowRightIcon,
  TimerReset,
  PresentationIcon,
  Clock3,
  Users,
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
  const cardConfig = getCard("Dosen");
  const [dashboard, setDashboard] = useState<
    Awaited<ReturnType<typeof fetchDashboardDosen>> | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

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

  const statistics = [
    dashboard?.statistics.courses ?? 0,
    dashboard?.statistics.projects ?? 0,
    dashboard?.statistics.jadwal ?? 0,
  ];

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
        {isLoading ? (
          <p>Memuat statistik...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          cardConfig.cards.map((card, index) => (
            <StatCard
              key={card.title}
              item={{ ...card, statistic: statistics[index] ?? 0 }}
            />
          ))
        )}
      </section>

      <section className="w-full min-w-0">
        <div className="grid w-full grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          <Card padding="md" className="h-full min-w-0">
            <Card.Header title="Jadwal Presentasi Minggu Ini" />
            <Card.Content className="pb-4">
              <div className="max-h-[420px] overflow-y-auto pr-2">
                {isLoading ? (
                  <p className="p-3 text-sm text-gray-500">
                    Memuat jadwal presentasi...
                  </p>
                ) : error ? (
                  <p className="p-3 text-sm text-red-500">{error}</p>
                ) : dashboard?.presentation.length ? (
                  dashboard.presentation.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="mt-3 ml-2 mr-2 flex items-center gap-5 rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-2xs transition-colors hover:border-gray-300"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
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
                ) : dashboard?.activities.length ? (
                  dashboard.activities.map((aktivitas) => (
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
                          {aktivitas.nama_lengkap} · {aktivitas.email}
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
        </div>
      </section>
    </div>
  );
}
