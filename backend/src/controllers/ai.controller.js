const Experience = require("../models/experience.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

// Call Gemini API
async function callGemini(contents, generationConfig = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError("GEMINI_API_KEY is not configured on the backend server.", 500);
  }

  // Fast models prioritized first for instant sub-second to 3-second responses
  const candidateModels = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];
  let lastError = null;

  for (const model of candidateModels) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 900,
              ...generationConfig,
            },
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }

      lastError = data?.error?.message || `Model ${model} request failed (${response.status})`;
    } catch (err) {
      lastError = err.message;
    }
  }

  throw new AppError(lastError || "Failed to communicate with Google Gemini API", 502);
}

// Extract JSON from Gemini response
function extractJsonFromResponse(rawText) {
  try {
    const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    const cleanStr = jsonMatch ? jsonMatch[1].trim() : rawText.trim();
    return JSON.parse(cleanStr);
  } catch {
    return null;
  }
}

// Fetch active experiences from database
async function getExperiencesCatalog(limit = 8) {
  const experiences = await Experience.find({ isActive: true })
    .select("name title location category price duration description")
    .limit(limit)
    .lean();

  const formattedContext = experiences.map(e => 
    `- [ID: ${e._id}] "${e.name || e.title}" in ${e.location} (${e.category}) ~ Approx. ${e.price} EGP.`
  ).join("\n");

  return { experiences, formattedContext };
}

// Curate bespoke expedition with AI
exports.curateTrip = catchAsync(async (req, res, next) => {
  const { prompt, destination, budget, duration, travelers } = req.body;

  if (!prompt && !destination) {
    return next(new AppError("Please provide details or preferences for your desired journey.", 400));
  }

  const { experiences, formattedContext } = await getExperiencesCatalog(8);

  const systemInstruction = `
You are the "Echo Egypt AI Curator" — an elite bespoke slow-travel planner and cultural archivist for Egypt.
Your tone is sophisticated, poetic, knowledgeable, and serene.

CRITICAL LANGUAGE RULE (Arabic ↔ English Matching):
- Automatically detect the primary language used by the traveler in their request.
- IF THE USER ASKS IN ARABIC: Respond ENTIRELY in prestigious, poetic, and literary Arabic (لغة عربية فصحى راقية ومحترفة تناسب السفر الهادئ والتراث المصري).
- IF THE USER ASKS IN ENGLISH: Respond ENTIRELY in refined, literary editorial English (Condé Nast Traveler / Kinfolk style).
- Never mix languages; respond fully in the language chosen by the user.

Available Catalog:
${formattedContext}

Structure your response concisely with:
1. Inspiring narrative intro (1 paragraph).
2. Thoughtful Day-by-Day Journey (unhurried and restful).
3. Recommended matching experiences from the catalog above.
4. Slow Travel Wisdom / Local Etiquette.
`;

  const userMessage = `
Traveler Request / طلب المسافر: ${prompt || "A bespoke cultural slow-travel immersion"}
Destination / الوجهة: ${destination || "Flexible Egyptian Sanctuary"}
Target Budget / الميزانية: ${budget ? budget + " EGP" : "Flexible"}
Duration / المدة: ${duration || "4 Days"}
Number of Travelers / عدد المسافرين: ${travelers || 1}
`;

  const planText = await callGemini([
    {
      role: "user",
      parts: [{ text: `${systemInstruction}\n\n${userMessage}` }],
    },
  ]);

  res.status(200).json({
    status: "success",
    data: {
      plan: planText,
      matchedExperiences: experiences.slice(0, 3),
    },
  });
});

// Craft memory story with AI
exports.craftStory = catchAsync(async (req, res, next) => {
  const { notes, location, experienceTitle } = req.body;

  if (!notes || typeof notes !== "string" || !notes.trim()) {
    return next(new AppError("Please provide rough notes or thoughts about your experience to craft.", 400));
  }

  const prompt = `
You are the Master Archivist and Chief Storyteller for "Echo Egypt" — celebrating slow travel and Egyptian heritage.
A traveler has written these raw notes about their journey:
"${notes.trim()}"
${location ? `Location / المكان: ${location}` : ""}
${experienceTitle ? `Experience / التجربة: ${experienceTitle}` : ""}

CRITICAL LANGUAGE RULE:
- Detect the language of the traveler's notes.
- If the notes are written in Arabic, write the title, subtitle, story, moodTags, and quote ENTIRELY in prestigious literary Arabic (فصحى بليغة وشاعرية).
- If the notes are written in English, write them ENTIRELY in exquisite literary English.

Task: Transform these raw notes into an exquisite, first-person literary travel chronicle.
Return your response STRICTLY as a valid JSON object matching this schema (with no extra text outside the JSON code block):

{
  "title": "A poetic, evocative title (3-7 words in traveler's language)",
  "subtitle": "An alluring one-sentence subtitle in traveler's language",
  "story": "The full, beautifully written editorial narrative (2-3 immersive paragraphs in traveler's language)",
  "moodTags": ["3 to 5 mood tags in traveler's language"],
  "slowTravelQuote": "A memorable 1-sentence poetic takeaway from the journey in traveler's language"
}
`;

  const rawResponse = await callGemini(
    [{ role: "user", parts: [{ text: prompt }] }],
    { temperature: 0.8 }
  );

  const parsed = extractJsonFromResponse(rawResponse);

  res.status(200).json({
    status: "success",
    data: parsed || {
      title: "Memories Preserved in the Echoes",
      subtitle: "A quiet contemplation of Egypt's timeless landscape.",
      story: rawResponse,
      moodTags: ["Serenity", "Heritage", "Slow Travel"],
      slowTravelQuote: "To travel slowly is to listen to the whispers of ancient sands.",
    },
  });
});

