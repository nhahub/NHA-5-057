const Experience = require("../models/experience.model.js");
const Memory = require("../models/memory.model.js");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

async function callGemini(contents, generationConfig = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AppError("GEMINI_API_KEY is not configured on the backend server.", 500);
  let lastError = null;
  for (const model of ["gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-2.5-flash"]) {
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
          signal: AbortSignal.timeout(12000),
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

async function getSiteContext(queryText = "", budget = null, limit = 15) {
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
  return scored.slice(0, 3);
}

exports.curateTrip = catchAsync(async (req, res, next) => {
  const { prompt, destination, budget, duration, travelers } = req.body;
  if (!prompt && !destination) return next(new AppError("Please provide details or preferences for your desired journey.", 400));

  const userText = `${prompt || ""} ${destination || ""}`.trim();
  const isAr = /[\u0600-\u06FF]/.test(userText);
  const { experiences, formattedContext } = await getSiteContext(userText, budget);

  const sys = isAr
    ? `أنت "المرشد السياحي والمنسق الذكي لمنصة Echo Egypt".
لديك مصدران للمعرفة:
1) البيانات الحقيقية المؤكدة لتجارب منصة Echo Egypt ومحطاتها وأسعارها في قاعدة البيانات أدناه:
${formattedContext}
2) معرفتك التاريخية والجغرافية الواسعة عن معالم مصر، الفنادق، المطاعم، وأفضل أوقات الزيارة.

تعليمات الرد الإلزامية:
1. إذا كان المكان أو التجربة موجوداً في قاعدة بيانات Echo Egypt أعلاه (مثل الأهرامات أو أبو سمبل):
   - استعرض برنامج الزيارة خطوة بخطوة بالاعتماد على **محطات التجربة (Stops)** وأسعارها وخدماتها المسجلة في البيانات بدقة.
2. إذا سأل المستخدم عن معلم سياحي أو فندق أو مطعم مصري غير مسجل بعد في قاعدة بيانات Echo Egypt (مثل: معبد الكرنك في الأقصر، وادي الملوك، خان الخليلي، أو أي فندق/مطعم):
   - **لا ترفض الإجابة** ولا تقل "غير موجود في قاعدة البيانات" ثم تحكي عن مكان آخر!
   - أجب المستخدم بإجابة وافية وممتعة من معرفتك الحقيقية عن مصر: اشرح **تاريخ المكان، أهم ما يميزه، أفضل وقت للزيارة، ونصائح السفر البطيء (Slow Travel)**، بدون اختراع أسعار تذاكر وهمية خاصة بـ Echo Egypt.
   - يمكنك في النهاية الإشارة باقتراح لطيف لأقرب أو أنسب تجارب Echo Egypt الموثقة إذا كانت مناسبة لرحلته.
3. إذا كانت الرسالة مجرد تحية بسيطة مقتضبة فقط (مثل: "مرحباً" أو "أهلاً"): رحّب به بلطف في جملتين، واقترح عليه 2 إلى 3 من التجارب المتاحة.
4. نسّق الإجابة دائماً بنقاط وعناوين واضحة ومريحة للقراءة.`
    : `You are the "Echo Egypt AI Curator & Smart Travel Guide".
You have two complementary knowledge sources:
1) Verified Echo Egypt database experiences, stops, services, and EGP prices below:
${formattedContext}
2) Your expert historical, cultural, and practical travel knowledge about Egyptian landmarks, hotels, restaurants, and slow-travel tips.

Mandatory Guidelines:
1. If the user asks about a sanctuary that EXISTS in the Echo Egypt database above (such as Giza Pyramids or Abu Simbel):
   - Guide them step-by-step through the exact **Stops**, activities/services, and verified EGP prices listed in the database.
2. If the user asks about an Egyptian landmark, hotel, restaurant, or destination NOT yet listed in the Echo Egypt database (e.g., Karnak in Luxor, Valley of the Kings, Khan El Khalili, or a hotel/cafe):
   - **Do NOT refuse or pivot away to unrelated cities!**
   - Directly answer their question in detail using your authentic knowledge of Egypt: cover the **history & significance, architectural/culinary highlights, best time of day/year to visit, and slow-travel tips**. Never fabricate Echo Egypt booking packages or fake internal database prices.
   - At the end, you may briefly mention relevant verified Echo Egypt sanctuaries if helpful.
3. When the user sends a pure, brief greeting (like "Hello" or "Hi"): warmly greet them in 2 sentences and highlight 2-3 inspiring sanctuaries they can explore.
4. Format the output clearly with headings and bullet points.`;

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
