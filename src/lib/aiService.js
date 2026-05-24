/**
 * src/lib/aiService.js
 *
 * Two exported functions:
 *   generateProductIdea(category, city, areaType) → product fields
 *   rankProduct(product, reviews)                 → { urbanScore, ruralScore }
 *
 * When ANTHROPIC_API_KEY is set the functions call the Anthropic API for
 * real AI responses.  Otherwise they fall back to the deterministic mock
 * that matches the original frontend logic so the app always works.
 */

// ─── Mock data (mirrors src/lib/mockAI.ts) ───────────────────────────────────

const IDEAS = {
  Agriculture: [
    {
      name: "AgriSense Soil Lab",
      desc: "Portable soil testing kit with AI-driven crop recommendations and fertilizer plans.",
      market: "Small & medium farmers",
      price: "PKR 3,500 – PKR 6,000",
    },
    {
      name: "HarvestLink Marketplace",
      desc: "Direct farm-to-buyer marketplace cutting middlemen, with logistics and quality grading.",
      market: "Farmers, wholesalers",
      price: "Commission 4–7%",
    },
    {
      name: "SmartDrip Irrigation Kit",
      desc: "IoT-based drip irrigation system with soil moisture sensors and a mobile app for small and mid-size farms.",
      market: "Small farmers, agri-cooperatives",
      price: "PKR 8,000 – PKR 15,000",
    },
  ],
  Technology: [
    {
      name: "EduLite Tablet",
      desc: "Low-cost offline learning tablet with regional-language curriculum and parental dashboard.",
      market: "K-12 students",
      price: "PKR 6,999 – PKR 9,999",
    },
  ],
  "Food & Beverage": [
    {
      name: "MilletMeals",
      desc: "Ready-to-cook millet-based meal kits with local recipes and nutrition tracking.",
      market: "Health-conscious households",
      price: "PKR 120 – PKR 250 / pack",
    },
    {
      name: "TiffinHub — Cloud Kitchens",
      desc: "Hyperlocal home-style meal subscription via cloud kitchens, targeting working professionals.",
      market: "IT workers, students",
      price: "PKR 2,499 – PKR 4,999/mo",
    },
  ],
  Retail: [
    {
      name: "KiranaConnect",
      desc: "B2B inventory + credit platform for neighborhood kirana shops with same-day fulfillment.",
      market: "Local retailers",
      price: "Subscription PKR 499/mo",
    },
  ],
  Healthcare: [
    {
      name: "TeleClinic on Wheels",
      desc: "Mobile telemedicine vans with diagnostics and AI triage for underserved areas.",
      market: "Semi-urban & rural patients",
      price: "PKR 150 – PKR 400 / visit",
    },
    {
      name: "QuickMeds Delivery",
      desc: "30-minute medicine delivery platform with prescription scanning and tie-ups with neighborhood pharmacies.",
      market: "Urban households, elderly care",
      price: "Subscription PKR 199/mo",
    },
  ],
  Education: [
    {
      name: "SkillBridge Bootcamp",
      desc: "Vernacular skilling bootcamps with job placement guarantees in trades and IT support.",
      market: "Youth 18–28",
      price: "PKR 4,999 – PKR 19,999 / course",
    },
  ],
  "Renewable Energy": [
    {
      name: "SolarShare Co-op",
      desc: "Community-owned rooftop solar with token-based bill-sharing and maintenance.",
      market: "Housing societies, villages",
      price: "PKR 1,200 / share",
    },
    {
      name: "Solar Microgrid-in-a-Box",
      desc: "Pre-configured 5kW solar microgrid for villages with prepaid metering and remote monitoring.",
      market: "Off-grid villages, panchayats",
      price: "PKR 4,50,000 / unit",
    },
  ],
};

// ─── Mock implementations ─────────────────────────────────────────────────────

function mockGenerateProductIdea(category, city, areaType) {
  const pool = IDEAS[category] ?? IDEAS["Technology"];
  const pick = pool[Math.floor(Math.random() * pool.length)];

  const urbanScore =
    areaType === "urban"
      ? 60 + Math.floor(Math.random() * 30)
      : 35 + Math.floor(Math.random() * 30);
  const ruralScore =
    areaType === "rural"
      ? 60 + Math.floor(Math.random() * 30)
      : 30 + Math.floor(Math.random() * 30);

  return {
    name: pick.name,
    description: pick.desc,
    targetMarket: pick.market,
    priceRange: pick.price,
    category,
    city,
    areaType,
    urbanScore,
    ruralScore,
  };
}

