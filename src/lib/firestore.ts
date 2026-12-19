import { Firestore, Timestamp } from "@google-cloud/firestore";

const globalForFirestore = globalThis as typeof globalThis & {
  __firestoreInstance?: Firestore;
};

function getFirestoreInstance(): Firestore {
  if (!globalForFirestore.__firestoreInstance) {
    globalForFirestore.__firestoreInstance = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || "gen-lang-client-0010189759",
    });
  }
  return globalForFirestore.__firestoreInstance;
}

export async function guardarCartaFirestore(registro: {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fecha: string;
}) {
  try {
    const db = getFirestoreInstance();
    await db.collection("cartas").doc(registro.id).set({
      nombre: registro.nombre,
      ciudad: registro.ciudad,
      carta: registro.carta,
      respuesta: registro.respuesta,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error al guardar carta en Firestore:", error);
  }
}

export async function obtenerCartasFirestore(): Promise<
  Array<{
    id: string;
    nombre: string;
    ciudad: string;
    carta: string;
    respuesta: string;
    fecha: string;
  }>
> {
  try {
    const db = getFirestoreInstance();
    const snapshot = await db
      .collection("cartas")
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      let fechaIso = new Date().toISOString();
      if (data.createdAt && typeof data.createdAt.toDate === "function") {
        fechaIso = data.createdAt.toDate().toISOString();
      }
      return {
        id: doc.id,
        nombre: String(data.nombre || ""),
        ciudad: String(data.ciudad || ""),
        carta: String(data.carta || ""),
        respuesta: String(data.respuesta || ""),
        fecha: fechaIso,
      };
    });
  } catch (error) {
    console.error("Error al obtener cartas de Firestore:", error);
    return [];
  }
}
