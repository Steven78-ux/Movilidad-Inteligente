export function setupSocket({ onInit, onTelemetry, onConnect, onDisconnect }) {
  const socket = window.io();

  socket.on('init', list => onInit(list));
  socket.on('telemetry', v => onTelemetry(v));
  socket.on('connect', () => onConnect());
  socket.on('disconnect', () => onDisconnect());

  return socket;
}
