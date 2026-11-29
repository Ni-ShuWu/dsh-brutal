const modelMenuSelector = '[data-model-menu], [id$="-menu"]'
const effortOptionSelector = 'button[role="menuitemradio"]'
const plainCodeSelector = '.md-code-block pre:not(:has(.line)) > code'
const anchoredMenuSelector = '[role="menu"][data-anchor-side]'
const rangeKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])
const windowsMenuSelector = '[data-windows-menu]'

function styleWindowsMenu() {
  const shadow = document.querySelector(windowsMenuSelector)?.shadowRoot
  if (!shadow) return null
  const style = document.createElement('style')
  style.textContent = `
    [role="menubar"] > button {
      border: 1px solid transparent;
      border-radius: 0;
      color: var(--brutal-secondary);
    }
    [role="menubar"] > button:hover,
    [role="menubar"] > button[aria-expanded="true"] {
      border-color: var(--brutal-stroke);
      border-block-end-color: var(--brutal-accent);
      background: var(--brutal-hover);
      color: var(--brutal-ink);
    }
  `
  shadow.append(style)
  return style
}

function readEffortChoices(menu) {
  if (menu.getAttribute('role') !== 'menu') return null
  if (!menu.hasAttribute('data-model-menu')) {
    // Older Harness releases connect the portaled menu via aria-controls.
    const trigger = document.querySelector(`button[aria-controls="${CSS.escape(menu.id)}"]`)
    if (!trigger?.closest('[data-composer-card]')) return null
  }

  // The effort pane lists radios directly in one group. Model radios have
  // provider-group wrappers, and neither the root nor the detail pane is a match.
  for (const group of menu.children) {
    const options = Array.from(group.children)
    if (options.length && options.every(option => option.matches(effortOptionSelector))) {
      return { group, options }
    }
  }
  return null
}

function optionLabel(option) {
  return option.querySelector('span')?.textContent.trim() || option.textContent.trim()
}

function markPermissionMenu(menu) {
  const anchorName = menu.style.positionAnchor
  if (!anchorName) return

  const anchors = document.querySelectorAll('[data-composer-card] [style*="anchor-name"]')
  for (const anchor of anchors) {
    if (anchor.style.anchorName !== anchorName) continue
    if (anchor.querySelector(':scope > button > [class$="_triggerIcon"]')) {
      menu.setAttribute('data-brutal-permissions', '')
    }
    return
  }
}

