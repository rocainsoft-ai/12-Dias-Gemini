import type { CartaRegistro } from "./santa";

const MAX_CARTAS_EN_MEMORIA = 50;

const globalForStore = globalThis as typeof globalThis & {
  __cartasSantaStore?: CartaRegistro[];
};

function getStore(): CartaRegistro[] {
  if (!globalForStore.__cartasSantaStore) {
    globalForStore.__cartasSantaStore = [];
  }
  return globalForStore.__cartasSantaStore;
}

export function agregarCarta(registro: CartaRegistro): void {
  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
