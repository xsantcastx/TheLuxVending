import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export const SITE = 'https://theluxvending.com';
export const SHARE_IMAGE = `${SITE}/assets/brand/share.png`;

export interface Seo {
  title: string;
  description: string;
  path: string;
  jsonLd?: object;
}

// Sets the title, description, canonical link, share tags and structured data for a page.
// Call it from a page component's constructor; the prerender writes the result into the HTML.
export function setSeo(p: Seo): void {
  const doc = inject(DOCUMENT), meta = inject(Meta), url = SITE + p.path;
  inject(Title).setTitle(p.title);
  meta.updateTag({ name: 'description', content: p.description });
  meta.updateTag({ property: 'og:type', content: 'website' });
  meta.updateTag({ property: 'og:site_name', content: 'TheLuxVending' });
  meta.updateTag({ property: 'og:locale', content: 'en_US' });
  meta.updateTag({ property: 'og:title', content: p.title });
  meta.updateTag({ property: 'og:description', content: p.description });
  meta.updateTag({ property: 'og:url', content: url });
  meta.updateTag({ property: 'og:image', content: SHARE_IMAGE });
  meta.updateTag({ property: 'og:image:width', content: '1200' });
  meta.updateTag({ property: 'og:image:height', content: '630' });
  meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  meta.updateTag({ name: 'twitter:title', content: p.title });
  meta.updateTag({ name: 'twitter:description', content: p.description });
  meta.updateTag({ name: 'twitter:image', content: SHARE_IMAGE });

  let link = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) { link = doc.createElement('link'); link.rel = 'canonical'; doc.head.appendChild(link); }
  link.href = url;

  doc.head.querySelector('script#ld')?.remove();
  if (p.jsonLd) {
    const s = doc.createElement('script');
    s.id = 'ld'; s.type = 'application/ld+json';
    s.textContent = JSON.stringify(p.jsonLd);
    doc.head.appendChild(s);
  }
}
