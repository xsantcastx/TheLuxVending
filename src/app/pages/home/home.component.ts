import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { HeaderComponent } from '../../components/header/header.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { HowItWorksComponent } from '../../components/how-it-works/how-it-works.component';
import { VendingMachinesComponent } from '../../components/vending-machines/vending-machines.component';
import { EarningsCalculatorComponent } from '../../components/earnings-calculator/earnings-calculator.component';
import { ContactComponent } from '../../components/contact/contact.component';
import { FaqComponent } from '../../components/faq/faq.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AREA } from '../../locations';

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
    const a = AREA;
    inject(Title).setTitle(`TheLuxVending ${a.city} | Put your floor space to work`);
    inject(Meta).updateTag({
      name: 'description',
      content: `We install and service ATMs, claw machines, vending machines and pool tables in ${a.serviceArea}. You provide the space and collect your share each month.`
    });
  }
}
