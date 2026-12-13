import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router";
import "./index.css";

import MainLayout from "@/layouts/MainLayout.tsx";
import LoginPage from "./pages/Login.tsx";

// ADMIN PAGES
import AdminDashboard from "@/pages/Admin/Dashboard.tsx";
import AdminManajemenMahasiswa from "@/pages/Admin/ManajemenMahasiswa.tsx";
import AdminManajemenDosen from "@/pages/Admin/ManajemenDosen.tsx";
import AdminManajemenMataKuliah from "@/pages/Admin/ManajemenMataKuliah.tsx";
import AdminPengajuanPengawas from "@/pages/Admin/PengajuanPengawas.tsx";
import AdminManajemenJadwalUjian from "@/pages/Admin/ManajemenJadwalUjian.tsx";
import AdminAktivitas from "@/pages/Admin/Aktivitas.tsx";
import AdminJadwalPresentasi from "@/pages/Admin/JadwalPresentasi.tsx";

// DOSEN PAGES
import DosenDashboard from "@/pages/Dosen/Dosen.tsx";
import DosenTugasBesar from "@/pages/Dosen/TugasBesar.tsx";
import DosenTambahTubes from "@/pages/Dosen/TambahTubes.tsx";
import DosenJadwalUjian from "@/pages/Dosen/JadwalUjian.tsx";
import DosenDetailTubes from "@/pages/Dosen/DetailTubes.tsx";
import DosenJadwalKuliah from "@/pages/Dosen/JadwalKuliah.tsx";
import DosenJadwalKelompok from "@/pages/Dosen/JadwalKelompok.tsx";

// MAHASISWA PAGES
import MahasiswaDashboard from "@/pages/Mahasiswa/Mahasiswa.tsx";
import MahasiswaMataKuliah from "@/pages/Mahasiswa/MataKuliah.tsx";
import MahasiswaJadwalTugas from "@/pages/Mahasiswa/JadwalTugas.tsx";
import MahasiswaTugasBesar from "@/pages/Mahasiswa/TugasBesar.tsx";
import MahasiswaJadwalKuliah from "@/pages/Mahasiswa/JadwalKuliah.tsx";
import MahasiswaJadwalUjian from "@/pages/Mahasiswa/JadwalUjian.tsx";

import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoutes.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import DetailTugasBesar from "@/pages/Mahasiswa/TugasBesar/DetailTugasBesar.tsx";

export function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicRoute />,
        children: [
          {
            path: "/",
            element: <Navigate to="/login" replace />,
          },
          {
            path: "/login",
            element: <LoginPage />,
          },
        ],
      },
      {
        element: <MainLayout />,
        children: [
          {
            element: <ProtectedRoute allowedRoles={["admin"]} />,
            children: [
              {
                path: "/admin",
                children: [
                  { index: true, element: <AdminDashboard /> },
                  {
                    path: "manajemen-mahasiswa",
                    element: <AdminManajemenMahasiswa />,
                  },
                  { path: "manajemen-dosen", element: <AdminManajemenDosen /> },
                  {
                    path: "manajemen-matakuliah",
                    element: <AdminManajemenMataKuliah />,
                  },
                  {
                    path: "pengajuan-pengawas",
                    element: <AdminPengajuanPengawas />,
                  },
                  {
                    path: "manajemen-jadwal-ujian",
                    element: <AdminManajemenJadwalUjian />,
                  },
                  {
                    path: "aktivitas",
                    element: <AdminAktivitas />,
                  },
                  {
                    path: "jadwal-presentasi",
                    element: <AdminJadwalPresentasi />,
                  },
                  {
                    path: "presentasi",
                    element: <Navigate to="/admin/jadwal-presentasi" replace />,
                  },
                ],
              },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["student"]} />,
            children: [
              {
                path: "/mahasiswa",
                children: [
                  { index: true, element: <MahasiswaDashboard /> },
                  { path: "mata-kuliah", element: <MahasiswaMataKuliah /> },
                  { path: "jadwal-kuliah", element: <MahasiswaJadwalKuliah /> },
                  { path: "jadwal-ujian", element: <MahasiswaJadwalUjian /> },
                  {
                    path: "tugas-besar",
                    children: [
                      { index: true, element: <MahasiswaTugasBesar /> },
                      { path: "jadwal", element: <MahasiswaJadwalTugas /> },
                      { path: ":projectId", element: <DetailTugasBesar /> },
                    ],
                  },
                ],
              },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["lecturer"]} />,
            children: [
              {
                path: "/dosen",
                children: [
                  {
                    index: true,
                    element: <DosenDashboard />,
                  },
                  {
                    path: "tugas-besar",
                    children: [
                      {
                        index: true,
                        element: <DosenTugasBesar />,
                      },
                      {
                        path: "tambah",
                        element: <DosenTambahTubes />,
                      },
                      {
                        path: "details/:id",
                        children: [
                          {
                            index: true,
                            element: <DosenDetailTubes />,
                          },
                          {
                            path: "lihat-jadwal-kelompok",
                            element: <DosenJadwalKelompok />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "jadwal-ujian",
                    element: <DosenJadwalUjian />,
                  },
                  {
                    path: "jadwal-kuliah",
                    element: <DosenJadwalKuliah />,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/login" replace />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
