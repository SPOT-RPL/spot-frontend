export interface CardJadwal {
  title: string;
  participant: string;
  startTime: string;
  endTime: string;
  day: string;
  location?: string;
  date?: string;
  category?: "course" | "exam" | "presentation";
  groupId?: number;
}