function mountEffortSlider(menu, group, onMaximum) {
  const chinese = document.documentElement.lang.toLowerCase().startsWith('zh')
  const title = chinese ? '思考等级' : 'Reasoning effort'
  const wrapper = document.createElement('div')
  const header = document.createElement('div')
  const caption = document.createElement('span')
  const current = document.createElement('span')
  const slider = document.createElement('div')
  const track = document.createElement('span')
  const input = document.createElement('input')
  const limits = document.createElement('div')
  const first = document.createElement('span')
  const last = document.createElement('span')
  wrapper.dataset.brutalEffort = ''
  header.className = 'brutal-effort-header'
  slider.className = 'brutal-effort-slider'
  track.className = 'brutal-effort-track'
  track.setAttribute('aria-hidden', 'true')
  limits.className = 'brutal-effort-limits'
  caption.textContent = title
  input.type = 'range'
  input.min = '0'
  input.step = '1'
  input.dir = 'ltr'
  input.setAttribute('aria-label', title)
  header.append(caption, current)
  slider.append(track, input)
  limits.append(first, last)
  wrapper.append(header, slider, limits)
  group.before(wrapper)

  let choices = []
  let pointerId = null
  let commitTimer = 0
  const originalTabIndexes = new Map()
  const originalAriaHidden = group.getAttribute('aria-hidden')

  function renderValue() {
    const option = choices[input.valueAsNumber]
    const label = option ? optionLabel(option) : '—'
    current.textContent = label
    input.setAttribute('aria-valuetext', label)
    if (pointerId === null) {
      wrapper.style.setProperty('--brutal-progress', `${100 * input.valueAsNumber / Math.max(1, choices.length - 1)}%`)
    }
    wrapper.toggleAttribute('data-maximum', choices.length > 1 && input.valueAsNumber === choices.length - 1)
  }

  function restoreSelection() {
    input.value = String(Math.max(0, choices.findIndex(option => option.getAttribute('aria-checked') === 'true')))
    renderValue()
  }

  function commit() {
    window.clearTimeout(commitTimer)
    commitTimer = 0
    const option = choices[input.valueAsNumber]
    if (!option?.isConnected || option.disabled) {
      restoreSelection()
      return
    }
    if (option.getAttribute('aria-checked') === 'true') return
    option.click()
    if (choices.length > 1 && option === choices.at(-1)) onMaximum()
  }

  input.addEventListener('input', () => {
    renderValue()
    if (pointerId === null) {
      window.clearTimeout(commitTimer)
      commitTimer = window.setTimeout(commit, 450)
    }
  })

  function movePointer(event) {
    if (event.pointerId !== pointerId) return
    const bounds = track.getBoundingClientRect()
    if (!bounds.width) return
    const progress = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
    input.value = String(Math.round(progress * (choices.length - 1)))
    wrapper.style.setProperty('--brutal-progress', `${progress * 100}%`)
    renderValue()
  }

  input.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointerId !== null || input.disabled) return
    event.preventDefault()
    window.clearTimeout(commitTimer)
    commitTimer = 0
    pointerId = event.pointerId
    input.setPointerCapture(pointerId)
    input.focus({ preventScroll: true })
    wrapper.setAttribute('data-dragging', '')
    movePointer(event)
  })

  function endPointer(event) {
    if (event.pointerId !== pointerId) return
    if (event.type === 'pointerup') movePointer(event)
    pointerId = null
    wrapper.removeAttribute('data-dragging')
    if (event.type !== 'pointerup') {
      restoreSelection()
      return
    }
    renderValue()
    commitTimer = window.setTimeout(commit, 90)
  }
  input.addEventListener('pointermove', movePointer)
  input.addEventListener('pointerup', endPointer)
  input.addEventListener('pointercancel', endPointer)
  input.addEventListener('lostpointercapture', endPointer)
  input.addEventListener('keydown', event => {
    if (rangeKeys.has(event.key)) event.stopPropagation()
    if (event.key === 'Enter') {
      event.preventDefault()
      event.stopPropagation()
      commit()
    }
    if (event.key === 'Tab' && !event.shiftKey && commitTimer) commit()
  })

  function redirectFocus(event) {
    if (choices.includes(event.target) && !input.disabled) input.focus({ preventScroll: true })
  }
  menu.addEventListener('focusin', redirectFocus)

  return {
    group,
    update(options) {
      choices = options
      input.max = String(choices.length - 1)
      input.disabled = choices.length < 2 || choices.every(option => option.disabled)
      first.textContent = optionLabel(choices[0])
      last.textContent = choices.length > 1 ? optionLabel(choices.at(-1)) : ''
      for (const option of choices) {
        if (originalTabIndexes.has(option)) continue
        originalTabIndexes.set(option, option.getAttribute('tabindex'))
        option.tabIndex = -1
      }
      if (pointerId === null && !commitTimer) restoreSelection()
      if (group.contains(document.activeElement) && !input.disabled) input.focus({ preventScroll: true })
      group.setAttribute('aria-hidden', 'true')
      group.dataset.brutalEffortOptions = ''
    },
    dispose() {
      window.clearTimeout(commitTimer)
      menu.removeEventListener('focusin', redirectFocus)
      delete group.dataset.brutalEffortOptions
      if (originalAriaHidden === null) group.removeAttribute('aria-hidden')
      else group.setAttribute('aria-hidden', originalAriaHidden)
      for (const [option, tabIndex] of originalTabIndexes) {
        if (tabIndex === null) option.removeAttribute('tabindex')
        else option.setAttribute('tabindex', tabIndex)
      }
      if (wrapper.contains(document.activeElement)) choices.find(option => option.getAttribute('aria-checked') === 'true')?.focus()
      wrapper.remove()
    },
  }
}

function numberPlainCode(code) {
  const pre = code.parentElement
  if (!code.matches(plainCodeSelector)) {
    delete pre.dataset.brutalLines
    return
  }
  const count = code.textContent.split('\n').length
  const gutter = Array.from({ length: count }, (_, index) => String(index + 1)).join('\n')
  if (pre.dataset.brutalLines !== gutter) pre.dataset.brutalLines = gutter
}

function mountOverlay(overlay) {
  overlay.setAttribute('aria-hidden', 'true')

  function dismiss() {
    window.clearTimeout(timeout)
    overlay.remove()
  }
  const timeout = window.setTimeout(dismiss, 1200)
  overlay.addEventListener('animationend', event => {
    if (event.target === overlay && !event.pseudoElement) dismiss()
  })
  document.body.append(overlay)
  return dismiss
}

let introHandled = false

