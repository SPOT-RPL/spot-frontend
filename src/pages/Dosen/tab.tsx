
import Card from "@/components/card/Card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup } from "@/components/ui/field";

import {
  Search,
  Plus,
  Trash2,
  Users,
  Check,
  CalendarDays,
} from "lucide-react";

export default function ComponentShowcase() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8 flex flex-col gap-8">

      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-2xl font-bold">
          Component Showcase
        </h1>
        <p className="text-sm text-gray-500">
          Katalog komponen yang tersedia di project SPOT
        </p>
      </div>

      {/* 1. BUTTON */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">1. Button</h2>

        <Card>
          <Card.Content className="flex flex-wrap gap-3 p-5">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="third">Third</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </Card.Content>
        </Card>

        <p className="text-xs text-gray-500">
          Untuk aksi seperti Simpan, Batal, Tambah, dan Hapus.
        </p>
      </section>

      {/* 2. INPUT */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">2. Input</h2>

        <Card>
          <Card.Content className="p-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label>Input Text</Label>
              <Input placeholder="Masukkan nama..." />
            </div>

            <div className="flex flex-col gap-1">
              <Label>Input Number</Label>
              <Input type="number" placeholder="Masukkan angka..." />
            </div>

            <div className="flex flex-col gap-1">
              <Label>Input Date</Label>
              <Input type="date" />
            </div>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <Input
                placeholder="Cari data..."
                className="pl-9"
              />
            </div>
          </Card.Content>
        </Card>
      </section>

      {/* 3. BADGE */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">3. Badge</h2>

        <Card>
          <Card.Content className="p-5 flex flex-wrap gap-3">
            <Badge variant="default">Default</Badge>
            <Badge variant="blue">Terjadwal</Badge>
            <Badge variant="yellow">Pendaftaran</Badge>
            <Badge variant="green">Selesai</Badge>
            <Badge variant="red">Ditolak</Badge>
            <Badge variant="outline">Outline</Badge>
          </Card.Content>
        </Card>
      </section>

      {/* 4. FIELD DAN LABEL */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">4. Field dan Label</h2>

        <Card>
          <Card.Content className="p-5">
            <FieldGroup className="gap-4">
              <Field>
                <Label>Nama Mata Kuliah</Label>
                <Input placeholder="Contoh: Basis Data" />
              </Field>

              <Field>
                <Label>Jumlah Kelompok</Label>
                <Input type="number" placeholder="6" />
              </Field>
            </FieldGroup>
          </Card.Content>
        </Card>
      </section>

      {/* 5. CARD */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">5. Card</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <Card>
            <Card.Header>
              <Card.Title>Card Default</Card.Title>
              <Card.Description>
                Contoh penggunaan Card.
              </Card.Description>
            </Card.Header>

            <Card.Content>
              Isi konten Card.
            </Card.Content>

            <Card.Footer>
              <Button variant="outline">Lihat Detail</Button>
            </Card.Footer>
          </Card>

          <Card variant="outline">
            <Card.Header>
              <Card.Title>Card Outline</Card.Title>
              <Card.Description>
                Contoh Card dengan variant outline.
              </Card.Description>
            </Card.Header>

            <Card.Content>
              Isi konten Card Outline.
            </Card.Content>
          </Card>

        </div>
      </section>

      {/* 6. ICON */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">6. Icon Lucide</h2>

        <Card>
          <Card.Content className="p-5 flex flex-wrap gap-8">
            <div className="flex flex-col items-center gap-2">
              <Search />
              <span className="text-xs text-gray-500">Search</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <Plus />
              <span className="text-xs text-gray-500">Plus</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <Users />
              <span className="text-xs text-gray-500">Users</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <Check />
              <span className="text-xs text-gray-500">Check</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <Trash2 />
              <span className="text-xs text-gray-500">Trash</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <CalendarDays />
              <span className="text-xs text-gray-500">Calendar</span>
            </div>
          </Card.Content>
        </Card>
      </section>

    </div>
  );
}
