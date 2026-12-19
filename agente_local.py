import asyncio
from pathlib import Path
from google.antigravity import Agent, LocalOpenAIAgentConfig, types

IGNORAR = {"node_modules", ".git", ".venv", "__pycache__", "dist", ".next"}
COMANDOS_SALIDA = {"adios", "adiós", "salir", "exit", "quit"}
MAX_CARACTERES_ARCHIVO = 12000


def obtener_estructura(raiz: Path) -> str:
  return "\n".join(
      str(p.relative_to(raiz))
      for p in sorted(raiz.rglob("*"))
      if not any(parte in IGNORAR for parte in p.parts)
  )


def leer_archivo_seguro(raiz: Path, ruta_relativa: str) -> str:
  ruta_limpia = ruta_relativa.strip().strip("\"'")
  objetivo = (raiz / ruta_limpia).resolve()

  if raiz not in objetivo.parents and objetivo != raiz:
    return "Error: la ruta debe estar dentro de la carpeta del proyecto."
  if not objetivo.is_file():
    return f"Error: no se encontró el archivo '{ruta_limpia}'."

  contenido = objetivo.read_text(encoding="utf-8", errors="replace")
  if len(contenido) > MAX_CARACTERES_ARCHIVO:
    contenido = (
        contenido[:MAX_CARACTERES_ARCHIVO]
        + "\n... [contenido truncado para no saturar el contexto]"
    )
  return contenido


async def main() -> None:
  raiz = Path(".").resolve()
  config = LocalOpenAIAgentConfig(
      base_url="http://localhost:11434/v1",
      model="qwen2.5-coder:7b",
      workspaces=[str(raiz)],
      system_prompt=(
          "Eres un asistente de programación experto en Next.js y TypeScript. "
          "Responde siempre en español de forma clara y concisa. "
          f"Estructura actual del proyecto Cartas2Santa:\n{obtener_estructura(raiz)}"
      ),
      capabilities=types.CapabilitiesConfig(
          file_reads=False,
          file_writes=False,
          command_execution=False,
          subagents=False,
          mcp=False,
      ),
  ).lightweight()

  print("Chat iniciado con qwen2.5-coder:7b.")
  print("Comandos: '/leer ruta/archivo [instrucción opcional]' | 'adios' para salir.\n")

  async with Agent(config) as agent:
    while True:
      try:
        mensaje = await asyncio.to_thread(input, "Tú: ")
      except (EOFError, KeyboardInterrupt):
        print("\n¡Hasta luego!")
        break

      texto = mensaje.strip()
      if not texto:
        continue
      if texto.lower() in COMANDOS_SALIDA:
        print("Agente: ¡Adiós!")
        break

      if texto.lower().startswith("/leer"):
        partes = texto.split(maxsplit=2)
        if len(partes) < 2:
          print("Uso: /leer ruta/al/archivo [pregunta opcional]\n")
          continue

        ruta_archivo = partes[1]
        instruccion = (
            partes[2]
            if len(partes) == 3
            else "Analiza este archivo y explícame qué hace."
        )
        contenido = leer_archivo_seguro(raiz, ruta_archivo)
        if contenido.startswith("Error:"):
          print(f"{contenido}\n")
          continue

        texto = (
            f"Archivo `{ruta_archivo}`:\n```\n{contenido}\n```\n\n"
            f"Solicitud: {instruccion}"
        )

      respuesta = await agent.chat(texto)
      print(f"\nAgente: {await respuesta.text()}\n")


if __name__ == "__main__":
  asyncio.run(main())

