# DBD Tournament Tracker

A Dead by Daylight tournament management website built with Next.js and React.

## Features

- Add up to 20 players
- Track points and wins for each player
- Group phase management with editable stats
- Automatic rankings/ladder sorted by points and wins
- Dark theme UI
- Data persistence using localStorage
- Fully responsive design

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Vercel will automatically detect Next.js and deploy

Or use Vercel CLI:

```bash
npm i -g vercel
vercel
```

### Deploy to Netlify

1. Build the project:

```bash
npm run build
```

2. Deploy the `out` folder to Netlify

## Technologies

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- localStorage for data persistence
