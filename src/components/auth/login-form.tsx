"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

const uInput = "field text-[15px]";

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      router.push(next);
      return;
    }
    setLoading(true);
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      toast.error("Gagal masuk", { description: error.message });
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {!configured && (
        <div className="rounded-lg border border-brand-border bg-brand-soft px-3.5 py-3 text-[12.5px] leading-relaxed text-body">
          <span className="font-bold text-ink">Mode Demo.</span> Supabase belum
          dikonfigurasi — klik <b>Masuk</b> untuk menjelajah dengan data contoh.
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="eyebrow text-[11px] tracking-[0.09em] text-faint">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="admin@ptkecap.co.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required={configured}
          className={uInput}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="eyebrow text-[11px] tracking-[0.09em] text-faint">
          Kata sandi
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required={configured}
          className={uInput}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary btn-block mt-1"
      >
        {loading ? "Memproses…" : "Masuk"}
      </button>

      <p className="text-[12px] text-meta">
        Lupa kata sandi? Hubungi administrator sistem.
      </p>
    </form>
  );
}
