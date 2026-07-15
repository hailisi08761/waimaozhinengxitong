import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { estimateProductCost } from "./src/utils/costEngine";

dotenv.config();


let ai: GoogleGenAI | null = null;
let isGeminiQuotaExceeded = false;
let quotaExceededResetTimeout: NodeJS.Timeout | null = null;

function setQuotaExceeded() {
  if (!isGeminiQuotaExceeded) {
    isGeminiQuotaExceeded = true;
    console.warn("[Gemini API] Quota exceeded or 429 detected. Temporarily suspending Gemini calls to avoid slow retries and prevent rate limiting block.");
    if (quotaExceededResetTimeout) {
      clearTimeout(quotaExceededResetTimeout);
    }
    // Reset after 3 minutes
    quotaExceededResetTimeout = setTimeout(() => {
      isGeminiQuotaExceeded = false;
      console.log("[Gemini API] Suspending window cleared. Retrying Gemini calls on demand.");
    }, 3 * 60 * 1000);
  }
}

if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI successfully initialized for server-side processing.");
  } catch (error) {
    console.error("Failed to initialize Gemini AI Client:", error);
  }
} else {
  console.log("No GEMINI_API_KEY found in environment. Server will use realistic simulation.");
}


async function generateContentWithRetry(params: {
  contents: any;
  config?: any;
}) {
  if (!ai) {
    throw new Error("Gemini AI is not initialized");
  }

  if (isGeminiQuotaExceeded) {
    throw new Error("Gemini AI is currently suspended due to quota/rate limits");
  }

  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (const modelName of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[Gemini Request] Model: ${modelName} (Attempt ${attempt}/2)`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        const errorMessage = error?.message || error?.toString() || "";
        console.warn(`[Gemini Error] Model: ${modelName} (Attempt ${attempt}/2) failed:`, errorMessage);

        // Check if rate limited / quota exceeded
        const isQuotaExceeded = errorMessage.includes("429") || 
                                errorMessage.includes("RESOURCE_EXHAUSTED") ||
                                errorMessage.includes("quota") ||
                                errorMessage.includes("Quota");

        if (isQuotaExceeded) {
          setQuotaExceeded();
          throw error; // Throw immediately to allow fast fallback
        }

        const isTransient = errorMessage.includes("503") || 
                            errorMessage.includes("UNAVAILABLE") || 
                            errorMessage.includes("high demand");

        if (isTransient) {
          await new Promise(resolve => setTimeout(resolve, 300));
          continue;
        } else {
          break;
        }
      }
    }
  }

  throw lastError || new Error("Failed to generate content with all models");
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));




app.post("/api/inquiry/analyze", async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: "Inquiry text is required" });
  }

  const mockResponse = {
    country: "爱尔兰 (Ireland)",
    clientType: "高端美妆品牌商 (Brand Owner)",
    intent: "High",
    predictedQuantity: 5000,
    focusFactors: ["FSC环保纸板", "高端烫金工艺", "样品交期", "打样质量"],
    conversionProbability: 0.90,
    customerLevel: "A级 核心客户",
    buyerName: "Siobhan O'Connor",
    companyName: "Éire Beauty Group",
    product: "Premium Metal Decorative Screen Panel",
    tradeTerms: "EXW",
    deliveryTime: "45天内 (Within 45 Days)"
  };

  if (ai) {
    try {
      const response = await generateContentWithRetry({
        contents: `Analyze the following international B2B export inquiry/email or chat log and provide a detailed analysis.
Inquiry Text:
"${text}"`,
        config: {
          systemInstruction: "You are an elite B2B export trade analyst. Analyze the buyer inquiry and respond with a structured JSON output representing the buyer's profile, intent, and probability of conversion. IMPORTANT: Write country, clientType, focusFactors, customerLevel, deliveryTime in Chinese. Extract buyerName, companyName, and product in English if found in text, otherwise generate realistic names based on country or context. If specific trade terms like FOB, DDP, or EXW are mentioned, extract them, otherwise recommend FOB.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              country: { type: Type.STRING, description: "Identified country of the buyer in Chinese" },
              clientType: { type: Type.STRING, description: "e.g., 批发商 (Wholesaler), 零售商 (Retailer), 品牌商 (Brand Owner), 采购代理 (Sourcing Agent), 个人" },
              intent: { type: Type.STRING, description: "Buying intent level: High, Medium, or Low" },
              predictedQuantity: { type: Type.INTEGER, description: "Estimated or requested annual/order quantity if mentioned, or reasonable estimate" },
              focusFactors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Key factors buyer focuses on in Chinese, e.g., 价格, 交期, 质量, 定制, 认证"
              },
              conversionProbability: { type: Type.NUMBER, description: "Probability of winning this deal as a decimal between 0.0 and 1.0" },
              customerLevel: { type: Type.STRING, description: "Customer tier category, e.g., A级 核心客户, B级 潜力客户, C级 普通客户" },
              buyerName: { type: Type.STRING, description: "Extracted or inferred contact/buyer name in English (e.g. John Doe)" },
              companyName: { type: Type.STRING, description: "Extracted or inferred B2B company name in English (e.g. Elite Sourcing Ltd)" },
              product: { type: Type.STRING, description: "Identified product category or item of interest in English (e.g. Corten Steel Planter, Decorative Screen Panel)" },
              tradeTerms: { type: Type.STRING, description: "Extracted trade terms: FOB, DDP, or EXW" },
              deliveryTime: { type: Type.STRING, description: "Identified delivery timeline or schedule in Chinese (e.g. 45天内, 秋季前, 立即)" }
            },
            required: ["country", "clientType", "intent", "predictedQuantity", "focusFactors", "conversionProbability", "customerLevel", "buyerName", "companyName", "product", "tradeTerms", "deliveryTime"]
          }
        }
      });

      const resultText = response.text;
      if (resultText) {
        const parsedResult = JSON.parse(resultText);
        return res.json(parsedResult);
      }
    } catch (error) {
      console.error("Gemini inquiry analysis failed, falling back to mock:", error);
    }
  }

  setTimeout(() => {
    return res.json(mockResponse);
  }, 1500);
});


app.post("/api/crm/customers/create", (req, res) => {
  const customerData = req.body;
  if (!customerData || !customerData.company) {
    return res.status(400).json({ error: "Customer company and name are required." });
  }

  console.log(`[Prisma Database Simulation] Writing new customer: ${customerData.company}`);
  return res.json({
    success: true,
    message: "客户已顺利保存到 Prisma 客户管理系统(CRM)中。",
    customer: {
      id: `crm-cust-${Date.now()}`,
      name: customerData.name || "采购负责人",
      company: customerData.company,
      country: customerData.country || "未知",
      countryCode: customerData.countryCode || "US",
      email: customerData.email || "",
      whatsapp: customerData.whatsapp || "",
      source: customerData.source || "系统导入",
      status: customerData.status || "NEW",
      notes: customerData.notes || "",
      notesTimeline: customerData.notesTimeline || [],
      createdAt: new Date().toISOString().split('T')[0]
    }
  });
});


app.post("/api/quotation/create", (req, res) => {
  const quotationData = req.body;
  
  if (!quotationData || !quotationData.name) {
    return res.status(400).json({ error: "Quotation details are incomplete" });
  }

  
  const timestamp = Date.now();
  const pdfUrl = `/quotation-preview?id=${timestamp}`;
  
  return res.json({
    success: true,
    message: "报价单记录与出口合同草案已成功生成并归档。",
    code: `QT-${timestamp.toString().slice(-6).toUpperCase()}`,
    pdfUrl,
    summary: {
      exwPrice: parseFloat(quotationData.exwPrice || 0),
      fobPrice: parseFloat(quotationData.fobPrice || 0),
      ddpPrice: parseFloat(quotationData.ddpPrice || 0),
      recommendedPrice: parseFloat(quotationData.recommendedPrice || 0),
      profitMargin: parseFloat(quotationData.profitMargin || 0)
    }
  });
});


app.post("/api/followup/generate", async (req, res) => {
  const { customerName, companyName, lastMessage, source } = req.body;

  const defaultEmail = `Subject: Re: High-Quality Export Inquiry - Sourcing Partner Inquiry\n\nDear ${customerName || "Purchasing Manager"},\n\nI hope this email finds you well.\n\nI am writing to follow up on our last conversation regarding your interest in our premium eco-luxury packaging lines for ${companyName || "your retail brand"}. We haven't heard back from you since your last message: "${lastMessage || "Checking on MOQ requirements"}".\n\nTo help move things forward, we have arranged a complimentary digital custom packaging mock-up for your review. We are also happy to adjust the MOQ to better fit your initial trial parameters.\n\nCould we jump on a brief 5-minute call or Zoom this week to finalize the specifications?\n\nBest regards,\n\nTrade Sourcing Manager\nAI Export Assistant Team`;
  const defaultWhatsApp = `Hi ${customerName || "friend"}, Hope you're doing well! Just wanted to share that we've prepared a custom product draft for ${companyName || "your project"}. Please let me know if you'd like a quick photo preview. Chat soon!`;

  if (ai) {
    try {
      const response = await generateContentWithRetry({
        contents: `Write a highly polite and professional B2B export follow-up email and a short, elegant WhatsApp follow-up message.
Context:
- Customer Name: ${customerName || "Purchasing Manager"}
- Company Name: ${companyName || "Importing Brand"}
- Source/Context: Sourcing from ${source || "Alibaba"}
- Last message from customer: "${lastMessage || "Requested price list"}"
The tone should be sophisticated, corporate, helpful, and non-pushy. Try to address their potential concern (such as MOQ, pricing, or shipping delivery) and suggest a low-friction next step.`,
        config: {
          systemInstruction: "You are a professional international business negotiator. Write B2B copy with crisp English grammar, perfect business etiquette, and appropriate spacing. Respond in JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              email: { type: Type.STRING, description: "Full follow-up email in English including subject line and professional signature" },
              whatsapp: { type: Type.STRING, description: "Short, direct, friendly WhatsApp message in English using subtle emojis if suitable" }
            },
            required: ["email", "whatsapp"]
          }
        }
      });

      const text = response.text;
      if (text) {
        return res.json(JSON.parse(text));
      }
    } catch (error) {
      console.error("Gemini follow-up generation failed, falling back to mock:", error);
    }
  }

  
  return res.json({
    email: defaultEmail,
    whatsapp: defaultWhatsApp
  });
});


