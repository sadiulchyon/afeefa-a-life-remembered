a webapp to share memories about my friend who tragically passed away during her childbirth, survived by her two kids, loving husband, her parents and many many well wishers in her short but meaningful life.

## Editing her story

The "Her Story" section reads from `src/content/about.js`. Lines marked `draft: true` show only in local preview (`npm run dev`) and are hidden on the live site. Write the real words and delete `draft: true` to publish a line.

## Who can change memories

- Every visitor is signed in anonymously by the site, so they can edit or delete only the memories they posted from that browser.
- Admins sign in with Google: open the site with `?admin` at the end of the address and press "Sign in as admin".
- To make someone an admin, add a document at `admins/{their uid}` in the Firestore console (the uid is under Authentication > Users after they sign in once).
- In the Firebase console, turn on the **Anonymous** and **Google** sign-in providers (Authentication > Sign-in method).
- Deploy rules and site together: `npm run build && firebase deploy`.
