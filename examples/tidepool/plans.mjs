// Tidepool's plans, written once. Screens, the store text and the pricing page take their
// numbers and promise lines from here. Tidepool is a made-up app.

export const ALLOWANCES = {
  free: { forecast: 300, coachAnswer: 3 },
  plus: { forecast: 3000, coachAnswer: 60, swimAlert: 120 },
};

/** Dollars per unit, written down with the date you checked the bill. Dec 2026. */
export const UNIT_COST = {
  forecast: 0.0001, // marine forecast API call
  coachAnswer: 0.012, // one short Claude answer
  swimAlert: 0.0005, // one push notification with a fresh forecast
};

/** The most a user on each plan may cost you in a month, in dollars. */
export const CEILING = { free: 0.1, plus: 1.5 };

/** What a user pays a month. */
export const PRICE = { free: 0, plus: 2.99 };

export const FACTS = {
  free: [{ id: 'coach', numbers: [ALLOWANCES.free.coachAnswer], text: { en: '3 coach answers a month' } }],
  plus: [
    { id: 'coach', numbers: [ALLOWANCES.plus.coachAnswer], text: { en: '60 coach answers a month' } },
    { id: 'alerts', numbers: [ALLOWANCES.plus.swimAlert], text: { en: 'up to 120 swim alerts a month' } },
  ],
};
