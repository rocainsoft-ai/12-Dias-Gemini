import { GoogleGenAI } from "@google/genai";
export const MAX_CARTA_LENGTH = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

/**
 * Modo de conexión con Gemini:
 * - "vertex": Utiliza Vertex AI con ADC (Application Default Credentials / gcloud auth application-default login)
 * - "apikey": Utiliza una API Key estática de Google AI Studio
 */
const MODO_GEMINI = (process.env.GEMINI_MODE || "vertex") as "vertex" | "apikey";

// Modelo dinámico basado en variables de entorno (con fallback según el modo)
const MODELO_GEMINI =
  process.env.GEMINI_MODEL ||
  (MODO_GEMINI === "vertex" ? "gemini-3.8-flash" : "gemini-3.5-flash-lite");

/**
 * Inicializa el cliente de Google Gen AI según el modo configurado (Vertex AI o API Key).
 */
function obtenerClienteGenAI() {
  if (MODO_GEMINI === "vertex") {
    return new GoogleGenAI({
      vertexai: true,
      project: process.env.GOOGLE_CLOUD_PROJECT || "gen-lang-client-0010189759",
      location: process.env.GEMINI_LOCATION || "global",
    });
  } else {
    return new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }
}

/**
 * Genera una respuesta cálida y festiva de Santa Claus utilizando el SDK @google/genai.
 * Soporta dinámicamente Vertex AI (ADC) o API Key mediante la variable de entorno GEMINI_MODE.
 */
export async function generarRespuesta(input: CartaInput): Promise<string> {
  const ai = obtenerClienteGenAI();

  const prompt = `Actúa como Santa Claus (Papá Noel) que reconozca la ubicación de dónde le escriben y utilice un término o varios en su respuesta que haga un "guiño" a esa ciudad o país. Un niño o persona llamada ${input.nombre} te ha escrito una carta desde ${input.ciudad}. 
El contenido de su carta es: "${input.carta}".

Escribe una respuesta corta, cálida, festiva y mágica desde el Polo Norte (mencionando a los elfos, el taller o a Rodolfo el reno si es apropiado), dándole ánimos y respondiendo con mucho cariño en español.`;

  try {
    const response = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents: prompt,
    });

    if (response) {
      const textoGenerado =
        response.text ||
        response.candidates?.[0]?.content?.parts?.[0]?.text;

      if (textoGenerado) {
        return textoGenerado.trim();
      }
    }
    throw new Error("No se obtuvo texto en la respuesta del modelo.");
  } catch (error) {
    console.error(`Error al generar respuesta con Gemini (Modo: ${MODO_GEMINI}):`, error);
    // Fallback de respaldo por si hay algún problema de red, cuota o credenciales
    return `¡Jójo jó! Querido/a ${input.nombre}, muchas gracias por tu hermosa carta desde ${input.ciudad}. Los elfos y yo la hemos leído con mucha alegría en el Polo Norte. ¡Que tengas una hermosa Navidad!`;
  }
}







