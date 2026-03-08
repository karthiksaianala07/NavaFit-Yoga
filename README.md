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

## Deploy on Render (Free Tier)

You can easily deploy your Next.js app for free on [Render](https://render.com/) by creating a "Web Service". This does not require any billing details!

**Deployment Steps:**
1. Connect your GitHub account to Render.
2. Click **New +** and select **Web Service**.
3. Select your GitHub repository for `NavaFit`.
4. Configure the Web Service:
   - **Name:** navafit-yoga
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
5. At the bottom, click **Advanced** or **Environment Variables** and add three secrets:
   - `NODE_VERSION` set to `20`
   - `NEXT_PUBLIC_SUPABASE_URL` set to your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` set to your Supabase Anon Key
6. Click **Create Web Service**. Render will automatically build and launch your application!
