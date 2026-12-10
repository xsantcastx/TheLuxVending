import { Component, input } from '@angular/core';
import { Area } from '../../locations';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="foot">
      <div class="wrap">
        <div class="cols-row">
          <div class="col" style="max-width:24em">
            <a class="mark" href="/"><i class="logo" aria-hidden="true"></i><b>TheLuxVending</b></a>
            <p>ATM, claw machine, vending machine and pool table placement{{ area() ? ' in ' + area()!.serviceArea : '' }}. We handle everything; you collect your share.</p>
          </div>
          @if (area(); as a) {
            <div class="col">
              <span class="label">Contact</span>
              @if (a.phone) { <a [href]="'tel:' + a.phone.tel">{{ a.phone.display }}</a> } @else { <p>Phone: to confirm</p> }
              @if (a.email) { <a [href]="'mailto:' + a.email">{{ a.email }}</a> } @else { <p>Email: to confirm</p> }
            </div>
          }
          <div class="col">
            <span class="label">Site</span>
            <a href="/#how">How it works</a>
            <a href="/#offer">Machines</a>
            <a href="/#earn">Earnings</a>
            <a href="/#faq">FAQ</a>
          </div>
        </div>


        <div class="legal">
          <span>© {{ year }} TheLuxVending. All rights reserved.</span>
          <span style="display:flex;gap:24px"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></span>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  area = input<Area | null>(null);
  year = new Date().getFullYear();
}
