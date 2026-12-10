import { Component, input } from '@angular/core';
import { Area } from '../../locations';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="nav">
      <div class="wrap">
        <a class="mark" href="/" aria-label="TheLuxVending, choose your area">
          <i class="logo" aria-hidden="true"></i>
          <b>TheLuxVending</b><span>{{ area() ? area()!.city : 'Machine placement' }}</span>
        </a>
        @if (area()) {
          <nav aria-label="Sections">
            <a href="#how">How it works</a>
            <a href="#offer">Machines</a>
            <a href="#earn">Earnings</a>
            <a href="#faq">FAQ</a>
            <a class="btn btn-brand btn-sm" href="#contact">Check eligibility</a>
          </nav>
        }
        <button class="theme" type="button" data-theme-toggle aria-label="Switch theme">
          <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
          <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        </button>
      </div>
    </header>
    @if (area()) {
      <div class="dock"><a class="btn btn-brand" href="#contact">Check eligibility</a></div>
    }
  `
})
export class HeaderComponent {
  area = input<Area | null>(null);
}
