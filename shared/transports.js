/**
 * @type {Record<import('./types.js').TransportType, import('./types.js').Transport>}
 */
export const transports = {
  metro: { type: 'metro', label: 'Metro', color: '#e63946', dashArray: null, emoji: '🚇' },
  bus: { type: 'bus', label: 'Superficial', color: '#1d3557', dashArray: '6 8', emoji: '🚌' },
};

/**
 * @param {string} type
 * @returns {import('./types.js').Transport}
 */
export function transportFor(type) {
  return transports[type] ?? transports.bus;
}
