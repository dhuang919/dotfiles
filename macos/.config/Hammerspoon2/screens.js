/** @typedef {"LAPTOP" | "HORIZONTAL" | "VERTICAL"} ScreenKey */

/**
 * Window position and size as fractions (0-1) of the screen's full frame.
 * @typedef {{ top: number, left: number, height: number, width: number }} Ratios
 */

/** @type {Partial<Record<ScreenKey, HSScreen>>} */
const screens = {}

/**
 * IDs of windows that later moveIfOpen calls skip.
 * @type {Record<number, boolean>}
 */
const locked = {}

// Disable window animations since they slow down transitions
hs.window.animationDuration = 0

// Map screens by where they sit relative to the primary display. Coordinates
// start at the top-left of the primary display and y increases downward.
//   LAPTOP     = primary display
//   HORIZONTAL = monitor above the laptop
//   VERTICAL   = monitor to the right of the laptop
const primary = hs.screen.primary()
if (primary) {
  const p = primary.fullFrame
  for (const screen of hs.screen.all()) {
    const f = screen.fullFrame
    if (screen.id === primary.id) {
      screens.LAPTOP = screen
    } else if (f.x >= p.x + p.w) {
      screens.VERTICAL = screen
    } else if (f.y + f.h <= p.y) {
      screens.HORIZONTAL = screen
    }
  }
}

/**
 * Place a window on the given screen. Fullscreen moves the window to the
 * screen and makes it fullscreen. Otherwise the window takes the frame that
 * the ratios give on that screen.
 * @param {HSWindow} win
 * @param {ScreenKey} screenKey
 * @param {Ratios | null} ratios ignored when fullscreen is true
 * @param {boolean} fullscreen
 */
function placeWindow(win, screenKey, ratios, fullscreen) {
  const screen = screens[screenKey]
  if (!screen) {
    return
  }
  if (win.isFullscreen) {
    win.isFullscreen = false
  }
  if (fullscreen || !ratios) {
    win.moveToScreen(screen)
    win.isFullscreen = true
    return
  }
  // The frame is in global coordinates, so this also moves the window to
  // the target screen.
  const f = screen.fullFrame
  win.moveAndResize(
    new HSRect(
      f.x + f.w * ratios.left,
      f.y + f.h * ratios.top,
      f.w * ratios.width,
      f.h * ratios.height
    )
  )
}

/**
 * Find a running app by name, activate it, and place its focused window.
 * If lock is true, the window is marked so subsequent moveIfOpen calls skip it
 * (prevents the same window from being repositioned by later hotkey presses).
 * Locks reset on Hammerspoon reload.
 * @param {string} appName
 * @param {ScreenKey} screenKey
 * @param {Ratios | null} ratios ignored when fullscreen is true
 * @param {boolean} [fullscreen]
 * @param {boolean} [lock]
 * @returns {boolean} true if the window was placed
 */
function moveIfOpen(appName, screenKey, ratios, fullscreen = false, lock = false) {
  const app = hs.application.matchingName(appName)
  if (!app) {
    console.log(`No app found for ${appName}`)
    return false
  }
  app.activate()
  const win = app.focusedWindow
  if (!win) {
    hs.ui.alert(`Window for app ${appName} not found`).show()
    return false
  }
  if (locked[win.id]) {
    hs.ui.alert(`${appName} window locked`).show()
    return false
  }
  if (lock) {
    locked[win.id] = true
  }
  placeWindow(win, screenKey, ratios, fullscreen)
  return true
}

// Print the focused window's position as screen-relative ratios (0-1)
// to the Hammerspoon console for easy copy-pasting into the ratios table.
function printFocusedWindowRatios() {
  const win = hs.window.focusedWindow()
  if (!win || !win.screen || !win.frame) {
    hs.ui.alert("No focused window").show()
    return
  }
  const s = win.screen.fullFrame
  const w = win.frame
  /** @param {number} n */
  const r = (n) => n.toFixed(3)
  // Space-padded colons and commas for easy copy pasting into `ratios`
  console.log(
    `app_name = ${win.application?.name} top: ${r((w.y - s.y) / s.h)}, ` +
      `left: ${r((w.x - s.x) / s.w)}, height: ${r(w.h / s.h)}, width: ${r(w.w / s.w)}`
  )
  hs.ui.alert("Ratios printed to console").show()
}

module.exports = { screens, moveIfOpen, printFocusedWindowRatios }
