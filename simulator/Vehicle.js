import { haversine } from '../shared/geo.js';

export class Vehicle {
  constructor(id, route, startSegment, direction, speed) {
    this.id = id;
    this.route = route;
    this.type = route.type;
    this.speed = speed;
    this.segmentStart = startSegment;
    this.segmentEnd = startSegment + direction;
    this.direction = direction;
    this.progress = 0;
    this.dwellRemaining = 0;
    this.segmentLength = haversine(route.stops[this.segmentStart], route.stops[this.segmentEnd]);
  }

  update(dtSec) {
    if (this.dwellRemaining > 0) {
      this.dwellRemaining -= dtSec;
      return;
    }

    this.progress += (this.speed * dtSec) / this.segmentLength;

    if (this.progress >= 1) this.advanceSegment();
  }

  advanceSegment() {
    this.progress = 0;
    const stops = this.route.stops;

    if (this.segmentEnd === stops.length - 1) {
      this.direction = -1;
      this.segmentStart = stops.length - 1;
      this.segmentEnd = stops.length - 2;
      this.dwellRemaining = 8;
    } else if (this.segmentEnd === 0) {
      this.direction = 1;
      this.segmentStart = 0;
      this.segmentEnd = 1;
      this.dwellRemaining = 8;
    } else {
      this.segmentStart = this.segmentEnd;
      this.segmentEnd += this.direction;
      this.dwellRemaining = 4;
    }

    this.segmentLength = haversine(stops[this.segmentStart], stops[this.segmentEnd]);
  }

  getPosition() {
    const a = this.route.stops[this.segmentStart];
    const b = this.route.stops[this.segmentEnd];
    return {
      lat: a.lat + (b.lat - a.lat) * this.progress,
      lon: a.lon + (b.lon - a.lon) * this.progress,
    };
  }

  getTelemetry() {
    const pos = this.getPosition();
    return {
      vehicleId: this.id,
      routeId: this.route.id,
      type: this.type,
      lat: pos.lat,
      lon: pos.lon,
      speed: this.speed,
      direction: this.direction,
    };
  }
}
