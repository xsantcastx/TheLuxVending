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