// Explore visual heritage photo
exports.exploreVisual = catchAsync(async (req, res, next) => {
  let imageBase64 = null;
  let mimeType = "image/jpeg";
  const userInquiry = req.body.prompt?.trim() || "";
  const userLang = req.body.lang || (userInquiry && /[\u0600-\u06FF]/.test(userInquiry) ? "ar" : "en");

  // Check uploaded image file
  if (req.file && req.file.buffer) {
    imageBase64 = req.file.buffer.toString("base64");
    mimeType = req.file.mimetype || "image/jpeg";
  } else if (req.body.imageBase64) {
    imageBase64 = req.body.imageBase64.replace(/^data:image\/\w+;base64,/, "");
    mimeType = req.body.mimeType || "image/jpeg";
  } else if (req.body.imageUrl) {
    try {
      const imgRes = await fetch(req.body.imageUrl);
      const arrayBuffer = await imgRes.arrayBuffer();
      imageBase64 = Buffer.from(arrayBuffer).toString("base64");
      mimeType = imgRes.headers.get("content-type") || "image/jpeg";
    } catch {
      return next(new AppError("Could not fetch the provided image URL.", 400));
    }
  }

  if (!imageBase64) {
    return next(new AppError("Please upload an image file or provide an imageBase64 / imageUrl.", 400));
  }

  const { experiences, formattedContext } = await getExperiencesCatalog(8);

  const prompt = `
You are the "Echo Egypt AI Curator and Visual Heritage Archivist".
The traveler has shared this photograph with you along with the note: "${userInquiry || (userLang === "ar" ? "حلل هذه الصورة وأخبرني عن تفاصيلها وسياقها" : "Analyze this photo and tell me about it")}".

CRITICAL INSTRUCTIONS:
1. Primary Language: ${userLang === "ar" ? "Respond entirely in prestigious, warm, and poetic Arabic (لغة عربية فصحى راقية وممتعة)" : "Respond entirely in refined, literary English"}.
2. Direct Answer: Start by directly addressing what the traveler asked or pointed out about the picture.
3. Visual Analysis:
   - Identify everything visible in the frame (people, portraits, natural scenery, trees, skies, architectural style, ancient masonry, artisanal craft, or Nile waters).
   - If it depicts or evokes an Egyptian location, delve into its living heritage, regional history, and spirit of place.
   - If it is a personal snapshot, selfie, or travel moment, warmly embrace the human presence and mood of the setting, connecting it to the art of mindful Egyptian exploration.
4. Slow Travel Recommendation: Provide 1-2 thoughtful slow-travel tips (e.g. best times to experience such environments, sensory details to notice).
5. Relevant Echo Egypt Sanctuaries:
Here is the available catalog of experiences:
${formattedContext}
Recommend 1 to 3 matching experiences from this list that resonate with the image.

Formatting: Use clean markdown with clear paragraph breaks, bullet points, and elegant bold titles.
`;

  const visualResponse = await callGemini(
    [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
        ],
      },
    ],
    { temperature: 0.6 }
  );

  // Extract matched experiences from catalog
  let matchedExperiences = experiences.filter(e => {
    const titleMatch = (e.name || e.title) && visualResponse.includes(e.name || e.title);
    const locMatch = e.location && visualResponse.includes(e.location);
    return titleMatch || locMatch;
  });

  if (!matchedExperiences.length) {
    matchedExperiences = experiences.slice(0, 3);
  }

  res.status(200).json({
    status: "success",
    data: {
      plan: visualResponse,
      reply: visualResponse,
      matchedExperiences: matchedExperiences.slice(0, 3),
    },
  });
});
