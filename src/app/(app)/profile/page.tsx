"use client";

import { useEffect, useState } from "react";
import { getMyGeolocation, putMyGeolocation } from "@/lib/api/users";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function ProfilePage() {
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const geo = await getMyGeolocation();
        if (geo) {
          setLat(String(geo.lat));
          setLon(String(geo.lon));
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  async function saveLocation(nextLat: number, nextLon: number) {
    setBusy(true);
    setMsg(null);
    try {
      const saved = await putMyGeolocation({ lat: nextLat, lon: nextLon });
      setLat(String(saved.lat));
      setLon(String(saved.lon));
      setMsg({ kind: "success", text: "Location saved." });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to save location" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="text-lg font-semibold">Profile</div>
        <p className="mt-2 text-sm text-zinc-600">
          MVP profile editing currently includes geolocation (used for proximity matching).
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => {
              if (!navigator.geolocation) {
                setMsg({ kind: "error", text: "Geolocation is not supported in this browser." });
                return;
              }
              setBusy(true);
              setMsg(null);
              navigator.geolocation.getCurrentPosition(
                async (pos) => {
                  await saveLocation(pos.coords.latitude, pos.coords.longitude);
                },
                (err) => {
                  setBusy(false);
                  setMsg({ kind: "error", text: err.message || "Failed to get browser location." });
                },
                { enableHighAccuracy: true, timeout: 10000 },
              );
            }}
          >
            Use my location
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Latitude">
            <Input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="e.g. 37.7749" />
          </Field>
          <Field label="Longitude">
            <Input value={lon} onChange={(e) => setLon(e.target.value)} placeholder="e.g. -122.4194" />
          </Field>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button
            disabled={busy || !lat || !lon}
            onClick={async () => {
              await saveLocation(Number(lat), Number(lon));
            }}
          >
            {busy ? "Saving..." : "Save"}
          </Button>
          {msg ? <Alert kind={msg.kind} message={msg.text} /> : null}
        </div>
      </div>
    </div>
  );
}

