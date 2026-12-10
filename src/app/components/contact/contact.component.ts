import { Component, ElementRef, afterRenderEffect, computed, input, signal, viewChild } from '@angular/core';
import { motion, springs } from '../../motion';
import { Area } from '../../locations';

type Status = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'app-contact',
  standalone: true,
  template: `
    <section id="contact" class="sec">
      <div class="wrap split" style="align-items:start">
        <div class="stack" style="gap:24px" data-reveal>
          <div class="sec-head">
            <h2 class="h-sec">Check eligibility</h2>
            <p class="lead">Tell us about your business and we will check whether it is a good fit. Free, with no obligation.</p>
          </div>
          <ul class="contact-list">
            <li>
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
              <span class="label">Service area</span>
              <span class="muted">{{ area().serviceArea }}</span>
            </li>
            <li>
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>
              <span class="label">Phone</span>
              @if (area().phone; as ph) {
                <span><a [href]="'tel:' + ph.tel">{{ ph.display }}</a>@if (area().hours) { <span class="muted"> · {{ area().hours }}</span> }</span>
              } @else {
                <span><span class="tbc">Phone: to confirm</span></span>
              }
            </li>
            <li>
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
              <span class="label">Email</span>
              @if (area().email; as em) {
                <a [href]="'mailto:' + em">{{ em }}</a>
              } @else {
                <span><span class="tbc">Email: to confirm</span></span>
              }
            </li>
          </ul>
        </div>

        <form class="form" novalidate data-reveal (submit)="onSubmit($event)" aria-label="Check eligibility">
          @if (status() === 'sent') {
            <div class="done" role="status" #done>
              <span class="tick" #tick><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
              <h3 class="h-card">Thanks, we have it.</h3>
              <p class="muted">We will contact you within 24 hours to check your eligibility.</p>
              <button class="btn btn-line" type="button" (click)="status.set('idle')">Send another</button>
            </div>
          }
          <div class="stack" style="gap:24px" [hidden]="status() === 'sent'">
            <div class="row">
              <div class="field" [class.bad]="tried() && !firstName().trim()">
                <label class="field-lab" for="c-first">First name<em class="field-err">Please add your first name</em></label>
                <input class="f" id="c-first" name="firstName" autocomplete="given-name" [value]="firstName()" (input)="firstName.set(val($event))" [attr.aria-invalid]="tried() && !firstName().trim() ? 'true' : null">
              </div>
              <div class="field" [class.bad]="tried() && !lastName().trim()">
                <label class="field-lab" for="c-last">Last name<em class="field-err">Please add your last name</em></label>
                <input class="f" id="c-last" name="lastName" autocomplete="family-name" [value]="lastName()" (input)="lastName.set(val($event))" [attr.aria-invalid]="tried() && !lastName().trim() ? 'true' : null">
              </div>
            </div>
            <div class="row">
              <div class="field" [class.bad]="tried() && !emailOk()">
                <label class="field-lab" for="c-email">Email<em class="field-err">Please check your email</em></label>
                <input class="f" id="c-email" name="email" type="email" autocomplete="email" [value]="email()" (input)="email.set(val($event))" [attr.aria-invalid]="tried() && !emailOk() ? 'true' : null">
              </div>
              <div class="field">
                <label class="field-lab" for="c-phone">Phone<span class="field-opt">Optional</span></label>
                <input class="f" id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" [value]="phone()" (input)="phone.set(val($event))">
              </div>
            </div>
            <div class="field">
              <p class="field-lab" id="c-l-type">Business type<span class="field-opt">Optional</span></p>
              <div class="opts seven" role="radiogroup" aria-labelledby="c-l-type">
                @for (b of businessOpts; track b.value) {
                  <label><input type="radio" name="businessType" [value]="b.value" [checked]="businessType() === b.value" (change)="businessType.set(b.value)"><span>{{ b.label }}</span></label>
                }
              </div>
            </div>
            <div class="field">
              <label class="field-lab" for="c-msg">About your location<span class="field-opt">Optional</span></label>
              <textarea class="f" id="c-msg" name="message" rows="4" placeholder="Daily foot traffic, opening hours, nearby businesses" [value]="message()" (input)="message.set(val($event))"></textarea>
            </div>
            <p class="alert" role="alert" #alert [hidden]="status() !== 'error'">That did not go through. Please try again{{ area().phone ? ', or call ' + area().phone!.display : ' in a moment' }}.</p>
            <div class="cta" style="margin-top:0">
              <button class="btn btn-brand" type="submit" [attr.aria-busy]="status() === 'sending' ? 'true' : null" [disabled]="status() === 'sending'">
                {{ status() === 'sending' ? 'Sending…' : 'Check eligibility' }}
              </button>
              <span class="caption">Free consultation · No obligation · Reply within 24 hours</span>
            </div>
            <p class="caption">By sending this form, you agree we may contact you about your enquiry by phone, text or email, at the details you give us. See our <a href="/privacy">privacy policy</a>.</p>
          </div>
        </form>
      </div>
    </section>
  `
})
export class ContactComponent {
  area = input.required<Area>();
  private doneEl = viewChild<ElementRef<HTMLElement>>('done');
  private tickEl = viewChild<ElementRef<HTMLElement>>('tick');
  private alertEl = viewChild<ElementRef<HTMLElement>>('alert');

