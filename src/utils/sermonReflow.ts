const PAGE_TARGET_HEIGHT_PX = 1040;

let sharedMeasureEl: HTMLDivElement | null = null;

function getMeasureElement(textareaEl: HTMLElement): HTMLDivElement {
  const computed = window.getComputedStyle(textareaEl);

  if (!sharedMeasureEl) {
    sharedMeasureEl = document.createElement('div');
    sharedMeasureEl.setAttribute('aria-hidden', 'true');
    sharedMeasureEl.style.position = 'fixed';
    sharedMeasureEl.style.left = '-15000px';
    sharedMeasureEl.style.top = '0';
    sharedMeasureEl.style.visibility = 'hidden';
    sharedMeasureEl.style.pointerEvents = 'none';
    sharedMeasureEl.style.whiteSpace = 'pre-wrap';
    sharedMeasureEl.style.wordBreak = 'break-word';
    sharedMeasureEl.style.overflowWrap = 'break-word';
    sharedMeasureEl.style.boxSizing = 'border-box';
    document.body.appendChild(sharedMeasureEl);
  }

  sharedMeasureEl.style.width = `${textareaEl.clientWidth}px`;
  sharedMeasureEl.style.fontFamily = computed.fontFamily;
  sharedMeasureEl.style.fontSize = computed.fontSize;
  sharedMeasureEl.style.fontWeight = computed.fontWeight;
  sharedMeasureEl.style.lineHeight = computed.lineHeight;
  sharedMeasureEl.style.letterSpacing = computed.letterSpacing;
  sharedMeasureEl.style.tabSize = computed.tabSize || '4';
  return sharedMeasureEl;
}

export function getAvailableSermon1Height(
  articleEl: HTMLElement,
  textareaEl: HTMLElement
): number {
  const articleRect = articleEl.getBoundingClientRect();
  const textRect = textareaEl.getBoundingClientRect();
  const articleStyle = window.getComputedStyle(articleEl);
  const parentStyle = textareaEl.parentElement
    ? window.getComputedStyle(textareaEl.parentElement)
    : null;

  const articlePadBottom = parseFloat(articleStyle.paddingBottom) || 36;
  const parentPadBottom = parentStyle
    ? parseFloat(parentStyle.paddingBottom) || 12
    : 12;

  const topUsed = textRect.top - articleRect.top;
  const bottomReserved = articlePadBottom + parentPadBottom + 4; // +4px for outer border + 1px safety
  const targetHeight = Math.max(PAGE_TARGET_HEIGHT_PX, Math.round(articleRect.width * (297 / 210)));

  return Math.max(60, targetHeight - topUsed - bottomReserved);
}

export function measureTextHeight(
  text: string,
  textareaEl: HTMLElement
): number {
  const el = getMeasureElement(textareaEl);
  el.textContent = text || ' ';
  return el.scrollHeight;
}

/**
 * Finds the maximum prefix index of `text` whose rendered height fits inside `maxHeightPx`.
 * Returns `text.length` if everything fits.
 */
export function findFittingSplitIndex(
  text: string,
  textareaEl: HTMLElement,
  maxHeightPx: number
): number {
  if (!text) return 0;
  if (measureTextHeight(text, textareaEl) <= maxHeightPx) {
    return text.length;
  }

  let low = 0;
  let high = text.length;
  let best = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const slice = text.slice(0, mid);
    const height = measureTextHeight(slice, textareaEl);
    if (height <= maxHeightPx) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  if (best === 0) {
    return 0;
  }

  // Snap backward slightly to avoid breaking mid-word if whitespace/newline is nearby
  const lookbackLimit = Math.max(0, best - 32);
  for (let i = best; i > lookbackLimit; i--) {
    const ch = text[i - 1];
    if (ch === '\n' || ch === ' ' || ch === '\t') {
      return i;
    }
  }

  return best;
}
