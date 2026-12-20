/**
 * Draft legal text, written from what the app actually does. NOT reviewed by a lawyer: it must be
 * checked (COPPA, GDPR-K, India DPDP, Apple Kids and Google Families policies) before release.
 * Bracketed items are for the owner to fill in.
 */
export interface LegalSection {
  heading: string;
  body: string[];
}
export interface LegalDocument {
  title: string;
  updated: string;
  sections: LegalSection[];
}

export const LEGAL_REVIEW_NOTICE =
  'Draft. This text needs legal review before Tiny Trails is released.';

export const PRIVACY: LegalDocument = {
  title: 'Privacy Policy',
  updated: 'December 2026 (draft)',
  sections: [
    {
      heading: 'Who we are',
      body: [
        'Tiny Trails is a learning app for children aged 2 to 4. It is set up and used by a parent or guardian. [Company name and address to be added.] [Contact email to be added.]',
      ],
    },
    {
      heading: 'What we collect about you',
      body: [
        'Your email address or the sign-in account you choose (Google or Apple), whether you are a mother, father or guardian, your voice and reminder choices, and the time zone of your phone.',
      ],
    },
    {
      heading: 'What we collect about your child',
      body: [
        'Only a first name or nickname, a birth month and year, and the buddy you pick. We also save which chapters your child has finished, their stars and toffees, and their streak.',
        'We never ask for a surname, photo, address, school, phone number or location of your child.',
      ],
    },
    {
      heading: 'What your child sees',
      body: [
        'No ads, no chat, no links out of the app and no sharing buttons on child screens. Settings, accounts and anything outside the app sit behind a question only a grown-up can answer.',
      ],
    },
    {
      heading: 'Leaderboard',
      body: [
        'The leaderboard is off unless a parent turns it on. When it is on, other families can see your child’s nickname, buddy and progress numbers. They cannot see a photo or any contact details.',
      ],
    },
    {
      heading: 'Usage statistics',
      body: [
        'Anonymous usage counts and crash reports help us fix problems. They never contain a child’s name or anything typed in. Analytics are off until a parent agrees.',
      ],
    },
    {
      heading: 'Where it is kept',
      body: [
        'Your account and your child’s progress are stored on our servers (Supabase) so they are safe if you change phones. Voice recordings and pictures are downloaded from our storage and kept on the phone for offline play.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        'You can edit or remove a child profile, turn the leaderboard and usage statistics on or off, and ask us to delete your account and all of its data. [Describe the deletion route and response time.]',
      ],
    },
    {
      heading: 'Changes',
      body: [
        'If we change this policy in a way that matters, we will ask you again before your child continues.',
      ],
    },
  ],
};

export const TERMS: LegalDocument = {
  title: 'Terms of Use',
  updated: 'December 2026 (draft)',
  sections: [
    {
      heading: 'Who may use Tiny Trails',
      body: [
        'Tiny Trails is for parents and legal guardians to use with their children. By continuing you confirm that you are the parent or legal guardian of the child you add.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'Keep your sign-in details private. You are responsible for what happens under your account.',
      ],
    },
    {
      heading: 'How to use the app',
      body: [
        'Play with your child where you can. Some chapters need a grown-up. The app is not a substitute for medical or developmental advice, and it is not a childminder: please keep screen time short and stay nearby.',
      ],
    },
    {
      heading: 'Our content',
      body: [
        'The pictures, voice recordings and lessons belong to us or our licensors. You may use them inside the app for your family, but not copy or resell them.',
      ],
    },
    {
      heading: 'Subscriptions and purchases',
      body: [
        '[To be added when paid plans exist. Purchases will always sit behind the grown-up question.]',
      ],
    },
    {
      heading: 'Stopping',
      body: [
        'You can stop at any time and delete your account. We may suspend accounts that break these terms.',
      ],
    },
    {
      heading: 'Liability and law',
      body: ['[Limits of liability and governing law to be added after legal review.]'],
    },
  ],
};
