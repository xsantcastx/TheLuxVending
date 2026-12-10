import { Component, ElementRef, afterRenderEffect, computed, signal, viewChild } from '@angular/core';
import { MotionAnimation, motion, springs } from '../../motion';

type MachineType = 'atm' | 'claw' | 'vending' | 'pool';
type LocationType = 'gym' | 'retail' | 'hotel' | 'convenience' | 'laundromat' | 'restaurant' | '';

@Component({
  selector: 'app-earnings-calculator',
  standalone: true,
  template: `
    <section id="earn" class="sec sec-tint">
      <div class="wrap stack">
        <div class="sec-head" data-reveal>
          <h2 class="h-sec">Earnings calculator</h2>
          <p class="lead">See roughly what a machine could earn you each month.</p>
        </div>

        <div class="calc">
          <form class="form" data-reveal (submit)="$event.preventDefault()" aria-label="Earnings calculator">
            <div class="field">
              <p class="field-lab" id="l-machine">Machine</p>
              <div class="opts four" role="radiogroup" aria-labelledby="l-machine">
                @for (m of machineOpts; track m.value) {
                  <label><input type="radio" name="calcMachine" [value]="m.value" [checked]="selectedMachine() === m.value" (change)="selectedMachine.set(m.value)"><span>{{ m.label }}</span></label>
                }
              </div>
            </div>
            <div class="field">
              <p class="field-lab" id="l-loc">Business type</p>
              <div class="opts wide" role="radiogroup" aria-labelledby="l-loc">
                @for (l of locationOpts; track l.value) {
                  <label><input type="radio" name="calcLocation" [value]="l.value" [checked]="selectedLocation() === l.value" (change)="selectedLocation.set(l.value)"><span>{{ l.label }}</span></label>
                }
              </div>
            </div>
            <div class="field">
              <label class="field-lab" for="i-traffic">Customers a day</label>
              <input class="f" id="i-traffic" type="number" min="10" max="2000" inputmode="numeric" placeholder="For example 300"
                     [value]="dailyCustomers() || ''" (input)="setCustomers($event)">
              <p class="caption">More foot traffic means more earnings.</p>
            </div>
          </form>

          <div class="result" data-reveal>
            <p class="label muted">Your monthly share</p>
            @if (!selectedMachine() || !selectedLocation() || dailyCustomers() < 10) {
              <p class="big muted">$–</p>
              <p class="muted">Pick a machine and business type, and add at least 10 customers a day.</p>
            } @else {
              <div class="stack" style="gap:20px" #filled>
              <p class="big" #share aria-hidden="true"></p>
              <p class="sr-only" aria-live="polite">{{ formatCurrency(yourShare()) }} a month</p>
              <div class="meter" aria-hidden="true"><i #meter style="transform:scaleX(0)"></i></div>
              <p class="caption">{{ yourSharePercentage() }}% {{ shareBasisLabel() }} · {{ breakdownLine() }}</p>
              @if (clawPlaceCheck()) {
                <p class="caption">Florida allows claw machines only in certain places, such as restaurants, stores, hotels and arcades. We will check whether yours qualifies.</p>
              }
              <div class="row-line"><span class="muted">A year</span><b class="h-card">{{ formatCurrency(annualEarnings()) }}</b></div>
              <div class="row-line" style="flex-direction:column;align-items:flex-start;gap:4px">
                <span class="pill">{{ performanceRating() }}</span>
                <p class="muted">{{ performanceMessage() }}</p>
              </div>
              <a class="btn btn-brand" href="#contact">Check eligibility</a>
              </div>
            }
          </div>
        </div>

        <div class="examples" data-reveal-group>
          <div class="card"><h3 class="h-item">Busy gas station · ATM</h3><p class="muted">About 250 transactions a month × $3.50 surcharge × 25% share</p></div>
          <div class="card"><h3 class="h-item">Busy restaurant · Claw</h3><p class="muted">About 1,200 plays a month × $2.00 × 25% of net</p></div>
          <div class="card"><h3 class="h-item">Gym · Vending</h3><p class="muted">About $1,500 sales a month × 45% margin × 25% share</p></div>
        </div>
        <p class="caption">Examples and results are estimates. Real earnings depend on foot traffic, type of business and pricing.</p>
      </div>
    </section>
  `
})
export class EarningsCalculatorComponent {
  private shareEl = viewChild<ElementRef<HTMLElement>>('share');
  private meterEl = viewChild<ElementRef<HTMLElement>>('meter');
  private filledEl = viewChild<ElementRef<HTMLElement>>('filled');
  private shown = 0;
  private lastFilled?: HTMLElement;
  private countAnim?: MotionAnimation;

