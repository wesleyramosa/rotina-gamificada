"use client";

import { useRouter } from "next/navigation";

export default function SairCrianca() {
  const router = useRouter();
  async function sair() {
    await fetch("/api/crianca/sair", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <button onClick={sair} className="text-sm font-semibold text-slate">
      Sair
    </button>
  );
}
