import { addDays, format, startOfWeek } from "date-fns";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { CardJadwal } from "@/types/cardJadwal.types.ts";
const hours = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

const startHour = 6;
const rowHeight = 140;
interface ConflictGroup {
  startTime: string;
  endTime: string;
  schedules: CardJadwal[];
}
export interface ModalJadwal {
  day: string;
  startTime: string;
  isConflict: boolean;
  conflictingSchedules: CardJadwal[];
}

//Helper func, group overlapping
function groupOverlappingSchedules(
  scheduleData: CardJadwal[],
): ConflictGroup[] {
  const sortedSchedules = [...scheduleData].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const conflictGroups: ConflictGroup[] = [];
  sortedSchedules.forEach((schedule) => {
    const lastGroup = conflictGroups[conflictGroups.length - 1];
    if (!lastGroup || schedule.startTime >= lastGroup.endTime) {
      conflictGroups.push({
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        schedules: [schedule],
      });
    } else {
      lastGroup.schedules.push(schedule);
      lastGroup.schedules.sort(
        (a, b) =>
          Number(b.category === "presentation") -
          Number(a.category === "presentation"),
      );

      if (schedule.endTime > lastGroup.endTime) {
        lastGroup.endTime = schedule.endTime;
      }
    }
  });

  return conflictGroups;
}

interface KalenderProps {
  fetchSchedules: () => Promise<CardJadwal[]>;
  onSlotClick: (slot: ModalJadwal) => void;
  onPresentationClick: (schedule: CardJadwal) => void;
  weekStart: Date;
}

