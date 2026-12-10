import { Component } from '@angular/core';
import { motion, springs } from '../../motion';

export const FAQS = [
  { q: 'What does it cost to get started?', a: 'Nothing upfront. We provide and install everything.' },
  { q: 'How much can I earn each month?', a: 'Usually $150–600 per machine, depending on foot traffic.' },
  { q: 'How much room does a pool table need?', a: 'About 16 × 13 ft for the 7 ft table with standard 57-inch cues, so players can take every shot. We check your space with you before we install.' },
  { q: 'Do I need to look after the machines?', a: 'No. We handle all restocking, repairs and maintenance.' }
];

@Component({
  selector: 'app-faq',
  standalone: true,
  template: `
    <section id="faq" class="sec">
      <div class="wrap split" style="align-items:start">
        <div class="sec-head" data-reveal>
          <h2 class="h-sec">Questions</h2>
          <p class="lead">The ones business owners ask first.</p>
        </div>
        <div class="faq" data-reveal-group>
          @for (q of faqs; track q.q) {
            <details (toggle)="onToggle($event)">
              <summary>{{ q.q }}<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary>
              <p>{{ q.a }}</p>
            </details>
          }
        </div>
      </div>
    </section>
  `
})
export class FaqComponent {
  onToggle(e: Event) {
    const d = e.target as HTMLDetailsElement;
    const M = motion();
    if (!M) return;
    const icon = d.querySelector('summary .ico');
    if (icon) M.animate(icon, { rotate: d.open ? 45 : 0 }, springs.toggle);
    const answer = d.querySelector('p');
    if (d.open && answer) M.animate(answer, { opacity: [0, 1], y: [-6, 0] }, springs.enter);
  }

  faqs = FAQS;
}
