import { Component, ElementRef, afterNextRender, viewChild } from '@angular/core';

interface Machine {
  name: string; img: string; alt: string; blurb: string;
  places: string[]; points: string[]; range: string;
}

@Component({
  selector: 'app-vending-machines',
  standalone: true,
  template: `
    <section id="offer" class="sec">
      <div class="wrap stack">
        <div class="split" style="align-items:center">
          <div class="sec-head" data-reveal>
            <h2 class="h-sec">Machine options</h2>
            <p class="lead">Four machines that earn well in the right spot. We help you pick.</p>
          </div>
          <figure class="hero-media" data-reveal>
            <video #video autoplay muted playsinline controls preload="metadata" aria-label="Our claw machine in use">
              <source src="/assets/venidingMachines/clawmachinevideo.mp4" type="video/mp4">
            </video>
            <figcaption class="caption">Our machines in action.</figcaption>
          </figure>
        </div>

        <div class="grid" data-reveal-group>
          @for (m of machines; track m.name) {
            <article class="card card-media">
              <img class="shot-img" [src]="m.img" [alt]="m.alt" width="1080" height="1350" loading="lazy" decoding="async">
              <h3 class="h-item">{{ m.name }}</h3>
              <p class="muted">{{ m.blurb }}</p>
              <ul class="chips" aria-label="Good for">
                @for (p of m.places; track p) { <li>{{ p }}</li> }
              </ul>
              <ul class="ticks">
                @for (p of m.points; track p) {
                  <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>{{ p }}</li>
                }
              </ul>
              <div class="figure"><span class="caption">Estimated monthly revenue</span><b>{{ m.range }}</b></div>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="sec sec-ink">
      <div class="wrap stack">
        <div class="sec-head" data-reveal>
          <h2 class="h-sec">Why partner with us</h2>
          <p class="lead" style="color:var(--on-panel-muted)">We bring the machine, keep it running and pay you each month.</p>
        </div>
        <div class="cols" data-reveal-group>
          <div>
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M7 8h7a3 3 0 0 1 0 6H8"/></svg>
            <h3 class="h-card">Zero upfront cost</h3>
            <p>We provide the machine and install it.</p>
          </div>
          <div>
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/></svg>
            <h3 class="h-card">Full service</h3>
            <p>Installation, stocking and maintenance, all on us.</p>
          </div>
          <div>
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>
            <h3 class="h-card">Monthly payouts</h3>
            <p>Direct deposit with a clear report each month.</p>
          </div>
          <div>
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16M7 15l4-4 3 3 5-6"/></svg>
            <span class="stat">$250–600</span>
            <p>Estimated monthly earnings per machine. Not a guarantee: results depend on the location. <a href="/terms">Terms</a></p>
          </div>
        </div>
      </div>
    </section>
  `
})
export class VendingMachinesComponent {
  private video = viewChild<ElementRef<HTMLVideoElement>>('video');

  constructor() {
    // House style: nothing moves on its own for visitors who asked for less motion.
    afterNextRender(() => {
      const v = this.video()?.nativeElement;
      if (v && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        v.removeAttribute('autoplay');
        v.pause();
      }
    });
  }

  machines: Machine[] = [
    {
      name: 'ATM', img: 'assets/1.png', alt: 'Free-standing ATM',
      blurb: 'Cash access for your customers. $3.50 per transaction.',
      places: ['Hotels', 'Convenience stores', 'Bars and clubs'],
      points: ['No upfront investment', 'Monthly revenue share', '24/7 remote monitoring', 'Full maintenance included'],
      range: '$200–500'
    },
    {
      name: 'Claw machine', img: 'assets/2.png', alt: 'Claw machine with plush prizes',
      blurb: 'A game people come back to. $2 per play.',
      places: ['Restaurants', 'Stores', 'Hotels', 'Arcades'],
      points: ['Plush prizes', 'LED lighting', 'Game of skill', 'Prize restocking'],
      range: '$150–350'
    },
    {
      name: 'Vending machine', img: 'assets/3.png', alt: 'Snack and drink vending machine',
      blurb: 'Snacks and drinks that fit almost anywhere.',
      places: ['Retail stores', 'Gyms', 'Schools'],
      points: ['40+ product choices', 'Takes cards and phones', 'Climate controlled', 'Automatic stock alerts'],
      range: '$300–600'
    },
    {
      name: 'Pool table', img: 'assets/pool.png', alt: '7 ft coin-operated pool table with green cloth',
      blurb: 'A 7 ft pub-style table, coin-operated.',
      places: ['Bars and pubs', 'Clubs', 'Game rooms'],
      points: ['Coin slot and secure cash box', 'Ball return keeps the cue ball', 'Cues, balls and chalk included', 'Full maintenance included'],
      range: 'Ask us'
    }
  ];
}
