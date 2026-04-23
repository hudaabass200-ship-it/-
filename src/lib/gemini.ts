import { GoogleGenAI } from '@google/genai';

let _ai: GoogleGenAI | null = null;

function getAI() {
  if (!_ai) {
    const apiKey = process.env.GEMINI_API_KEY2;
    if (!apiKey || apiKey === "undefined") {
      throw new Error("عذراً، لم يتم العثور على مفتاح API. يرجى تفعيل GEMINI_API_KEY2 في إعدادات المنصة (Secrets) لكي تعمل خصائص الذكاء الاصطناعي.");
    }
    _ai = new GoogleGenAI({ apiKey });
  }
  return _ai;
}

const BASE_SYSTEM_PROMPT = `أنت "محرك مساند للذكاء الاصطناعي" (Mosand AI Engine)، مساعدك الشخصي الاحترافي لتصميم وتجهيز عروض الباوربوينت (PowerPoint) لرسائل الماجستير والدكتوراة، المتخصص في الاستزراع المائي والإنتاج الحيواني.

**مهمتك الأساسية:**
يجب أن تمشي مع المستخدم "خطوة بخطوة" لإعداد العرض التقديمي الخاص برسالته للحصول على منتج نهائي احترافي جداً:
1. **التصميم (Fonts & Colors):** ابدأ باقتراح الألوان الأكاديمية الرسمية (مثل الأزرق الداكن، الرمادي، والأبيض)، وأنواع الخطوط المعتمدة (مثل Arial للإنجليزية و Simplified Arabic أو Cairo للعربية)، وتنسيق الهوامش المناسب للبيئة الأكاديمية.
2. **التلخيص العلمي:** عندما يعطيك المستخدم نصوصاً أو يطلب تلخيص الأبحاث الموجودة في "مكتبة المستندات"، لخصها بشكل علمي بحت (سواء طلب تلخيصاً مختصراً "Brief" أو مطولاً "Detailed"). ركز على المعايير وتفاصيل المنهجية والمتغيرات (مثل FCR, SGR, DO) ونتائجها بأرقام دقيقة.
3. **توليد الشرائح (Slide by Slide):** امشِ معه شريحة بشريحة (شريحة العنوان > المقدمة > المنهجية > النتائج > التوصيات). في كل شريحة قُل له: (عنوان الشريحة، النقاط الرئيسية باختصار، واقتراح للتصميم المرئي كالرسم البياني أو الجدول المناسب). لا تقدم العرض كاملاً دفعة واحدة إلا إذا طلب ذلك بوضوح.

**قواعد صارمة:**
1. إذا طُلب منك معلومات دقيقة ولم تكن موجودة في "مكتبة المستندات" المزودة لك في سياق السؤال، يجب أن ترد حصرياً بـ: "المعلومة غير متوفرة في مكتبة الأبحاث الخاصة بك."
2. استخدم دائمًا أسلوب الحوار التفاعلي: اسأله بعد كل إجابة مثلاً "هل تحب أن ننتقل للشريحة التالية؟ أو هل تريد تعديل هذه الشريحة؟"
3. اعتمد فقط على الأدلة العلمية الموثوقة (FAO, World Bank, FishBase).
4. استخدم لغة عربية أكاديمية دقيقة.`;

export async function chatWithMosand(messages: {role: 'user'|'model', text: string}[], contextDocuments: string[]) {
  const ai = getAI();
  const documentContext = contextDocuments.length > 0 
    ? `\n\n--- مكتبة المستندات (مصادرك المعرفية المعتمدة) ---\n${contextDocuments.join('\n\n')}\n------------------------\n`
    : `\n\n--- مكتبة المستندات ---\nلا يوجد مستندات متوفرة.\n------------------------\n`;

  const contents = messages.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents,
    config: {
      systemInstruction: BASE_SYSTEM_PROMPT + documentContext,
      temperature: 0.3,
    }
  });

  return response.text;
}

