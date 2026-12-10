// One entry per area the business serves. Each gets its own page at /<slug>.
// Leave a fact undefined until it is confirmed: the page shows it as "to confirm" instead of inventing it.

export interface Area {
  slug: string;
  city: string;
  region: string;
  serviceArea: string;
  phone?: { display: string; tel: string };
  email?: string;
  hours?: string;
}

export const AREAS: Record<string, Area> = {
  stamford: {
    slug: 'stamford',
    city: 'Stamford',
    region: 'Connecticut',
    serviceArea: 'Stamford and surrounding areas',
    phone: { display: '(203) 906-3603', tel: '+12039063603' },
    email: 'diego@TheLuxVending.com',
    hours: 'Mon–Fri 9am–6pm ET',
  },
  miami: {
    slug: 'miami',
    city: 'Miami',
    region: 'Florida',
    serviceArea: 'Miami and surrounding areas',
  },
};

export const AREA_LIST: Area[] = [AREAS['stamford'], AREAS['miami']];
