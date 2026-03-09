export default async function handler(req, res) {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const USERNAME = process.env.GITHUB_USERNAME || "your-github-username";

  const query = `
    query($userName:String!) {
      user(login: $userName) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `;

  // Helper: render an error fallback SVG so LinkedIn never shows a broken image
  function errorSvg(message) {
    return `
    <svg width="1584" height="396" viewBox="0 0 1584 396" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="1584" height="396" fill="#0F172A"/>
      <text x="792" y="180" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="32" font-weight="600" text-anchor="middle">GITHUB PROOF-OF-WORK</text>
      <text x="792" y="240" fill="#F87171" font-family="Inter, system-ui, sans-serif" font-size="20" text-anchor="middle">${message}</text>
    </svg>`;
  }

  try {
    if (!GITHUB_TOKEN) {
      throw new Error("GITHUB_TOKEN is not configured");
    }

    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Authorization': `bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
        'User-Agent': 'linkedin-pow-banner',
      },
      body: JSON.stringify({ query, variables: { userName: USERNAME } }),
    });

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const data = await response.json();

    if (data.errors) {
      throw new Error(data.errors[0].message);
    }

    if (!data.data || !data.data.user) {
      throw new Error(`User "${USERNAME}" not found`);
    }

    const calendar = data.data.user.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks;
    const days = weeks.flatMap(week => week.contributionDays).reverse();
    const totalContributions = calendar.totalContributions;

    // Calculate Streak Logic (handle today and gaps)
    let streak = 0;
    let foundFirstActiveDay = false;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const latestDay = days[0];

    if (latestDay && latestDay.contributionCount === 0 && latestDay.date !== today && latestDay.date !== yesterday) {
      streak = 0;
    } else {
      for (const day of days) {
        if (day.contributionCount > 0) {
          streak++;
          foundFirstActiveDay = true;
        } else if (foundFirstActiveDay) {
          break;
        } else {
          if (day.date !== today && day.date !== yesterday) {
            break;
          }
        }
      }
    }

    // Premium SVG Template
    const svg = `
    <svg width="1584" height="396" viewBox="0 0 1584 396" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg_grad" x1="0" y1="0" x2="1584" y2="396" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0F172A"/>
          <stop offset="1" stop-color="#1E293B"/>
        </linearGradient>
        <linearGradient id="accent_grad" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#38BDF8"/>
          <stop offset="1" stop-color="#818CF8"/>
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="15" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Background -->
      <rect width="1584" height="396" fill="url(#bg_grad)"/>
      <rect width="1584" height="396" fill="black" fill-opacity="0.2"/>

      <!-- Decorative Elements -->
      <circle cx="1400" cy="100" r="150" fill="#38BDF8" fill-opacity="0.05" filter="url(#glow)"/>
      <circle cx="200" cy="300" r="100" fill="#818CF8" fill-opacity="0.05" filter="url(#glow)"/>

      <!-- Header -->
      <text x="80" y="80" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="24" font-weight="600" letter-spacing="0.2em">GITHUB PROOF-OF-WORK</text>

      <!-- Main Content -->
      <text x="80" y="240" fill="white" font-family="Outfit, Inter, sans-serif" font-size="140" font-weight="900" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.5));">
        ${streak}<tspan fill="#64748B" font-size="60" font-weight="400">/100</tspan>
      </text>

      <!-- Subtext -->
      <g transform="translate(80, 280)">
        <text y="30" fill="url(#accent_grad)" font-family="Inter, sans-serif" font-size="32" font-weight="bold">ACTIVE DAY STREAK</text>
        <text y="70" fill="#64748B" font-family="Inter, sans-serif" font-size="18" font-weight="500">
          ${totalContributions} TOTAL CONTRIBUTIONS THIS YEAR
        </text>
      </g>

      <!-- Connection Status -->
      <g transform="translate(1400, 340)">
        <circle cx="0" cy="0" r="6" fill="#10B981">
          <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
        </circle>
        <text x="15" y="5" fill="#10B981" font-family="Inter, sans-serif" font-size="14" font-weight="700">LIVE</text>
      </g>
    </svg>
    `;

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=1800');
    return res.status(200).send(svg);

  } catch (error) {
    // Always return a valid SVG on error so LinkedIn never shows a broken image
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).send(errorSvg(error.message || 'Something went wrong'));
  }
}
