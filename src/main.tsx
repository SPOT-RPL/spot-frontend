import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";
import App from "./App.tsx";

import MainLayout from "@/layouts/MainLayout.tsx";

import AdminDashboard from "@/pages/Admin/Dashboard.tsx";
import Mahasiswa from "@/pages/Mahasiswa.tsx";
import Dosen from "@/pages/Dosen/Dosen.tsx";
import MataKuliah from "@/pages/MataKuliah.tsx";
import JadwalTugas from "@/pages/JadwalTugas.tsx";
import TugasBesar from "@/pages/TugasBesar.tsx";
import JadwalKuliah from "@/pages/JadwalKuliah.tsx";
import ManajemenMahasiswa from "@/pages/Admin/ManajemenMahasiswa.tsx";
import ManajemenDosen from "@/pages/Admin/ManajemenDosen.tsx";
import LoginPage from "./pages/Login.tsx";
import ManajamenTubes from "@/pages/Admin/ManajemenTubes.tsx";
import DosenTugasBesar from "@/pages/Dosen/TugasBesar.tsx";
import TambahTubes from "@/pages/Dosen/TambahTubes.tsx";
import DetailTubes from "@/pages/Dosen/DetailTubes.tsx";
import JadwalUjian from "@/pages/Dosen/JadwalUjian.tsx";
import TabContoh from "@/pages/Dosen/tab.tsx";

const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <App />,
      },
      {
        path: "/admin",
        children: [
          {
            index: true,
            element: <AdminDashboard />,
          },
          {
            path: "manajemen-mahasiswa",
            element: <ManajemenMahasiswa />,
          },
          {
            path: "manajemen-dosen",
            element: <ManajemenDosen />
          },
          {
            path: "manajemen-tubes",
            element: <ManajamenTubes />
          }
        ]
      },
      {
        path: "/mahasiswa",
        children: [
          {
            index: true,
            element: <Mahasiswa />,
          },
          {
            path: "MataKuliah",
            element: <MataKuliah />,
          },
          {
            path: "JadwalKuliah",
            element: <JadwalKuliah />,
          },
          {
            path: "TugasBesar",
            children: [
              {
                index: true,
                element: <TugasBesar />,
              },
              {
                path: "Jadwal",
                element: <JadwalTugas />,
              },
            ],
          },
        ],
      },
      {
        path: "/dosen",
        children: [
          {
            index: true,
            element: <Dosen />,
          },
          {
            path: "TugasBesar",
            children: [
              {
                index: true,
                element: <DosenTugasBesar />,
              },
              {
                path: "TambahTubes",
                element: <TambahTubes />,
              },
              {
                path: "DetailTubes/:id",
                element: <DetailTubes/>
              },
            ],
          },
          {
            path: "JadwalUjian",
            element: <JadwalUjian/>
          },
        ],
      },
      {
        path: "tab",
        element: <TabContoh />
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
