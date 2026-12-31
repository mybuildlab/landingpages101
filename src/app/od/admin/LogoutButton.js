"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/od/api/admin/logout", { method: "POST" });
    } finally {
      router.refresh();
      setBusy(false);
    }
  }

  return (
    <button type="button" className="admin-logout" onClick={handleLogout} disabled={busy}>
      Sign out
    </button>
  );
}
