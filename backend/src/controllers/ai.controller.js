const Experience = require("../models/experience.model.js");
const Memory = require("../models/memory.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

async function callGemini(contents, generationConfig = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AppError("GEMINI_API_KEY is not configured on the backend server.", 500);
  let lastError = null;
  for (const model of ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-2.5-flash-lite"]) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 1600, ...generationConfig },
          }),
        },
      );
      const data = await response.json();
      const text = response.ok ? data.candidates?.[0]?.content?.parts?.[0]?.text : null;
      if (text) return text;
      lastError = data?.error?.message || `Model ${model} request failed (${response.status})`;
    } catch (err) {
      lastError = err.message;
    }
  }
  throw new AppError(lastError || "Failed to communicate with Google Gemini API", 502);
}

const extractJson = (raw) => {
  try {
    const m = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    return JSON.parse(m ? m[1].trim() : raw.trim());
  } catch {
    return null;
  }
};

async function getSiteContext(queryText = "", budget = null, limit = 24) {
  const words = String(queryText)
    .trim()
    .split(/[\s,،.!?]+/)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter((w) => w.length >= 3)
    .slice(0, 8);
  const regex = words.length ? new RegExp(words.join("|"), "i") : null;
  const expSelect =
    "name title location governorate city category price duration durationDays durationUnit description images rating stops";
  const baseFilter = {
    isActive: true,
    ...(Number(budget) > 0 ? { price: { $lte: Number(budget) } } : {}),
  };

  let experiences = regex
    ? await Experience.find({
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
        .lean()
    : [];
  if (experiences.length < limit) {
    const ids = experiences.map((e) => e._id);
    experiences = [
      ...experiences,
      ...(await Experience.find({ isActive: true, ...(ids.length ? { _id: { $nin: ids } } : {}) })
        .select(expSelect)
        .limit(limit - experiences.length)
        .lean()),
    ];
  }

  let memories = await Memory.find({
    isActive: true,
    moderationStatus: { $ne: "hidden" },
    ...(regex ? { $or: [{ title: regex }, { description: regex }] } : {}),
  })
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

  const expText = experiences.length
    ? experiences
        .map((e) => {
          let stopsInfo = "";
          if (Array.isArray(e.stops) && e.stops.length > 0) {
            stopsInfo =
              "\n   * المحطات والأنشطة التفصيلية للرحلة (Itinerary Stops & Activities):\n" +
              e.stops
                .map((s, idx) => {
                  const servicesList =
                    Array.isArray(s.services) && s.services.length > 0
                      ? ` | الأنشطة والخدمات المتاحة بالمحطة: [${s.services.map((srv) => srv.name + (srv.price ? ` (${srv.price} EGP)` : "")).join(" • ")}]`
                      : "";
                  const desc = s.description ? ` | تفاصيل المحطة: ${s.description}` : "";
                  return `     المحطة ${idx + 1}: "${s.name}"${desc}${servicesList}`;
                })
                .join("\n");
          } else {
            stopsInfo = "\n   * تفاصيل المحطات: استكشاف متكامل للمعلم وفق مسار الجولة المعتمد.";
          }

          return `- [ID: ${e._id}] "${e.name || e.title}" | المكان: ${[e.city, e.governorate, e.location].filter(Boolean).join(", ")} | التصنيف: ${e.category || "Heritage"} | سعر الدخول/التذكرة: ${e.price ?? 0} EGP | نبذة عامة: ${(e.description || "").slice(0, 250)}${stopsInfo}`;
        })
        .join("\n\n")
    : "No active experiences found in database.";
  const memText = memories.length
    ? memories
        .map(
          (m) =>
            `- "${m.title}" (${m.rating}/5)${m.experience?.name ? ` @ ${m.experience.name}` : ""}: ${(m.description || "").slice(0, 120)}`,
        )
        .join("\n")
    : "No traveler memories recorded yet.";

  return {
    experiences,
    formattedContext: `REAL EXPERIENCES IN ECHO EGYPT DATABASE:\n${expText}\n\nREAL TRAVELER MEMORIES ON ECHO EGYPT:\n${memText}`,
  };
}

function matchExperiences(experiences, reply = "", query = "") {
  const lr = String(reply).toLowerCase();
  const lq = String(query).toLowerCase();
  const scored = experiences
    .map((e) => {
      const t = (e.name || e.title || "").toLowerCase();
      const l = (e.location || e.city || e.governorate || "").toLowerCase();
      const score =
        (t && lr.includes(t) ? 3 : 0) +
        (l && lr.includes(l) ? 2 : 0) +
        (t && lq.includes(t) ? 2 : 0) +
        (l && lq.includes(l) ? 2 : 0);
      return { e, score };
    })
    .filter((i) => i.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((i) => i.e);
  return (scored.length ? scored : experiences).slice(0, 3);
}

exports.curateTrip = catchAsync(async (req, res, next) => {
  const { prompt, destination, budget, duration, travelers } = req.body;
  if (!prompt && !destination) return next(new AppError("Please provide details or preferences for your desired journey.", 400));

  const userText = `${prompt || ""} ${destination || ""}`.trim();
  const isAr = /[\u0600-\u06FF]/.test(userText);
  const { experiences, formattedContext } = await getSiteContext(userText, budget);

  const sys = isAr
    ? `أنت "المرشد السياحي والمنسق الذكي لمنصة Echo Egypt".
مهمتك تقديم إجابات وافية، عملية، وممتعة مستندة 100% إلى البيانات الحقيقية للتجارب ومحطاتها التفصيلية من قاعدة البيانات المرفقة أدناه:
${formattedContext}

تعليمات الرد وقواعد التنسيق الإلزامية:
1. إذا سأل المستخدم عن مكان أو تجربة أو ماذا يفعل فيها (مثل: "الأهرامات هعمل فيها إيه؟" أو "برنامج زيارة الأهرامات" أو "تفاصيل المعالم"):
   - لا تعطِ إجابة عامة أو مقتضبة في جملتين.
   - استعرض له برنامج الزيارة خطوة بخطوة بالاعتماد على **محطات التجربة (Stops)** المذكورة في البيانات أعلاه بالترتيب.
   - اذكر اسم كل محطة بوضوح (مثل: الهرم الأكبر لخوفو، أهرامات خفرع ومنقرع، تمثال أبو الهول ومعبد الوادي، بانوراما الأهرامات، إلخ)، واشرح ماذا يشاهد ويفعل فيها.
   - اذكر الأنشطة والخدمات المتاحة في المحطة (مثل: الجولة مع مرشد سياحي معتمد، تصريح دخول حجرة الملك خوفو، المشي حول معبد الوادي، ركوب الخيل/الجمال في البانوراما، استراحة الشاي البدوي، إلخ).
   - وضّح سعر التذكرة الأساسية وأي تفاصيل مالية أو لوجستية مسجلة في البيانات.
2. إذا طلب المستخدم خطة أو برنامج رحلة كامل لعدة أيام (Itinerary): صمّم له جدولاً منظماً يوماً بيوم يربط التجارب ومحطاتها والأسعار الحقيقية بأسلوب سفر بطيء أصيل (Slow Travel).
3. إذا كانت الرسالة مجرد تحية بسيطة مقتضبة فقط (مثل: "مرحباً" أو "أهلاً"): رحّب به بلطف في جملتين، واقترح عليه 2 إلى 3 من التجارب المتاحة ومحطاتها المشوقة ليسأل عنها.
4. نسّق الإجابة دائماً بنقاط وعناوين عريضة واضحة لتكون مريحة للقراءة وسهلة الفهم.`
    : `You are the "Echo Egypt AI Curator & Smart Travel Guide".
Your role is to provide rich, highly practical, and engaging guidance based 100% on the real verified experiences and their detailed stops from the database below:
${formattedContext}

Mandatory Guidelines:
1. When the user asks about an experience or what to do at a place (e.g., "What will I do at the Pyramids?" or "Tell me about Abu Simbel"):
   - Do NOT give a brief 2-sentence summary.
   - Guide them step-by-step through the **itinerary stops (Stops)** listed in the database in chronological order.
   - For each stop, clearly specify its name, what they will explore, and available activities/services (e.g., licensed Egyptologist tour, King's chamber entry, Sphinx & Valley Temple exploration, panoramic camel trek, Bedouin tea lounge, etc.).
   - Mention base entry ticket prices and practical visiting highlights from the data.
2. When the user asks for a multi-day trip plan or itinerary: design a structured, realistic day-by-day plan using the real experiences and stops.
3. When the user sends a pure, brief greeting (like "Hello" or "Hi"): warmly greet them in 2 sentences and highlight 2-3 inspiring sanctuaries and their stops that they can explore.
4. Format the output with bold titles, bullet points, and an inspiring slow-travel philosophy. Never invent places or prices outside the database.`;

  const msg =
    `${prompt || (isAr ? "مرحباً" : "Hello")} ${destination || ""} ${budget ? `Budget: ${budget}` : ""} ${duration || ""} ${travelers || ""}`.trim();
  const planText = await callGemini([{ role: "user", parts: [{ text: `${sys}\n\nUser: ${msg}` }] }], { maxOutputTokens: 1600 });
  res.status(200).json({
    status: "success",
    data: {
      plan: planText,
      matchedExperiences: matchExperiences(experiences, planText, userText),
    },
  });
});

exports.craftStory = catchAsync(async (req, res, next) => {
  const { notes, location, experienceTitle } = req.body;
  if (!notes || typeof notes !== "string" || !notes.trim())
    return next(new AppError("Please provide rough notes or thoughts about your experience to craft.", 400));
  const isAr = /[\u0600-\u06FF]/.test(notes);
  const prompt = isAr
    ? `حوّل هذه الملاحظات لقصة سفر أدبية بالعربية الفصحى فقط وأعد JSON صالحاً: "${notes.trim()}" ${location || ""} ${experienceTitle || ""} -> {"title":"","subtitle":"","story":"","moodTags":[],"slowTravelQuote":""}`
    : `Transform these notes into a literary travel chronicle 100% in English and return STRICTLY valid JSON: "${notes.trim()}" ${location || ""} ${experienceTitle || ""} -> {"title":"","subtitle":"","story":"","moodTags":[],"slowTravelQuote":""}`;

  const raw = await callGemini([{ role: "user", parts: [{ text: prompt }] }], { temperature: 0.8 });
  res.status(200).json({
    status: "success",
    data: extractJson(raw) || {
      title: "Memories Preserved in the Echoes",
      subtitle: "A quiet contemplation of Egypt's timeless landscape.",
      story: raw,
      moodTags: ["Serenity", "Heritage", "Slow Travel"],
      slowTravelQuote: "To travel slowly is to listen to the whispers of ancient sands.",
    },
  });
});

exports.exploreVisual = catchAsync(async (req, res, next) => {
  let imageBase64 = null;
  let mimeType = "image/jpeg";
  const userInquiry = req.body.prompt?.trim() || "";
  if (req.file?.buffer) {
    imageBase64 = req.file.buffer.toString("base64");
    mimeType = req.file.mimetype || "image/jpeg";
  } else if (req.body.imageBase64) {
    imageBase64 = req.body.imageBase64.replace(/^data:image\/\w+;base64,/, "");
    mimeType = req.body.mimeType || "image/jpeg";
  } else if (req.body.imageUrl) {
    try {
      const r = await fetch(req.body.imageUrl);
      imageBase64 = Buffer.from(await r.arrayBuffer()).toString("base64");
      mimeType = r.headers.get("content-type") || "image/jpeg";
    } catch {
      return next(new AppError("Could not fetch the provided image URL.", 400));
    }
  }
  if (!imageBase64) return next(new AppError("Please upload an image file or provide an imageBase64 / imageUrl.", 400));

  const { experiences, formattedContext } = await getSiteContext(userInquiry);
  const isAr = /[\u0600-\u06FF]/.test(userInquiry);
  const prompt = isAr
    ? `أنت "المرشد البصري لـ Echo Egypt". ملاحظة المسافر: "${userInquiry || "حلل الصورة"}". رد بالعربية فقط، حلل المعالم واقترح 1-3 تجارب:\n${formattedContext}`
    : `You are "Echo Egypt AI Visual Archivist". Note: "${userInquiry || "Analyze this photo"}". Respond 100% in English, analyze heritage context, and recommend 1-3 experiences:\n${formattedContext}`;

  const visualResponse = await callGemini(
    [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType, data: imageBase64 } }] }],
    { temperature: 0.6 },
  );
  res.status(200).json({
    status: "success",
    data: {
      plan: visualResponse,
      reply: visualResponse,
      matchedExperiences: matchExperiences(experiences, visualResponse, userInquiry),
    },
  });
});
