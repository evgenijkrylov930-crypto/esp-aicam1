export default async function handler(req, res) {
  try {
    const { image, prompt, apiKey } = req.body;
    const d = String.fromCharCode(46);
    const url = 'https://aiplatform' + d + 'googleapis' + d + 'com/v1beta1/publishers/google/models/gemini-2.5-flash:generateContent';
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/jpeg', data: image } }
          ]
        }]
      })
    });
    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: data.error?.message || JSON.stringify(data) });
    }
    return res.status(200).json({ text: data.candidates?.[0]?.content?.parts?.[0]?.text || 'Empty' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
