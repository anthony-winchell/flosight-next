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
