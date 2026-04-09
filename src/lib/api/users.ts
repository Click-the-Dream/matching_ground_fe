import { fetchJson } from "@/lib/api/fetchJson";

export type Geolocation = { lat: number; lon: number };

export async function getMyGeolocation() {
  return await fetchJson<Geolocation | null>("/api/v1/users/me/geolocation");
}

export async function putMyGeolocation(body: Geolocation) {
  return await fetchJson<Geolocation>("/api/v1/users/me/geolocation", { method: "PUT", body });
}
