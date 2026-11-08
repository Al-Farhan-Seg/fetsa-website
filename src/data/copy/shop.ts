/** Copy for the shop page (Phase 9). Voice: direct, warm, short, no exclamation marks. */

export const shopCopy = {
  hero: { lead: 'Merchandise from FETSA, when there is any.' },
  catalogue: {
    title: 'Catalogue',
    priceNote: 'Prices are in Ugandan shillings (UGX).',
    orderNote: 'Orders go through the contact form. There is no cart and no online payment.',
    order: 'Ask about this',
    forEvent: 'Made for',
    unavailable: 'Not available now',
  },
  notify: {
    title: 'Tell me when there is something',
    lead: 'Leave your email and we will write to you if merchandise is listed. We use it for nothing else.',
    submit: 'Tell me',
    notice:
      'This goes to the people who run the FETSA inbox and is used only to tell you about merchandise.',
    successTitle: 'Noted. Thank you.',
    successBody: 'We will write to you if merchandise is listed.',
  },
} as const