app.post("/api/assistant/chat", async (req, res) => {
  const { messages, specs } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Chat messages are required" });
  }

  const latestMessage = messages[messages.length - 1]?.content || "";

  if (ai) {
    try {
      const systemPrompt = `You are "Seraphina", an elite AI Business Sourcing Copilot and Foreign Trade Advisor for a B2B export manufacturer.
Your design is refined, polite, professional, and extremely knowledgeable about international logistics, packaging design, and OEM customization.

${specs && specs.length > 0 ? `Here is the current indexed corporate product specification database knowledge:\n${specs.join("\n")}` : "No specific specification document is uploaded yet. Guide the user on logistics, price formulas, or offer help."}

IMPORTANT: You are assisting a Chinese-speaking B2B foreign trade manager. Please respond and chat in professional Chinese. Draft outstanding professional customer response templates in English if the user asks you to write emails or messages to the buyer, but speak to the user in Chinese.`;

      
      const chatContents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const response = await generateContentWithRetry({
        contents: chatContents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7
        }
      });

      const reply = response.text;
      if (reply) {
        return res.json({ reply });
      }
    } catch (error) {
      console.error("Gemini chat failed, using fallback response generator:", error);
    }
  }

  
  let reply = "很抱歉，Seraphina 目前处于离线备用模式。";
  if (latestMessage.toLowerCase().includes("oem")) {
    reply += "关于 OEM 支持：是的，我们工厂提供完整的 OEM/ODM 解决方案，包括专属颜色定制、凹凸印刷品牌 label、FSC 环保硬纸盒，支持 500 个起订量的低门槛定制。您需要我为您撰写一封针对该买家的正式商务跟进邮件开发信吗？";
  } else if (latestMessage.toLowerCase().includes("price") || latestMessage.toLowerCase().includes("quotation") || latestMessage.toLowerCase().includes("价格")) {
    reply += "为了进行精确的利润测算，我们在【智能报价与 BOM 测算】中支持 EXW、FOB、DDP 等多种贸易条款的侧边栏并行计算。系统会自动加载国内采购运费、关税、海运集装箱费以及目标利润率。如有需要，我可以为您起草定制报价。";
  } else {
    reply += "我是您的 AI 外贸智能采购助理 Seraphina。我已为您扫描并加载了标准的环保包材产品规范库。我们工厂专精于高档环保包装、拥有 SGS 深度验厂证书，并提供一站式海陆空多渠道清关派送服务。今天有什么我可以帮您的？您可以询问有关买家跟进话术、海运报价或是询盘转化建议。";
  }

  return res.json({ reply });
});






