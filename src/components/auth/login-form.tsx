"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

const uInput =
  "w-full border-b border-faint bg-transparent pb-2 text-[16px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";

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
        <div className="border-l-2 border-brand pl-3 text-[12.5px] leading-relaxed text-body">
          <span className="font-bold text-ink">Mode Demo.</span> Supabase belum
          dikonfigurasi — klik <b>Masuk</b> untuk menjelajah dengan data contoh.
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="eyebrow text-[10.5px] tracking-[0.14em]">
          EMAIL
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
        <label htmlFor="password" className="eyebrow text-[10.5px] tracking-[0.14em]">
          KATA SANDI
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
        className="mt-1 bg-ink py-3.5 text-[12px] font-bold tracking-[0.12em] text-on-ink hover:bg-ink/90 disabled:opacity-60"
      >
        {loading ? "MEMPROSES…" : "MASUK →"}
      </button>

      <p className="text-[12px] text-meta">
        Lupa kata sandi? Hubungi administrator sistem.
      </p>
    </form>
  );
}