  constructor() {
    afterRenderEffect(() => {
      const done = this.doneEl()?.nativeElement;
      const tick = this.tickEl()?.nativeElement;
      if (!done || !tick) return;
      const M = motion();
      if (!M) { tick.classList.add('on'); return; }
      M.animate(Array.from(done.children), { opacity: [0, 1], y: [12, 0] }, { ...springs.enter, delay: M.stagger(0.05) });
      requestAnimationFrame(() => tick.classList.add('on'));
    });

    afterRenderEffect(() => {
      const el = this.alertEl()?.nativeElement;
      if (this.status() !== 'error' || !el) return;
      motion()?.animate(el, { opacity: [0, 1], y: [-4, 0] }, springs.enter);
    });
  }

  readonly businessOpts = [
    { value: 'gym', label: 'Gym' }, { value: 'retail', label: 'Retail' }, { value: 'hotel', label: 'Hotel' },
    { value: 'convenience', label: 'Convenience' }, { value: 'laundromat', label: 'Laundromat' },
    { value: 'restaurant', label: 'Restaurant' }, { value: 'other', label: 'Other' }
  ];

  firstName = signal('');
  lastName = signal('');
  email = signal('');
  phone = signal('');
  businessType = signal('');
  message = signal('');
  tried = signal(false);
  status = signal<Status>('idle');
  emailOk = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim()));

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    this.tried.set(true);
    if (!this.firstName().trim() || !this.lastName().trim() || !this.emailOk()) {
      const form = event.target as HTMLFormElement;
      setTimeout(() => (form.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus());
      return;
    }

    this.status.set('sending');
    try {
      const res = await fetch('/api/submitContactForm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: this.firstName().trim(),
          lastName: this.lastName().trim(),
          email: this.email().trim(),
          phone: this.phone().trim(),
          businessType: this.businessType(),
          message: this.message().trim(),
          location: this.area().city
        })
      });
      const result = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !result.success) throw new Error(result.error || `HTTP ${res.status}`);

      this.status.set('sent');
      // Vercel Web Analytics: count the lead, with the business type only (no personal details).
      (window as unknown as { va?: (e: string, d: object) => void }).va?.('event', { name: 'Lead', data: { businessType: this.businessType() || 'not given' } });
      this.tried.set(false);
      for (const s of [this.firstName, this.lastName, this.email, this.phone, this.businessType, this.message]) s.set('');
      // The kit's picker marker does not see programmatic resets; ask it to re-measure.
      setTimeout(() => (window as unknown as { HouseStyle?: { refresh(): void } }).HouseStyle?.refresh());
    } catch (err) {
      console.error('Contact form failed:', err);
      this.status.set('error');
    }
  }
}
