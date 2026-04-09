"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MatchesRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/people");
  }, [router]);
  return null;
}
