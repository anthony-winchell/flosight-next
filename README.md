# flosight-next

The FloSight Droneworks website and admin dashboard. The API it talks to is
`../flosight-go`.

## Setup

```bash
cp .env.example .env.local   # then fill in
npm install
npm run dev
npm test                     # small unit tests (Node's built-in runner)
```

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_API_URL` | The Go API's URL |
| `NEXT_PUBLIC_IMAGE_BASE_URL` | The API's public photo bucket URL (its `PUBLIC_IMAGE_BASE_URL`). Needed at build time so `next/image` may load uploaded photos. |

The home page's gallery and the Updates pages load from the API and
refresh every 5 minutes. If the API can't be reached, the home page falls
back to the built-in gallery in `lib/marketing/gallery.ts` and hides the
updates strip.

**Deploy order:** deploy the API first (see flosight-go's README: storage,
then the one-time gallery import), then set the two variables above in
Vercel and deploy this site.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Weekly schedules

Open /admin/scheduling with the matching Go API running. All current admins
can access this page. No employees or locations are loaded from the handover.

1. Add nests in display order. Suggested starting colors are Orange #FFD68A,
   Colonial #9DD9FA, Johns #C5B3E6 and Haines City #A7D8AC. Add staff and
   confirm their eligibility and ranking per nest. Unconfirmed excludes them.
2. Create a Monday week. Check Coverage for daily headcounts, holidays and
   operational times. For a dual open choose the second site on the first
   site's opening. Set weekly leave, target hours and approvals in Requests.
3. Drag a person or select a name and tap +. Select an existing shift to move
   it or select another assigned name to swap. S marks a shadow. Lock T2 and
   externally supplied assignments. Save unlocks before moving stored locks.
4. Save a draft, generate a preview, and inspect the checks and Review tab.
   Optional support fills remaining hours. Apply a preview to edit it. Undo
   works within unsaved edits. Save draft explicitly before leaving. If a
   stale edit is rejected, copy any changes you need before reloading.
5. Verify the previous Sunday, supervision and any advisories. Finalize to
   retain a published copy. Use Print / PDF with landscape and background
   graphics enabled. The board and individual matrix exclude private notes.
   Share only with authorized recipients. Reopen for corrections. Prior
   versions stay under Published copies. No email or Deputy entry is automatic.

npm test runs the TypeScript tests on Node 24. Run npm run lint and npm run
build before release. Deploy the backend first.

### Scheduling workspace

Deploy the companion Go scheduling branch first. Select a draft and click an
open position to see candidates. Use the person-search button on an unlocked
regular assignment to replace it. Call-out also records an approved day off.
This does not credit unpaid hours. Review the departing employee's target.

Fill gaps only preserves existing shifts and does not add trainee shadows.
Optional support may add work beyond minimum coverage. Full and selected-day
replacement keep locks. Compare the employee-day changes before applying.
Preview changes stay local until saved. The capacity warning is a lower bound,
not a guarantee of feasibility.

On an empty draft, use a saved week as a template. This copies coverage and,
optionally, unlocked assignments while keeping the destination's notes and
requests. Compare publication shows a saved publication against the open week.

Autosave is opt-in for the open draft. It uses the same versioned server save
after three seconds of inactivity with a completed review. It pauses during
text entry, previews and open dialogs. Wait for Saved before leaving. An API
error turns it off. Undo and redo stay in memory through saves until reload,
navigation, reopening or publication. A version conflict requires manual
reconciliation before reloading. Recheck adjacent weeks after corrections.

### Practice, guided review and the offline demo

Use Practice schedule from Weeks to try the active roster and locations in a
blank week. The practice board works with the current directory and has no
prior publication. Start tour walks through the editor. Practice cannot save
or publish. Changes disappear on exit. In an actual draft, Schedule tools
contains generation, reload, comparison and templates. Review blockers opens
the check list. Review target opens the employee's weekly override.

To build the self-contained demo with fictional records, check out the
companion scheduling branch in both repositories. With frontend dependencies,
Go 1.25+ and Chrome available, run from the frontend root

```sh
npm install --no-save --package-lock=false esbuild@0.28.2 playwright
node scripts/scheduling-demo/build.mjs ../flosight-go /tmp/scheduling-demo.html
node scripts/scheduling-demo/test.mjs /tmp/scheduling-demo.html
```

The offline adapter keeps all edits in memory, including directory ordering,
eligibility, draft versions and published copies. Refresh resets the demo.
It does not contact the live API. Use fictional data only.
