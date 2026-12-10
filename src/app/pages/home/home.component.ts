import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { HowItWorksComponent } from '../../components/how-it-works/how-it-works.component';
import { VendingMachinesComponent } from '../../components/vending-machines/vending-machines.component';
import { EarningsCalculatorComponent } from '../../components/earnings-calculator/earnings-calculator.component';
import { ContactComponent } from '../../components/contact/contact.component';
import { FaqComponent, FAQS } from '../../components/faq/faq.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AREA } from '../../locations';
import { setSeo, SITE } from '../../seo';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeaderComponent,
    HeroComponent,
    HowItWorksComponent,
    VendingMachinesComponent,
    EarningsCalculatorComponent,
    ContactComponent,
    FaqComponent,
    FooterComponent
  ],
  template: `
    <app-header [area]="loc()" />
    <main id="top" class="flush">
      <app-hero [area]="loc()" />
      <app-how-it-works />
      <app-vending-machines />
      <app-earnings-calculator />
      <app-contact [area]="loc()" />
      <app-faq />
    </main>
    <app-footer [area]="loc()" />
  `
})
export class HomeComponent {
  loc = () => AREA;

  constructor() {
    const a = AREA, org = `${SITE}/#org`;
    const services: [string, string][] = [
      ['ATM placement', 'A free ATM installed, stocked with cash and serviced, with 24/7 remote monitoring. The business earns a share of each surcharge.'],
      ['Claw machine placement', 'A free claw machine (a game of skill with plush prizes), installed, restocked and serviced where Florida law allows.'],
      ['Vending machine placement', 'A free snack and cold drink vending machine that takes cards and phones, installed, restocked and serviced.'],
      ['Pool table placement', 'A free coin-operated 7 ft pool table, installed and serviced, for bars and clubs.']
    ];
    setSeo({
      title: `Free ATM & Vending Machine Placement in ${a.serviceArea} | TheLuxVending`,
      description: `Free placement of ATMs, claw machines, vending machines and pool tables for ${a.serviceArea} businesses. We install, restock and service them; you earn a monthly share.`,
      path: '/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization', '@id': org, name: 'TheLuxVending', url: `${SITE}/`,
            logo: `${SITE}/assets/brand/lux-icon-512.png`, image: `${SITE}/assets/brand/share.png`,
            description: 'Free placement and full service of ATMs, claw machines, vending machines and pool tables for businesses.',
            areaServed: { '@type': 'State', name: a.serviceArea },
            ...(a.email ? { email: a.email } : {}),
            ...(a.phone ? { telephone: a.phone.tel } : {}),
            hasOfferCatalog: {
              '@type': 'OfferCatalog', name: 'Machine placement',
              itemListElement: services.map(([name, description]) => ({
                '@type': 'Offer', price: '0', priceCurrency: 'USD',
                itemOffered: { '@type': 'Service', name, description, provider: { '@id': org }, areaServed: { '@type': 'State', name: a.serviceArea } }
              }))
            }
          },
          { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'TheLuxVending', publisher: { '@id': org } },
          {
            '@type': 'FAQPage', '@id': `${SITE}/#faq`,
            mainEntity: FAQS.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
          }
        ]
      }
    });
  }
}
