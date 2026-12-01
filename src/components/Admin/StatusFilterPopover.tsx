import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type {
  AccountStatusCounts,
  AccountStatusFilter,
} from "@/types/Admin/account";
import { Check, Filter } from "lucide-react";

interface StatusOptionConfig {
  value: AccountStatusFilter;
  dotClassName: string;
  labelClassName: string;
  countKey: keyof AccountStatusCounts;
}

const STATUS_FILTER_OPTIONS: StatusOptionConfig[] = [
  {
    value: "Semua Status",
    dotClassName: "bg-gray-400",
    labelClassName: "text-gray-900",
    countKey: "all",
  },
  {
    value: "Aktif",
    dotClassName: "bg-green-500",
    labelClassName: "text-gray-700",
    countKey: "active",
  },
  {
    value: "Tidak Aktif",
    dotClassName: "bg-red-500",
    labelClassName: "text-gray-700",
    countKey: "inactive",
  },
];

interface StatusFilterPopoverProps {
  selectedStatus: AccountStatusFilter;
  onSelectStatus: (status: AccountStatusFilter) => void;
  counts: AccountStatusCounts;
  description: string;
}

export function StatusFilterPopover({
  selectedStatus,
  onSelectStatus,
  counts,
  description,
}: StatusFilterPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            className="h-9 px-4 rounded-xl flex items-center gap-2 border border-[#E2E8F0]"
          >
            <Filter size={16} className="text-[#1E293B]" />
            <span className="text-[#1E293B] font-bold text-xs">Filter</span>
          </Button>
        }
      />
      <PopoverContent align="end">
        <PopoverHeader className="flex flex-row justify-between items-center">
          <div>
            <PopoverTitle>Filter Status</PopoverTitle>
            <PopoverDescription>{description}</PopoverDescription>
          </div>
          <Button
            variant="ghost"
            onClick={() => onSelectStatus("Semua Status")}
            className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
          >
            RESET
          </Button>
        </PopoverHeader>
        <div className="w-full bg-gray-200 h-px rounded-sm my-1" />
        <div className="flex w-full gap-0.5 flex-col">
          {STATUS_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedStatus === option.value;
            return (
              <Button
                key={option.value}
                variant="ghost"
                onClick={() => onSelectStatus(option.value)}
                className={`${
                  isSelected
                    ? "bg-gray-200/50"
                    : "bg-gray-200/20 hover:bg-gray-300/30"
                } w-full flex px-2.5 py-2 justify-between`}
              >
                <div className="flex flex-row items-center gap-2">
                  <div className={`w-2 h-2 rounded-sm ${option.dotClassName}`} />
                  <div className={`font-semibold text-xs ${option.labelClassName}`}>
                    {option.value}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {counts[option.countKey]}
                  </span>
                  {isSelected && <Check size={16} color="#2563EB" />}
                </div>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
