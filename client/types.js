/**
 * JSDoc typedefs for the five client shapes. This module holds no runtime state.
 *
 * @typedef {Object} HistoryEvent
 * @property {string} id
 * @property {string} kind
 * @property {string} headline Always a string.
 * @property {string[]} refs
 * @property {Object} [construction]
 * @property {Object} [timberHarvest]
 * @property {Object} [foodGathering]
 * @property {Object} [foodNeeds]
 */

/**
 * One chronicle row after parse.
 * Daemon rows have `headline` and nested `events`. They do not have `text`.
 * Local session notes may have `text` and `agent`.
 *
 * @typedef {Object} HistoryEntry
 * @property {number} day Integer >= 0.
 * @property {string} headline Always a string. Never undefined.
 * @property {HistoryEvent[]} events
 * @property {string} timestamp ISO timestamp or empty string.
 * @property {string} [text]
 * @property {string} [agent]
 * @property {string} [author]
 */

/**
 * Parsed canonical world. The loader freezes this object.
 *
 * @typedef {Object} WorldSnapshot
 * @property {true} frozen
 * @property {number} day Integer >= 1 after parse.
 * @property {string} created
 * @property {HistoryEntry[]} history Oldest first.
 * @property {Object[]} plants
 * @property {Object[]} structuresBuilt
 * @property {Object[]} structures
 * @property {Object[]} citizens
 * @property {Object[]} mascots
 * @property {Object[]} factions
 * @property {Object} government `{ type, leader }`
 * @property {Object} chronicle
 * @property {Object} economy
 * @property {Object[]} threats
 * @property {Object[]} wars
 * @property {Object[]} events
 * @property {Object[]} agentActions
 * @property {Object[]} crabAgents
 * @property {Object[]} crabActions
 * @property {Object[]|Object} featuredAgents
 * @property {Object|null} civilizationView
 * @property {Object|null} map
 * @property {Object|null} societyDirector
 * @property {Object|null} gameWonderAgent
 * @property {Object|null} weeklyNarrativeDirector
 * @property {Object[]} landscapeEvents
 * @property {Object[]} convivenciaEvents
 * @property {Object[]} agentMarks
 * @property {Object[]} milestones
 * @property {number} wishes
 * @property {number} totalVisits
 * @property {boolean} shared
 */

/**
 * Visitor-local session. Not written to world-state.json.
 *
 * @typedef {Object} SessionState
 * @property {number} localVisits
 * @property {number} totalTimeSpent
 * @property {boolean} musicMuted
 * @property {boolean} worldLabelsVisible
 * @property {boolean} reducedMotion
 * @property {1|2|3} pace
 * @property {boolean} demo
 * @property {boolean} tour
 * @property {boolean} sharedWorldLoaded
 * @property {boolean} worldReady
 * @property {boolean} offline
 */

/**
 * View onto the world. Owned by the camera module.
 *
 * @typedef {Object} Camera
 * @property {number} x
 * @property {number} y
 * @property {number} scale
 * @property {number} screenW
 * @property {number} screenH
 * @property {number} worldW Always 2304.
 * @property {number} worldH Always 1728.
 * @property {'FREE'|'PANNING'|'SMOOTH_NAV'|'FOLLOWING'|'DEMO_HOLD'|'DEMO_TOUR'} mode
 * @property {boolean} userControlled
 * @property {number|null} navTargetX
 * @property {number|null} navTargetY
 * @property {boolean} minimapZoomed
 */

/**
 * World panel state. Owned by the UI module.
 *
 * @typedef {Object} PanelView
 * @property {boolean} open
 * @property {'overview'|'council'|'settings'} tab
 */

export const WORLD_W = 2304;
export const WORLD_H = 1728;
