import CorrespondenciaClient from "@/components/CorrespondenciaClient";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col relative overflow-hidden">
      {/* Esquinas decoradas con pastoras (Flores de Nochebuena) */}
      <div className="pastora-esquina-tl" aria-hidden="true" />
      <div className="pastora-esquina-tr" aria-hidden="true" />

      {/* Guirnalda de luces navideñas parpadeantes */}
      <div className="luces-navidenas" aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="luz" />
        ))}
      </div>

      <header className="border-b border-[#0d2e1e] bg-[#123826] text-[#FFFDF9] shadow-md relative z-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:px-6 lg:px-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FDE68A]">
                Taller del Polo Norte &bull; Correo Navideño
              </p>
            </div>
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight sm:text-4xl text-[#FFFDF9]">
              La Correspondencia de Santa
            </h1>
          </div>
          <p className="max-w-sm text-sm text-[#E2EFE8]">
            Envía tus buenos deseos al Polo Norte y recibe una postal
            navideña personalizada directamente en tu buzón.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10 lg:px-8 relative z-10">
        <CorrespondenciaClient />
      </main>

      <footer className="border-t border-[#E6D7C3] bg-[#F4EBDC] py-4 text-center text-xs text-[#2C4A3E] font-medium relative z-10 shadow-inner">
        La Correspondencia de Santa &middot; Magia Navideña del Polo Norte 🎄✨
      </footer>
    </div>
  );
}

