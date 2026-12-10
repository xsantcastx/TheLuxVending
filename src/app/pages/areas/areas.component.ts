import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AREA_LIST } from '../../locations';

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [HeaderComponent, FooterComponent],
  template: `
    <app-header />
    <main id="top">
      <section class="intro">
        <div class="wrap stack" style="gap:48px">
          <div class="intro-copy" data-enter>
            <span class="pill">ATMs · Claw machines · Vending</span>
            <h1 class="h-hero">Put your floor space to work.</h1>
            <p class="lead">We install and service machines in your business at no cost to you, and you collect a share every month. Pick your area to see how it works there.</p>
          </div>

          <div class="grid areas" data-reveal-group>
            @for (a of areas; track a.slug) {
              <a class="card" [href]="'/' + a.slug">
                <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
                <h2 class="h-card">{{ a.city }}</h2>
                <p class="muted">{{ a.serviceArea }}, {{ a.region }}</p>
                <span class="go">See {{ a.city }}</span>
              </a>
            }
          </div>
        </div>
      </section>
    </main>
    <app-footer />
  `
})
export class AreasComponent {
  areas = AREA_LIST;

  constructor() {
    inject(Title).setTitle('TheLuxVending | Put your floor space to work');
  }
}
