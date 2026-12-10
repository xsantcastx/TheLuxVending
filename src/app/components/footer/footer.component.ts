import { Component, input } from '@angular/core';
import { AREA_LIST, Area } from '../../locations';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="foot">
      <div class="wrap">
        <div class="cols-row">
          <div class="col" style="max-width:24em">
            <a class="mark" href="/"><i class="logo" aria-hidden="true"></i><b>TheLuxVending</b></a>
            <p>ATM, claw and vending machine placement{{ area() ? ' in ' + area()!.serviceArea.charAt(0).toLowerCase() + area()!.serviceArea.slice(1) : '' }}. We handle everything; you collect your share.</p>
          </div>
          @if (area(); as a) {
            <div class="col">
              <span class="label">Contact</span>
              @if (a.phone) { <a [href]="'tel:' + a.phone.tel">{{ a.phone.display }}</a> } @else { <p>Phone: to confirm</p> }
              @if (a.email) { <a [href]="'mailto:' + a.email">{{ a.email }}</a> } @else { <p>Email: to confirm</p> }
            </div>
          }
          <div class="col">
            <span class="label">Areas</span>
            @for (x of areas; track x.slug) { <a [href]="'/' + x.slug">{{ x.city }}, {{ x.region }}</a> }
          </div>
        </div>

        <div id="privacy" class="policy col">
          <span class="label">Privacy policy</span>
          <p>We respect your privacy. We only collect contact information to check eligibility, and we never sell your data. By sending the form you agree we may use it to contact you and assess your location.</p>
          <a href="#top">Close</a>
        </div>
        <div id="terms" class="policy col">
          <span class="label">Terms and conditions</span>
          <p>These terms cover your use of this website. Service agreements and placement terms are provided before installation. This website is for information and is not a contract.</p>
          <a href="#top">Close</a>
        </div>

        <div class="legal">
          <span>© {{ year }} TheLuxVending. All rights reserved.</span>
          <span style="display:flex;gap:24px"><a href="#privacy">Privacy</a><a href="#terms">Terms</a></span>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  area = input<Area | null>(null);
  areas = AREA_LIST;
  year = new Date().getFullYear();
}
