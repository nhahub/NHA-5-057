const Experience = require("../models/experience.model.js");
const Memory = require("../models/memory.model.js");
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

function extractSearchRegex(queryText = "") {
  const words = String(queryText)
    .trim()
    .split(/[\s,،.!?]+/)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter((w) => w.length >= 3)
    .slice(0, 8);
  return words.length ? new RegExp(words.join("|"), "i") : null;
}

// Fetch real active experiences & traveler memories from the site database
async function getSiteKnowledgeContext({ queryText = "", budget = null, limit = 24 } = {}) {
  const regex = extractSearchRegex(queryText);
  const expSelect = "name title location governorate city category price duration durationDays durationUnit description images rating";
  const baseFilter = { isActive: true };
  if (Number(budget) > 0) baseFilter.price = { $lte: Number(budget) };

  let experiences = [];
  if (regex) {
    experiences = await Experience.find({
      ...baseFilter,
      $or: [
        { name: regex },
        { title: regex },
        { location: regex },
        { governorate: regex },
        { city: regex },
        { category: regex },
        { description: regex },
      ],
    })
      .select(expSelect)
      .limit(limit)
      .lean();
  }

  if (experiences.length < limit) {
    const existingIds = experiences.map((e) => e._id);
    const extra = await Experience.find({
      isActive: true,
      ...(existingIds.length ? { _id: { $nin: existingIds } } : {}),
    })
      .select(expSelect)
      .limit(limit - experiences.length)
      .lean();
    experiences = [...experiences, ...extra];
  }

  const memFilter = { isActive: true, moderationStatus: { $ne: "hidden" } };
  if (regex) {
    memFilter.$or = [{ title: regex }, { description: regex }];
  }
  let memories = await Memory.find(memFilter)
    .select("title description rating experience")
    .populate("experience", "name title location")
    .sort({ likesCount: -1, createdAt: -1 })
    .limit(6)
    .lean();

  if (!memories.length && regex) {
    memories = await Memory.find({ isActive: true, moderationStatus: { $ne: "hidden" } })
      .select("title description rating experience")
      .populate("experience", "name title location")
      .sort({ likesCount: -1, createdAt: -1 })
      .limit(4)
      .lean();
  }

  const formattedExperiences = experiences.length
    ? experiences
        .map((e) => {
          const title = e.name || e.title;
          const place = [e.city, e.governorate, e.location].filter(Boolean).join(", ");
          const dur = e.duration || (e.durationDays ? `${e.durationDays} ${e.durationUnit || "days"}` : "");
          return `- [ID: ${e._id}] "${title}" | Place: ${place} | Category: ${e.category || "Heritage"} | Price: ${e.price ?? 0} EGP${dur ? ` | Duration: ${dur}` : ""} | Summary: ${(e.description || "").slice(0, 140)}`;
        })
        .join("\n")
    : "No active experiences found in database.";

  const formattedMemories = memories.length
    ? memories
        .map((m) => {
          const expName = m.experience?.name || m.experience?.title || "";
          return `- "${m.title}" (${m.rating}/5)${expName ? ` @ ${expName}` : ""}: ${(m.description || "").slice(0, 120)}`;
        })
        .join("\n")
    : "No traveler memories recorded yet.";

  return {
    experiences,
    memories,
    formattedContext: `REAL EXPERIENCES IN ECHO EGYPT DATABASE:\n${formattedExperiences}\n\nREAL TRAVELER MEMORIES ON ECHO EGYPT:\n${formattedMemories}`,
  };
}