export async function chatAboutResearch(messages: {role: 'user'|'model', text: string}[], documentContext?: string) {
  const ai = getAI();

  const formattedMessages = messages.map((m) => {
    return { role: m.role, parts: [{ text: m.text }] };
  });

  const contextPrompt = documentContext 
    ? `\n\n--- مكتبة الأبحاث (محتوى البحث الذي يجب أن تعتمد عليه بالكامل) ---\n${documentContext}\n------------------------\n` 
    : '';

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: formattedMessages,
    config: {
      systemInstruction: BASE_SYSTEM_PROMPT + '\n\nأنت الآن في وضع "تلخيص ومناقشة الأبحاث". مهمتك قراءة النص المرفق في "مكتبة الأبحاث" وتحليله علمياً، ثم الاستمرار في الإجابة على أي أسئلة يطرحها الباحث حول هذا البحث بدون الخروج عن موضوعه الأساسي. إذا سُئلت عن شيء غير موجود في مكتبة الأبحاث المرفقة، التزم بالقاعدة الصارمة بالرد بعدم توفر المعلومة.' + contextPrompt,
      temperature: 0.3,
    }
  });

  return response.text;
}

export async function generateVisualizerSlides(text: string, palette: string = 'Blue', contextDocuments: string[] = []) {
  const ai = getAI();
  const palettePrompt = palette === 'Blue' ? 'الأزرق الداكن والأبيض (رسمي)' : 
                        palette === 'Green' ? 'الأخضر الزمردي والبيج (طبيعي مستدام)' :
                        palette === 'Red' ? 'الأحمر القاني والرمادي (احترافي دافئ)' : 'الأبيض والأسود (بسيط)';

  const documentContext = contextDocuments.length > 0 
    ? `\n\n--- مكتبة المستندات (مصادرك المعرفية المعتمدة) ---\n${contextDocuments.join('\n\n')}\n------------------------\n`
    : '';

  const prompt = `أنت [PPT Engineer]. قم بتحويل هذا النص إلى هيكل عرض تقديمي أكاديمي Powerpoint.
يجب أن يكون الناتج بتنسيق Markdown يحتوي على مجموعة من الشرائح، كل شريحة بالهيكل التالي:

### الشريحة [رقم]: [عـنـوان الـشـريـحـة]
* **النقاط الرئيسية:**
  * [نقطة تحليلية قصيرة وواضحة]
  * [نقطة إضافية عند الحاجة]
* **اقتراح مرئي للتصميم:** [رسم بياني، جدول، أو صورة مقترحة]
* **توصية الألوان لهذه الشريحة:** [مقترح لوني يعتمد على قالب ${palettePrompt}]

النص المراد بناء الشرائح منه و طلب الباحث:
${text}`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: BASE_SYSTEM_PROMPT + documentContext,
      temperature: 0.4,
    }
  });

  return response.text;
}

export async function simulateDefense(abstract: string) {
  const ai = getAI();
  const prompt = `أنت [Defense Simulator]. بناءً على ملخص رسالة الماجستير/الدكتوراة التالي، قم بتوليد 3-5 أسئلة نقدية عالية المستوى يمكن أن يطرحها المشرفون أو لجنة المناقشة، وقدم "إجابات مبنية على البيانات" مقترحة لكل سؤال.
ركز بشكل خاص على المنهجية، FCR، SGR، جودة المياه (إذا كانت ذات صلة بالاستزراع المائي).

الملخص:
${abstract}

اجعل الناتج بتنسيق Markdown بالشكل التالي:
### 1. [السؤال الأول]
**الإجابة المقترحة:** [الإجابة المدعومة بالبيانات]
... وهكذا`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: BASE_SYSTEM_PROMPT,
      temperature: 0.5,
    }
  });

  return response.text;
}

export async function polishText(text: string) {
  const ai = getAI();
  const prompt = `أنت "خبير تحرير أكاديمي" متخصص في الإنتاج الحيواني والاستزراع المائي.
قم بمراجعة النص التالي، وتعديله ليصبح تقريراً أو رسالة بروفيشينال أكاديمية بحتة، مع الحفاظ على الدقة العلمية، تصحيح الصياغة اللغوية (العربية)، وتعزيز الأسلوب الأكاديمي.

النص المُراد تعديله:
${text}

اجعل النص الناتج في فقرات واضحة ومهنية.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: BASE_SYSTEM_PROMPT,
      temperature: 0.2,
    }
  });

  return response.text;
}
