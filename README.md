# La Correspondencia de Santa 🎅🎄

Aplicación web interactiva desarrollada con **Next.js 16**, **TypeScript**, **Tailwind CSS** y **Google GenAI (Gemini)**, conectada a **Google Cloud Firestore** y desplegada en **Google Cloud Run**.

Permite a los niños y entusiastas de la Navidad enviar su carta al Polo Norte, recibir una postal navideña personalizada generada por Inteligencia Artificial con el tono entrañable de Santa Claus, explorar las cartas recientes del buzón y **escuchar la respuesta con la voz oficial de Santa** mediante la API de síntesis de voz del navegador (*SpeechSynthesis*).

---

## ✨ Características Principales

- **Buzón Exprés del Polo Norte:** Formulario interactivo con sugerencias rápidas de cartas navideñas.
- **Generador de Postales con IA:** Integración con Google GenAI para redactar respuestas mágicas y personalizadas desde el Polo Norte.
- **Audio de la Voz de Santa:** Reproductor de voz integrado que ajusta el tono y la entonación para simular la voz bonachona de Santa Claus.
- **Historial de Cartas Recientes:** Consulta en tiempo real de las postales enviadas al buzón guardadas en Google Cloud Firestore.
- **Estética Navideña Tradicional:** Diseño visual rústico y acogedor con bordes festivos, estampillas y paleta cálida.

---

## 🛠️ Tecnologías Utilizadas

- **Frontend & Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS.
- **Inteligencia Artificial:** `@google/genai` (SDK oficial de Gemini).
- **Base de Datos:** Google Cloud Firestore.
- **Despliegue & Contenedores:** Docker (standalone) y Google Cloud Run.

---

## 🚀 Despliegue en Local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Configura tus credenciales de Gemini y Firebase en un archivo `.env.local`:
   ```env
   GEMINI_API_KEY=tu_api_key
   FIREBASE_PROJECT_ID=tu_proyecto
   # ...
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