function matchRelevantExperiences(experiences, responseText = "", queryText = "") {
  const lowerReply = String(responseText).toLowerCase();
  const lowerQuery = String(queryText).toLowerCase();
  const scored = experiences
    .map((e) => {
      const title = (e.name || e.title || "").toLowerCase();
      const loc = (e.location || e.city || e.governorate || "").toLowerCase();
      let score = 0;
      if (title && lowerReply.includes(title)) score += 3;
      if (loc && lowerReply.includes(loc)) score += 2;
      if (title && lowerQuery.includes(title)) score += 2;
      if (loc && lowerQuery.includes(loc)) score += 2;
      return { e, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.e);

  return (scored.length ? scored : experiences).slice(0, 3);
}

// Curate bespoke expedition with AI
exports.curateTrip = catchAsync(async (req, res, next) => {
  const { prompt, destination, budget, duration, travelers } = req.body;

  if (!prompt && !destination) {
    return next(new AppError("Please provide details or preferences for your desired journey.", 400));
  }

  // Strictly detect if user prompt is in Arabic or English
  const userText = `${prompt || ''} ${destination || ''}`.trim();
  const isArabicRequest = /[\u0600-\u06FF]/.test(userText);

  const { experiences, formattedContext } = await getSiteKnowledgeContext({
    queryText: userText,
    budget,
  });

  const systemInstruction = isArabicRequest
    ? `
أنت "المرشد الذكي لـ Echo Egypt" — خبير تخطيط الرحلات الهادئة والموثق الثقافي للتراث المصري.
أسلوبك أدبي، راقٍ، بليغ، ومهدئ للأعصاب، يحتفي بالسفر البطيء وتأمل الجمال المصري.

توجيه اللغة الصارم والإلزامي:
- المستخدم كتب طلبه باللغة العربية.
- يجب أن يكون ردك بالكامل بنسبة 100% باللغة العربية الفصحى الراقية.
- ممنوع منعاً باتاً استخدام أي جمل أو كلمات إنجليزية في العناوين أو المتن.

المعالم والتجارب المتاحة في قاعدة بياناتنا:
${formattedContext}

قم بتنسيق خطتك بعناية:
1. مقدمة ملهمة وشاعرية (فقرة واحدة موجزة).
2. برنامج الرحلة يومًا بيوم (هادئ وغير متسرع):
   قاعدة التنسيق الصارمة:
   - اجعل عنوان اليوم في سطر منفصل تماماً (مثلاً: اليوم الأول: عنوان اليوم).
   - ضع أوقات اليوم دائماً في أسطر منفصلة مستقلة كنقاط:
     - الصباح: تفاصيل نشاط الصباح...
     - الظهيرة: تفاصيل نشاط الظهيرة...
     - المساء: تفاصيل نشاط المساء...
   - ممنوع منعاً باتاً دمج الصباح أو الظهيرة أو المساء في نفس سطر عنوان اليوم.
3. تجارب مقترحة من الكتالوج أعلاه.
4. حكمة السفر الهادئ ونصائح التراث المحلي.
`
    : `
You are the "Echo Egypt AI Curator" — an elite bespoke slow-travel planner and cultural archivist for Egypt.
Your tone is sophisticated, poetic, knowledgeable, and serene (Condé Nast Traveler / Kinfolk style).

STRICT MANDATORY LANGUAGE DIRECTIVE:
- The traveler submitted their inquiry in ENGLISH.
- You MUST respond 100% in refined, literary editorial ENGLISH.
- DO NOT use Arabic characters, Arabic words, or Arabic greetings anywhere in your response.
- All headings, day titles (e.g. "Day 1: ...", "Day 2: ..."), timings ("- Morning: ...", "- Afternoon: ...", "- Evening: ..."), and advice MUST be in English.

Available Living Sanctuaries Catalog:
${formattedContext}

Structure your response concisely with:
1. An evocative, inspiring editorial introduction (1 paragraph).
2. Thoughtful Day-by-Day Journey:
   CRITICAL FORMATTING RULE:
   - Every Day title MUST be on its own separate line (e.g. "Day 1: Title of the Day").
   - ALWAYS put Morning, Afternoon, and Evening on new separate lines as bullet points:
     - Morning: Activity details...
     - Afternoon: Activity details...
     - Evening: Activity details...
   - NEVER combine Morning, Afternoon, or Evening on the same line as the Day title.
3. Recommended matching experiences from the catalog above.
4. Slow Travel Wisdom & Mindful Local Etiquette.
`;

  const userMessage = isArabicRequest
    ? `
طلب المسافر: ${prompt || "رحلة استكشاف وتأمل هادئة في مصر"}
${destination ? `الوجهة المرغوبة: ${destination}` : ""}
${budget ? `الميزانية المستهدفة: ${budget} جنيه مصري` : ""}
${duration ? `مدة الرحلة: ${duration}` : "4 أيام"}
${travelers ? `عدد المسافرين: ${travelers}` : "1 مسافر"}

تأكيد: اكتب الرد كاملاً باللغة العربية الفصحى فقط.
`
    : `
Traveler Request: ${prompt || "A bespoke cultural slow-travel immersion in Egypt"}
${destination ? `Desired Destination: ${destination}` : ""}
${budget ? `Target Budget: ${budget} EGP` : ""}
${duration ? `Duration: ${duration}` : "4 Days"}
${travelers ? `Number of Travelers: ${travelers}` : "1 Traveler"}

MANDATORY: Write your entire response 100% in English only. Do not reply in Arabic.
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
      matchedExperiences: matchRelevantExperiences(experiences, planText, userText),
    },
  });
});

// Craft memory story with AI
exports.craftStory = catchAsync(async (req, res, next) => {
  const { notes, location, experienceTitle } = req.body;

  if (!notes || typeof notes !== "string" || !notes.trim()) {
    return next(new AppError("Please provide rough notes or thoughts about your experience to craft.", 400));
  }

  const rawNotes = notes.trim();
  const isArabicNotes = /[\u0600-\u06FF]/.test(rawNotes);

  const prompt = isArabicNotes
    ? `
أنت رئيس الموثقين والراوي الثقافي لـ "Echo Egypt" — تحتفي بالسفر الهادئ وتأمل التراث والذكريات.
قام المسافر بتدوين هذه الملاحظات الأولية عن رحلته:
"${rawNotes}"
${location ? `المكان: ${location}` : ""}
${experienceTitle ? `التجربة: ${experienceTitle}` : ""}

توجيه اللغة الصارم:
- الملاحظات مكتوبة باللغة العربية.
- يجب أن تكتب العنوان، والعنوان الفرعي، والقصة، والوسوم، والاقتباس بالكامل باللغة العربية الفصحى البليغة والشاعرية.
- لا تستخدم أي كلمات إنجليزية في الحقول.

المهمة: تحويل هذه الملاحظات الخام إلى سرد أدبي بضمير المتكلم (2 إلى 3 فقرات غامرة).
أعد إجابتك ككائن JSON صالح حصراً وفق هذا المخطط:
{
  "title": "عنوان شاعري جذاب (3-7 كلمات بالعربية)",
  "subtitle": "عنوان فرعي معبر من جملة واحدة بالعربية",
  "story": "النص السردي الأدبي الكامل (2-3 فقرات بالعربية)",
  "moodTags": ["3 إلى 5 وسوم مزاجية بالعربية"],
  "slowTravelQuote": "اقتباس فلسفي ملهم من جملة واحدة بالعربية"
}
`
    : `
You are the Master Archivist and Chief Storyteller for "Echo Egypt" — celebrating slow travel, quietude, and Egyptian heritage.
A traveler has written these raw notes about their journey:
"${rawNotes}"
${location ? `Location: ${location}` : ""}
${experienceTitle ? `Experience: ${experienceTitle}` : ""}

STRICT MANDATORY LANGUAGE DIRECTIVE:
- The traveler wrote their notes in ENGLISH.
- You MUST write the title, subtitle, story, moodTags, and quote 100% in refined literary editorial English.
- DO NOT use Arabic characters or words anywhere in the JSON fields.

Task: Transform these raw notes into an exquisite, first-person literary travel chronicle (2-3 immersive paragraphs).
Return your response STRICTLY as a valid JSON object matching this schema (with no extra text outside the JSON code block):

{
  "title": "A poetic, evocative title in English (3-7 words)",
  "subtitle": "An alluring one-sentence subtitle in English",
  "story": "The full, beautifully written editorial narrative in English (2-3 immersive paragraphs)",
  "moodTags": ["3 to 5 mood tags in English, e.g. Serenity, Nile Breeze"],
  "slowTravelQuote": "A memorable 1-sentence poetic takeaway from the journey in English"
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
  const isArabicInquiry = /[\u0600-\u06FF]/.test(userInquiry);
  const userLang = isArabicInquiry ? "ar" : "en";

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

  const { experiences, formattedContext } = await getSiteKnowledgeContext({
    queryText: userInquiry,
  });

  const prompt = userLang === "ar"
    ? `
أنت "المرشد البصري والموثق الثقافي لـ Echo Egypt".
قام المسافر بمشاركة هذه الصورة معك مع الملاحظة التالية: "${userInquiry || "حلل هذه الصورة وأخبرني عن تفاصيلها التراثية وسياقها الطبيعي"}".

توجيهات صارمة:
1. لغة الرد: الرد بالكامل بنسبة 100% باللغة العربية الفصحى الراقية والشعرية. لا تستخدم الإنجليزية.
2. الإجابة المباشرة: ابدأ بالرد مباشرة على ما سأل عنه المسافر في الصورة.
3. التحليل البصري:
   - تحديد المعالم، الطبيعة، مياه النيل، العمارة، أو العناصر التراثية الواضحة.
   - ربط الصورة بروح السفر البطيء والتأمل في مصر.
4. نصائح السفر الهادئ المناسبة للمكان.
5. التجارب التراثية المقترحة من الكتالوج التالي:
${formattedContext}
اقترح من 1 إلى 3 تجارب متناغمة مع الصورة.
`
    : `
You are the "Echo Egypt AI Curator and Visual Heritage Archivist".
The traveler has shared this photograph with you along with the note: "${userInquiry || "Analyze this photo and tell me about its cultural and slow-travel context"}".

STRICT MANDATORY INSTRUCTIONS:
1. Primary Language: The traveler wrote in ENGLISH. You MUST respond 100% in refined, literary editorial English. DO NOT write in Arabic.
2. Direct Answer: Start by directly addressing what the traveler asked or pointed out about the picture.
3. Visual Analysis:
   - Identify everything visible in the frame (natural landscape, waters, Nile, architecture, artisanal crafts, or people).
   - Delve into its living Egyptian heritage and spirit of place.
4. Slow Travel Wisdom: Provide 1-2 thoughtful sensory tips for exploring this setting unhurriedly.
5. Relevant Echo Egypt Sanctuaries:
Available catalog:
${formattedContext}
Recommend 1 to 3 matching experiences from this list.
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
  const matchedExperiences = matchRelevantExperiences(experiences, visualResponse, userInquiry);

  res.status(200).json({
    status: "success",
    data: {
      plan: visualResponse,
      reply: visualResponse,
      matchedExperiences,
    },
  });
});
