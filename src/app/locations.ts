// The area the business serves, and its contact details.
// Leave a fact undefined until it is confirmed: the page shows it as "to confirm" instead of inventing it.

export interface Area {
  city: string;
  serviceArea: string;
  phone?: { display: string; tel: string };
  email?: string;
  hours?: string;
}

export const AREA: Area = {
  city: 'Florida',
  serviceArea: 'Florida',
};

// The business behind the site, shown on the privacy and terms pages. Leave unconfirmed facts out.
export interface Business {
  legalName?: string;   // e.g. "TheLuxVending LLC"
  address?: string;
}

export const BUSINESS: Business = {};
