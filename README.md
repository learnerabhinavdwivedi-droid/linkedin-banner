# LinkedIn Proof-of-Work Banner

A dynamic, premium LinkedIn banner that tracks your GitHub contribution streak in real-time. Designed to show off your "100 Days of Code" or general consistency as a developer.

## Features
- **Premium Design**: Sleek dark mode with vibrant gradients and glowing accents.
- **Accurate Streak Logic**: Intelligently handles timezone gaps and "today's" status.
- **Vercel Optimized**: Built as a Vercel Serverless Function with custom cache-busting headers.
- **Live Sync**: Displays a pulsing "Live Sync" indicator for that high-tech feel.

## Getting Started

### 1. Prerequisites
- A [GitHub Personal Access Token](https://github.com/settings/tokens) (classic or fine-grained) with `read:user` or `user` permissions.
- A [Vercel](https://vercel.com) account.

### 2. Deployment
1. Clone this repository or copy the code.
2. Push to your GitHub repo.
3. Import the project into Vercel.
4. Add the following **Environment Variables** in the Vercel Dashboard:
   - `GITHUB_TOKEN`: Your Personal Access Token.
   - `GITHUB_USERNAME`: Your GitHub username.

### 3. Usage on LinkedIn
Add the generated API URL as your profile banner URL. Suggestion: add a timestamp to the end to bypass aggressive caches:
`https://your-app.vercel.app/api/banner?v=123`

## Development
```bash
npm install
npm run start
```