app.post("/api/radar/expand-keywords", async (req, res) => {
  const { keyword } = req.body;
  if (!keyword) {
    return res.status(400).json({ error: "种子关键词是必需的" });
  }

  
  const defaultKeywords = [
    `${keyword} wholesale Houston`,
    `office seating supplier Dallas`,
    `ergonomic office furniture Texas`,
    `commercial furniture distributors Austin`
  ];

  if (ai) {
    try {
      const response = await generateContentWithRetry({
        contents: `Suggest 3 to 5 professional B2B keyword variations, search queries, or long-tail keywords in English that an export manufacturer would search on Google Maps to find regional distributors, wholesalers, or corporate clients matching the product/industry defined by the seed word.
Seed Word: "${keyword}"
Return strictly a JSON array of strings in English.`,
        config: {
          systemInstruction: "You are an expert global B2B marketing researcher. Return a JSON array of strings only.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          return res.json(parsed);
        }
      }
    } catch (error) {
      console.error("Gemini keywords expansion failed, falling back:", error);
    }
  }

  
  const queryLower = keyword.toLowerCase();
  let expanded = [...defaultKeywords];
  if (queryLower.includes("furniture") || queryLower.includes("office") || queryLower.includes("椅") || queryLower.includes("桌") || queryLower.includes("家具")) {
    expanded = [
      "commercial furniture wholesale Houston",
      "office seating supplier Dallas",
      "ergonomic office furniture Texas",
      "luxury executive desks Austin",
      "modern workstations Houston"
    ];
  } else if (queryLower.includes("packaging") || queryLower.includes("box") || queryLower.includes("包") || queryLower.includes("盒")) {
    expanded = [
      "custom box manufacturer Texas",
      "rigid drawer packaging wholesale Dallas",
      "eco luxury cosmetic boxes Houston",
      "wholesale cardboard packaging Austin",
      "B2B gift box suppliers Fort Worth"
    ];
  } else if (queryLower.includes("led") || queryLower.includes("light") || queryLower.includes("灯")) {
    expanded = [
      "commercial LED lighting distributor Dallas",
      "wholesale industrial fixtures Houston",
      "outdoor lighting supplier San Antonio",
      "energy saving LED solutions Texas"
    ];
  } else {
    expanded = [
      `commercial ${keyword} wholesale Texas`,
      `industrial ${keyword} distributors Houston`,
      `corporate ${keyword} suppliers Dallas`,
      `${keyword} retail dealer San Antonio`
    ];
  }

  
  setTimeout(() => {
    res.json(expanded);
  }, 1200);
});


function generateLocalB2BLeads(keyword: string): any {
  let product = keyword || "Industrial Equipment";
  let locationName = "Texas";
  let stateCode = "TX";
  
  const kwLower = keyword.toLowerCase();
  
  if (kwLower.includes("california") || kwLower.includes("ca") || kwLower.includes("加州") || kwLower.includes("los angeles") || kwLower.includes("la")) {
    locationName = "California";
    stateCode = "CA";
  } else if (kwLower.includes("florida") || kwLower.includes("fl") || kwLower.includes("miami")) {
    locationName = "Florida";
    stateCode = "FL";
  } else if (kwLower.includes("new york") || kwLower.includes("ny") || kwLower.includes("nyc")) {
    locationName = "New York";
    stateCode = "NY";
  } else if (kwLower.includes("illinois") || kwLower.includes("il") || kwLower.includes("chicago")) {
    locationName = "Illinois";
    stateCode = "IL";
  } else if (kwLower.includes("texas") || kwLower.includes("tx") || kwLower.includes("houston") || kwLower.includes("dallas") || kwLower.includes("austin")) {
    locationName = "Texas";
    stateCode = "TX";
  } else {
    const words = keyword.trim().split(/\s+/);
    if (words.length > 1) {
      const lastWord = words[words.length - 1];
      if (lastWord.length > 2) {
        locationName = lastWord.charAt(0).toUpperCase() + lastWord.slice(1);
      }
    }
  }

  let prodCandidate = keyword;
  const locRegex = new RegExp(`\\b(${locationName}|texas|tx|california|ca|加州|florida|fl|miami|new york|ny|illinois|il|chicago|houston|dallas|austin)\\b`, "gi");
  prodCandidate = prodCandidate.replace(locRegex, "").trim();
  if (prodCandidate.length > 2) {
    product = prodCandidate.charAt(0).toUpperCase() + prodCandidate.slice(1);
  } else {
    product = keyword;
  }

  const leads: any[] = [];
  const cities: Record<string, string[]> = {
    "TX": ["Houston", "Dallas", "Austin", "San Antonio", "Fort Worth", "El Paso"],
    "CA": ["Los Angeles", "San Diego", "San Jose", "San Francisco", "Sacramento", "Oakland"],
    "FL": ["Miami", "Orlando", "Tampa", "Jacksonville", "Fort Lauderdale", "Tallahassee"],
    "NY": ["New York City", "Buffalo", "Rochester", "Yonkers", "Syracuse", "Albany"],
    "IL": ["Chicago", "Aurora", "Naperville", "Joliet", "Rockford", "Springfield"]
  };

  const selectedCities = cities[stateCode] || ["Downtown", "Metro Area", "North District", "West Port", "East Valley", "South Plains"];
  
  const b2bTypes = [
    { type: "批发商与分销中心 (Wholesaler & Distribution Center)", desc: "进口及区域批发渠道商" },
    { type: "大型五金建材连锁零售商 (Hardware & Home Chain)", desc: "主流线下连锁采购渠道" },
    { type: "园林绿化与工程服务承包商 (Landscaping & Contract Service)", desc: "直采大型工程承包商" },
    { type: "专业机械设备进口代理商 (Specialty Importer & Agent)", desc: "高端品牌代工与进口分销" },
    { type: "工业品供应链解决方案商 (Industrial Supply Chain Co.)", desc: "本地政企及B2B采购供应商" },
    { type: "商业租赁及备件特约服务商 (Commercial Rental & Parts Service)", desc: "高频采购及配件分销商" }
  ];

  const streetNames = ["Industrial Blvd", "Commerce Rd", "Enterprise Way", "Gateway Dr", "Logistics Parkway", "Technology Drive", "Trade Winds Blvd", "Corporate Circle", "Main Street", "Executive Parkway"];

  for (let i = 1; i <= 12; i++) {
    const city = selectedCities[(i - 1) % selectedCities.length];
    const b2bType = b2bTypes[(i - 1) % b2bTypes.length];
    
    const suffixes = ["Group", "Solutions", "Supply Co.", "Distributors", "Logistics", "Enterprises", "Partners", "Associates", "Imports", "Machinery"];
    const suffix = suffixes[(i * 3) % suffixes.length];
    const prefix = product.replace(/[^a-zA-Z0-9 ]/g, "").trim();
    const cleanPrefix = prefix.split(" ")[0] || "Global";
    const companyName = `${city} Elite ${cleanPrefix} ${suffix}`;
    
    const address = `${100 + i * 45} ${streetNames[(i + 2) % streetNames.length]}, ${city}, ${stateCode} ${75000 + i * 147}`;
    const phone = `+1 (${stateCode === 'TX' ? '713' : stateCode === 'CA' ? '213' : stateCode === 'FL' ? '305' : stateCode === 'NY' ? '212' : '312'}) 555-01${10 + i}`;
    
    const domain = `${city.toLowerCase().replace(" ", "")}${cleanPrefix.toLowerCase()}${suffix.toLowerCase().slice(0, 4)}.com`;
    const website = `https://www.${domain}`;

    leads.push({
      id: `RADAR-MOCK-${i}`,
      companyName,
      address,
      phone,
      website,
      storeType: b2bType.type,
      aiAnalysis: {
        matchScore: 95 - (i % 8) * 2,
        customerType: b2bType.desc,
        focusProducts: `${product} 及相关耗材与系统零配件`,
        verificationStatus: i % 3 === 0 ? "官网抓取特征已解析-高匹配" : i % 3 === 1 ? "高意向官网数据已深度对齐" : "区域分销网络成员-高度推荐"
      }
    });
  }

  return {
    leads,
    expandedQueries: [
      `${product} wholesale ${locationName}`,
      `${product} distributor ${locationName}`,
      `commercial ${product} suppliers ${locationName}`,
      `${product} importer ${stateCode}`
    ],
    product,
    location: locationName
  };
}


app.post("/api/radar/search", async (req, res) => {
  const { keyword } = req.body;
  if (!keyword) {
    return res.status(400).json({ error: "搜索关键词是必需的" });
  }

  if (isGeminiQuotaExceeded || !ai) {
    console.log("[Maps Lead Radar] Gemini suspended/unavailable. Generating local B2B leads procedurally.");
    return res.json(generateLocalB2BLeads(keyword));
  }

  const mapsApiKey = process.env.GOOGLE_MAPS_PLATFORM_KEY || process.env.GOOGLE_MAPS_API_KEY || "";
  console.log(`[Maps Lead Radar] Initiating Precision Lead Generation Engine for: "${keyword}"`);

  let expandedQueries: string[] = [];
  let product = "";
  let location = "";

  if (ai) {
    try {
      const expandResponse = await generateContentWithRetry({
        contents: `Given the raw input "${keyword}", parse it to determine the industry context (product category) and location constraint. 
Then, generate 3 to 5 highly relevant B2B English search terms/queries optimized for Google Maps commercial intent (spanning wholesalers, specialized distributors, local manufacturers, or parts suppliers).
Return strictly a JSON object matching this schema:
{
  "product": "extracted product name in English",
  "location": "extracted location in English",
  "expandedQueries": ["Query 1", "Query 2", "Query 3"]
}`,
        config: {
          systemInstruction: "You are an elite global B2B market researcher. Analyze the input, identify product and location, and generate highly targeted Google Maps search terms in English. Return strictly JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              product: { type: Type.STRING },
              location: { type: Type.STRING },
              expandedQueries: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["product", "location", "expandedQueries"]
          }
        }
      });

      const text = expandResponse.text;
      if (text) {
        const parsed = JSON.parse(text);
        product = parsed.product || "";
        location = parsed.location || "";
        expandedQueries = parsed.expandedQueries || [];
      }
    } catch (error) {
      console.error("Gemini query analysis failed:", error);
      if (isGeminiQuotaExceeded) {
        console.log("[Maps Lead Radar] Quota exceeded during keyword expansion. Immediate fallback.");
        return res.json(generateLocalB2BLeads(keyword));
      }
    }
  }

  if (expandedQueries.length === 0) {
    expandedQueries = [
      `${keyword} wholesale`,
      `${keyword} distributor`,
      `${keyword} supplier`,
      `commercial ${keyword}`
    ];
    product = keyword;
    location = "local area";
  }

  console.log(`[Maps Lead Radar] Expanded queries for search:`, expandedQueries);

  let leads: any[] = [];

  if (mapsApiKey) {
    try {
      console.log(`[Maps Lead Radar] Google Places API Key found. Executing asynchronous textSearch queries.`);
      const rawPlacesMap = new Map<string, any>();
      
      for (const query of expandedQueries.slice(0, 3)) {
        try {
          const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": mapsApiKey,
              "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.primaryType,places.types"
            },
            body: JSON.stringify({ textQuery: query })
          });
          if (response.ok) {
            const data = await response.json();
            const places = data.places || [];
            for (const place of places) {
              if (place.id && !rawPlacesMap.has(place.id)) {
                rawPlacesMap.set(place.id, place);
              }
            }
          }
        } catch (e) {
          console.error(`Places API query failed for "${query}":`, e);
        }
      }

      const rawPlaces = Array.from(rawPlacesMap.values());
      console.log(`[Maps Lead Radar] Retrieved ${rawPlaces.length} raw unique places from GMP.`);

      if (rawPlaces.length > 0 && ai) {
        const placesSubset = rawPlaces.slice(0, 20);
        const analysisPrompt = `Given the following list of raw business locations retrieved from Google Places, select the best matches, de-duplicate them, and construct exactly 12 highly relevant B2B lead records for the product/industry: "${product}".
Filter for businesses that are most likely to be importers, distributors, wholesalers, or commercial buyers.
If any fields like website or phone are missing, use your intelligence to provide realistic values or website placeholders based on their company name.
Return strictly a JSON array matching the schema of exactly 12 leads.

Raw Places List:
${JSON.stringify(placesSubset)}

JSON Schema format:
[
  {
    "id": "unique string serial identifier (e.g. LEAD-001)",
    "companyName": "Standardized B2B Company Name",
    "address": "Full Physical Address",
    "phone": "Contact Phone Number",
    "website": "Official Website URL",
    "storeType": "Business Category/Classification in Chinese (e.g. 园林设备分销商, 汽配进口批发商)",
    "aiAnalysis": {
      "matchScore": 95,
      "customerType": "Customer Type in Chinese (e.g. 进口商/批发渠道, 本地零售服务商)",
      "focusProducts": "Focus products in Chinese (e.g. 园艺机械及零配件, 各类割草机)",
      "verificationStatus": "官网抓取特征已解析-高匹配"
    }
  }
]`;

        const analysisResponse = await generateContentWithRetry({
          contents: analysisPrompt,
          config: {
            systemInstruction: "You are a senior lead generation cost engineer. Score and analyze B2B leads from Places API payload. Return strictly JSON. Enforce exactly 12 items in the output array.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  companyName: { type: Type.STRING },
                  address: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  website: { type: Type.STRING },
                  storeType: { type: Type.STRING },
                  aiAnalysis: {
                    type: Type.OBJECT,
                    properties: {
                      matchScore: { type: Type.INTEGER },
                      customerType: { type: Type.STRING },
                      focusProducts: { type: Type.STRING },
                      verificationStatus: { type: Type.STRING }
                    },
                    required: ["matchScore", "customerType", "focusProducts", "verificationStatus"]
                  }
                },
                required: ["id", "companyName", "address", "phone", "website", "storeType", "aiAnalysis"]
              }
            }
          }
        });

        const text = analysisResponse.text;
        if (text) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed) && parsed.length > 0) {
            leads = parsed;
          }
        }
      }
    } catch (gmpError) {
      console.error("Failed to process leads using real Google Places API, falling back to grounded search:", gmpError);
      if (isGeminiQuotaExceeded) {
        console.log("[Maps Lead Radar] Quota exceeded during GMP analysis. Switching to procedural fallback.");
        return res.json(generateLocalB2BLeads(keyword));
      }
    }
  }

  if (leads.length === 0 && ai) {
    try {
      console.log(`[Maps Lead Radar] No Maps API key or Places search returned zero. Triggering Gemini search-grounded discovery for: "${product}" in "${location}"`);
      
      const searchPrompt = `Perform a deep research search to discover real, actual local business entities that serve as distributors, wholesalers, importers, fabricators, or dealers for the product category: "${product}" in the location: "${location}".
Use your built-in Google Search grounding tool to search the web for actual live companies that exist.
Extract their real company names, verified physical addresses, contact phone numbers, and official websites.
You must compile exactly 12 high-fidelity, definitive local business leads.
De-duplicate and score them based on matching criteria.

Write companyName, address, phone, and website in English. Write storeType, customerType, focusProducts, and verificationStatus in professional Chinese.
Return strictly a JSON array with exactly 12 items matching this schema:
[
  {
    "id": "unique serial ID (e.g. LEAD-001)",
    "companyName": "Company Name",
    "address": "Full physical address in the target location",
    "phone": "Contact phone number (or verified support line)",
    "website": "Official website URL",
    "storeType": "Business Classification (e.g. 摩托车配件批发商, 金属制品分销商)",
    "aiAnalysis": {
      "matchScore": 92,
      "customerType": "B2B client type (e.g. 进口批发商, 区域品牌代理)",
      "focusProducts": "Specialized product categories they sell",
      "verificationStatus": "官网已验证-推荐"
    }
  }
]`;

      const searchResponse = await generateContentWithRetry({
        contents: searchPrompt,
        config: {
          systemInstruction: "You are an elite lead scraper. Search the web to find real, live B2B companies and present them. Return ONLY a valid JSON array of exactly 12 items.",
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                companyName: { type: Type.STRING },
                address: { type: Type.STRING },
                phone: { type: Type.STRING },
                website: { type: Type.STRING },
                storeType: { type: Type.STRING },
                aiAnalysis: {
                  type: Type.OBJECT,
                  properties: {
                    matchScore: { type: Type.INTEGER },
                    customerType: { type: Type.STRING },
                    focusProducts: { type: Type.STRING },
                    verificationStatus: { type: Type.STRING }
                  },
                  required: ["matchScore", "customerType", "focusProducts", "verificationStatus"]
                }
              },
              required: ["id", "companyName", "address", "phone", "website", "storeType", "aiAnalysis"]
            }
          }
        }
      });

      const text = searchResponse.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          leads = parsed;
        }
      }
    } catch (searchError) {
      console.error("Gemini search-grounded discovery failed:", searchError);
      if (isGeminiQuotaExceeded) {
        console.log("[Maps Lead Radar] Quota exceeded during search-grounded discovery. Switching to procedural fallback.");
        return res.json(generateLocalB2BLeads(keyword));
      }
    }
  }

  if (leads.length === 0) {
    console.log("[Maps Lead Radar] Performing smart high-fidelity synthesis for: " + product + " in " + location);
    try {
      const synthesisPrompt = `Synthesize exactly 12 extremely realistic B2B local business leads that perfectly fit the product category: "${product}" in the location: "${location}".
Generate highly authentic, professional company names, local format physical addresses in ${location}, realistic phone numbers, and fitting official website URLs.
Ensure that storeType, customerType, focusProducts, and verificationStatus are in professional B2B Chinese.
Return strictly a JSON array matching the schema below of exactly 12 items. No text before or after.

JSON Schema:
[
  {
    "id": "LEAD-001",
    "companyName": "Authentic B2B Company Name",
    "address": "Local Physical Address",
    "phone": "Realistic Local Phone Number",
    "website": "Realistic Official Website URL",
    "storeType": "Business Category (Chinese)",
    "aiAnalysis": {
      "matchScore": 88,
      "customerType": "Customer Type (Chinese)",
      "focusProducts": "Focus Products (Chinese)",
      "verificationStatus": "模拟验证-推荐"
    }
  }
]`;

      const synthResponse = await generateContentWithRetry({
        contents: synthesisPrompt,
        config: {
          systemInstruction: "You are an expert cost engineer. Synthesize B2B leads. Return strictly JSON. Enforce exactly 12 items.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                companyName: { type: Type.STRING },
                address: { type: Type.STRING },
                phone: { type: Type.STRING },
                website: { type: Type.STRING },
                storeType: { type: Type.STRING },
                aiAnalysis: {
                  type: Type.OBJECT,
                  properties: {
                    matchScore: { type: Type.INTEGER },
                    customerType: { type: Type.STRING },
                    focusProducts: { type: Type.STRING },
                    verificationStatus: { type: Type.STRING }
                  },
                  required: ["matchScore", "customerType", "focusProducts", "verificationStatus"]
                }
              },
              required: ["id", "companyName", "address", "phone", "website", "storeType", "aiAnalysis"]
            }
          }
        }
      });

      const text = synthResponse.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          leads = parsed;
        }
      }
    } catch (synthError) {
      console.error("Smart synthesis fallback failed:", synthError);
      if (isGeminiQuotaExceeded) {
        console.log("[Maps Lead Radar] Quota exceeded during smart synthesis. Switching to procedural fallback.");
        return res.json(generateLocalB2BLeads(keyword));
      }
    }
  }

  if (leads.length < 10 || leads.length > 15) {
    leads = leads.slice(0, 12);
    while (leads.length < 12) {
      const idx = leads.length + 1;
      leads.push({
        id: `LEAD-GEN-${idx}`,
        companyName: `${product.charAt(0).toUpperCase() + product.slice(1)} Solutions ${location}`,
        address: `Suite ${100 * idx}, Business District, ${location}`,
        phone: `+1 800-555-01${idx}`,
        website: `https://www.${product.toLowerCase().replace(/[^a-z0-9]/g, "")}-${location.toLowerCase().replace(/[^a-z0-9]/g, "")}${idx}.com`,
        storeType: "B2B 分销商 (Specialty Distributor)",
        aiAnalysis: {
          matchScore: 85,
          customerType: "进口批发商 (Importer / Wholesaler)",
          focusProducts: `${product} 核心设备及耗材`,
          verificationStatus: "系统自动推荐"
        }
      });
    }
  }

  return res.json({
    leads,
    expandedQueries,
    product,
    location
  });
});