function mockRankProduct(product, reviews) {
  const urbanRev = reviews.filter((r) => r.area_type === "urban");
  const ruralRev = reviews.filter((r) => r.area_type === "rural");

  const INTEREST_WEIGHT = { Low: 0.3, Medium: 0.6, High: 1 };

  const score = (revs, fallback) => {
    if (revs.length === 0) return fallback;
    const total = revs.reduce(
      (acc, r) =>
        acc + (r.rating / 5) * 70 + (INTEREST_WEIGHT[r.interest_level] ?? 0.6) * 30,
      0
    );
    return Math.min(100, Math.round(total / revs.length));
  };

  return {
    urbanScore: score(urbanRev, product.urban_score),
    ruralScore: score(ruralRev, product.rural_score),
  };
}

// ─── Anthropic API implementations ───────────────────────────────────────────

async function anthropicGenerateProductIdea(category, city, areaType) {
  const fetch = (...args) =>
    import("node-fetch").then(({ default: f }) => f(...args));

  const prompt = `You are a startup product analyst for the Pakistani market.
Given the following inputs, generate a realistic product idea:
- Category: ${category}
- Target City: ${city}
- Market Type: ${areaType}

Respond ONLY with a valid JSON object (no markdown, no extra text) with these exact keys:
{
  "name": "short product name",
  "description": "2-3 sentence product description",
  "targetMarket": "target audience",
  "priceRange": "price range in Pakistani Rupees (PKR)",
  "urbanScore": <integer 0-100>,
  "ruralScore": <integer 0-100>
}
urbanScore and ruralScore should reflect how well suited the product is for urban vs rural Pakistan.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "{}";
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

  return {
    name: parsed.name,
    description: parsed.description,
    targetMarket: parsed.targetMarket,
    priceRange: parsed.priceRange,
    category,
    city,
    areaType,
    urbanScore: Math.max(0, Math.min(100, Number(parsed.urbanScore) || 50)),
    ruralScore: Math.max(0, Math.min(100, Number(parsed.ruralScore) || 50)),
  };
}

async function anthropicRankProduct(product, reviews) {
  if (reviews.length === 0) {
    return { urbanScore: product.urban_score, ruralScore: product.rural_score };
  }

  const fetch = (...args) =>
    import("node-fetch").then(({ default: f }) => f(...args));

  const reviewSummary = reviews
    .map(
      (r) =>
        `- Rating: ${r.rating}/5, Interest: ${r.interest_level}, Area: ${r.area_type}, City: ${r.city}, Comment: "${r.comment}"`
    )
    .join("\n");

  const prompt = `You are an investment analyst AI. Given the product info and investor reviews below, compute urban and rural interest scores (0-100).

Product: ${product.name}
Category: ${product.category}
Description: ${product.description}

Reviews:
${reviewSummary}

Respond ONLY with a valid JSON object (no markdown, no extra text):
{
  "urbanScore": <integer 0-100>,
  "ruralScore": <integer 0-100>
}
Base scores on: ratings, interest level keywords, comment sentiment, and count of reviews per area type.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 128,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "{}";
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

  return {
    urbanScore: Math.max(0, Math.min(100, Number(parsed.urbanScore) || product.urban_score)),
    ruralScore: Math.max(0, Math.min(100, Number(parsed.ruralScore) || product.rural_score)),
  };
}

// ─── Exported wrappers ────────────────────────────────────────────────────────

async function generateProductIdea(category, city, areaType) {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await anthropicGenerateProductIdea(category, city, areaType);
    } catch (err) {
      console.warn("[AI] Anthropic call failed, falling back to mock:", err.message);
    }
  }
  return mockGenerateProductIdea(category, city, areaType);
}

async function rankProduct(product, reviews) {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await anthropicRankProduct(product, reviews);
    } catch (err) {
      console.warn("[AI] Anthropic rank failed, falling back to mock:", err.message);
    }
  }
  return mockRankProduct(product, reviews);
}

module.exports = { generateProductIdea, rankProduct };