  constructor() {
    afterRenderEffect(() => {
      const share = this.shareEl()?.nativeElement;
      const bar = this.meterEl()?.nativeElement;
      const filled = this.filledEl()?.nativeElement;
      const target = this.yourShare();
      const pct = this.revenuePercentage() / 100;
      if (!share || !bar || !filled) { this.shown = 0; this.lastFilled = undefined; return; }

      const M = motion();
      this.countAnim?.stop();
      if (!M) {
        this.shown = target;
        share.textContent = this.formatCurrency(target);
        bar.style.transform = `scaleX(${pct})`;
        this.lastFilled = filled;
        return;
      }

      const fresh = filled !== this.lastFilled;
      if (fresh) {
        this.lastFilled = filled;
        M.animate(Array.from(filled.children), { opacity: [0, 1], y: [8, 0] }, { ...springs.enter, delay: M.stagger(0.04) });
      }
      share.textContent = this.formatCurrency(Math.round(this.shown));
      this.countAnim = M.animate(this.shown, target, {
        ...springs.settle,
        onUpdate: (v: number) => { this.shown = v; share.textContent = this.formatCurrency(Math.round(v)); }
      });
      M.animate(bar, { scaleX: fresh ? [0, pct] : pct }, springs.settle);
    });
  }

  // -----------------------
  // Assumptions / Tunables
  // -----------------------
  private readonly DAYS_PER_MONTH = 30;

  private readonly ATM_SURCHARGE = 3.50;      // USD per withdrawal (your note)
  private readonly CLAW_PRICE = 2.00;         // USD per play (your note)
  private readonly PRIZE_PAYOUT = 0.35;       // % of claw gross paid out as prizes (typical range 25–40%)
  private readonly VEND_AVG_TICKET = 2.50;    // USD avg sale for vending
  private readonly VEND_MARGIN = 0.45;        // % gross margin on vending sales (typical 35–55%)
  private readonly POOL_PRICE = 2.00;         // USD per game (assumed, to confirm with the client)
  private readonly SHARE_PCT = 25;            // Merchant profit share

  // Location behavior profiles (rates are per customer per day)
  private readonly locationRates: Record<Exclude<LocationType, ''>, {
    atmConv: number;          // % of customers who do an ATM transaction
    clawPlayRate: number;     // plays per customer (can be < 1)
    vendBuyRate: number;      // % of customers who buy from vending
    poolGameRate: number;     // pool games per customer (assumed)
  }> = {
    gym:         { atmConv: 0.020, clawPlayRate: 0.10, vendBuyRate: 0.12, poolGameRate: 0.02 },
  retail:      { atmConv: 0.030, clawPlayRate: 0.08, vendBuyRate: 0.14, poolGameRate: 0.01 },
    hotel:       { atmConv: 0.040, clawPlayRate: 0.12, vendBuyRate: 0.18, poolGameRate: 0.05 },
    convenience: { atmConv: 0.050, clawPlayRate: 0.10, vendBuyRate: 0.22, poolGameRate: 0.01 },
    laundromat:  { atmConv: 0.060, clawPlayRate: 0.06, vendBuyRate: 0.25, poolGameRate: 0.04 },
    restaurant:  { atmConv: 0.030, clawPlayRate: 0.15, vendBuyRate: 0.14, poolGameRate: 0.08 }
  };

  // -----------------------
  // Inputs (Signals)
  // -----------------------
  readonly machineOpts: { value: MachineType; label: string }[] = [
    { value: 'atm', label: 'ATM' }, { value: 'claw', label: 'Claw' }, { value: 'vending', label: 'Vending' }, { value: 'pool', label: 'Pool' }
  ];
  readonly locationOpts: { value: Exclude<LocationType, ''>; label: string }[] = [
    { value: 'gym', label: 'Gym' }, { value: 'retail', label: 'Retail' }, { value: 'hotel', label: 'Hotel' },
    { value: 'convenience', label: 'Convenience' }, { value: 'laundromat', label: 'Laundromat' }, { value: 'restaurant', label: 'Restaurant' }
  ];

  // Florida s. 546.10(6)(b): claw machines only at retailers, food service or lodging, arcades,
  // bowling centers, truck stops and some veterans' clubs. Gyms and laundromats may not qualify.
  readonly clawPlaceCheck = computed(() => this.selectedMachine() === 'claw' && (this.selectedLocation() === 'gym' || this.selectedLocation() === 'laundromat'));

  setCustomers(e: Event) {
    const n = Number((e.target as HTMLInputElement).value);
    this.dailyCustomers.set(Number.isFinite(n) ? Math.min(Math.max(n, 0), 2000) : 0);
  }

  selectedMachine = signal<MachineType | ''>('');
  selectedLocation = signal<LocationType>('');
  dailyCustomers = signal<number>(0);

  // -----------------------
  // Core computed math
  // -----------------------
  private location() {
    const loc = this.selectedLocation();
    return loc ? this.locationRates[loc] : undefined;
  }

  private monthlyATMRevenue = computed(() => {
    const loc = this.location();
    if (!loc) return 0;
    const tx = this.dailyCustomers() * loc.atmConv * this.DAYS_PER_MONTH;
    const gross = tx * this.ATM_SURCHARGE;              // surcharge is effectively revenue pool
    return gross;                                       // share is applied later
  });

