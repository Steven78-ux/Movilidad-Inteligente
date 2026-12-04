import axios from 'axios';

export async function postTelemetry(url, telemetry) {
  try {
    await axios.post(url, telemetry);
  } catch (err) {
    console.error(`[simulator] [${telemetry.vehicleId}] Error enviando telemetría: ${err.message}`);
  }
}
