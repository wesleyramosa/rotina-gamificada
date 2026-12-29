import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center gap-8 pt-10 text-center">
      <div>
        <div className="mb-3 text-5xl">🎯</div>
        <h1 className="text-3xl font-extrabold text-navy">Rotina Gamificada</h1>
        <p className="mt-2 text-slate">
          Tarefas viram missões. A criança marca, os pais aprovam.
        </p>
      </div>

      <div className="flex w-full flex-col gap-4">
        <Link href="/crianca/login" className="card flex items-center gap-4 text-left hover:shadow-lg">
          <span className="text-3xl">🧒</span>
          <span>
            <span className="block text-lg font-extrabold text-navy">Sou criança</span>
            <span className="text-sm text-slate">Ver minhas missões do dia</span>
          </span>
        </Link>

        <Link href="/login" className="card flex items-center gap-4 text-left hover:shadow-lg">
          <span className="text-3xl">👨‍👩‍👧</span>
          <span>
            <span className="block text-lg font-extrabold text-navy">Sou pai / mãe</span>
            <span className="text-sm text-slate">Cadastrar tarefas e aprovar</span>
          </span>
        </Link>
      </div>
    </main>
  );
}
