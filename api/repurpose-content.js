/**
 * Serverless Gemini API endpoint for repurposing content across Instagram, YouTube, and LinkedIn.
 * Reads GEMINI_API_KEY strictly from server environment variables.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error:
        'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local (for local dev) or Vercel Environment Variables.',
    });
  }

  const {
    originalContent,
    sourcePlatform = 'YouTube',
    targetPlatforms = ['Instagram', 'YouTube', 'LinkedIn'],
    tone = 'Engaging',
  } = req.body || {};

  if (!originalContent || !String(originalContent).trim()) {
    return res.status(400).json({ error: 'Original content is required.' });
  }

  const targets = Array.isArray(targetPlatforms) && targetPlatforms.length > 0
    ? targetPlatforms
    : ['Instagram', 'YouTube', 'LinkedIn'];

  const prompt = `You are an expert multi-platform content strategist.
Repurpose the following ${sourcePlatform} content into native, high-performing formats for these target platforms: ${targets.join(', ')}.
Tone: ${tone}

Original Content:
${String(originalContent).trim()}

Return strictly valid JSON with keys ONLY for the requested target platforms (use lowercase keys: "instagram", "youtube", "linkedin"):
{
  ${targets.includes('Instagram') ? '"instagram": "Instagram Reel script (hook + body + CTA) and caption with 3-5 hashtags",' : ''}
  ${targets.includes('YouTube') ? '"youtube": "YouTube Shorts script (first 2-sec hook, fast-paced talking points, subscribe CTA)",' : ''}
  ${targets.includes('LinkedIn') ? '"linkedin": "Structured LinkedIn post with strong opening line, concise takeaways, and discussion question"' : ''}
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    const payload = await response.json();
    if (!response.ok) {
      const msg = payload?.error?.message || 'Gemini API request failed.';
      return res.status(response.status).json({ error: msg });
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({ error: 'Empty response received from Gemini.' });
    }

    const parsed = JSON.parse(rawText);
    return res.status(200).json({
      instagram: parsed.instagram || '',
      youtube: parsed.youtube || '',
      linkedin: parsed.linkedin || '',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to repurpose content.' });
  }
}
