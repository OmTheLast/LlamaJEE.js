import '../labs/equation-motion/motion.js';
import '../labs/equation-motion/player.js';
import templateText from '../labs/equation-motion/index.html?raw';
import playerCSS from '../labs/equation-motion/style.css?inline';
import { motionGraph } from './motion-graph.js';

// The template comes from the bundled lab. Model output only enters text nodes.
const template = document.createElement('template');
template.innerHTML = templateText;
const round = x => Number(x.toFixed(3));
class FlightCard extends HTMLElement {
  connectedCallback() {
    if (!this.graph || this.player) return;
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = playerCSS + `
      :host { display: block; margin: 12px 0 20px; font: 14px/1.5 system-ui; color: var(--text); }
      .player { padding: 14px 16px; border-radius: 12px; box-shadow: none; color-scheme: light; }
      #plot { height: 215px; }
      .controls { padding-top: 10px; }
      .legend { min-height: 21px; }
      #events { margin-top: 10px; gap: 6px; }
      #events button { min-height: 34px; padding: 6px 10px; color: inherit; background: var(--raised); border-color: var(--line-strong); font-size: 12px; }
      #events span { color: var(--muted); margin-left: 6px; }
      #events button[aria-pressed=true] { background: var(--accent-soft); border-color: var(--accent-line); color: var(--accent-text); }
      #insight { margin: 10px 0; font-size: 14px; }
      pre { font: 14px/1.55 var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; margin: 6px 0; }
      .step { font: 500 11px var(--mono); color: var(--accent-text); letter-spacing: .04em; }
      .links { margin-bottom: 12px; color: var(--muted); font-size: 13px; }
      small { display: block; color: var(--faint); font-size: 12px; }
      @media(max-width:560px) {
        .player { padding: 10px; }
        .controls { gap: 4px; }
        #plot { height: 192px; }
      }
    `;
    const label = document.createElement('div'), equation = document.createElement('pre');
    label.className = 'step';
    label.textContent = 'VERTICAL MOTION · MODEL EQUATION';
    equation.textContent = this.graph.source;
    const links = document.createElement('div');
    links.className = 'links';
    for (const body of this.graph.bodies) {
      const line = document.createElement('div');
      const prefix = this.graph.bodies.length === 1 ? '' : (body.id === '1' ? 'A · ' : 'B · ');
      line.textContent = prefix+'Initial vertical velocity '+round(body.verticalSpeed)+' m/s · Acceleration '+round(body.acceleration)+' m/s²';
      links.append(line);
    }
    const player = template.content.querySelector('.player').cloneNode(true);
    const events = template.content.getElementById('events').cloneNode(false);
    const insight = template.content.getElementById('insight').cloneNode(false);
    const note = document.createElement('small');
    note.textContent = 'Unverified model output. The curve shows vertical motion only. Without a stated height, zero is the launch level.';
    root.replaceChildren(style, label, equation, links, player, events, insight, note);
    this.player = window.mountMotionPlayer(root);
    this.player.setScene(this.graph.scene);
    if (this.autoStart && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.visible = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting) || !this.player) return;
        this.visible.disconnect();
        root.getElementById('play').click();
      }, {threshold: 0.25});
      this.visible.observe(player);
    }
  }
  disconnectedCallback() {
    this.visible?.disconnect();
    this.player?.destroy();
    this.player = null;
  }
}
customElements.define('flight-card', FlightCard);

export function displayMotion(box, message, live = false) {
  const pending = message.state === 'pending';
  const allowed = message.motion && ['pending','done','review'].includes(message.state);
  const graph = allowed && motionGraph(message.motionQuestion, message.raw, window.LlamaMotion, pending);
  if (!graph) {
    const show = allowed && !pending;
    box.hidden = !show;
    box.textContent = show ? 'Motion lab skipped the plot. No supported constant-gravity height equation was available.' : '';
    return;
  }
  if (box.firstElementChild?.graph?.source === graph.source) return;
  const card = document.createElement('flight-card');
  card.graph = graph;
  card.autoStart = live;
  box.hidden = false;
  box.replaceChildren(card);
}
