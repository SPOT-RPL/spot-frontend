import { type LucideIcon } from 'lucide-react';

export interface StatisticResponse {
  jumlahDosen: number;
  jumlahMahasiswa: number;
  jumlahPresentasi: number;
  jumlahTugasBesar: number;
}

export interface CardItemConfig {
  key: keyof StatisticResponse;
  title: string;
  unit: string;
  path: string;
  icon: LucideIcon;
}