export function KalenderTubes({
  fetchSchedules,
  onSlotClick,
  onPresentationClick,
  weekStart,
}: KalenderProps) {
  const [now, setNow] = useState(new Date());
  const [schedules, setSchedules] = useState<CardJadwal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetchSchedules()
      .then(setSchedules)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [fetchSchedules]);
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const timeString = `${String(currentHours).padStart(2, "0")}:${String(currentMinutes).padStart(2, "0")}`;
  const totalHeight = hours.length * rowHeight;
  const weekStartDate = format(weekStart, "yyyy-MM-dd");
  const weekEndDate = format(addDays(weekStart, 5), "yyyy-MM-dd");
  const isCurrentWeek =
    startOfWeek(now, { weekStartsOn: 1 }).getTime() === weekStart.getTime();
  const isWithinHours =
    isCurrentWeek && currentHours >= startHour && currentHours <= 18;
  const visibleSchedules = schedules.filter(
    (schedule) =>
      !schedule.date ||
      (schedule.date >= weekStartDate && schedule.date <= weekEndDate),
  );

  function timeToPixels(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return (h + m / 60 - startHour) * rowHeight;
  }

  function handlerCalendarClick(
    event: React.MouseEvent<HTMLDivElement>,
    day: string,
  ) {
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const clickedMinutes = Math.floor((offsetY / rowHeight) * 60);
    const roundedMinutes = Math.floor(clickedMinutes / 30) * 30;
    const totalMinutes = startHour * 60 + roundedMinutes;
    const safeMinutes = Math.min(totalMinutes, 17 * 60);
    const hour = Math.floor(safeMinutes / 60);
    const minute = safeMinutes % 60;
    const clickedTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    onSlotClick({
      day,
      startTime: clickedTime,
      isConflict: false,
      conflictingSchedules: [],
    });
  }

  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const fullWeek = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const todayDay = isCurrentWeek ? fullWeek[now.getDay()] : "";

  return (
    <div className="relative w-full max-h-[80vh] overflow-y-auto border border-[#E5E7EB] rounded-xl bg-white shadow-xs">
      {isLoading && (
        <div className="absolute inset-0 bg-white/50 z-50 flex items-center justify-center backdrop-blur-[1px]">
          <LoaderCircle className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}
      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-30 grid grid-cols-[80px_repeat(6,1fr)] border-b border-[#E5E7EB]">
        <div className="flex justify-center items-center text-xs py-3 border-r border-[#E5E7EB] bg-white">
          WIB
        </div>
        {days.map((day) => (
          <div
            key={day}
            className={`text-center font-medium text-sm py-4 border-r last:border-r-0 ${
              day === todayDay
                ? "bg-[#DBEAFE] text-[#2563EB]"
                : "bg-white text-[#4B5563]"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div
        className="relative grid grid-cols-[80px_repeat(6,1fr)]"
        style={{ height: `${totalHeight}px` }}
      >
        {isWithinHours && (
          <div
            className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
            style={{
              top: `${timeToPixels(`${currentHours}:${currentMinutes}`)}px`,
            }}
          >
            <div className="w-[80px] flex justify-center">
              <span className="bg-[#2563EB] text-white font-bold text-[11px] px-2 py-0.5 rounded-md">
                {timeString}
              </span>
            </div>
            <div className="w-2 h-2 rounded-full bg-[#2563EB] -ml-1 shrink-0" />
            <div className="flex-1 h-[2px] bg-[#3B82F6]" />
          </div>
        )}

        <div className="relative border-r border-[#E5E7EB]">
          {hours.map((hour, i) => (
            <div
              key={hour}
              className="absolute w-full flex justify-center border-b border-[#E5E7EB] items-start pt-2 text-xs text-[#9CA3AF] font-medium"
              style={{ top: `${i * rowHeight}px`, height: `${rowHeight}px` }}
            >
              {hour}
            </div>
          ))}
        </div>

        {days.map((day) => {
          const isToday = day === todayDay;
          const daySchedules = visibleSchedules
            .filter((item) => item.day === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const conflictGroups = groupOverlappingSchedules(daySchedules);
          const normalScehdules = conflictGroups.filter(
            (group) => group.schedules.length === 1,
          );
          const overlappingGroups = conflictGroups.filter(
            (group) => group.schedules.length > 1,
          );
          return (
            <div
              key={day}
              onClick={(event) => handlerCalendarClick(event, day)}
              className={`relative border-r last:border-r-0 border-[#E5E7EB] cursor-pointer ${
                isToday ? "bg-[#3B82F6]/10" : ""
              }`}
            >
              {hours.map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full border-b border-[#E5E7EB]"
                  style={{
                    top: `${i * rowHeight}px`,
                    height: `${rowHeight}px`,
                  }}
                />
              ))}

              {normalScehdules.map((group, i) => {
                const schedule = group.schedules[0];
                const top = timeToPixels(schedule.startTime);
                const height = Math.max(
                  40,
                  timeToPixels(schedule.endTime) -
                    timeToPixels(schedule.startTime),
                );
                return (
                  <div
                    key={`normal-${i}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (schedule.category === "presentation") {
                        onPresentationClick(schedule);
                      } else {
                        onSlotClick({
                          day,
                          startTime: schedule.startTime,
                          isConflict: true,
                          conflictingSchedules: [schedule],
                        });
                      }
                    }}
                    className={`absolute left-1 right-1 z-10 flex flex-col justify-center gap-1 border-2 rounded-xl p-3 hover:shadow-md transition overflow-hidden ${
                      schedule.category === "presentation"
                        ? "bg-[#FFF3CD] border-[#E8C96A] cursor-pointer"
                        : "bg-white border-[#E5E7EB]"
                    }`}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                    }}
                  >
                    <h3 className="font-bold text-sm text-[#1F2937] leading-tight">
                      {schedule.title}
                    </h3>

                    <p className="font-semibold text-xs text-[#4D77D7]">
                      {schedule.participant}
                    </p>

                    <span className="font-medium text-xs text-[#6B7280]">
                      {schedule.startTime} - {schedule.endTime}
                    </span>

                    {schedule.location && (
                      <span className="text-[10px] text-gray-400">
                        {schedule.location}
                      </span>
                    )}
                  </div>
                );
              })}

              {overlappingGroups.map((group, i) => {
                const top = timeToPixels(group.startTime);
                const height =
                  timeToPixels(group.endTime) -
                  timeToPixels(group.startTime);

                return (
                  <div
                    key={`conflict-${i}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSlotClick({day, startTime: group.startTime, isConflict: true,conflictingSchedules: group.schedules,});
                    }}
                    className="absolute left-1 right-1 z-10 bg-[#FFFDF5] border-2 border-[#EADCA6] rounded-xl p-2 overflow-hidden"
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                    }}
                  >
                    <div className="flex flex-col gap-2 h-full overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {group.schedules.map((schedule, index) => (
                        <div
                          key={`conflict-schedule-${index}`}
                          onClick={(event) => {
                            if (schedule.category === "presentation") {
                              event.stopPropagation();
                              onPresentationClick(schedule);
                            }
                          }}
                          className={`flex flex-col justify-center gap-1 border rounded-lg p-3 ${
                            schedule.category === "presentation"
                              ? "bg-[#FFF3CD] border-[#E8C96A] cursor-pointer"
                              : "bg-white border-[#EADCA6]"
                          }`}
                        >
                          <h3 className="font-bold text-sm text-[#1F2937] leading-tight">
                            {schedule.title}
                          </h3>

                          <p className="font-semibold text-xs text-[#4D77D7]">
                            {schedule.participant}
                          </p>

                          <span className="font-medium text-xs text-[#6B7280]">
                            {schedule.startTime} - {schedule.endTime}
                          </span>

                          {schedule.location && (
                            <span className="text-[10px] text-gray-400">
                              {schedule.location}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
