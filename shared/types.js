/**
 * @typedef {'metro' | 'bus'} TransportType
 */

/**
 * @typedef {Object} LatLng
 * @property {number} lat
 * @property {number} lon
 */

/**
 * @typedef {Object} Stop
 * @property {string} id
 * @property {string} name
 * @property {number} lat
 * @property {number} lon
 * @property {number} [seq]
 * @property {number} [dist]
 */

/**
 * @typedef {Object} Route
 * @property {string} id
 * @property {string} name
 * @property {TransportType} type
 * @property {string} [color]
 * @property {Stop[]} stops
 */

/**
 * @typedef {Object} VehicleTelemetry
 * @property {string} vehicleId
 * @property {string} routeId
 * @property {TransportType} type
 * @property {number} lat
 * @property {number} lon
 * @property {number} speed
 * @property {1 | -1} direction
 * @property {number} [timestamp]
 * @property {number} [segmentStart]
 * @property {number} [segmentEnd]
 * @property {number} [progress]
 */

/**
 * @typedef {Object} VehicleState
 * @property {string} vehicleId
 * @property {string} routeId
 * @property {TransportType} type
 * @property {number} lat
 * @property {number} lon
 * @property {number} speed
 * @property {1 | -1} direction
 * @property {number} timestamp
 * @property {number} [segmentStart]
 * @property {number} [segmentEnd]
 * @property {number} [progress]
 */

/**
 * @typedef {Object} EtaResult
 * @property {number} etaSec
 * @property {'high' | 'low'} confidence
 * @property {string} [label]
 */

/**
 * @typedef {Object} WalkResult
 * @property {number} walkSec
 * @property {number} walkMin
 */

/**
 * @typedef {Object} BestStopCandidate
 * @property {Stop} stop
 * @property {Route} route
 * @property {VehicleState} vehicle
 * @property {number} walkSec
 * @property {number} etaSec
 * @property {number} waitSec
 * @property {number} boardAtMs
 */

/**
 * @typedef {Object} BestStopResult
 * @property {BestStopCandidate | null} best
 * @property {BestStopCandidate[]} top3
 */

/**
 * @typedef {Object} Transport
 * @property {TransportType} type
 * @property {string} label
 * @property {string} color
 * @property {string | null} dashArray
 * @property {string} emoji
 */

/**
 * @typedef {Object} AppConfig
 * @property {number} port
 * @property {string} nodeEnv
 * @property {boolean} isProduction
 * @property {string} telemetryToken
 * @property {string[]} allowedOrigins
 * @property {boolean} socketAuth
 * @property {number} telemetryMaxBytes
 * @property {string} routesDataPath
 */

export {};
