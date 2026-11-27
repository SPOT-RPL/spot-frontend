import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router";
import "./index.css";
import App from "./App.tsx";

import MainLayout from "@/layouts/MainLayout.tsx";

import AdminDashboard from "@/pages/Admin/Dashboard.tsx";
import Mahasiswa from "@/pages/Mahasiswa.tsx";
import Dosen from "@/pages/Dosen.tsx";
import MataKuliah from "@/pages/MataKuliah.tsx";
import JadwalTugas from "@/pages/JadwalTugas.tsx";
import TugasBesar from "@/pages/TugasBesar.tsx";
import JadwalKuliah from "@/pages/JadwalKuliah.tsx";
import ManajemenMahasiswa from "@/pages/Admin/ManajemenMahasiswa.tsx";
import ManajemenDosen from "@/pages/Admin/ManajemenDosen.tsx";
import LoginPage from "./pages/Login.tsx";
import ManajamenTubes from "@/pages/Admin/ManajemenTubes.tsx";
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
                  { index: true, element: <Mahasiswa /> },
                  { path: "mata-kuliah", element: <MataKuliah /> },
                  { path: "jadwal-kuliah", element: <JadwalKuliah /> },
                  {
                    path: "tugas-besar",
                    children: [
                      { index: true, element: <TugasBesar /> },
                      { path: "jadwal", element: <JadwalTugas /> },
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
                element: <Dosen />,
              },
            ],
          },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