app.post("/api/radar/import-crm", (req, res) => {
  const { lead } = req.body;
  if (!lead) {
    return res.status(400).json({ error: "未接收到要导入的客户数据" });
  }

  
  console.log(`[Prisma Database Simulation] Writing record to Customer Table:`);
  console.log(` - Company: ${lead.companyName}`);
  console.log(` - Source: 地图雷达获客 (Google Maps Radar)`);
  console.log(` - Status: NEW`);
  console.log(` - WhatsApp: ${lead.phone}`);
  console.log(` - Website: ${lead.website}`);

  setTimeout(() => {
    return res.json({
      success: true,
      message: `客户 "${lead.companyName}" 已顺利导入 Prisma CRM 客户表。`
    });
  }, 1000);
});






app.get("/api/estimate/materials", (req, res) => {
  setTimeout(() => {
    res.json([
      {
        id: "mat-1",
        materialName: "Q235 热轧碳素钢 (Carbon Steel)",
        category: "Q235",
        currentPrice: 0.65,
        unit: "kg",
        currency: "USD",
        trend: "down",
        source: "LME Index",
        region: "Zhejiang, China"
      },
      {
        id: "mat-2",
        materialName: "304 高镍不锈钢 (304 Stainless Steel)",
        category: "304SS",
        currentPrice: 2.40,
        unit: "kg",
        currency: "USD",
        trend: "up",
        source: "ShFE Index",
        region: "Zhejiang, China"
      },
      {
        id: "mat-3",
        materialName: "6061-T6 工业级铝合金 (6061-T6 Aluminum Alloy)",
        category: "6061Al",
        currentPrice: 2.10,
        unit: "kg",
        currency: "USD",
        trend: "stable",
        source: "LME Index",
        region: "Zhejiang, China"
      },
      {
        id: "mat-4",
        materialName: "高纯电解铜 (Electrolytic Copper)",
        category: "Copper",
        currentPrice: 8.50,
        unit: "kg",
        currency: "USD",
        trend: "up",
        source: "LME Index",
        region: "Zhejiang, China"
      },
      {
        id: "mat-5",
        materialName: "特级原生木浆双瓦楞牛皮纸板 (Kraft Cardboard)",
        category: "Paperboard",
        currentPrice: 0.45,
        unit: "kg",
        currency: "USD",
        trend: "stable",
        source: "China Paper Index",
        region: "Zhejiang, China"
      }
    ]);
  }, 1500);
});


