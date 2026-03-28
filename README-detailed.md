# NavaFit Yoga

NavaFit Yoga is a modern web application designed for yoga and fitness management. Built with the latest Next.js 16 and React 19 ecosystem, it integrates a powerful backend supported by Supabase for authentication and database management, with elegant styling powered by Tailwind CSS v4.

## 🚀 Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (v16.1.6)
- **UI Library:** [React](https://react.dev/) (v19.2.3)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) (v4) & [Lucide React](https://lucide.dev/) for precise icons.
- **Backend & Authentication:** [Supabase](https://supabase.com/) (`@supabase/ssr`, `@supabase/supabase-js`)
- **Document Handling:** [`pdf-lib`](https://pdf-lib.js.org/) for programmatic PDF manipulation and generation.
- **Language:** TypeScript

## 📂 Project Structure

- `src/` - Contains the application source code (components, hooks, pages using Next.js routing).
- `public/` - Static assets like images and fonts.
- `supabase/` - Contains Supabase configuration, local environment data, and potential migrations.
- `test_pdf.js` - Utility testing script for PDF generation using `pdf-lib`.

## 🛠️ Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v20+ recommended) and `npm` (or `yarn`, `pnpm`, `bun`) installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/karthiksaianala07/NavaFit-Yoga.git
   cd navafit-yoga
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

### Environment Variables
For Supabase features to work, create a `.env.local` file in the root of your project and configure your variables:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Running Locally
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The page auto-updates as you edit the files in `src/`.

## 🚢 Deployment (Render Free Tier)

You can easily deploy this app for free on [Render](https://render.com/).

1. Connect your GitHub account to Render.
2. Click **New +** and select **Web Service**.
3. Select your GitHub repository for `NavaFit-Yoga`.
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
