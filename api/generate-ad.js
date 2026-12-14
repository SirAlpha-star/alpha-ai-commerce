

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "OpenAI API key is not configured in Vercel."
    });
  }

  try {
    const { product, channel, market, tone } = req.body || {};

    if (!product || !product.name) {
      return res.status(400).json({
        error: "Please provide a product name."
      });
    }

    const prompt = `
You are the professional advertising assistant for ALPHA AI COMMERCE.

Create a persuasive, professional advertisement using the details below.

Product: ${String(product.name).slice(0, 150)}
Description: ${String(product.description || "Not provided").slice(0, 1500)}
Price: ${String(product.price || "Not provided")}
Currency: ${String(product.currency || "Not provided")}
Target channel: ${String(channel || "Facebook").slice(0, 50)}
Target market: ${String(market || "General market").slice(0, 100)}
Tone: ${String(tone || "Professional").slice(0, 50)}

Return:
1. A strong headline.
2. Main advertisement text.
3. A short call to action.
4. Relevant hashtags.

Do not invent product features, certifications, prices, guarantees,
or performance claims. Use only the supplied facts.
`;

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are an accurate, creative commercial advertising specialist."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 700
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: data.error?.message || "The AI service could not generate the advert."
      });
    }

    return res.status(200).json({
      success: true,
      advertisement: data.choices?.[0]?.message?.content || ""
    });

  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong while generating the advertisement."
    });
  }
};