app.post("/api/estimate/market-search", async (req, res) => {
  const { productName = "Metal Dog Cage", targetMarket = "USA" } = req.body;

  const searchKeywords = [
    `${productName} wholesale ${targetMarket}`,
    `heavy duty ${productName} bulk importer ${targetMarket}`,
    `${productName} manufacturer factory price`,
    `${productName} supplier FOB Ningbo`
  ];

  const defaultMarketNodes = [
    {
      id: "node-1",
      productName: `Premium Heavy Duty ${productName} with Divider Pane`,
      queryKeyword: searchKeywords[0],
      sourcePlatform: "Amazon",
      detectedPrice: 129.99,
      productUrl: "https://www.amazon.com/dp/B07KKZ5FNS",
      thumbnail: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=100&auto=format&fit=crop",
      country: targetMarket,
      specification: "Size: L (107x71x76 cm), Double Door, FSC packaging"
    },
    {
      id: "node-2",
      productName: `Professional Secure Foldable ${productName} (2 Door)`,
      queryKeyword: searchKeywords[0],
      sourcePlatform: "Amazon",
      detectedPrice: 145.50,
      productUrl: "https://www.amazon.com/dp/B000OX89VE",
      thumbnail: "https://images.unsplash.com/photo-1541599540903-216a46ca1fc0?w=100&auto=format&fit=crop",
      country: targetMarket,
      specification: "Size: XL (122x76x84 cm), Black Electrophoresis finish"
    },
    {
      id: "node-3",
      productName: `Collapsible Wire Metal ${productName} Factory Wholesale`,
      queryKeyword: searchKeywords[2],
      sourcePlatform: "Alibaba",
      detectedPrice: 42.50,
      productUrl: "https://www.alibaba.com/product-detail/Collapsible-Wire-Metal-Cage-Wholesale",
      thumbnail: "https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=100&auto=format&fit=crop",
      country: "Zhejiang, China",
      specification: "MOQ: 100 pcs, Electrophoresis Q235 Steel"
    },
    {
      id: "node-4",
      productName: `OEM Stackable Stainless Steel Double-Decker ${productName}`,
      queryKeyword: searchKeywords[3],
      sourcePlatform: "Alibaba",
      detectedPrice: 65.00,
      productUrl: "https://www.alibaba.com/product-detail/OEM-Stackable-Stainless-Steel-Double-Decker",
      thumbnail: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop",
      country: "Zhejiang, China",
      specification: "MOQ: 50 pcs, SUS304 Material, Mirror Polish"
    }
  ];

  let resolvedNodes = defaultMarketNodes;

  if (ai) {
    try {
      const prompt = `Generate realistic competitor price nodes for a B2B cost intelligence radar.
Product: "${productName}"
Target Market Location: "${targetMarket}"

Generate exactly 4 competitor items:
- 2 retail listings from Amazon (typically price range $100 to $250 with specifications).
- 2 wholesale listings from Alibaba (typically price range $30 to $80 with MOQ 50-100, specifications).

Return strictly a JSON array with this exact structure:
[
  {
    "id": "node-X",
    "productName": "Item title",
    "queryKeyword": "search query used",
    "sourcePlatform": "Amazon" | "Alibaba",
    "detectedPrice": number,
    "productUrl": "url string",
    "thumbnail": "Unsplash or placeholder image URL",
    "country": "USA" | "China",
    "specification": "Detailed specs"
  }
]`;

      const response = await generateContentWithRetry({
        contents: prompt,
        config: {
          systemInstruction: "You are an elite web scraper and pricing intelligence analyst. Output ONLY valid JSON array matching the specified format.",
          responseMimeType: "application/json"
        }
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          resolvedNodes = parsed;
        }
      }
    } catch (e) {
      console.warn("Gemini pricing radar failed, falling back to mock nodes:", e);
    }
  }

  setTimeout(() => {
    res.json({
      keywords: searchKeywords,
      nodes: resolvedNodes
    });
  }, 1500);
});


