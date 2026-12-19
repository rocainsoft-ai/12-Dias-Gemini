"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MAX_CARTA_LENGTH, type CartaRegistro } from "@/lib/santa";

type PestanaBuzon = "postal" | "recientes";

const SUGERENCIAS_RAPIDAS = [
  "Este año me esforcé mucho y deseo salud y alegría para toda mi familia.",
  "Me gustaría recibir un libro de aventuras para leer junto al árbol de Navidad.",
  "Solo quiero pedir paz, abrazos y momentos felices con quienes más quiero.",
  "Prometo dejar leche y galletas calientes para ti, los elfos y Rodolfo.",
];

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function CorrespondenciaClient() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [leyendoVoz, setLeyendoVoz] = useState(false);

  function leerRespuestaSanta(textoOriginal: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Tu navegador no soporta la reproducción de voz.");
      return;
    }

    const synth = window.speechSynthesis;

    if (leyendoVoz) {
      synth.cancel();
      setLeyendoVoz(false);
      return;
    }

    synth.cancel();

    // Limpiar asteriscos, hashtags y símbolos markdown
    const textoLimpio = textoOriginal
      .replace(/[*#_`~[\]()]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(textoLimpio);
    
    // Tono más grave (0.55) para simular voz de adulto mayor / anciano sabio y bonachón,
    // y velocidad ligeramente más pausada (0.85)
    utterance.pitch = 0.55;
    utterance.rate = 0.85;
    utterance.volume = 1.0;

    const voces = synth.getVoices();
    
    // Priorizar voces masculinas o adultas en español latinoamericano (es-MX / es-CO)
    const vozAbuelo = 
      voces.find((v) => (v.lang === "es-MX" || v.lang === "es_MX") && (v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("pablo") || v.name.includes("raul") || v.name.includes("carlos") || v.name.toLowerCase().includes("david"))) ||
      voces.find((v) => v.lang === "es-MX" || v.lang === "es_MX") ||
      voces.find((v) => v.lang === "es-CO" || v.lang === "es_CO") ||
      voces.find((v) => (v.lang.startsWith("es-") || v.lang.startsWith("es_")) && !v.lang.toLowerCase().includes("es-es")) ||
      voces.find((v) => v.lang.startsWith("es"));

    if (vozAbuelo) {
      utterance.voice = vozAbuelo;
      utterance.lang = vozAbuelo.lang;
    } else {
      utterance.lang = "es-MX";
    }

    utterance.onstart = () => setLeyendoVoz(true);
    utterance.onend = () => setLeyendoVoz(false);
    utterance.onerror = () => setLeyendoVoz(false);

    synth.speak(utterance);
  }

  useEffect(() => {
    let activo = true;
    async function cargarRecientes() {
      try {
        const res = await fetch("/api/carta", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRegistro[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial; se reintentará al enviar o cambiar pestaña
      } finally {
        if (activo) setCargandoRecientes(false);
      }
    }
    cargarRecientes();
    return () => {
      activo = false;
    };
  }, []);

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((prev) => {
      const limpio = prev.trim();
      if (!limpio) return texto.slice(0, MAX_CARTA_LENGTH);
      const combinado = `${limpio} ${texto}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreTrim = nombre.trim();
    const ciudadTrim = ciudad.trim();
    const cartaTrim = carta.trim();

    if (!nombreTrim || !ciudadTrim || !cartaTrim) {
      setError(
        "Por favor completa Tu nombre, Tu ciudad y Tu carta para Santa antes de enviarla."
      );
      return;
    }

    if (cartaTrim.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setPestana("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreTrim,
          ciudad: ciudadTrim,
          carta: cartaTrim,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "Ocurrió un problema al enviar tu carta al Polo Norte."
        );
        return;
      }

      setPostalActual(data.carta);
      setCartasRecientes((prev) => [data.carta!, ...prev]);
      setCarta("");
    } catch {
      setError(
        "No pudimos comunicarnos con el Polo Norte. Intenta de nuevo en unos segundos."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
      {/* Panel Izquierdo: Formulario */}
      <section
        aria-labelledby="titulo-formulario"
        className="lg:col-span-5 rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-7 shadow-sm"
      >
        <div className="mb-5 border-b border-[#EFE3D2] pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-semibold tracking-wide text-[#9E1B24] border border-[#F5C6CB]">
            Correo Exprés del Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-2.5 font-serif text-2xl font-bold text-[#1B1410]"
          >
            Escribe tu carta
          </h2>
          <p className="mt-1 text-sm text-[#5A4A42]">
            Cuéntale a Santa tus deseos desde cualquier lugar del mundo.
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="nombre"
              className="block text-sm font-semibold text-[#2B201A] mb-1.5"
            >
              Tu nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej. Sofía"
              maxLength={80}
              required
              disabled={enviando}
              className="w-full rounded-xl border border-[#D8C5AE] bg-white px-3.5 py-2.5 text-base text-[#231915] placeholder:text-[#8E7B70] focus:border-[#9E1B24] focus:outline-none focus:ring-2 focus:ring-[#9E1B24]/20 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="block text-sm font-semibold text-[#2B201A] mb-1.5"
            >
              Tu ciudad
            </label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              value={ciudad}
              onChange={(e) => {
                setCiudad(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej. San José"
              maxLength={80}
              required
              disabled={enviando}
              className="w-full rounded-xl border border-[#D8C5AE] bg-white px-3.5 py-2.5 text-base text-[#231915] placeholder:text-[#8E7B70] focus:border-[#9E1B24] focus:outline-none focus:ring-2 focus:ring-[#9E1B24]/20 disabled:opacity-60"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="carta"
                className="block text-sm font-semibold text-[#2B201A]"
              >
                Tu carta para Santa
              </label>
              <span
                className={`text-xs font-medium ${
                  carta.length >= MAX_CARTA_LENGTH
                    ? "text-[#9E1B24]"
                    : "text-[#6D5B52]"
                }`}
              >
                {carta.length} / {MAX_CARTA_LENGTH}
              </span>
            </div>
            <textarea
              id="carta"
              name="carta"
              rows={5}
              value={carta}
              onChange={(e) => {
                setCarta(e.target.value.slice(0, MAX_CARTA_LENGTH));
                if (error) setError(null);
              }}
              placeholder="Querido Santa, este año me gustaría..."
              maxLength={MAX_CARTA_LENGTH}
              required
              disabled={enviando}
              className="w-full resize-y rounded-xl border border-[#D8C5AE] bg-white px-3.5 py-2.5 text-base leading-relaxed text-[#231915] placeholder:text-[#8E7B70] focus:border-[#9E1B24] focus:outline-none focus:ring-2 focus:ring-[#9E1B24]/20 disabled:opacity-60"
            />
          </div>

          {/* Chips de sugerencias rápidas */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D5B52] mb-2">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={enviando}
                  onClick={() => aplicarSugerencia(sugerencia)}
                  className="text-left rounded-lg border border-[#DECBB3] bg-[#FAF3E6] px-2.5 py-1.5 text-xs font-medium text-[#3D2E27] transition hover:border-[#B45309] hover:bg-[#F5E6CB] focus:outline-none focus:ring-2 focus:ring-[#B45309]/30 disabled:opacity-50 cursor-pointer"
                >
                  + {sugerencia.slice(0, 44)}...
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#F5C2C7] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#842029]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-xl bg-[#9E1B24] px-5 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#7F141B] focus:outline-none focus:ring-4 focus:ring-[#9E1B24]/30 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {enviando
              ? "Los elfos están entregando tu carta..."
              : "Enviar carta al Polo Norte"}
          </button>
        </form>
      </section>

      {/* Panel Derecho: Buzón Postal Navideño */}
      <section
        aria-label="Buzón postal navideño"
        className="lg:col-span-7 rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] shadow-sm overflow-hidden"
      >
        {/* Cabecera de pestañas */}
        <div className="flex items-center justify-between border-b border-[#EFE3D2] bg-[#FAF3E8] px-4 sm:px-6 pt-3">
          <div className="flex gap-2" role="tablist" aria-label="Vistas del buzón">
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "postal"}
              onClick={() => setPestana("postal")}
              className={`rounded-t-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                pestana === "postal"
                  ? "bg-[#FFFDF9] text-[#9E1B24] border-t border-x border-[#E6D7C3] -mb-px"
                  : "text-[#5A4A42] hover:text-[#231915]"
              }`}
            >
              Postal de Santa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "recientes"}
              onClick={() => setPestana("recientes")}
              className={`rounded-t-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer inline-flex items-center gap-2 ${
                pestana === "recientes"
                  ? "bg-[#FFFDF9] text-[#14532D] border-t border-x border-[#E6D7C3] -mb-px"
                  : "text-[#5A4A42] hover:text-[#231915]"
              }`}
            >
              <span>Cartas recientes</span>
              <span className="rounded-full bg-[#E8DCC9] px-2 py-0.5 text-xs font-bold text-[#3D2E27]">
                {cartasRecientes.length}
              </span>
            </button>
          </div>
        </div>{/* Contenido del Buzón */}
        <div className="p-5 sm:p-7">
          {pestana === "postal" ? (
            enviando ? (
              <div
                aria-live="polite"
                className="flex flex-col items-center justify-center py-14 text-center"
              >
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#F3D8DA] border-t-[#9E1B24]" />
                <p className="mt-4 font-serif text-xl font-semibold text-[#9E1B24]">
                  Los elfos están entregando tu carta...
                </p>
                <p className="mt-1 text-sm text-[#5A4A42]">
                  Preparando el sello del Polo Norte y la respuesta de Santa.
                </p>
              </div>
            ) : postalActual ? (
              <article className="borde-postal rounded-2xl p-1.5 shadow-sm">
                <div className="rounded-xl bg-[#FFFDF8] p-5 sm:p-7">
                  {/* Encabezado tipo postal */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#D8C5AE] pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#14532D]">
                        Correo Oficial del Polo Norte
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-bold text-[#1B1410]">
                        Postal para {postalActual.nombre}
                      </h3>
                      <p className="text-sm text-[#5A4A42]">
                        Destino:{" "}
                        <span className="font-semibold text-[#231915]">
                          {postalActual.ciudad}
                        </span>
                      </p>
                    </div>

                    {/* Contenedor de Estampilla y Botón de Voz de Santa */}
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#9E1B24] bg-[#FEF2F2] px-3.5 py-2 text-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#9E1B24]">
                          Polo Norte
                        </span>
                        <span className="text-[11px] font-medium text-[#6D282D]">
                          Vía Trineo Exprés
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cuerpo de la respuesta */}
                  <div className="mt-5 space-y-4">
                    {/* Botón de Voz de Santa */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => leerRespuestaSanta(postalActual.respuesta)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition cursor-pointer ${
                          leyendoVoz
                            ? "bg-[#9E1B24] text-white animate-pulse"
                            : "bg-[#FEF2F2] text-[#9E1B24] border border-[#F5C6CB] hover:bg-[#FEE2E2]"
                        }`}
                        title="Escuchar con la voz de Santa Claus"
                      >
                        <span>{leyendoVoz ? "⏹ Detener voz" : "🔊 Escuchar a Santa Claus"}</span>
                      </button>
                    </div>

                    <p className="font-serif text-base sm:text-lg leading-relaxed text-[#231915]">
                      {postalActual.respuesta}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#EFE3D2]">
                      <p className="font-serif italic text-base font-semibold text-[#9E1B24]">
                        Con cariño, Santa Claus y los elfos
                      </p>
                      <span className="text-xs text-[#6D5B52]">
                        {formatearFecha(postalActual.fecha)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D8C5AE] bg-[#FAF6EE] px-6 py-14 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-xl font-bold text-[#9E1B24] border border-[#F5C6CB]">
                  ✉
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1B1410]">
                  Tu buzón está esperando
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#5A4A42]">
                  Completa el formulario de la izquierda y presiona{" "}
                  <span className="font-semibold text-[#231915]">
                    &ldquo;Enviar carta al Polo Norte&rdquo;
                  </span>{" "}
                  para recibir aquí la postal de Santa.
                </p>
              </div>
            )
          ) : cargandoRecientes ? (
            <p className="py-10 text-center text-sm text-[#5A4A42]">
              Consultando el buzón del Polo Norte...
            </p>
          ) : cartasRecientes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8C5AE] bg-[#FAF6EE] px-6 py-12 text-center">
              <p className="font-serif text-lg font-semibold text-[#1B1410]">
                Aún no hay cartas en el buzón
              </p>
              <p className="mt-1 text-sm text-[#5A4A42]">
                Sé la primera persona en enviar una carta a Santa hoy.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {cartasRecientes.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-[#E6D7C3] bg-[#FFFDF8] p-4 sm:p-5 transition hover:border-[#D4B998]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-base font-bold text-[#1B1410]">
                        {item.nombre}
                      </span>
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#14532D] border border-[#BBF7D0]">
                        {item.ciudad}
                      </span>
                    </div>
                    <time
                      dateTime={item.fecha}
                      className="text-xs text-[#6D5B52]"
                    >
                      {formatearFecha(item.fecha)}
                    </time>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#3D2E27]">
                    &ldquo;{item.carta}&rdquo;
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F1E6D6] pt-2.5">
                    <span className="text-xs font-medium text-[#14532D]">
                      Respondida por Santa Claus
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPostalActual(item);
                        setPestana("postal");
                      }}
                      className="text-xs font-semibold text-[#9E1B24] hover:underline cursor-pointer"
                    >
                      Ver postal completa →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
