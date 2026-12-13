import { getCookie } from "@/lib/cookies";
import type { CardJadwal } from "@/types/cardJadwal.types";
import type {
  DetailTubesData,
  GroupScheduleResponse,
  KelompokTubesCard,
  ProjectDetailResponse,
  ProjectGroupResponse,
  ProjectStudentOption,
  ProjectStudentResponse,
  SaveGroupScheduleRequest,
  TugasBesarDosenCard,
  TugasBesarDosenResponse,
  UpdateProjectGroupMembers,
  UpdateProjectStatus,
  UpdateProjectTimeline,
} from "@/types/Dosen/dosen";

function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

export async function fetchTugasBesarDosen(): Promise<TugasBesarDosenCard[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/projects", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data tugas besar",
    );
  }

  return (data as TugasBesarDosenResponse[]).map((project) => ({
    id: project.id_tubes,
    title: `${project.kelas.matakuliah.nama_mk} - Kelas ${project.kelas.nama_kelas}`,
    status: project.status_tugas_besar,
    description: project.deskripsi,
    registration: `${formatTanggal(project.pendaftaran_mulai)} - ${formatTanggal(project.pendaftaran_akhir)}`,
    groups: project.jumlah_kel,
    students: project.jumlah_mahasiswa,
  }));
}

export async function fetchDetailTubes(projectId: number,) : Promise<DetailTubesData>{
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/${projectId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data detail tugas besar",
    );
  }

  const project = data as ProjectDetailResponse;

  return{
    id: project.id_tubes,
    mataKuliah: `${project.kelas.matakuliah.nama_mk} (${project.kelas.nama_kelas})`,
    dosen: project.kelas.dosen.pengguna.nama_lengkap,
    kelas: `Kelas ${project.kelas.nama_kelas}`,
    statusTugasBesar: project.status_tugas_besar,
    statusPendaftaran: project.status_pendaftaran,
    deskripsi: project.deskripsi,
    tanggalMulai: project.pendaftaran_mulai.slice(0, 10),
    tanggalSelesai: project.pendaftaran_akhir.slice(0, 10),
    jumlahKelompok: project.jumlah_kel,
    maksimalAnggota: project.maksimal_kel,
  };
}

export async function fetchKelompokTubes(projectId: number, kapasitas: number,): Promise<KelompokTubesCard[]>{
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/${projectId}/groups`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data daftar kelompok",
    );
  }

  return [...(data as ProjectGroupResponse[])]
    .sort((a, b) => a.id_kelompok - b.id_kelompok)
    .map((group, index) => {
      const jadwal = group.jadwalPresentasi;

      return {
        id: group.id_kelompok,
        nama: `Kelompok ${index + 1}`,
        status: group.statusKelompok === "Penuh" ? "Lengkap" : "Terbuka",
        kapasitas,
        anggota: group.anggotaKelompok.map((member) => {
          const nama = member.mahasiswa.pengguna.nama_lengkap;

          return {
            id: member.npm_mahasiswa,
            nama,
            initial: nama
              .split(" ")
              .slice(0, 2)
              .map((kata) => kata[0])
              .join("")
              .toUpperCase(),
          };
        }),
        jadwal: jadwal
          ? {
              tanggal: jadwal.tanggal.slice(0, 10),
              jamMulai: jadwal.jam_mulai,
              jamSelesai: jadwal.jam_selesai,
              ruangan: jadwal.ruangan.nama_ruangan,
            }
          : null,
      };
    });
}

export async function fetchProjectStudents(
  projectId: number,
): Promise<ProjectStudentOption[]> {
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/${projectId}/students`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil daftar mahasiswa kelas",
    );
  }

  return (data as ProjectStudentResponse[]).map((student) => ({
    npm: student.npm,
    nama: student.fullName,
    initial: student.fullName
      .split(" ")
      .slice(0, 2)
      .map((kata) => kata[0])
      .join("")
      .toUpperCase(),
  }));
}

export async function updateProjectGroupMembers(
  groupId: number,
  payload: UpdateProjectGroupMembers,
): Promise<void> {
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/groups/${groupId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menyimpan anggota kelompok",
    );
  }
}

