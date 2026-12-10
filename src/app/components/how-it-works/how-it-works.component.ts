import { Component } from '@angular/core';

interface Step { title: string; text: string; points: string[]; }

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  template: `
    <section id="how" class="sec sec-tint">
      <div class="wrap split" style="align-items:start">
        <div class="sec-head" data-reveal>
          <h2 class="h-sec">How it works</h2>
          <p class="lead">Three steps. You give us a corner, we do the work, you get paid.</p>
          <div class="cta"><a class="btn btn-brand" href="#contact">Get started</a></div>
        </div>

        <ol class="steps" data-reveal-group>
          @for (s of steps; track s.title; let i = $index) {
            <li [class.on]="i === 0">
              <span class="n">{{ i + 1 }}</span>
              <h3 class="h-item">{{ s.title }}</h3>
              <div style="grid-column:2;display:flex;flex-direction:column;gap:12px">
                <p class="muted">{{ s.text }}</p>
                <ul class="ticks">
                  @for (p of s.points; track p) {
                    <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>{{ p }}</li>
                  }
                </ul>
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `
})
export class HowItWorksComponent {
  steps: Step[] = [
    {
      title: 'You provide the space',
      text: 'Busy places like gyms, hotels, shops, laundromats and convenience stores.',
      points: ['At least 2 × 3 ft of floor space', 'A standard power outlet', '50 or more customers a day preferred']
    },
    {
      title: 'We handle everything',
      text: 'Installation, stocking, maintenance and repairs. No work for you.',
      points: ['Free installation and setup', 'Regular restocking visits', '24/7 repair service']
    },
    {
      title: 'Collect your share',
      text: 'Monthly payments straight to your account, with no fees taken off.',
      points: ['Up to 25% profit share', 'Paid every month', 'Clear monthly reports']
    }
  ];
}