  private monthlyClawNet = computed(() => {
    const loc = this.location();
    if (!loc) return 0;
    const plays = this.dailyCustomers() * loc.clawPlayRate * this.DAYS_PER_MONTH;
    const gross = plays * this.CLAW_PRICE;
    const prizeCost = gross * this.PRIZE_PAYOUT;
    const net = Math.max(gross - prizeCost, 0);
    return net;                                         // share is applied later
  });

  private monthlyVendingProfit = computed(() => {
    const loc = this.location();
    if (!loc) return 0;
    const buys = this.dailyCustomers() * loc.vendBuyRate * this.DAYS_PER_MONTH;
    const sales = buys * this.VEND_AVG_TICKET;
    const grossProfit = sales * this.VEND_MARGIN;
    return Math.max(grossProfit, 0);                    // share is applied later
  });

  private monthlyPoolRevenue = computed(() => {
    const loc = this.location();
    if (!loc) return 0;
    return this.dailyCustomers() * loc.poolGameRate * this.DAYS_PER_MONTH * this.POOL_PRICE;
  });

  // What is the share applied to?
  private shareBasis = computed<'revenue' | 'net' | 'profit' | ''>(() => {
    switch (this.selectedMachine()) {
      case 'atm': return 'revenue';  // 25% of surcharge revenue
      case 'claw': return 'net';     // 25% of net after prizes
      case 'vending': return 'profit'; // 25% of gross profit
      case 'pool': return 'revenue';   // 25% of coin revenue
      default: return '';
    }
  });

  // Merchant share %
  yourSharePercentage = computed(() => this.SHARE_PCT);

  // Monthly merchant share ($)
  yourShare = computed(() => {
    const m = this.selectedMachine();
    if (!m || !this.location()) return 0;

    const pct = this.SHARE_PCT / 100;
    if (m === 'atm')      return Math.round(this.monthlyATMRevenue() * pct);
    if (m === 'claw')     return Math.round(this.monthlyClawNet() * pct);
    if (m === 'vending')  return Math.round(this.monthlyVendingProfit() * pct);
    if (m === 'pool')     return Math.round(this.monthlyPoolRevenue() * pct);
    return 0;
  });

  annualEarnings = computed(() => this.yourShare() * 12);

  // Progress bar: compare to an optimistic cap for the chosen machine so the bar feels right
  private maxByMachine = computed(() => {
    switch (this.selectedMachine()) {
      case 'atm': return 600;      // optimistic monthly merchant share cap for ATM
      case 'claw': return 800;     // optimistic monthly merchant share cap for Claw
      case 'vending': return 700;  // optimistic monthly merchant share cap for Vending
      case 'pool': return 500;     // optimistic monthly merchant share cap for Pool
      default: return 800;
    }
  });

  revenuePercentage = computed(() => {
    const max = this.maxByMachine();
    return Math.min((this.yourShare() / max) * 100, 100);
  });

  performanceRating = computed(() => {
    const m = this.yourShare();
    if (m >= 500) return 'Excellent';
    if (m >= 300) return 'Good';
    if (m >= 175) return 'Average';
    return 'Poor';
    // thresholds loosely aligned with caps above
  });

  performanceMessage = computed(() => {
    const rating = this.performanceRating();
    const messages = {
      'Excellent': 'Strong location and traffic. This setup can earn well.',
      'Good': 'Solid earnings. A second machine may be worth it.',
      'Average': 'Moderate earnings expected. Foot traffic may be the limit.',
      'Poor': 'Low earnings expected. A busier spot or another machine may do better.'
    } as const;
    return messages[rating as keyof typeof messages];
  });

  // UI helpers
  shareBasisLabel = computed(() => {
    const b = this.shareBasis();
    if (b === 'revenue') return this.selectedMachine() === 'pool' ? 'of coin revenue' : 'of surcharge revenue';
    if (b === 'net') return 'of net after prizes';
    if (b === 'profit') return 'of vending gross profit';
    return '';
  });

  breakdownLine = computed(() => {
    const m = this.selectedMachine();
    const d = this.DAYS_PER_MONTH;
    const customers = this.dailyCustomers();
    const loc = this.location();
    if (!m || !loc) return '';

    if (m === 'atm') {
      const tx = Math.round(customers * loc.atmConv * d);
      return `${tx} transactions/mo × $${this.ATM_SURCHARGE.toFixed(2)} surcharge × ${this.SHARE_PCT}% share`;
    }
    if (m === 'claw') {
      const plays = Math.round(customers * loc.clawPlayRate * d);
      return `${plays} plays/mo × $${this.CLAW_PRICE.toFixed(2)} − ${Math.round(this.PRIZE_PAYOUT*100)}% prizes → ${this.SHARE_PCT}% share`;
    }
    if (m === 'pool') {
      const games = Math.round(customers * loc.poolGameRate * d);
      return `${games} games/mo × $${this.POOL_PRICE.toFixed(2)} × ${this.SHARE_PCT}% share`;
    }
    // vending
    const buys = Math.round(customers * loc.vendBuyRate * d);
    return `${buys} sales/mo × $${this.VEND_AVG_TICKET.toFixed(2)} × ${Math.round(this.VEND_MARGIN*100)}% margin → ${this.SHARE_PCT}% share`;
  });

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
}