function formatHari(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

export async function fetchJadwalKalenderKelompok(
  projectId: number,
  groupId: number,
): Promise<CardJadwal[]> {
  const token = getCookie("accessToken");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const [scheduleResponse, groupsResponse] = await Promise.all([
    fetch(`/api/projects/groups/${groupId}/schedule`, {
      method: "GET",
      headers,
    }),
    fetch(`/api/projects/${projectId}/groups`, {
      method: "GET",
      headers,
    }),
  ]);

  const scheduleData = await scheduleResponse.json();
  const groupsData = await groupsResponse.json();

  if (!scheduleResponse.ok) {
    throw new Error(
      scheduleData.message ||
        scheduleData.error ||
        "Gagal mengambil jadwal anggota kelompok",
    );
  }

  if (!groupsResponse.ok) {
    throw new Error(
      groupsData.message ||
        groupsData.error ||
        "Gagal mengambil jadwal presentasi kelompok",
    );
  }

  const memberSchedules = (scheduleData as GroupScheduleResponse[]).flatMap(
    (member) => [
      ...member.courseSchedules.flatMap((schedules) =>
        schedules.map((schedule) => ({
          title: `${schedule.namaMK} - Kelas ${schedule.namaKelas}`,
          participant: member.name,
          day: schedule.hari,
          startTime: schedule.jam_mulai,
          endTime: schedule.jam_akhir,
          location: schedule.namaRuangan,
          category: "course" as const,
        })),
      ),
      ...member.examSchedules.flatMap((schedules) =>
        schedules.map((schedule) => ({
          title: `Ujian ${schedule.namaMK} - Kelas ${schedule.namaKelas}`,
          participant: member.name,
          day: formatHari(schedule.tanggal),
          startTime: schedule.jam_mulai,
          endTime: schedule.jam_selesai,
          location: schedule.namaRuangan,
          date: schedule.tanggal.slice(0, 10),
          category: "exam" as const,
        })),
      ),
    ],
  );

  const selectedGroup = (groupsData as ProjectGroupResponse[]).find(
    (group) => group.id_kelompok === groupId,
  );
  const presentationSchedules = selectedGroup?.jadwalPresentasi
    ? [
        {
          title: `Presentasi Kelompok ${groupId}`,
          participant: selectedGroup.anggotaKelompok
            .map((member) => member.mahasiswa.pengguna.nama_lengkap)
            .join(", "),
          day: formatHari(selectedGroup.jadwalPresentasi.tanggal),
          startTime: selectedGroup.jadwalPresentasi.jam_mulai,
          endTime: selectedGroup.jadwalPresentasi.jam_selesai,
          location: selectedGroup.jadwalPresentasi.ruangan.nama_ruangan,
          date: selectedGroup.jadwalPresentasi.tanggal.slice(0, 10),
          category: "presentation" as const,
        },
      ]
    : [];

  return [...memberSchedules, ...presentationSchedules];
}

export async function deleteJadwalPresentasiKelompok(
  groupId: number,
): Promise<void> {
  const token = getCookie("accessToken");
  const response = await fetch(`/api/projects/groups/${groupId}/schedule`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(
      data.message || data.error || "Gagal membatalkan jadwal presentasi",
    );
  }
}

export async function saveJadwalPresentasiKelompok(
  groupId: number,
  payload: SaveGroupScheduleRequest,
): Promise<void> {
  const token = getCookie("accessToken");
  const response = await fetch(`/api/projects/groups/${groupId}/schedule`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menyimpan jadwal presentasi",
    );
  }
}

export async function UpdateTimelinePendaftaran(projectId: number, payload: UpdateProjectTimeline,): Promise<void> {
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/${projectId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menyimpan pengaturan pendaftaran",
    );
  }
}

export async function UpdateStatusTugasBesar(
  projectId: number,
  payload: UpdateProjectStatus,
): Promise<void> {
  const token = getCookie("accessToken");

  const response = await fetch(`/api/projects/${projectId}/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal memperbarui status tugas besar",
    );
  }
}

  export async function deleteTugasBesarDosen(projectId: number): Promise<void>{
    const token = getCookie("accessToken");

    const response = await fetch(`/api/lecturer/${projectId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menghapus tugas besar",
    );
  }
  }
