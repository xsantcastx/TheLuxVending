import { ApplicationRef, Component, NgZone, afterNextRender, inject, input } from '@angular/core';
import { Area } from '../../locations';

declare global {
  interface Window {
    HouseStage?: { create(opts: object): { ok: boolean } };
    luxMachines?: unknown;
  }
}

/** Loads a script once and resolves when it has run. */
function load(src: string, integrity?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    if (integrity) {
      s.integrity = integrity;
      s.crossOrigin = 'anonymous';
      s.referrerPolicy = 'no-referrer';
    }
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load ' + src));
    document.body.appendChild(s);
  });
}

// The house-style 3D stage (kit 1.1.0): the three machines stay pinned while the page scrolls,
// one chapter per machine. The copy carries the meaning; without 3D the page still reads.
@Component({
  selector: 'app-hero',
  standalone: true,
  template: `
    <section class="stage" id="stage">
      <div class="pin">
        <div class="tags">
          <button class="tag" type="button" data-id="atm-screen" data-at="-5.35,1.57,-0.49" data-d="-90,-70" data-w="0.65,1.4" data-zoom="3.2" data-note="A withdrawal: the screen confirms it and the cash slides out below.">Screen</button>
          <span class="tag" data-at="-5.22,1.36,-0.46" data-d="100,-30" data-w="0.7,1.4">Card reader</span>
          <span class="tag" data-at="-5.35,0.34,-0.63" data-d="-110,40" data-w="0.75,1.4">Cash vault</span>
          <button class="tag" type="button" data-id="claw" data-at="-2.2,1.45,-0.73" data-d="110,-60" data-w="1.65,2.4" data-zoom="4.2" data-view="10,24" data-note="One play: the claw drops into the prizes and grabs. The player steers it; skill decides the win.">Claw</button>
          <span class="tag" data-at="-2.15,1.02,-0.6" data-d="120,40" data-w="1.7,2.4">Prizes</span>
          <span class="tag" data-at="-2.39,0.42,-0.43" data-d="-100,40" data-w="1.7,2.4">Prize door</span>
          <span class="tag" data-at="0.45,1.45,-0.65" data-d="-120,-50" data-w="2.65,3.4">Snacks</span>
          <button class="tag" type="button" data-id="drinks" data-at="0.45,0.6,-0.65" data-d="-120,40" data-w="2.7,3.4" data-zoom="3.8" data-note="A sale: the can rolls forward and drops to the tray.">Cold drinks</button>
          <button class="tag" type="button" data-id="coin-slot" data-at="4.965,0.62,0.7" data-d="110,50" data-w="3.65,4.4" data-zoom="3.4" data-view="16,22" data-note="One game: a coin goes in and the slide pushes home.">Coin slot</button>
          <span class="tag" data-at="3.29,0.55,0.1" data-d="-110,40" data-w="3.7,4.4">Ball return</span>
        </div>
      </div>
      <div class="flow">
        <div class="panel hero">
          <div class="wrap"><div class="copy" data-enter>
            <span class="pill">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
              {{ area().serviceArea }}
            </span>
            <h1 class="h-hero">Own a business? Turn a corner into steady income.</h1>
            <p class="lead">We install and service ATMs, claw machines, vending machines and pool tables. No upfront cost, no maintenance. You collect your share every month.</p>
            <div class="cta">
              <a class="btn btn-brand" href="#contact">Check eligibility</a>
              <a class="btn btn-line" href="#earn">See earnings examples</a>
            </div>
            <p class="caption hint"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>Scroll to meet the machines. Drag to turn them.</p>
          </div></div>
        </div>
        <div class="panel" data-title="ATM">
          <div class="wrap"><div class="copy">
            <span class="label step">ATM · $3.50 a transaction</span>
            <h2 class="h-sec">Cash on hand for your customers.</h2>
            <p class="lead">A screen, a card reader and a locked cash vault. Full maintenance and 24/7 remote monitoring are included. Good for hotels, convenience stores, bars and clubs.</p>
            <p class="label">Estimated $200–500 a month</p>
          </div></div>
        </div>
        <div class="panel" data-title="Claw">
          <div class="wrap"><div class="copy">
            <span class="label step">Claw machine · $2 a play</span>
            <h2 class="h-sec">A game people come back to.</h2>
            <p class="lead">A game of skill with plush prizes and LED lighting. We restock the prizes. Good for restaurants, stores, hotels and arcades.</p>
            <p class="label">Estimated $150–350 a month</p>
          </div></div>
        </div>
        <div class="panel" data-title="Vending">
          <div class="wrap"><div class="copy">
            <span class="label step">Vending machine</span>
            <h2 class="h-sec">Snacks and cold drinks, almost anywhere.</h2>
            <p class="lead">40+ product choices, climate controlled, and it takes cards and phones. Automatic stock alerts tell us when to restock. Good for retail stores, gyms and schools.</p>
            <p class="label">Estimated $300–600 a month</p>
          </div></div>
        </div>
        <div class="panel" data-title="Pool">
          <div class="wrap"><div class="copy">
            <span class="label step">Pool table · 7 ft, coin-operated</span>
            <h2 class="h-sec">A pub-style table for bars and clubs.</h2>
            <p class="lead">Dark wood, green cloth and chrome corners, with a coin slot and a secure cash box. The ball return keeps the cue ball after the last ball is potted, so each new game needs a new coin.</p>
            <p class="label">Ask us what it could earn in your space</p>
          </div></div>
        </div>
        <div class="panel" data-title="Your corner">
          <div class="wrap"><div class="copy">
            <span class="label step">Your corner</span>
            <h2 class="h-sec">All it takes is a little floor space.</h2>
            <p class="lead">A machine needs at least 2 × 3 ft and a standard power outlet. A pool table needs room to play around it; we will check your space with you. We install it free, keep it running, and you collect your share every month.</p>
            <div class="cta">
              <a class="btn btn-brand" href="#contact">Check eligibility</a>
              <a class="btn btn-line" href="#offer">Compare machines</a>
            </div>
          </div></div>
        </div>
      </div>
    </section>

    <div class="wrap proof">
      <div class="bar" data-reveal>
        <div><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>No upfront cost</div>
        <div><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Monthly payouts</div>
        <div><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>We handle everything</div>
      </div>
    </div>
  `
})
export class HeroComponent {
  area = input.required<Area>();