function playIntro(desktop) {
  if (introHandled) return

  if (!desktop) {
    try {
      const key = 'dsh-brutal:intro-seen'
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, '1')
    } catch {
      // A browser that blocks storage can still play the intro once per document.
    }
  }

  let dismiss
  function show() {
    if (desktop && (document.hidden || !document.hasFocus())) return
    window.removeEventListener('focus', show)
    document.removeEventListener('visibilitychange', show)
    if (introHandled) return
    introHandled = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const intro = document.createElement('div')
    intro.dataset.brutalIntro = ''
    const title = document.createElement('span')
    title.textContent = 'DeepSeek Harness'
    intro.append(title)
    dismiss = mountOverlay(intro)
  }
  if (desktop) {
    // Electron can load the renderer while its window is still hidden.
    window.addEventListener('focus', show)
    document.addEventListener('visibilitychange', show)
  }
  show()
  return () => {
    window.removeEventListener('focus', show)
    document.removeEventListener('visibilitychange', show)
    dismiss?.()
  }
}

function apply(ctx) {
  const root = document.documentElement
  const desktop = window.location.protocol === 'dsh-app:' || typeof window.dshDesktopBoot?.ready === 'function'
  const style = document.createElement('style')
  style.id = 'dsh-brutal-theme'
  style.textContent = stylesheet
  document.head.append(style)
  root.setAttribute('data-dsh-brutal', '')
  const dismissIntro = playIntro(desktop)
  let windowsMenuStyle = desktop ? styleWindowsMenu() : null
  let maximumTimer = 0

  function playMaximum() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = document.querySelector('[data-phase][class$="_root"], [data-phase][class*="_root "]')
    if (!canvas) return
    window.clearTimeout(maximumTimer)
    canvas.removeAttribute('data-brutal-maximum')
    void canvas.offsetWidth
    canvas.setAttribute('data-brutal-maximum', '')
    maximumTimer = window.setTimeout(() => canvas.removeAttribute('data-brutal-maximum'), 720)
  }

  const sliders = new Map()
  function refreshMenu(menu) {
    const pane = menu.isConnected ? readEffortChoices(menu) : null
    let slider = sliders.get(menu)
    if (slider && slider.group !== pane?.group) {
      slider.dispose()
      sliders.delete(menu)
      slider = undefined
    }
    if (!pane) return
    if (!slider) {
      slider = mountEffortSlider(menu, pane.group, playMaximum)
      sliders.set(menu, slider)
    }
    slider.update(pane.options)
  }

  const observer = new MutationObserver(records => {
    const menus = new Set()
    const codeBlocks = new Set()
    for (const record of records) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement
      if (!target || target.closest('[data-brutal-effort]')) continue
      const menu = target.closest(modelMenuSelector)
      if (menu) menus.add(menu)

      if (record.type !== 'attributes') {
        const pre = target.closest('.md-code-block pre')
        const code = pre?.querySelector(':scope > code')
        if (code) codeBlocks.add(code)
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || node.hasAttribute('data-brutal-effort')) continue
          if (node.matches(modelMenuSelector)) menus.add(node)
          for (const nested of node.querySelectorAll(modelMenuSelector)) menus.add(nested)
          if (node.matches(anchoredMenuSelector)) markPermissionMenu(node)
          for (const nested of node.querySelectorAll(anchoredMenuSelector)) markPermissionMenu(nested)
          if (node.matches(plainCodeSelector)) codeBlocks.add(node)
          for (const nested of node.querySelectorAll(plainCodeSelector)) codeBlocks.add(nested)
        }
      }
    }
    for (const menu of sliders.keys()) if (!menu.isConnected) menus.add(menu)
    for (const menu of menus) refreshMenu(menu)
    for (const code of codeBlocks) if (code.isConnected) numberPlainCode(code)
    if (desktop && !windowsMenuStyle?.isConnected && records.some(record => record.addedNodes.length)) {
      windowsMenuStyle = styleWindowsMenu()
    }
  })

  for (const menu of document.querySelectorAll(modelMenuSelector)) refreshMenu(menu)
  for (const menu of document.querySelectorAll(anchoredMenuSelector)) markPermissionMenu(menu)
  for (const code of document.querySelectorAll(plainCodeSelector)) numberPlainCode(code)
  observer.observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ['aria-checked', 'disabled', 'role'],
  })

  ctx.on('dispose', () => {
    dismissIntro?.()
    windowsMenuStyle?.remove()
    window.clearTimeout(maximumTimer)
    document.querySelector('[data-brutal-maximum]')?.removeAttribute('data-brutal-maximum')
    observer.disconnect()
    for (const slider of sliders.values()) slider.dispose()
    for (const pre of document.querySelectorAll('[data-brutal-lines]')) delete pre.dataset.brutalLines
    for (const menu of document.querySelectorAll('[data-brutal-permissions]')) delete menu.dataset.brutalPermissions
    root.removeAttribute('data-dsh-brutal')
    style.remove()
  })
}
