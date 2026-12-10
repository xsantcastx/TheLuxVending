import { Component, computed, effect, inject, input } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { HeaderComponent } from '../../components/header/header.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { HowItWorksComponent } from '../../components/how-it-works/how-it-works.component';
import { VendingMachinesComponent } from '../../components/vending-machines/vending-machines.component';
import { EarningsCalculatorComponent } from '../../components/earnings-calculator/earnings-calculator.component';
import { ContactComponent } from '../../components/contact/contact.component';
import { FaqComponent } from '../../components/faq/faq.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AREAS } from '../../locations';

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
  /** From the route's data: which area this page is for. */
  area = input<string>('stamford');
  loc = computed(() => AREAS[this.area()] ?? AREAS['stamford']);

  private title = inject(Title);
  private meta = inject(Meta);

  constructor() {
    effect(() => {
      const a = this.loc();
      this.title.setTitle(`TheLuxVending ${a.city} | Put your floor space to work`);
      this.meta.updateTag({
        name: 'description',
        content: `We install and service ATMs, claw machines and vending machines in ${a.city} and nearby. You provide the space and collect your share each month.`
      });
    });
  }
}