  constructor() {
    const zone = inject(NgZone);
    const appRef = inject(ApplicationRef);

    // The stage adds nodes to the page, so it starts after hydration has finished.
    // It runs outside Angular: its scroll and pointer listeners must not trigger change detection.
    afterNextRender(() => {
      appRef.whenStable().then(() => zone.runOutsideAngular(async () => {
        // Building the scene is the heaviest work on the page: wait until the page has loaded and the browser is idle.
        if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
        await new Promise((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 2000 }) : setTimeout(r, 200)));
        try {
          await load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
            'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==');
        } catch {
          // No three.js: the stage shows its quiet fallback and the copy carries the page.
        }
        if (!window.HouseStage) await load('/kit/stage.js');
        if (!window.luxMachines) await load('/kit/models/lux-machines.js');
        window.HouseStage!.create({
          stage: '#stage',
          brand: '#047857',
          railLabel: 'Machines',
          // one resting view per chapter: [turn, tilt, distance, look-at x, y, z]
          camera: [
            [12, 26, 23, 0.7, 0.9, 0],
            [-16, 14, 5.6, -4.65, 1.0, -0.2],
            [14, 15, 5.6, -1.75, 1.0, -0.2],
            [-14, 15, 5.6, 1.15, 1.0, -0.2],
            [14, 34, 7.2, 4.45, 0.75, 0],
            [6, 40, 24, 0.7, 0.4, 0]
          ],
          model: window.luxMachines
        });
      }));
    });
  }
}
