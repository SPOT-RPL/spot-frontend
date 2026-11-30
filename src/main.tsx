import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router";
import "./index.css";
import App from "./App.tsx";

import MainLayout from "@/layouts/MainLayout.tsx";

import AdminDashboard from "@/pages/Admin/Dashboard.tsx";
import Dosen from "@/pages/Dosen/Dosen.tsx";
import ManajemenMahasiswa from "@/pages/Admin/ManajemenMahasiswa.tsx";
import ManajemenDosen from "@/pages/Admin/ManajemenDosen.tsx";
import LoginPage from "./pages/Login.tsx";
import ManajamenTubes from "@/pages/Admin/ManajemenTubes.tsx";
import DosenTugasBesar from "@/pages/Dosen/TugasBesar.tsx";
import TambahTubes from "@/pages/Dosen/TambahTubes.tsx";
import DetailTubes from "@/pages/Dosen/DetailTubes.tsx";
import JadwalUjianDosen from "@/pages/Dosen/JadwalUjian.tsx";
import TabContoh from "@/pages/Dosen/tab.tsx";
import Mahasiswa from "@/pages/mahasiswa/Mahasiswa.tsx";
import MataKuliah from "@/pages/mahasiswa/MataKuliah.tsx";
import JadwalTugas from "@/pages/mahasiswa/JadwalTugas.tsx";
import TugasBesar from "@/pages/mahasiswa/TugasBesar.tsx";
import JadwalKuliah from "@/pages/mahasiswa/JadwalKuliah.tsx";
import JadwalUjian from "@/pages/mahasiswa/JadwalUjian.tsx";
import DetailTugasBesar from "@/pages/mahasiswa/TugasBesar/DetailTugasBesar.tsx";
import DosenJadwalUjian from "@/pages/Dosen/JadwalUjian.tsx";
import TabContoh from "@/pages/Dosen/tab.tsx";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoutes.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";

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
            element: <App />,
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
                    element: <ManajemenMahasiswa />,
                  },
                  { path: "manajemen-dosen", element: <ManajemenDosen /> },
                  { path: "manajemen-tubes", element: <ManajamenTubes /> },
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
                  {
                    index: true,
                    element: <Mahasiswa />,
                  },
                  {
                    path: "JadwalUjian",
                    element: <JadwalUjian />,
                  },
                  {
                    path: "TugasBesar",
                    children: [
                      {
                        index: true,
                        element: <TugasBesar />,
                      },
                      {
                        path: ":projectId",
                        element: <DetailTugasBesar />,
                      },
                      {
                        path: "Jadwal",
                        element: <JadwalTugas />,
                      },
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
                    element: <Dosen />,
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
                        element: <TambahTubes />,
                      },
                      {
                        path: "details/:id",
                        element: <DetailTubes />,
                      },
                    ],
                  },
                  // {
                  //   path: "jadwal-mengajar",
                  //   element:
                  // },
                  {
                    path: "jadwal-ujian",
                    element: <DosenJadwalUjian />,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        path: "tab",
        element: <TabContoh />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
