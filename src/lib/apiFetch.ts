import {getCookie} from "@/lib/cookies.ts";
export async function apiFetch(path: string, init:RequestInit={}) {
    const token=getCookie("accessToken");
    if(!token) {
        throw new Error("Token tidak ditemukan, login kembali");
    }
    const headers=new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return fetch(path, {
        ...init,
        headers
    })
}