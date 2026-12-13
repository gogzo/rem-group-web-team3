/**
 * FIX (design, user-approved): big headings used fixed font sizes, so a long word (often Macedonian:
 * "ПРОФЕСИОНАЛИЗАМ", "РАЗГОВАРАМЕ") wider than its box was broken mid-word (one letter on its own line)
 * or stuck out of the box. fitText() measures the longest word of every `.display` heading (and anything
 * marked `data-fit`) against the width it has; only if it doesn't fit, it lowers that element's font size
 * just enough. Elements that fit keep the design size. Works for design text and database text alike.
 *
 * `data-fit-group` on a container: all fitted elements inside it get the same (smallest) size, so a row of
 * cards keeps matching headings.
 */

const SELECTOR = '.display, [data-fit]'
/** Unbreakable runs: no whitespace; a run may still break after its own hyphen or slash ("3D-визуелизација"). */
// Breaking spaces only: \s would also match the non-breaking space that glueConnectors() inserts.
const RUN = /[^ \t\n\r\-–—/]+[-–—/]?/g

/** Width available to the element's text: its content box (or that of its nearest block ancestor if inline). */
function availableWidth(el: HTMLElement): number {
  let box: HTMLElement | null = el
  while (box && getComputedStyle(box).display === 'inline') box = box.parentElement
  if (!box) return 0
  const cs = getComputedStyle(box)
  return box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
}

/**
 * Widest unbreakable run of text. Runs are found in the element's whole text, across child elements:
 * "РАЗГОВАРАМЕ<span>.</span>" is one run, because the browser cannot break between the word and the dot.
 */
function longestRun(el: HTMLElement): number {
  const nodes: Text[] = []
  const starts: number[] = []
  let all = ''
  // Nearest block-level ancestor (inside el): text in different blocks is on different lines, never one run.
  const blockOf = (n: Node): Element => {
    let e = n.parentElement
    while (e && e !== el && getComputedStyle(e).display === 'inline') e = e.parentElement
    return e ?? el
  }
  let lastBlock: Element | null = null
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const block = blockOf(n)
    if (lastBlock && block !== lastBlock) all += ' '
    lastBlock = block
    starts.push(all.length)
    nodes.push(n)
    all += n.nodeValue ?? ''
  }
  const locate = (pos: number): [Text, number] => {
    let i = starts.length - 1
    while (i > 0 && starts[i] > pos) i--
    return [nodes[i], Math.min(pos - starts[i], nodes[i].length)]
  }
  let longest = 0
  const range = document.createRange()
  for (const m of all.matchAll(RUN)) {
    const [sn, so] = locate(m.index)
    const [en, eo] = locate(m.index + m[0].length - 1)
    range.setStart(sn, so)
    range.setEnd(en, eo + 1)
    longest = Math.max(longest, range.getBoundingClientRect().width)
  }
  return longest
}

/**
 * A lone connector ("&", "/", "·", dash) must not end up alone on a line ("3D RENDERING / & / VISUALIZATION"):
 * join it to the word before with a non-breaking space. Only touches text nodes that change.
 */
const CONNECTOR = /[ \t\n]+([&/·–—-])(?=\s|$)/g
/**
 * FIX (orphans): a one-letter word ("и", "а", English "a") was left alone on a line ("3D РЕНДЕРИРАЊЕ / И /
 * ВИЗУЕЛИЗАЦИЈА"). It is joined to the word after it with a non-breaking space, as Macedonian typesetting does.
 */
const ONE_LETTER = /(^|[ \t\n ])([иаИАaA])[ \t\n]+(?=\S)/g
function glueConnectors(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.nodeValue ?? ''
    const glued = text.replace(CONNECTOR, ' $1').replace(ONE_LETTER, '$1$2 ')
    if (glued !== text) n.nodeValue = glued
  }
}

/** Returns the font size (px) the element ends up with. */
function fit(el: HTMLElement): number {
  glueConnectors(el)
  el.style.fontSize = ''
  const size = parseFloat(getComputedStyle(el).fontSize)
  if (el.getClientRects().length === 0) return size // not rendered (display: none)
  const avail = availableWidth(el)
  if (avail <= 0) return size
  // Measure with word breaking off, so every run lies on one line.
  el.style.overflowWrap = 'normal'
  el.style.wordBreak = 'keep-all'
  const longest = longestRun(el)
  el.style.overflowWrap = ''
  el.style.wordBreak = ''
  if (longest <= avail + 0.5) return size
  const fitted = Math.floor(size * (avail / longest) * 0.98 * 10) / 10
  el.style.fontSize = `${fitted}px`
  return fitted
}

export function fitText(root: ParentNode = document) {
  const sizes = new Map<HTMLElement, { design: number; fitted: number }>()
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
    el.style.fontSize = ''
    const design = parseFloat(getComputedStyle(el).fontSize)
    sizes.set(el, { design, fitted: fit(el) })
  })
  // Groups: scale every member by the same factor as the most-shrunk one.
  root.querySelectorAll<HTMLElement>('[data-fit-group]').forEach((group) => {
    const members = [...group.querySelectorAll<HTMLElement>(SELECTOR)].filter((el) => sizes.has(el))
    const ratio = Math.min(...members.map((el) => sizes.get(el)!.fitted / sizes.get(el)!.design))
    if (ratio >= 1) return
    for (const el of members) el.style.fontSize = `${Math.floor(sizes.get(el)!.design * ratio * 10) / 10}px`
  })
}

/** Refit on resize, after web fonts load, and whenever content changes (tabs, filters, page visits). */
export function watchFitText(): () => void {
  let frame = 0
  const schedule = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => fitText())
  }
  window.addEventListener('resize', schedule)
  document.fonts?.ready.then(schedule)
  document.fonts?.addEventListener?.('loadingdone', schedule)
  // Only text/children changes: fitText itself changes style attributes, which are not observed (no loop).
  const observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', schedule)
    document.fonts?.removeEventListener?.('loadingdone', schedule)
    observer.disconnect()
  }
}
