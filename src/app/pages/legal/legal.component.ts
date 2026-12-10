import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { setSeo } from '../../seo';
import { AREA, BUSINESS } from '../../locations';

// The privacy policy and terms of use. Facts about the business come from locations.ts;
// anything not confirmed there shows as "to confirm".
@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [HeaderComponent, FooterComponent],
  template: `
    <app-header [area]="area" />
    <main id="top" class="legal-page">
      <div class="wrap">
        <article class="doc">
          @if (page === 'privacy') {
            <h1 class="h-sec">Privacy policy</h1>
            <p class="caption">Last updated {{ updated }}</p>

            <h2>Who we are</h2>
            <p>{{ name }} places and services ATMs, claw machines, vending machines and pool tables in businesses in {{ area.serviceArea }}. This policy explains what we collect through theluxvending.com and what we do with it.</p>

            <h2>What we collect</h2>
            <p>When you send the "Check eligibility" form: your first and last name, email address, phone number if you add it, your type of business, and anything you tell us about your location.</p>
            <p>When you visit the site: our hosting provider records technical details such as your IP address, browser and the pages you asked for, so it can deliver the site and keep it secure. We do not use analytics, advertising or tracking tools.</p>

            <h2>How we use it</h2>
            <p>We use what you send us to answer your enquiry, check whether your location is a good fit, and prepare an offer. We do not sell or rent your personal information, and we do not share it for advertising.</p>

            <h2>Calls, texts and email</h2>
            <p>By sending the form, you agree that we may contact you about your enquiry by phone, text message or email. We will not send you marketing text messages without asking separately. You can ask us to stop contacting you at any time.</p>

            <h2>Who helps us</h2>
            <p>These services handle data for us, only to provide their service:</p>
            <ul>
              <li>Vercel hosts the site, receives the form, and counts visits with Vercel Web Analytics. It records the page, the referring site, and the country, device and browser type. It sets no cookies and does not identify you.</li>
              <li>Brevo delivers each form to our inbox by email.</li>
              <li>Microsoft hosts our email.</li>
              <li>Google Fonts and Cloudflare (cdnjs) deliver the site's fonts and code. Your browser connects to them when the page loads, so they receive your IP address.</li>
            </ul>

            <h2>Cookies and storage</h2>
            <p>We do not set cookies, and our visit counting does not use them. If you switch between the light and dark look, your choice is saved in your browser's local storage, on your device only, so the site remembers it. You can clear it in your browser settings.</p>

            <h2>How long we keep it</h2>
            <p>We keep an enquiry as long as we need it to answer you and, if we work together, for as long as our agreement runs and the law requires. Then we delete it.</p>

            <h2>Security</h2>
            <p>The site uses an encrypted connection (HTTPS), and access to enquiries is limited to our team. No system is perfectly secure, but we take reasonable measures to protect your information. If a breach ever affects your personal information, we will notify you as Florida law requires (section 501.171, Florida Statutes).</p>

            <h2>Your choices</h2>
            <p>You can ask us to show you, correct or delete the information we hold about you. Contact us using the details below.</p>

            <h2>Children</h2>
            <p>This site is for business owners. It is not meant for children under 13, and we do not knowingly collect their information.</p>

            <h2>Changes</h2>
            <p>If we change this policy, we will update it here and change the date at the top.</p>
          } @else {
            <h1 class="h-sec">Terms of use</h1>
            <p class="caption">Last updated {{ updated }}</p>

            <h2>About this site</h2>
            <p>This website belongs to {{ name }}, which places and services ATMs, claw machines, vending machines and pool tables in {{ area.serviceArea }}. By using it you agree to these terms.</p>

            <h2>Information, not an offer</h2>
            <p>The site gives general information about our service. It is not an offer or a contract. Any placement is covered by a separate written agreement, which sets out the machine, the revenue share, payments and each side's responsibilities.</p>

            <h2>Earnings are estimates</h2>
            <p>Figures on this site, including the monthly ranges and the earnings calculator, are examples based on assumptions. They are not a promise or a guarantee of what you will earn. Real results depend on your location, foot traffic, pricing, the season, the machine and other factors. Nothing on this site is financial, tax or legal advice.</p>

            <h2>Eligibility</h2>
            <p>Not every location qualifies. We decide whether to place a machine after reviewing your location.</p>

            <h2>Claw machines</h2>
            <p>The claw machines we place are games of skill: the player controls the claw, and the result is not set by chance. Prizes are merchandise only, never cash, gift cards, alcohol or tobacco. Under Florida law (section 546.10, Florida Statutes), claw machines may only be placed in certain kinds of business, such as restaurants, stores, hotels and arcades, so we check each location first.</p>

            <h2>Pictures and 3D models</h2>
            <p>Pictures and 3D models on this site are illustrations. The machines we install may look different.</p>

            <h2>Using the site</h2>
            <p>Please send only true information through the form, and do not try to disrupt, copy or misuse the site.</p>

            <h2>Our content</h2>
            <p>The text, logo, pictures and 3D models on this site belong to {{ name }} or are used with permission. Please do not reuse them without asking.</p>

            <h2>No warranty</h2>
            <p>We work to keep the site accurate and available, but we provide it "as is", without warranties of any kind, to the extent the law allows. We are not liable for losses that come from using the site, to the extent the law allows.</p>

            <h2>Law</h2>
            <p>These terms are governed by the laws of the State of Florida.</p>

            <h2>Changes</h2>
            <p>If we change these terms, we will update them here and change the date at the top.</p>
          }

          <h2>Contact</h2>
          <p>{{ name }}<br>
            Address: {{ business.address || 'to confirm' }}<br>
            Email: @if (area.email) { <a [href]="'mailto:' + area.email">{{ area.email }}</a> } @else { to confirm }<br>
            Phone: @if (area.phone) { <a [href]="'tel:' + area.phone.tel">{{ area.phone.display }}</a> } @else { to confirm }
          </p>
          <p><a href="/">Back to the home page</a></p>
        </article>
      </div>
    </main>
    <app-footer [area]="area" />
  `
})
export class LegalComponent {
  area = AREA;
  business = BUSINESS;
  name = BUSINESS.legalName || 'TheLuxVending';
  updated = 'December 10, 2026';
  page: 'privacy' | 'terms' = inject(ActivatedRoute).snapshot.data['page'];

  constructor() {
    const t = this.page === 'privacy' ? 'Privacy policy' : 'Terms of use';
    setSeo({
      title: `${t} | TheLuxVending`,
      description: this.page === 'privacy'
        ? 'How TheLuxVending collects, uses and protects the information you send through theluxvending.com.'
        : 'The terms for using theluxvending.com, including how earnings estimates and machine placement work in Florida.',
      path: '/' + this.page
    });
  }
}
