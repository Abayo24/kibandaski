"use client";

import { useCallback, useEffect, useState } from "react";
import { inKenya } from "@/data/counties";

export interface Position {
  lat: number;
  lng: number;
  accuracy: number;
}

type Status = "idle" | "locating" | "ok" | "error";

const KEY = "kibandaski:pos";

/**
 * Asks for the visitor's location only when they tap a button. The last
 * position is kept in sessionStorage for this tab only (never sent anywhere
 * except as part of a search or an order the visitor makes).
 */
export function useGeolocation() {
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) {
        const p = JSON.parse(saved) as Position;
        if (typeof p.lat === "number" && typeof p.lng === "number" && inKenya(p.lat, p.lng)) {
          setPosition(p);
          setStatus("ok");
        }
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Your browser can't share location. Choose your county instead.");
      return;
    }
    setStatus("locating");
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy };
        if (!inKenya(p.lat, p.lng)) {
          setStatus("error");
          setError("Your location looks like it's outside Kenya. Choose a county instead.");
          return;
        }
        setPosition(p);
        setStatus("ok");
        try {
          sessionStorage.setItem(KEY, JSON.stringify(p));
        } catch {
          /* ignore */
        }
      },
      (err) => {
        setStatus("error");
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location is blocked. Allow it in your browser settings, or choose your county."
            : err.code === err.TIMEOUT
              ? "Finding you took too long. Try again, or choose your county."
              : "We couldn't find your location. Try again, or choose your county.",
        );
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 120_000 },
    );
  }, []);

  const clear = useCallback(() => {
    setPosition(null);
    setStatus("idle");
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return { position, status, error, locate, clear };
}
