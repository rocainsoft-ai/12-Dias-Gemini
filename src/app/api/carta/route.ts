import { NextResponse } from "next/server";
import { generarRespuesta, MAX_CARTA_LENGTH } from "@/lib/santa";
import { guardarCartaFirestore, obtenerCartasFirestore } from "@/lib/firestore";

export async function GET() {
  const cartas = await obtenerCartasFirestore();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Datos inválidos en la solicitud." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  const nombreTrimmed = typeof nombre === "string" ? nombre.trim() : "";
  const ciudadTrimmed = typeof ciudad === "string" ? ciudad.trim() : "";
  const cartaTrimmed = typeof carta === "string" ? carta.trim() : "";

  if (!nombreTrimmed || !ciudadTrimmed || !cartaTrimmed) {
    return NextResponse.json(
      {
        error:
          "Por favor completa todos los campos: Tu nombre, Tu ciudad y Tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (cartaTrimmed.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  const respuesta = await generarRespuesta({
    nombre: nombreTrimmed,
    ciudad: ciudadTrimmed,
    carta: cartaTrimmed,
  });

  const registro = {
    id: crypto.randomUUID(),
    nombre: nombreTrimmed,
    ciudad: ciudadTrimmed,
    carta: cartaTrimmed,
    respuesta,
    fecha: new Date().toISOString(),
  };

  // Guardar en Firestore de forma resiliente (si falla, solo se loguea y el usuario recibe su respuesta)
  await guardarCartaFirestore(registro);

  return NextResponse.json({ carta: registro, respuesta }, { status: 201 });
}