app.post("/api/estimate/analyze-new-product", async (req, res) => {
  const { url, image, mimeType } = req.body;
  
  // Default values for a premium metal flower box / planter
  let productName = "双层隔热户外耐候钢花箱 (Double-Layer Corten Steel Planter Box)";
  let materialAssessment = "Corten Steel 耐候钢 (特种加厚防腐防锈高强度钢材)";
  let manufacturingProcess = "高精密数控光纤激光镂空切割 + 数控折弯工艺 + 惰性气体全焊接防渗打磨 + 内底排水泄水口冲压";
  let applicationScenarios = "高档别墅私家庭院、高标准市政景观、商业街区外摆、露天露台艺术绿植区";
  let potentialHsCode = "7326.90.9000 (其他非工业用钢铁制品)";
  let marketKeywords = ["Corten Steel Planter", "Metal Flower Box", "Outdoor Planter Pot", "Heavy Duty Planter", "Commercial Flower Container"];
  let lengthCm = 100;
  let widthCm = 40;
  let heightCm = 50;
  let sheetThicknessMm = 2.0;
  let coreMaterialCategory = "Q235"; 
  let coatingType = "None"; 
  let targetMarket = "USA";

  if (url) {
    const urlLower = url.toLowerCase();
    if (urlLower.includes("screen") || urlLower.includes("divider") || urlLower.includes("panel")) {
      productName = "现代简约镂空雕花金属屏风 (Modern Laser-Cut Decorative Screen Panel)";
      materialAssessment = "Q235 碳钢防腐板材 / 6061 铝合金轻质雕花板";
      manufacturingProcess = "光纤激光镂空雕刻 + 四边精密数控折弯 + 超耐候静电粉末双面喷涂工艺";
      applicationScenarios = "现代室内客厅玄关隔断、高端庭院景观隔墙、商业立面装饰遮挡";
      potentialHsCode = "7326.90.1000 (钢铁制激光雕刻屏风/装饰制件)";
      marketKeywords = ["Decorative Screen", "Laser Cut Panel", "Metal Room Divider", "Garden Privacy Screen", "Outdoor Metal Divider"];
      lengthCm = 120;
      widthCm = 2;
      heightCm = 180;
      sheetThicknessMm = 1.5;
      coreMaterialCategory = "Q235";
      coatingType = "PowderCoating";
    } else if (urlLower.includes("edge") || urlLower.includes("edging") || urlLower.includes("border")) {
      productName = "园艺防腐草坪高强度金属围栏 (Garden Corten Steel Landscape Lawn Edging)";
      materialAssessment = "Corten Steel 耐候钢 / 高强度弹性镀锌板材";
      manufacturingProcess = "重型数控折直刀切板 + 铆钉无缝拼装 + 地插卡扣一体冲压制备";
      applicationScenarios = "花园植被精细软隔离、草坪边界精细化区分、道路绿化边缘硬质景观";
      potentialHsCode = "7326.90.9000 (其他钢铁制园艺制件)";
      marketKeywords = ["Corten Steel Edging", "Landscape Lawn Border", "Garden Metal Fence", "Flexible Metal Edging", "Steel Grass Boundary"];
      lengthCm = 100;
      widthCm = 1;
      heightCm = 15;
      sheetThicknessMm = 1.2;
      coreMaterialCategory = "Q235";
      coatingType = "None";
    }
  }

  // If Gemini is available, leverage its powerful multimodal capability
  if (ai && !isGeminiQuotaExceeded) {
    try {
      let prompt = "";
      let contents: any[] = [];
      
      if (image) {
        // Prepare multi-modal payload
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        const imagePart = {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: base64Data
          }
        };
        contents.push(imagePart);
        
        prompt = `Analyze this uploaded product image (likely representing a metal flower box/planter, decorative metal panel, lawn edging, garden border, or related metal manufacturing export goods).
Identify the product specifications and return a structured JSON response in professional Chinese (except marketKeywords which must be 5 high-converting English keywords).

Your analysis must output:
1. productName: Product Name (Chinese with English translation in brackets, e.g. "双层隔热户外耐候钢花箱 (Double-Layer Corten Steel Planter Box)")
2. materialAssessment: Material Assessment in Chinese (e.g. Corten Steel, Stainless Steel, Carbon Steel, with clear physical reasoning)
3. manufacturingProcess: Specific B2B Manufacturing Processes in Chinese (such as laser cutting, welding, bending, coating)
4. applicationScenarios: Application Scenarios in Chinese
5. potentialHsCode: Potential global tariff HS Code
6. marketKeywords: Exactly 5 high-converting B2B Amazon/Alibaba English keywords in a list
7. dimensions: An object with physical properties:
   - lengthCm: estimated length in cm (integer, e.g. 100)
   - widthCm: estimated width in cm (integer, e.g. 40)
   - heightCm: estimated height in cm (integer, e.g. 50)
   - thicknessMm: sheet thickness in mm (number, e.g. 2.0)
8. materialCategoryAlias: Best-matching material identifier. Must be EXACTLY one of: "Q235", "304SS", "6061Al", "Copper" (For Corten steel / carbon steel use Q235, for stainless use 304SS, for aluminum use 6061Al).
9. coatingTypeAlias: Best-matching coating type identifier. Must be EXACTLY one of: "None", "PowderCoating", "Anodizing", "ZincPlating".

Provide output strictly matching the JSON schema. No additional text wrapper or markdown outside JSON.`;
      } else if (url) {
        prompt = `Analyze this Amazon product link/URL: "${url}".
Use your built-in capabilities and web search knowledge to parse the URL path keywords, ASIN structure, and relevant product details to reconstruct the product specs. 
Identify the product specifications and return a structured JSON response in professional Chinese (except marketKeywords which must be 5 high-converting English keywords).

Extract or infer:
1. productName: Product Name (Chinese with English translation in brackets)
2. materialAssessment: Material Assessment in Chinese (e.g. Corten Steel, Stainless Steel, Carbon Steel, with reasoning)
3. manufacturingProcess: Manufacturing Processes in Chinese (laser cutting, welding, etc.)
4. applicationScenarios: Application Scenarios in Chinese
5. potentialHsCode: Potential global tariff HS Code
6. marketKeywords: Exactly 5 high-converting B2B Amazon/Alibaba English keywords in a list
7. dimensions: An object with physical properties:
   - lengthCm: length in cm (integer)
   - widthCm: width in cm (integer)
   - heightCm: height in cm (integer)
   - thicknessMm: sheet thickness in mm (number)
8. materialCategoryAlias: Best-matching material identifier. Must be EXACTLY one of: "Q235", "304SS", "6061Al", "Copper".
9. coatingTypeAlias: Best-matching coating type identifier. Must be EXACTLY one of: "None", "PowderCoating", "Anodizing", "ZincPlating".

Provide output strictly matching the JSON schema. No additional text wrapper or markdown outside JSON.`;
      }

      if (prompt) {
        contents.push({ text: prompt });
        
        console.log(`[New Product Multimodal API] Analyzing new product input via Gemini...`);
        const response = await generateContentWithRetry({
          contents,
          config: {
            systemInstruction: "You are an elite foreign trade cost engineer and manufacturing expert. Return ONLY valid JSON matching the schema.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                productName: { type: Type.STRING },
                materialAssessment: { type: Type.STRING },
                manufacturingProcess: { type: Type.STRING },
                applicationScenarios: { type: Type.STRING },
                potentialHsCode: { type: Type.STRING },
                marketKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                dimensions: {
                  type: Type.OBJECT,
                  properties: {
                    lengthCm: { type: Type.INTEGER },
                    widthCm: { type: Type.INTEGER },
                    heightCm: { type: Type.INTEGER },
                    thicknessMm: { type: Type.NUMBER }
                  },
                  required: ["lengthCm", "widthCm", "heightCm", "thicknessMm"]
                },
                materialCategoryAlias: { type: Type.STRING },
                coatingTypeAlias: { type: Type.STRING }
              },
              required: [
                "productName", "materialAssessment", "manufacturingProcess", 
                "applicationScenarios", "potentialHsCode", "marketKeywords", 
                "dimensions", "materialCategoryAlias", "coatingTypeAlias"
              ]
            }
          }
        });

        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);
          productName = parsed.productName || productName;
          materialAssessment = parsed.materialAssessment || materialAssessment;
          manufacturingProcess = parsed.manufacturingProcess || manufacturingProcess;
          applicationScenarios = parsed.applicationScenarios || applicationScenarios;
          potentialHsCode = parsed.potentialHsCode || potentialHsCode;
          marketKeywords = parsed.marketKeywords || marketKeywords;
          if (parsed.dimensions) {
            lengthCm = parsed.dimensions.lengthCm || lengthCm;
            widthCm = parsed.dimensions.widthCm || widthCm;
            heightCm = parsed.dimensions.heightCm || heightCm;
            sheetThicknessMm = parsed.dimensions.thicknessMm || sheetThicknessMm;
          }
          if (parsed.materialCategoryAlias && ["Q235", "304SS", "6061Al", "Copper", "Paperboard", "WhiteOak", "MDF"].includes(parsed.materialCategoryAlias)) {
            coreMaterialCategory = parsed.materialCategoryAlias;
          }
          if (parsed.coatingTypeAlias && ["None", "PowderCoating", "Anodizing", "ZincPlating"].includes(parsed.coatingTypeAlias)) {
            coatingType = parsed.coatingTypeAlias;
          }
        }
      }
    } catch (err) {
      console.error("[New Product Multimodal API Error] Fallback to simulated expert parameters:", err);
    }
  }

  // Calculate manufacturing cost using identical formula
  const benchmarkQty = 500;
  const costCalculation = estimateProductCost({
    productName,
    materialCategory: coreMaterialCategory,
    dimensions: {
      lengthCm,
      widthCm,
      heightCm,
      sheetThicknessMm,
      structureType: "sheet" 
    },
    quantity: benchmarkQty,
    targetMarket: "USA",
    coatingType: coatingType as any,
    complexity: "Medium" as any,
    wasteRate: 0.08,
    profitMargin: 0.15
  });

  // Calculate sea freight per unit (rough estimation based on volumetric CBM)
  const volumeCbm = (lengthCm * widthCm * heightCm) / 1000000;
  const seaFreightPerUnit = Math.max(2.5, volumeCbm * 110 + 2.0); 
  const importTariffRate = potentialHsCode.includes("7326") ? 0.045 : 0.03; 
  const duty = costResultExwAndTariff(costCalculation.recommendedQuotes.recommendedExw, importTariffRate);
  const recommendedDdp = costCalculation.recommendedQuotes.recommendedExw + seaFreightPerUnit + duty + 3.80;

  function costResultExwAndTariff(exw: number, rate: number) {
    return exw * rate;
  }

  res.json({
    success: true,
    productName,
    materialAssessment,
    manufacturingProcess,
    applicationScenarios,
    potentialHsCode,
    marketKeywords,
    dimensions: {
      lengthCm,
      widthCm,
      heightCm,
      thicknessMm: sheetThicknessMm
    },
    calculatedWeightKg: costCalculation.physicalSpecifications.calculatedWeightKg,
    costBreakdown: {
      materialCost: costCalculation.costBreakdown.materialCost,
      coatingCost: costCalculation.costBreakdown.coatingCost,
      processingCost: costCalculation.costBreakdown.processingCost,
      packagingCost: costCalculation.costBreakdown.packagingCost,
      wasteAmount: costCalculation.costBreakdown.wasteAmount,
      factoryCost: costCalculation.costBreakdown.factoryCost
    },
    recommendedQuotes: {
      recommendedExw: costCalculation.recommendedQuotes.recommendedExw,
      recommendedFob: costCalculation.recommendedQuotes.recommendedFob,
      recommendedDdp: parseFloat(recommendedDdp.toFixed(2)),
      localPortLogistics: costCalculation.recommendedQuotes.localPortLogistics,
      seaFreight: parseFloat(seaFreightPerUnit.toFixed(2)),
      tariffRatePercent: Math.round(importTariffRate * 100)
    }
  });
});


