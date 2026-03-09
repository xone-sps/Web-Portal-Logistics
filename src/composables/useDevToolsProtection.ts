import { onMounted, onUnmounted } from 'vue'

export function useDevToolsProtection() {
  // Disable right-click context menu
  const disableRightClick = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
    return false
  }

  // Disable DevTools keyboard shortcuts
  const disableDevToolsShortcuts = (e: KeyboardEvent) => {
    const key = e.key?.toLowerCase()

    // F12
    if (e.keyCode === 123 || e.key === 'F12') {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Ctrl+Shift+I (DevTools)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'i' || e.keyCode === 73)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Ctrl+Shift+J (Console)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'j' || e.keyCode === 74)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Ctrl+Shift+C (Inspect Element)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'c' || e.keyCode === 67)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Ctrl+U (View Source)
    if ((e.ctrlKey || e.metaKey) && (key === 'u' || e.keyCode === 85)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Cmd+Option+I (Mac DevTools)
    if (e.metaKey && e.altKey && (key === 'i' || e.keyCode === 73)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Cmd+Option+J (Mac Console)
    if (e.metaKey && e.altKey && (key === 'j' || e.keyCode === 74)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    // Cmd+Option+C (Mac Inspect)
    if (e.metaKey && e.altKey && (key === 'c' || e.keyCode === 67)) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
  }

  // Detect DevTools open (basic detection)
  let devToolsOpen = false
  const checkDevTools = () => {
    const threshold = 160
    const widthThreshold = window.outerWidth - window.innerWidth > threshold
    const heightThreshold = window.outerHeight - window.innerHeight > threshold

    if (widthThreshold || heightThreshold) {
      if (!devToolsOpen) {
        devToolsOpen = true
        console.clear()
        console.log('%c⚠️ ກະລຸນາປິດ DevTools', 'color: red; font-size: 24px; font-weight: bold;')
      }
    } else {
      devToolsOpen = false
    }
  }

  // Clear console periodically
  const clearConsole = () => {
    console.clear()
  }

  let intervalId: number | null = null
  let clearIntervalId: number | null = null

  // Attach immediately
  document.addEventListener('contextmenu', disableRightClick, true)
  document.addEventListener('keydown', disableDevToolsShortcuts, true)

  // Also attach to window
  window.addEventListener('contextmenu', disableRightClick, true)
  window.addEventListener('keydown', disableDevToolsShortcuts, true)

  onMounted(() => {
    // Check for DevTools periodically
    intervalId = window.setInterval(checkDevTools, 1000)

    // Clear console periodically
    clearIntervalId = window.setInterval(clearConsole, 2000)

    // Initial console clear
    console.clear()
  })

  onUnmounted(() => {
    // Remove event listeners
    document.removeEventListener('contextmenu', disableRightClick, true)
    document.removeEventListener('keydown', disableDevToolsShortcuts, true)
    window.removeEventListener('contextmenu', disableRightClick, true)
    window.removeEventListener('keydown', disableDevToolsShortcuts, true)

    // Clear intervals
    if (intervalId) {
      clearInterval(intervalId)
    }
    if (clearIntervalId) {
      clearInterval(clearIntervalId)
    }
  })
}
