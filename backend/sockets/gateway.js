export function setupGateway(io, { vehicleRegistry }) {
  io.on('connection', socket => {
    socket.emit('init', vehicleRegistry.getAll());
  });

  return {
    emit(event, data) {
      io.emit(event, data);
    },
  };
}
