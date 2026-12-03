// ─────────────────────────────────────────────────────────────
//  About Afeefa — edit this file to tell her story.
//
//  Anything marked `draft: true` shows only while previewing
//  locally (npm run dev) and is hidden on the live site.
//  When a line is ready, write the real words and delete `draft: true`.
//  If nothing is ready yet, the whole section stays hidden.
// ─────────────────────────────────────────────────────────────

export const about = {
  heading: 'Her Story',

  // Optional portrait. Put the photo in /public (e.g. public/afeefa.jpg)
  // and set photo: '/afeefa.jpg'. Leave empty for no photo.
  photo: '',
  photoCaption: '',

  // A few short paragraphs about who she was.
  story: [
    { text: 'Write a few sentences about who Afeefa was: where she grew up, what she studied, and what people noticed first about her.', draft: true },
    { text: 'Write about her as a wife and a mother to Ayaan and Alaa.', draft: true },
    { text: 'Write about how she treated the people around her: her kindness, her faith, her humour.', draft: true },
  ],

  // Short phrases, shown as small tags.
  lovedHeading: 'Things she loved',
  loved: [
    { text: 'A dish she loved to cook', draft: true },
    { text: 'A place she loved', draft: true },
    { text: 'A book, song or poem', draft: true },
  ],

  // Moments in her life, oldest first. `when` can be a year or a month and year.
  timelineHeading: 'Moments in her life',
  timeline: [
    { when: 'Year', text: 'Born in (city).', draft: true },
    { when: 'Year', text: 'Studied (subject) at (school or university).', draft: true },
    { when: 'Year', text: 'Married (husband\'s name).', draft: true },
    { when: 'Year', text: 'Ayaan is born.', draft: true },
    { when: 'May 2026', text: 'Her daughter is born. Three days later, Afeefa passed away.', draft: true },
  ],
};
