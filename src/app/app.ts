import { ApplicationRef, Component, DOCUMENT, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'vending-landing';
  private document = inject(DOCUMENT);
  private appRef = inject(ApplicationRef);

  constructor() {
    // The house style kit adds theme switching, the picker marker and springs.
    // It inserts nodes into the page, so it must wait until hydration of the lazy route has finished.
    afterNextRender(() => {
      this.appRef.whenStable().then(() => {
        if (this.document.querySelector('script[data-house-kit]')) return;
        const s = this.document.createElement('script');
        s.src = '/kit/kit.js';
        s.dataset['houseKit'] = '';
        this.document.body.appendChild(s);
      });

      // <base href="/"> makes href="#contact" point at /#contact. Keep in-page links on this page.
      this.document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
        if (!a) return;
        e.preventDefault();
        const id = a.getAttribute('href')!;
        const win = this.document.defaultView!;
        if (win.location.hash === id) {
          this.document.getElementById(id.slice(1))?.scrollIntoView();
        } else {
          win.location.hash = id;
        }
      });
    });
  }
}