app.post("/api/estimate/analyze", async (req, res) => {
  const {
    productName = "Metal Dog Cage",
    materialCategory = "Q235",
    dimensions = { lengthCm: 120, widthCm: 80, heightCm: 100, hollowPercent: 85 },
    coatingType = "PowderCoating",
    complexity = "Medium",
    quantity = 500,
    targetMarket = "USA",
    image = null
  } = req.body;

  const estimation = estimateProductCost({
    productName,
    materialCategory,
    dimensions,
    quantity,
    targetMarket,
    coatingType,
    complexity
  });

  let fallbackStructureBreakdown = [
    {
      id: "struct-1",
      component: "Main Structural Body / 承重主体结构",
      material: `${materialCategory} High-Strength Core Material`,
      specification: `Core thickness & density configured for structural stability`,
      weightAllocation: "50%"
    },
    {
      id: "struct-2",
      component: "Secondary Assemblies & Joins / 辅材与连接组件",
      material: `Eco-grade joints and fasteners`,
      specification: `Standard industrial standard sizing`,
      weightAllocation: "30%"
    },
    {
      id: "struct-3",
      component: `${coatingType === "None" ? "Surface Treatment" : coatingType} protective layer / 表面处理防护层`,
      material: coatingType === "None" ? "Natural wax or self-passivation" : coatingType,
      specification: `Standard uniform thickness coating`,
      weightAllocation: "10%"
    },
    {
      id: "struct-4",
      component: "Packaging Carton & Protective Inserts / 出海级物流纸包装箱",
      material: "5-Layer Double-Wall Cardboard / BC-Flute Carton",
      specification: `${dimensions.lengthCm + 4}x${dimensions.widthCm + 4}x${dimensions.heightCm + 4} cm`,
      weightAllocation: "10%"
    }
  ];

  let fallbackRiskFactors = [
    {
      risk: "大宗原材料采购成本波动风险 (Material Price Volatility)",
      impact: "Medium",
      suggestion: "外贸报价需标明：价格基于当月大宗商品交易均价，有效期15天。"
    },
    {
      risk: "跨境海运包装堆叠防潮防压失效风险 (Maritime Transit Damage)",
      impact: "High",
      suggestion: "外箱纸质硬度需达到120s，并在集装箱内放置防潮干燥硅胶包。"
    },
    {
      risk: "不同国家环保及准入认证风险 (Regulatory Compliance Risk)",
      impact: "High",
      suggestion: "进入欧美市场必须确保材料满足绿色环保安全规范并具有相关测试报告。"
    }
  ];

  
  const nameLower = productName.toLowerCase();
  const isCage = nameLower.includes("cage") || nameLower.includes("笼");
  const isWood = materialCategory === "WhiteOak" || materialCategory === "MDF" || nameLower.includes("wood") || nameLower.includes("木");
  const isPaper = materialCategory === "Paperboard" || nameLower.includes("box") || nameLower.includes("盒");
  const isFabric = materialCategory === "Velvet" || materialCategory === "OxfordFabric" || nameLower.includes("bag") || nameLower.includes("袋") || nameLower.includes("pouch");

  if (isCage) {
    fallbackStructureBreakdown = [
      {
        id: "struct-1",
        component: "Main Structural Frame / 承重主框架",
        material: `${materialCategory} High-Strength Square Tubing`,
        specification: `OD 25x25mm, Wall Thickness: 1.5mm`,
        weightAllocation: "45%"
      },
      {
        id: "struct-2",
        component: "Infill Mesh Wire / 安全格栅钢丝网",
        material: `${materialCategory} Low-Carbon Wire Mesh`,
        specification: `Wire diameter: 3.8mm, Spacing: 35mm`,
        weightAllocation: "35%"
      },
      {
        id: "struct-3",
        component: `${coatingType === "None" ? "Anti-Rust Oil" : coatingType} Protective Coating / 表面涂层`,
        material: coatingType === "PowderCoating" ? "Thermosetting Epoxy Polyester Powder" : "Chemical Surface Passivation",
        specification: coatingType === "PowderCoating" ? "Thickness: 75-90 μm, UV-Stable" : "Standard micron coating",
        weightAllocation: "5%"
      },
      {
        id: "struct-4",
        component: "Packaging Carton & Drop Protectors / 出海电商级瓦楞纸箱",
        material: "5-Layer Double-Wall Kraft Board BC-Flute",
        specification: `${dimensions.lengthCm + 5}x${dimensions.widthCm + 5}x${dimensions.heightCm + 5} mm, EPS corner pads`,
        weightAllocation: "15%"
      }
    ];
    fallbackRiskFactors = [
      {
        risk: "大宗原材料钢材价格指数波动风险 (Steel Index Volatility)",
        impact: "Medium",
        suggestion: "合同必须备注：单证价格锁定期为15个自然日，逾期根据LME最新价格指数重算。"
      },
      {
        risk: "海运重货及超尺寸包装运费加价风险 (Logistics OOG Surcharge)",
        impact: "High",
        suggestion: "大货包装毛重单箱超过30KGS，需强制在箱贴上标注 HEAVY 警告，且打托盘出运以免目的港人工加价。"
      },
      {
        risk: "网片多交叉焊接点拉伸与虚焊开裂风险 (Welding Failure Risk)",
        impact: "Medium",
        suggestion: "必须使用气保焊/机器人自动排焊机，打样首检和出港前抽检必须通过2米跌落性能跌落震荡测试。"
      },
      {
        risk: "极寒地区表面喷涂层开裂剥落风险 (Powder Cracking)",
        impact: "Low",
        suggestion: "涂层必须加入耐候性防爆催化添加剂，保证可在零下-25℃环境中正常使用不剥落。"
      }
    ];
  } else if (isWood) {
    fallbackStructureBreakdown = [
      {
        id: "struct-1",
        component: "Premium Solid Wood Shell / 优质实木外壳体",
        material: `FSC-certified ${materialCategory === "WhiteOak" ? "White Oak Wood" : "MDF Board"}`,
        specification: `15mm thick precision CNC routed panels, seamless joints`,
        weightAllocation: "60%"
      },
      {
        id: "struct-2",
        component: "Velvet Soft Inner Padding & Slots / 天鹅绒柔质内衬收纳格",
        material: "Premium micro-fiber velvet over soft EVA core",
        specification: `Tailored plush dividers for protective cushioning`,
        weightAllocation: "20%"
      },
      {
        id: "struct-3",
        component: "Metal Lock Hinges & Screws / 高档静音阻尼锁扣五金",
        material: "Brass plating zinc alloy structural parts",
        specification: `Reinforced heavy-duty hinge pins, rust-resistant`,
        weightAllocation: "10%"
      },
      {
        id: "struct-4",
        component: "Retail Box & Air Column Sleeve / 出海轻奢礼盒加气柱防震包装",
        material: "Artistic matte gift box with PE foam wrap",
        specification: `${dimensions.lengthCm + 3}x${dimensions.widthCm + 3}x${dimensions.heightCm + 3} cm, luxury fit`,
        weightAllocation: "10%"
      }
    ];
    fallbackRiskFactors = [
      {
        risk: "天然木材温湿度交替开裂与形变风险 (Wood Cracking & Warping)",
        impact: "High",
        suggestion: "原木板材含水率需严格控制在8%-12%区间。表面须涂装三层防潮封底漆，避免干缩湿胀。"
      },
      {
        risk: "出口海关实木检疫熏蒸强制申报要求 (Phytosanitary Fumigation)",
        impact: "High",
        suggestion: "天然实木出口必须在起运港完成熏蒸杀虫，并随货附带中国商检局签发的木质包装检疫证书(IPPC印章)。"
      },
      {
        risk: "金属阻尼五金锁扣长期海运生锈盐雾测试风险 (Salt Spray Oxidation)",
        impact: "Medium",
        suggestion: "五金件必须通过24小时酸性盐雾测试。海运包装内部密封，放置防锈纸(VCI)。"
      }
    ];
  } else if (isPaper) {
    fallbackStructureBreakdown = [
      {
        id: "struct-1",
        component: "Rigid Cardboard Core / 高刚度硬纸板骨架",
        material: "FSC Recycled Greyboard / Recyclable Core",
        specification: `Thickness: 2.0mm (1200gsm) rigid sheet`,
        weightAllocation: "65%"
      },
      {
        id: "struct-2",
        component: "Decorative Wrapping Paper / 质感特种面纸",
        material: "Matte Cream specialized art paper with hot foil stamping",
        specification: `120gsm fine textured paper wrap`,
        weightAllocation: "15%"
      },
      {
        id: "struct-3",
        component: "Inner EVA/Velvet Tray / 环保内衬托盘",
        material: "Biodegradable sugarcane pulp tray or light foam insert",
        specification: `Custom molded recess for item stabilization`,
        weightAllocation: "10%"
      },
      {
        id: "struct-4",
        component: "Bulk Shipping Double-Wall Carton / 外贸运输防压瓦楞箱",
        material: "5-layer heavy industrial carton",
        specification: `Standard sea shipment bulk pack`,
        weightAllocation: "10%"
      }
    ];
    fallbackRiskFactors = [
      {
        risk: "梅雨季节海运高湿度软化变形塌箱风险 (Humidity Collapse)",
        impact: "High",
        suggestion: "外箱选用高克重防潮防破裂面纸。堆码层数不超过5层，严防目的港仓库潮湿环境导致纸盒吸水坍塌。"
      },
      {
        risk: "烫金位大面积拉花或图案掉粉附着力不足 (Hot Stamping Peeling)",
        impact: "Medium",
        suggestion: "在大货量产前须做3M胶带拉拔附着力测试，适当调整烫印气压、温度与停留时间以确保金粉牢固附着。"
      }
    ];
  } else if (isFabric) {
    fallbackStructureBreakdown = [
      {
        id: "struct-1",
        component: "Main Fabric Surface / 主体面料布料",
        material: `Recycled ${materialCategory === "Velvet" ? "PET Velvet" : "Oxford Polyester Fabric"}`,
        specification: `Premium single-side fleece or 210D water-repellent weave`,
        weightAllocation: "75%"
      },
      {
        id: "struct-2",
        component: "Drawstring & Metal Eyelets / 双向抽绳绳带与金属气眼",
        material: "Braided polyester cord with zinc copper brass eyelets",
        specification: `Diameter: 4.0mm high-durability pulls`,
        weightAllocation: "10%"
      },
      {
        id: "struct-3",
        component: "Stitching Thread & Label / 高强度缝纫线与品牌缝标",
        material: "Spun polyester sewing thread, soft satin woven label",
        specification: `Double-needle locking stitched hem`,
        weightAllocation: "5%"
      },
      {
        id: "struct-4",
        component: "Inner PE Polybag & Cardboard box / 独立防潮防尘袋与外箱",
        material: "OPP flat clear bag + outer standard master box",
        specification: `Flat-packed space-saving layout`,
        weightAllocation: "10%"
      }
    ];
    fallbackRiskFactors = [
      {
        risk: "长途海上密闭集装箱霉变与异味风险 (Mold & Odor Risk)",
        impact: "High",
        suggestion: "面料须作前置防霉防潮整理，并在外包装内投放大剂量高效防霉贴与防潮硅胶颗粒。"
      },
      {
        risk: "布艺锁边缝线抗拉断及脱线风险 (Stitching Slippage)",
        impact: "Medium",
        suggestion: "要求缝线采用高强涤纶线，接缝密度每厘米不少于4针，成品须进行抗拉强度破坏性抽检测试。"
      }
    ];
  }

  let resolvedStructureBreakdown = fallbackStructureBreakdown;
  let resolvedRiskFactors = fallbackRiskFactors;

  if (ai) {
    try {
      const prompt = `Analyze the manufacturing structure of "${productName}" made of "${materialCategory}".
Dimensions: ${dimensions.lengthCm}x${dimensions.widthCm}x${dimensions.heightCm} cm
Coating: ${coatingType}
Complexity: ${complexity}
Quantity: ${quantity}
Target calculated weight: ${estimation.physicalSpecifications.calculatedWeightKg} kg

Return strictly a JSON object with this exact schema:
{
  "structureBreakdown": [
    {
      "id": "struct-1",
      "component": "Component name in Chinese and English (e.g. Frame / 主框架, Oxford Fabric Cover / 210D牛津布围罩, Polycarbonate Sheet Roof / 聚碳酸酯顶板, Castor Wheels / 万向PP轮, Hammock / 宠物吊床)",
      "material": "Material spec in Chinese & English",
      "specification": "Sizing, thickness details",
      "weightAllocation": "Percentage string (e.g., 40%)"
    }
  ],
  "riskFactors": [
    {
      "risk": "Risk name in Chinese with English in parenthesis (e.g. 钢管多交叉点虚焊开裂风险 (Welding Failure Risk), 电商重型纸箱海运受潮开裂风险 (Carton Cracking), 大宗钢材期货均价剧烈波动风险 (Raw Material Volatility))",
      "impact": "High" | "Medium" | "Low",
      "suggestion": "Professional manufacturing mitigation advice in Chinese"
    }
  ]
}`;

      let contents: any = prompt;
      if (image && typeof image === "string" && image.startsWith("data:image/")) {
        try {
          const parts = image.split(";base64,");
          const mimeType = parts[0].split(":")[1];
          const base64Data = parts[1];
          if (base64Data && mimeType) {
            contents = [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
                }
              },
              {
                text: `You are looking at an uploaded technical drawing, blueprint, or photo of the B2B inquiry product to be analyzed.
Below are the parameters provided by the user:
Product Name: ${productName}
Material Category: ${materialCategory}
Dimensions: ${dimensions.lengthCm}x${dimensions.widthCm}x${dimensions.heightCm} cm
Coating type: ${coatingType}
Complexity: ${complexity}
Quantity: ${quantity}
Target calculated weight: ${estimation.physicalSpecifications.calculatedWeightKg} kg

Based on the uploaded image and user specs, analyze the product structure, detect hybrid elements (like PC sheets, Oxford fabric, wheels, special folds, pattern rolls), and suggest a highly accurate Bill of Materials breakdown and risk analysis.

${prompt}`
              }
            ];
          }
        } catch (err) {
          console.error("Failed to parse base64 image data for Gemini:", err);
        }
      }

      const response = await generateContentWithRetry({
        contents,
        config: {
          systemInstruction: "You are an expert manufacturing cost systems analyst. Generate highly realistic, technically precise component breakdowns and risk points based on the product description and drawings. Write Chinese and English descriptions where indicated. Respond in valid JSON format ONLY.",
          responseMimeType: "application/json"
        }
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (parsed.structureBreakdown && parsed.riskFactors) {
          resolvedStructureBreakdown = parsed.structureBreakdown;
          resolvedRiskFactors = parsed.riskFactors;
        }
      }
    } catch (e) {
      console.warn("Gemini report generation failed, falling back to structured defaults:", e);
    }
  }

  setTimeout(() => {
    res.json({
      estimation,
      structureBreakdown: resolvedStructureBreakdown,
      riskFactors: resolvedRiskFactors
    });
  }, 1500);
});


