/**
 * Serverless Gemini API endpoint for generating captions, hashtag groups, and 3 hook variations.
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

  const { topic, platform = 'Instagram', tone = 'Engaging', keywords = '' } = req.body || {};

  if (!topic || !String(topic).trim()) {
    return res.status(400).json({ error: 'Topic or content description is required.' });
  }

  const prompt = `You are an expert social media copywriter for ${platform}.
Generate a high-converting caption package with the following parameters:
- Topic / Content Description: ${String(topic).trim()}
- Platform: ${platform}
- Tone: ${tone}
- Keywords to weave in naturally: ${keywords ? String(keywords).trim() : 'None specified'}

Return strictly valid JSON with this exact structure:
{
  "hooks": [
    "Hook variation 1 (curiosity or bold claim)",
    "Hook variation 2 (problem-agitate or relatable)",
    "Hook variation 3 (actionable or result-driven)"
  ],
  "caption": "Engaging, well-formatted caption tailored for ${platform}",
  "hashtagGroups": {
    "niche": ["#nichetag1", "#nichetag2", "#nichetag3", "#nichetag4"],
    "broad": ["#broadtag1", "#broadtag2", "#broadtag3", "#broadtag4"]
  }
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
      hooks: Array.isArray(parsed.hooks) ? parsed.hooks.slice(0, 3) : [],
      caption: parsed.caption || '',
      hashtagGroups: {
        niche: Array.isArray(parsed.hashtagGroups?.niche) ? parsed.hashtagGroups.niche : [],
        broad: Array.isArray(parsed.hashtagGroups?.broad) ? parsed.hashtagGroups.broad : [],
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to generate caption.' });
  }
}
