type Kind = 'success' | 'error' | 'info' | 'warning' | 'vital';

export interface CrumbOptions {
  /** Milliseconds. Ignored by 'vital', which never closes by itself. */
  duration?: number;
  /** Label of the 'vital' button. */
  holdText?: string;
}

// Static SVG only: these strings go through innerHTML
const ICONS: Record<Kind, [string, string]> = {
  success: ['#10b981', '<circle cx="16" cy="16" r="13" fill="currentColor" fill-opacity=".12"/><path class="cr-draw" pathLength="1" d="M10.5 16.5l4 4 7.5-8.5"/>'],
  error: ['#ef4444', '<circle cx="16" cy="16" r="13" fill="currentColor" fill-opacity=".12"/><path class="cr-draw" pathLength="1" d="M11.5 11.5l9 9M20.5 11.5l-9 9"/>'],
  info: ['#3b82f6', '<circle cx="16" cy="16" r="13" fill="currentColor" fill-opacity=".12"/><path class="cr-draw" pathLength="1" d="M16 15v7"/><path d="M16 10.5v.1"/>'],
  warning: ['#f59e0b', '<path d="M16 4L29 27H3z" fill="currentColor" fill-opacity=".12"/><path class="cr-draw" pathLength="1" d="M16 13v7"/><path d="M16 23.5v.1"/>'],
  vital: ['#dc2626', '<path d="M16 3l11 4v8c0 7-4.5 11.500-11 14-6.500-2.500-11-7-11-14V7z" fill="currentColor" fill-opacity=".12"/><path class="cr-draw" pathLength="1" d="M16 10v8"/><path d="M16 22v.1"/>'],
};

const CSS = `
.cr-stack{position:fixed;z-index:2147483647;top:16px;inset-inline-end:16px;display:flex;flex-direction:column;
  gap:10px;width:min(92vw,360px)}
.cr{--bg:#fff;--fg:#111827;--line:#e5e7eb;position:relative;overflow:hidden;display:flex;gap:12px;align-items:center;
  padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--fg);
  box-shadow:0 12px 32px #0002;font-size:.9rem;animation:cr-in .22s ease-out}
.dark .cr,[data-theme="dark"] .cr{--bg:#111827;--fg:#f3f4f6;--line:#374151}
.cr-icon{flex:none;width:36px;height:36px;color:var(--c);animation:cr-pop .45s cubic-bezier(.3,1.7,.6,1)}
.cr-draw{stroke-dasharray:1;animation:cr-draw .5s .2s ease-out backwards}
@keyframes cr-pop{from{transform:translateY(10px) scale(.6);opacity:0}}
@keyframes cr-draw{from{stroke-dashoffset:1}}
.cr-text{flex:1;overflow-wrap:anywhere}
.cr button{border:0;background:none;color:inherit;font:inherit;cursor:pointer}
.cr-bar{position:absolute;bottom:0;inset-inline:0;height:3px;background:var(--c);transform-origin:left;
  animation:cr-bar linear forwards}
.cr:hover .cr-bar,.cr:focus-within .cr-bar{animation-play-state:paused}
.cr[data-kind=vital]{border:2px solid var(--c);flex-wrap:wrap}
.cr .cr-hold{position:relative;overflow:hidden;width:100%;padding:8px;border-radius:10px;
  border:1px solid var(--c);font-weight:700;touch-action:none;user-select:none}
.cr-hold::before{content:"";position:absolute;inset:0;background:var(--c);opacity:.25;transform:scaleX(0);
  transform-origin:left}
.cr-hold.cr-on::before{transform:scaleX(1);transition:transform 1.2s linear}
@keyframes cr-in{from{opacity:0;transform:translateY(-10px)}}
@keyframes cr-bar{to{transform:scaleX(0)}}
@media (prefers-reduced-motion:reduce){.cr,.cr-icon,.cr-draw{animation:none}}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function getStack() {
  let style = document.getElementById('cr-style');
  if (!style) {
    style = el('style');
    style.id = 'cr-style';
    document.head.append(style);
  }
  style.textContent = CSS;

  let stack = document.getElementById('cr-stack');
  if (!stack) {
    stack = el('div', 'cr-stack');
    stack.id = 'cr-stack';
    document.body.append(stack);
  }
  return stack;
}

/** Resolves when the toast is closed. */
function show(kind: Kind, message: string, options: CrumbOptions = {}): Promise<void> {
  const [color, shape] = ICONS[kind];
  const toast = el('div', 'cr');
  toast.dataset.kind = kind;
  toast.style.setProperty('--c', color);
  toast.setAttribute('role', kind === 'error' || kind === 'vital' ? 'alert' : 'status');
  const icon = el('span', 'cr-icon');
  icon.innerHTML = `<svg viewBox="0 0 32 32" width="36" height="36" fill="none" stroke="currentColor"
    stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    ${shape}</svg>`;
  toast.append(icon, el('span', 'cr-text', message));

  return new Promise((resolve) => {
    const close = () => {
      toast.remove();
      resolve();
    };

    if (kind === 'vital') {
      // Must be held for 1.2s: no accidental dismissal
      const hold = el('button', 'cr-hold', options.holdText ?? 'Hold to confirm');
      hold.type = 'button';
      let timer: ReturnType<typeof setTimeout> | undefined;
      const start = () => {
        hold.classList.add('cr-on');
        clearTimeout(timer);
        timer = setTimeout(close, 1200);
      };
      const stop = () => {
        hold.classList.remove('cr-on');
        clearTimeout(timer);
      };
      hold.onpointerdown = start;
      hold.onpointerup = hold.onpointerleave = hold.onpointercancel = hold.onblur = stop;
      hold.onkeydown = (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          start();
        }
      };
      hold.onkeyup = stop;
      toast.append(hold);
    } else {
      const x = el('button', '', '×');
      x.type = 'button';
      x.setAttribute('aria-label', 'Close');
      x.onclick = close;
      const bar = el('span', 'cr-bar');
      bar.style.animationDuration = `${options.duration ?? 4000}ms`;
      bar.onanimationend = close; // pauses on hover together with the bar
      toast.append(x, bar);
    }

    getStack().append(toast);
  });
}

export const crumblet = {
  success: (message: string, options?: CrumbOptions) => show('success', message, options),
  error: (message: string, options?: CrumbOptions) => show('error', message, options),
  info: (message: string, options?: CrumbOptions) => show('info', message, options),
  warning: (message: string, options?: CrumbOptions) => show('warning', message, options),
  vital: (message: string, options?: CrumbOptions) => show('vital', message, options),
};