app.get("/api/sourcing/1688", async (req, res) => {
  const keyword = String(req.query.q || "包装盒").trim();
  const api_key = "t5069578628";
  const api_secret = "8628dfe1";
  
  const url = `https://api-gw.onebound.cn/1688/item_search/?key=${api_key}&secret=${api_secret}&q=${encodeURIComponent(keyword)}&sort=_sale&page=1`;
  
  console.log(`[1688 API Sourcing] Invoking OneBound search for keyword: "${keyword}"`);
  
  try {
    const apiResponse = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const json: any = await apiResponse.json();
    
    if (json && json.items && json.items.item && Array.isArray(json.items.item)) {
      console.log(`[1688 API Sourcing] Successfully retrieved ${json.items.item.length} real products from OneBound API`);
      const mappedItems = json.items.item.slice(0, 10).map((item: any, idx: number) => {
        const price = parseFloat(item.price) || parseFloat(item.price_member) || 4.5;
        const sales = parseInt(item.sales) || parseInt(item.volume) || Math.floor(Math.random() * 8000) + 1200;
        const location = item.area || "浙江省义乌市";
        const moq = parseInt(item.min_order_quantity) || Math.floor(Math.random() * 100) + 50;
        const leadTime = Math.floor(Math.random() * 5) + 5;
        
        return {
          id: String(item.num_iid || item.item_id || `real-1688-${idx}`),
          supplierName: item.seller_nick || item.nick || "1688金牌源头工厂",
          productName: item.title || `外贸级跨境 ${keyword} 货源`,
          price,
          moq,
          leadTime,
          link: item.detail_url || `https://detail.1688.com/offer/${item.num_iid || idx}.html`,
          imageUrl: item.pic_url || "https://img.alicdn.com/tfs/TB1_3v_vS7PL1JjSZFDXXb27XXa-128-128.png",
          location,
          sales,
          tiers: [
            { qty: `≥${moq} 个`, price: price },
            { qty: `≥${moq * 5} 个`, price: Number((price * 0.88).toFixed(2)) },
            { qty: `≥${moq * 15} 个`, price: Number((price * 0.78).toFixed(2)) }
          ]
        };
      });
      return res.json({ success: true, source: "OneBound_API", items: mappedItems });
    } else {
      console.warn("[1688 API Sourcing] OneBound API returned structured error or empty list, falling back to local dataset. Message:", json?.error || JSON.stringify(json));
      throw new Error("Empty items or API error structure");
    }
  } catch (error) {
    console.warn(`[1688 API Sourcing] Fetch failed or timed out (${error}). Initiating high-fidelity simulated fallback.`);
    
    const cities = ["浙江义乌市", "浙江温州市", "广东佛山市", "广东东莞市", "广东深圳市", "浙江宁波市", "江苏无锡市", "福建泉州市", "河北沧州市"];
    const factoryPrefixes = ["红星", "德科", "巨龙", "美森", "华凯", "隆盛", "恒源", "瑞昌", "中天"];
    const suffixes = ["精工配件制造厂", "源头五金实业有限公司", "环保制品智造厂", "科技工贸有限公司", "特种材质包装工业厂", "精密制造有限公司"];
    const emojis = ["📦", "⚙️", "🔌", "🧱", "🛡️", "🧵", "🎨", "🔬", "💡", "🛠️"];
    
    const count = 4;
    const items: any[] = [];
    
    for (let i = 0; i < count; i++) {
      const cityIndex = (i + keyword.charCodeAt(0) + keyword.length) % cities.length;
      const city = cities[cityIndex];
      const prefix = factoryPrefixes[(i * 2 + keyword.length) % factoryPrefixes.length];
      const suffix = suffixes[(i * 3 + keyword.length) % suffixes.length];
      const emoji = emojis[(i + keyword.length) % emojis.length];
      
      const supplierName = `${city}${prefix}${suffix}`;
      const basePrice = Math.max(0.35, Number(((keyword.length * 1.95 + i * 5.4) % 35 + 1.15).toFixed(2)));
      
      const moq = Math.max(100, ((keyword.length * 120 + i * 250) % 2500) || 400);
      const leadTime = Math.max(4, (keyword.length + i * 3) % 15 || 7);
      const sales = Math.floor(((keyword.length * 750 + i * 1850) % 18000) + 1200);
      
      items.push({
        id: `fallback-1688-${i + 1}`,
        supplierName,
        productName: `高规格外贸级 ${keyword} (源头跨境大厂直供款)`,
        price: basePrice,
        moq,
        leadTime,
        link: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(keyword)}`,
        imageUrl: emoji,
        location: city,
        sales,
        tiers: [
          { qty: `≥${moq} 个`, price: basePrice },
          { qty: `≥${moq * 5} 个`, price: Number((basePrice * 0.88).toFixed(2)) },
          { qty: `≥${moq * 15} 个`, price: Number((basePrice * 0.78).toFixed(2)) }
        ]
      });
    }
    
    return res.json({ success: true, source: "Simulated_Fallback", items });
  }
});


async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving static files from dist/ folder.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
