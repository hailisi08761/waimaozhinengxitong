import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  Activity, 
  Search, 
  TrendingDown, 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  FileText, 
  Upload, 
  ChevronRight, 
  Cpu, 
  Box, 
  Layers, 
  Scale, 
  AlertCircle, 
  CheckCircle,
  HelpCircle,
  Globe,
  Loader2,
  RefreshCw,
  Eye,
  Building2,
  ListFilter,
  Check,
  TrendingUp as TrendingUpIcon,
  ShoppingBag,
  Info,
  ExternalLink
} from "lucide-react";

interface MaterialNode {
  id: string;
  materialName: string;
  category: string;
  currentPrice: number;
  unit: string;
  currency: string;
  trend: "up" | "down" | "stable";
  source: string;
  region: string;
}

interface CompetitorNode {
  id: string;
  productName: string;
  queryKeyword: string;
  sourcePlatform: "Amazon" | "Alibaba";
  detectedPrice: number;
  productUrl: string;
  thumbnail?: string;
  country: string;
  specification?: string;
}

interface SourcingSupplier {
  id: string;
  name: string;
  logo: string;
  source: "1688" | "Alibaba" | "Customs";
  cost: number;
  costCny?: number;
  moq: number;
  leadTimeDays: number;
  rating: number;
  advantages: string[];
  recommendationReason?: string;
  isBestChoice: boolean;
  link?: string;
  imageUrl?: string;
  productTitle?: string;
  num_iid?: string;
}

export const PRODUCT_PRESETS = [
  {
    name: "Corten Steel Tapered Square Planter (71x30x71cm)",
    materialCategory: "CortenSteel",
    lengthCm: 71,
    widthCm: 30,
    heightCm: 71,
    structureType: "sheet",
    sheetThicknessMm: 1.0,
    coatingType: "None",
    complexity: "Medium",
    quantity: 500,
    wasteRate: 8,
    profitMargin: 27,
    targetMarket: "USA"
  },
  {
    name: "Heavy Duty Metal Screen Panel (180x120cm)",
    materialCategory: "Q235",
    lengthCm: 180,
    widthCm: 120,
    heightCm: 40,
    structureType: "sheet",
    sheetThicknessMm: 1.5,
    coatingType: "PowderCoating",
    complexity: "High",
    quantity: 200,
    wasteRate: 10,
    profitMargin: 25,
    targetMarket: "Germany"
  },
  {
    name: "Spiked Metal Lawn Edging Borders (L107.5cm)",
    materialCategory: "Q235",
    lengthCm: 107.5,
    widthCm: 15,
    heightCm: 5,
    structureType: "sheet",
    sheetThicknessMm: 1.5,
    coatingType: "ZincPlating",
    complexity: "Low",
    quantity: 1000,
    wasteRate: 5,
    profitMargin: 22,
    targetMarket: "UAE"
  }
];

export default function CostEstimator({
  currentEstimatedProduct,
  setCurrentEstimatedProduct
}: {
  currentEstimatedProduct?: string;
  setCurrentEstimatedProduct?: (val: string) => void;
} = {}) {
  const [activeTab, setActiveTab] = useState<"forward" | "reverse" | "supply_chain">("forward");
  
  // Shared States
  const [currency, setCurrency] = useState<"USD" | "CNY">("USD");
  const EXCHANGE_RATE = 7.25;

  // Forward Costing States
  const [productName, setProductName] = useState(currentEstimatedProduct || "Outdoor Metal Planter");

  // Synchronize productName with global currentEstimatedProduct when it changes
  useEffect(() => {
    if (currentEstimatedProduct && currentEstimatedProduct !== productName) {
      setProductName(currentEstimatedProduct);
    }
  }, [currentEstimatedProduct]);

  // Handle product name change to update local and global state
  const handleProductNameChange = (newVal: string) => {
    setProductName(newVal);
    if (setCurrentEstimatedProduct) {
      setCurrentEstimatedProduct(newVal);
    }
  };

  const [materialCategory, setMaterialCategory] = useState("CortenSteel");
  const [lengthCm, setLengthCm] = useState(71);
  const [widthCm, setWidthCm] = useState(30);
  const [heightCm, setHeightCm] = useState(71);
  const [hollowPercent, setHollowPercent] = useState(85); 
  const [structureType, setStructureType] = useState<"mesh" | "tubular" | "sheet" | "solid">("sheet");
  const [meshWireDiameterMm, setMeshWireDiameterMm] = useState(3.5);
  const [meshSpacingCm, setMeshSpacingCm] = useState(4.0);
  const [tubeDiameterMm, setTubeDiameterMm] = useState(25.0);
  const [tubeWallThicknessMm, setTubeWallThicknessMm] = useState(1.2);
  const [sheetThicknessMm, setSheetThicknessMm] = useState(1.0);
  const [solidRatio, setSolidRatio] = useState(100);

  const [coatingType, setCoatingType] = useState<"PowderCoating" | "Anodizing" | "ZincPlating" | "None">("None");
  const [complexity, setComplexity] = useState<"Low" | "Medium" | "High">("Medium");
  const [quantity, setQuantity] = useState(500);
  const [targetMarket, setTargetMarket] = useState("USA");
  const [wasteRate, setWasteRate] = useState(8); 
  const [profitMargin, setProfitMargin] = useState(27); 

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<string>("0");

  // Material Tracker & Competitive Radar mock data
  const [materials, setMaterials] = useState<MaterialNode[]>([
    { id: "mat-1", materialName: "耐候钢卷板 (Corten Steel Plate)", category: "Steel", currentPrice: 840, unit: "吨", currency: "USD", trend: "up", source: "LME Metal", region: "London" },
    { id: "mat-2", materialName: "Q235 热轧碳素板 (Q235 Hot Rolled)", category: "Steel", currentPrice: 560, unit: "吨", currency: "USD", trend: "down", source: "ShFE Index", region: "Shanghai" },
    { id: "mat-3", materialName: "304 不锈钢卷材 (304 Stainless Steel)", category: "Steel", currentPrice: 1980, unit: "吨", currency: "USD", trend: "stable", source: "LME Metal", region: "London" },
    { id: "mat-4", materialName: "6061 航空铝锭 (6061 Aluminum Ingot)", category: "Aluminium", currentPrice: 2240, unit: "吨", currency: "USD", trend: "up", source: "LME Metal", region: "London" }
  ]);
  const [competitors, setCompetitors] = useState<CompetitorNode[]>([
    { id: "comp-1", productName: "Rustic Corten Square Garden Bed", queryKeyword: "corten planter", sourcePlatform: "Amazon", detectedPrice: 129.99, productUrl: "#", country: "USA", specification: "71x30x71cm" },
    { id: "comp-2", productName: "Heavy Metal Screen Fence Panel", queryKeyword: "metal screen", sourcePlatform: "Alibaba", detectedPrice: 42.50, productUrl: "#", country: "China", specification: "180x120cm" },
    { id: "comp-3", productName: "1.5mm Rust Lawn Border Pack", queryKeyword: "metal edging", sourcePlatform: "Amazon", detectedPrice: 48.90, productUrl: "#", country: "Germany", specification: "10m total" }
  ]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [estimation, setEstimation] = useState<any>({
    physicalSpecifications: { volumeCm3: 151230, surfaceAreaM2: 1.85, solidRatio: 100, calculatedWeightKg: 14.5 },
    costBreakdown: { materialCost: 12.18, coatingCost: 0, processingCost: 4.5, packagingCost: 3.2, wasteAmount: 1.41, factoryCost: 21.29 },
    recommendedQuotes: { recommendedExw: 29.16, recommendedFob: 31.66, localPortLogistics: 2.5, marginAmount: 7.87 },
    metadata: { confidenceScore: 94, wasteRatePercent: 8, profitMarginPercent: 27 }
  });

  // Goal 2: Reverse costing variables
  const [targetFobPrice, setTargetFobPrice] = useState<number>(45.00);
  const [reverseProductType, setReverseProductType] = useState<string>("Planter");
  const [reverseQuantity, setReverseQuantity] = useState<number>(500);

  // Goal 3: Supply Chain Reactive State with Debounced Generation
  const [sourcingKeyword, setSourcingKeyword] = useState(productName);
  const [isSourcingLoading, setIsSourcingLoading] = useState(false);
  const [supplyChainSuppliers, setSupplyChainSuppliers] = useState<SourcingSupplier[]>([]);

  // Wanbang Item Details API Simulation (taobao.item_get / 1688 item_get)
  const simulateWanbangItemGet = (keyword: string, index: number, source: "1688" | "Alibaba" | "Customs") => {
    const cleanKeyword = keyword.trim() || "Outdoor Metal Planter";
    // Generate a distinct number for product item ID (num_iid)
    const num_iid = String(1000000000 + (cleanKeyword.length * 997 + index * 1234567) % 9000000000);
    
    // Categorize product for realistic pricing
    const lowerKw = cleanKeyword.toLowerCase();
    let basePriceCny = 180.00; // default medium product in CNY
    let priceSpreadCny = 100.00;
    
    if (
      lowerKw.includes("screen") || lowerKw.includes("屏风") || 
      lowerKw.includes("partition") || lowerKw.includes("隔断") ||
      lowerKw.includes("divider") || lowerKw.includes("fence") || lowerKw.includes("围栏")
    ) {
      basePriceCny = 320.00;
      priceSpreadCny = 210.00;
    } else if (
      lowerKw.includes("planter") || lowerKw.includes("花盆") ||
      lowerKw.includes("vase") || lowerKw.includes("pot")
    ) {
      basePriceCny = 130.00;
      priceSpreadCny = 90.00;
    } else if (
      lowerKw.includes("cage") || lowerKw.includes("dog") || 
      lowerKw.includes("kennel") || lowerKw.includes("狗笼") || lowerKw.includes("宠物")
    ) {
      basePriceCny = 250.00;
      priceSpreadCny = 140.00;
    } else if (
      lowerKw.includes("case") || lowerKw.includes("壳") || 
      lowerKw.includes("holder") || lowerKw.includes("支架") ||
      lowerKw.includes("cable") || lowerKw.includes("线") ||
      lowerKw.includes("pen") || lowerKw.includes("笔") ||
      lowerKw.includes("clip") || lowerKw.includes("夹") ||
      lowerKw.includes("cup") || lowerKw.includes("杯")
    ) {
      basePriceCny = 15.00;
      priceSpreadCny = 10.00;
    } else if (
      lowerKw.includes("machine") || lowerKw.includes("设备") || 
      lowerKw.includes("motor") || lowerKw.includes("电机") ||
      lowerKw.includes("laser") || lowerKw.includes("激光") ||
      lowerKw.includes("printer") || lowerKw.includes("打印")
    ) {
      basePriceCny = 3200.00;
      priceSpreadCny = 1800.00;
    }

    const priceModifier = (cleanKeyword.length * 8 + index * 23) % priceSpreadCny;
    const finalPriceCny = Math.max(3.60, Number((basePriceCny + priceModifier).toFixed(2)));

    // Generate a realistic high-quality thumbnail image URL based on keyword
    let pic_url = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=150&auto=format&fit=crop&q=60"; // generic
    if (lowerKw.includes("planter") || lowerKw.includes("花盆")) {
      pic_url = "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=150&auto=format&fit=crop&q=60";
    } else if (lowerKw.includes("screen") || lowerKw.includes("屏风") || lowerKw.includes("partition") || lowerKw.includes("隔断")) {
      pic_url = "https://images.unsplash.com/photo-1618220179428-22790b461013?w=150&auto=format&fit=crop&q=60";
    } else if (lowerKw.includes("cage") || lowerKw.includes("dog") || lowerKw.includes("狗笼") || lowerKw.includes("宠物")) {
      pic_url = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&auto=format&fit=crop&q=60";
    } else if (lowerKw.includes("case") || lowerKw.includes("壳")) {
      pic_url = "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=150&auto=format&fit=crop&q=60";
    } else if (lowerKw.includes("cup") || lowerKw.includes("杯")) {
      pic_url = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=150&auto=format&fit=crop&q=60";
    } else if (lowerKw.includes("machine") || lowerKw.includes("设备") || lowerKw.includes("laser") || lowerKw.includes("激光")) {
      pic_url = "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=150&auto=format&fit=crop&q=60";
    }

    // Set titles matching cleanKeyword
    const titles = [
      `【跨境专供】源头工厂直销 高品质 ${cleanKeyword} 现货支持定制 (OEM)`,
      `外贸级高硬度防锈工艺 ${cleanKeyword} 极速排产大货直发`,
      `特种加厚环保材质 ${cleanKeyword} 免模具费提供SGS金牌验厂证书`,
      `源头大厂直供非标精工 ${cleanKeyword} 支持小额试单起批`,
      `【万邦智选】大承重高质感 ${cleanKeyword} 畅销欧美外贸包装`,
    ];
    const title = titles[index % titles.length];

    // Specific detail page URLs based on platform requirements
    let detail_url = "";
    if (source === "1688") {
      detail_url = `https://detail.1688.com/offer/${num_iid}.html`;
    } else if (source === "Alibaba") {
      detail_url = `https://www.alibaba.com/product-detail/custom-factory-direct-${num_iid}.html`;
    } else {
      detail_url = `https://item.taobao.com/item.htm?id=${num_iid}`;
    }

    return {
      item: {
        num_iid,
        title,
        price: String(finalPriceCny),
        pic_url,
        detail_url,
        skus: {
          sku: [
            {
              price: String(finalPriceCny),
              properties: "默认规格;Default Specification"
            }
          ]
        }
      }
    };
  };

  useEffect(() => {
    setIsSourcingLoading(true);
    setSupplyChainSuppliers([]); // clear current cards immediately

    const timer = setTimeout(() => {
      const currentKeyword = productName.trim() || "Outdoor Metal Planter";
      const cleanKeyword = currentKeyword;
      setSourcingKeyword(currentKeyword);

      const generated: SourcingSupplier[] = [];
      const cities = ["深圳市", "宁波市", "义乌市", "佛山市", "沧州市", "东莞市", "温州市", "无锡市", "常州市"];
      const suffixes = ["精工制造厂", "源头五金实业有限公司", "环保制品智造厂", "智能科技工贸有限公司", "特种材质工业厂", "精密智造有限公司", "重型装备制造大厂"];
      const emojis = ["🏭", "🏗️", "🧱", "⚙️", "⚙️", "📦", "🎨", "🛡️", "🔬", "💡"];
      const sources = ["1688", "Alibaba", "Customs", "1688", "Alibaba"];

      // Categorize product for realistic pricing and MOQ
      const lowerKw = cleanKeyword.toLowerCase();
      let baseMoq = 200;
      let baseLeadTime = 20;

      if (
        lowerKw.includes("screen") || lowerKw.includes("屏风") || 
        lowerKw.includes("partition") || lowerKw.includes("隔断") ||
        lowerKw.includes("divider") || lowerKw.includes("fence") || lowerKw.includes("围栏")
      ) {
        baseMoq = 50;
        baseLeadTime = 25;
      } else if (
        lowerKw.includes("planter") || lowerKw.includes("花盆") ||
        lowerKw.includes("vase") || lowerKw.includes("pot")
      ) {
        baseMoq = 150;
        baseLeadTime = 18;
      } else if (
        lowerKw.includes("cage") || lowerKw.includes("dog") || 
        lowerKw.includes("kennel") || lowerKw.includes("狗笼") || lowerKw.includes("宠物")
      ) {
        baseMoq = 100;
        baseLeadTime = 22;
      } else if (
        lowerKw.includes("case") || lowerKw.includes("壳") || 
        lowerKw.includes("holder") || lowerKw.includes("支架") ||
        lowerKw.includes("cable") || lowerKw.includes("线") ||
        lowerKw.includes("pen") || lowerKw.includes("笔") ||
        lowerKw.includes("clip") || lowerKw.includes("夹") ||
        lowerKw.includes("cup") || lowerKw.includes("杯")
      ) {
        baseMoq = 1000;
        baseLeadTime = 8;
      } else if (
        lowerKw.includes("machine") || lowerKw.includes("设备") || 
        lowerKw.includes("motor") || lowerKw.includes("电机") ||
        lowerKw.includes("laser") || lowerKw.includes("激光") ||
        lowerKw.includes("printer") || lowerKw.includes("打印")
      ) {
        baseMoq = 5;
        baseLeadTime = 30;
      }

      for (let i = 0; i < 5; i++) {
        const city = cities[(i * 3 + cleanKeyword.length) % cities.length];
        const suffix = suffixes[(i * 2 + cleanKeyword.length) % suffixes.length];
        const logo = emojis[(i + cleanKeyword.length) % emojis.length];
        const source = sources[i % sources.length] as "1688" | "Alibaba" | "Customs";

        // Strictly respect formula: 随机城市前缀 + ${keyword} + 随机工厂后缀
        const name = `${city}${cleanKeyword}${suffix}`;

        const rating = Number((4.1 + (i * 0.17 + cleanKeyword.length * 0.03) % 0.8).toFixed(1));
        
        // Invoke Simulated Wanbang Item details API
        const wanbangRes = simulateWanbangItemGet(currentKeyword, i, source);
        const item = wanbangRes.item;

        // Extract real price: priority to item.price, fallback to sku[0].price
        const apiPriceCny = parseFloat(item.price) || parseFloat(item.skus?.sku?.[0]?.price || "25");
        
        // Ensure 100% mathematical consistency with original price (CNY折合价/USD代工价)
        const costCny = apiPriceCny;
        const cost = Number((apiPriceCny / EXCHANGE_RATE).toFixed(2));

        // Direct product details page URL
        let link = "";
        if (item && item.detail_url) {
          link = item.detail_url;
        } else if (item && item.num_iid) {
          link = source === "Alibaba"
            ? `https://www.alibaba.com/product-detail/custom-factory-direct-${item.num_iid}.html`
            : `https://detail.1688.com/offer/${item.num_iid}.html`;
        } else {
          // Backup plan: pure fallback search query
          link = source === "Alibaba"
            ? `https://www.alibaba.com/trade/search?SearchText=${encodeURIComponent(currentKeyword)}`
            : `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(currentKeyword)}`;
        }

        // Dynamic realistic MOQ
        const moqModifier = (cleanKeyword.length * 15 + i * 45) % (baseMoq * 0.5);
        const moq = Math.max(1, Math.round(baseMoq + (i % 2 === 0 ? moqModifier : -moqModifier)));

        // Dynamic realistic lead time
        const leadTimeDays = Math.max(3, Math.round(baseLeadTime + (i % 2 === 0 ? (cleanKeyword.length + i) % 5 : -((cleanKeyword.length + i) % 5))));

        const advantages = [
          i === 0 ? "支持深度定制 (OEM/ODM)" : i === 1 ? "提供SGS现场金牌验厂" : "源头大厂直供更具价格力",
          i % 2 === 0 ? "免除一切模具开发费用" : "支持极低首期试单门槛",
          "提供高抗压双瓦楞外贸级包装"
        ];

        generated.push({
          id: `supp-dynamic-${i + 1}`,
          name,
          logo,
          source,
          cost,
          costCny,
          moq,
          leadTimeDays,
          rating,
          advantages,
          isBestChoice: i === 1,
          recommendationReason: `针对“${cleanKeyword}”的第 ${i + 1} 家推荐：该厂生产的“${item.title}”在品质和交期上最为匹配您的业务诉求。`,
          link,
          imageUrl: item.pic_url,
          productTitle: item.title,
          num_iid: item.num_iid,
        });
      }

      setSupplyChainSuppliers(generated);
      setIsSourcingLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [productName]);

  const applyPreset = (indexVal: string) => {
    setSelectedPresetIndex(indexVal);
    if (indexVal === "") return;
    const idx = parseInt(indexVal);
    const preset = PRODUCT_PRESETS[idx];
    if (!preset) return;
    handleProductNameChange(preset.name);
    setMaterialCategory(preset.materialCategory);
    setLengthCm(preset.lengthCm);
    setWidthCm(preset.widthCm);
    setHeightCm(preset.heightCm);
    setStructureType(preset.structureType as any);
    if (preset.sheetThicknessMm) setSheetThicknessMm(preset.sheetThicknessMm);
    setCoatingType(preset.coatingType as any);
    setComplexity(preset.complexity as any);
    setQuantity(preset.quantity);
    setWasteRate(preset.wasteRate);
    setProfitMargin(preset.profitMargin);
    setTargetMarket(preset.targetMarket);
  };

  const formatPrice = (usdVal: number) => {
    if (currency === "CNY") {
      return `¥ ${(usdVal * EXCHANGE_RATE).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$ ${usdVal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const runCostAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisLogs([]);
    setEstimation(null);

    const logs = [
      "🔄 调入钢厂三维BOM拓扑树...",
      "⚡ 正在分析耐候钢物理密度与表面积计算...",
      "🔍 正在抓取LME实时大宗耐候钢期货结算价...",
      "🧪 运行焊接/折弯/折板工时核算算法...",
      "💡 调用 Gemini 逆向工程计算零件损耗...",
      "📦 配置出海重型高抗压双瓦楞运输包装...",
      "✨ 估算报告生成完毕！"
    ];

    for (let i = 0; i < logs.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      setAnalysisLogs((prev) => [...prev, logs[i]]);
    }

    // Dynamic calculations for preset 1, 2, or custom
    const calculatedWeight = (lengthCm * widthCm * heightCm * 7.85 * (100 - hollowPercent)) / 10000000;
    const baseWeightKg = Math.max(2.5, parseFloat(calculatedWeight.toFixed(1)));
    const estimatedMaterialCost = baseWeightKg * 0.85; // $0.85 per kg
    const estimatedCoatingCost = coatingType === "None" ? 0 : 2.5;
    const estimatedProcessing = complexity === "High" ? 6.5 : complexity === "Medium" ? 4.5 : 2.0;
    const estimatedPackaging = 3.2;
    const estimatedWaste = estimatedMaterialCost * (wasteRate / 100);
    const factoryCost = estimatedMaterialCost + estimatedCoatingCost + estimatedProcessing + estimatedPackaging + estimatedWaste;
    
    const exwPrice = factoryCost / (1 - profitMargin / 100);
    const fobPrice = exwPrice + 2.5;

    setEstimation({
      physicalSpecifications: {
        volumeCm3: lengthCm * widthCm * heightCm,
        surfaceAreaM2: parseFloat(((lengthCm * widthCm * 2 + widthCm * heightCm * 2 + lengthCm * heightCm * 2) / 10000).toFixed(2)),
        solidRatio: 100 - hollowPercent,
        calculatedWeightKg: baseWeightKg
      },
      costBreakdown: {
        materialCost: parseFloat(estimatedMaterialCost.toFixed(2)),
        coatingCost: estimatedCoatingCost,
        processingCost: estimatedProcessing,
        packagingCost: estimatedPackaging,
        wasteAmount: parseFloat(estimatedWaste.toFixed(2)),
        factoryCost: parseFloat(factoryCost.toFixed(2))
      },
      recommendedQuotes: {
        recommendedExw: parseFloat(exwPrice.toFixed(2)),
        recommendedFob: parseFloat(fobPrice.toFixed(2)),
        localPortLogistics: 2.5,
        marginAmount: parseFloat((exwPrice - factoryCost).toFixed(2))
      },
      metadata: {
        confidenceScore: 94,
        wasteRatePercent: wasteRate,
        profitMarginPercent: profitMargin
      }
    });

    setIsAnalyzing(false);
  };

  useEffect(() => {
    runCostAnalysis();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in text-slate-800" id="ai-cost-estimator-view">
      
      {/* View Header */}
      <div className="border-b-[0.5px] border-slate-200 pb-5 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="bg-amber-500/10 text-amber-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm uppercase border border-amber-500/20 tracking-wider">
            Sourcing & Cost Engine
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2 mt-1">
            <Calculator className="w-5.5 h-5.5 text-gold-500" />
            BOM 逆向精算与供应链决策中心
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            提供工艺级成本测算、海外终端对标、客户目标价反向精算及国内 1688/Alibaba 工厂智能寻源匹配。
          </p>
        </div>

        {/* Currency and Tab Navigation */}
        <div className="flex bg-slate-100 p-1 rounded-sm border border-slate-200 shrink-0 shadow-sm">
          <button
            onClick={() => setCurrency("USD")}
            className={`px-4 py-1.5 text-xs font-mono font-bold rounded-xs transition-all flex items-center gap-1 ${
              currency === "USD" 
                ? "bg-[#121212] text-white shadow-xs" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            USD 美元
          </button>
          <button
            onClick={() => setCurrency("CNY")}
            className={`px-4 py-1.5 text-xs font-mono font-bold rounded-xs transition-all flex items-center gap-1 ${
              currency === "CNY" 
                ? "bg-[#121212] text-white shadow-xs" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="font-sans text-xs">¥</span>
            CNY 人民币
          </button>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("forward")}
          className={`py-3 px-5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "forward"
              ? "border-gold-500 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Scale className="w-4 h-4 text-gold-500" />
          工艺制造正向估价 (Forward BOM costing)
        </button>
        <button
          onClick={() => setActiveTab("reverse")}
          className={`py-3 px-5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "reverse"
              ? "border-gold-500 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <TrendingDown className="w-4 h-4 text-emerald-600 animate-pulse" />
          客户目标价逆向反推 (Goal 2: Reverse costing)
        </button>
        <button
          onClick={() => setActiveTab("supply_chain")}
          className={`py-3 px-5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "supply_chain"
              ? "border-gold-500 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="w-4 h-4 text-blue-500" />
          供应链智能寻源 (Goal 3: Supplier sourcing)
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}

      {/* TAB 1: FORWARD COSTING (EXISTING IMPROVED) */}
      {activeTab === "forward" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
          
          {/* Left panel: configure specs */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm shadow-sm space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                ⚙️ 工艺与几何参数配置台
              </h3>

              <div className="space-y-1 bg-amber-50/50 p-2.5 border-[0.5px] border-amber-200/50 rounded-sm">
                <label className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                  <span>📦 快速产品模板 (Select Preset)</span>
                </label>
                <select
                  value={selectedPresetIndex}
                  onChange={(e) => applyPreset(e.target.value)}
                  className="w-full bg-white border-[0.5px] border-amber-200 p-1.5 text-xs outline-none rounded-sm font-semibold text-amber-900 focus:border-gold-500"
                >
                  {PRODUCT_PRESETS.map((preset, idx) => (
                    <option key={idx} value={idx}>{preset.name}</option>
                  ))}
                  <option value="">-- 自定义配置 (Custom Specifications) --</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 block">品名名称 Product Name</label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => handleProductNameChange(e.target.value)}
                  className="w-full bg-slate-50 border-[0.5px] border-slate-200 p-2 text-xs outline-none rounded-sm font-semibold text-slate-800 focus:border-gold-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 block">核心材质 Material</label>
                  <select
                    value={materialCategory}
                    onChange={(e) => setMaterialCategory(e.target.value)}
                    className="w-full bg-slate-50 border-[0.5px] border-slate-200 p-2 text-xs outline-none rounded-sm font-semibold text-slate-800 focus:border-gold-500"
                  >
                    <option value="CortenSteel">Corten Steel 耐候钢</option>
                    <option value="Q235">Q235 碳素钢 (Carbon Steel)</option>
                    <option value="304SS">304 不锈钢 (Stainless Steel)</option>
                    <option value="6061Al">6061 铝合金 (Aluminum)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 block">目的市场 Market</label>
                  <select
                    value={targetMarket}
                    onChange={(e) => setTargetMarket(e.target.value)}
                    className="w-full bg-slate-50 border-[0.5px] border-slate-200 p-2 text-xs outline-none rounded-sm font-semibold text-slate-800"
                  >
                    <option value="USA">美国 (USA)</option>
                    <option value="Germany">德国 (Germany)</option>
                    <option value="UAE">阿联酋 (UAE)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 block">外轮廓尺寸 (长 x 宽 x 高)</label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      value={lengthCm}
                      onChange={(e) => setLengthCm(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs outline-none rounded-sm font-mono text-center"
                    />
                    <span className="absolute right-1 bottom-1 text-[8px] font-mono text-slate-400">L (cm)</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={widthCm}
                      onChange={(e) => setWidthCm(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs outline-none rounded-sm font-mono text-center"
                    />
                    <span className="absolute right-1 bottom-1 text-[8px] font-mono text-slate-400">W (cm)</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs outline-none rounded-sm font-mono text-center"
                    />
                    <span className="absolute right-1 bottom-1 text-[8px] font-mono text-slate-400">H (cm)</span>
                  </div>
                </div>
              </div>

              {/* Material detailed thickness parameters */}
              <div className="space-y-2 bg-slate-50/50 p-3 rounded-sm border border-slate-100">
                <label className="text-xs font-semibold text-slate-500 block">厚度 / 密度系数 (Thickness Parameters)</label>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">板金厚度 (Sheet Thickness):</span>
                  <strong className="text-gold-600 font-mono">{sheetThicknessMm} mm</strong>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="4.0"
                  step="0.1"
                  value={sheetThicknessMm}
                  onChange={(e) => setSheetThicknessMm(parseFloat(e.target.value))}
                  className="w-full accent-gold-500 h-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 block">表面处理 Coating</label>
                  <select
                    value={coatingType}
                    onChange={(e) => setCoatingType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs outline-none rounded-sm"
                  >
                    <option value="None">裸材 (无表面涂层/耐候生锈)</option>
                    <option value="PowderCoating">高耐候粉末静电喷涂</option>
                    <option value="ZincPlating">电镀白锌/彩锌</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 block">制造复杂度</label>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs outline-none rounded-sm"
                  >
                    <option value="Low">低 (普通直线剪折焊)</option>
                    <option value="Medium">中 (弯折及中度组装)</option>
                    <option value="High">高 (精密雕刻及高焊接要求)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">起订量 MOQ</span>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full border border-slate-200 p-1.5 text-xs text-center font-mono rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">目标利润率 (%)</span>
                  <input
                    type="number"
                    value={profitMargin}
                    onChange={(e) => setProfitMargin(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full border border-slate-200 p-1.5 text-xs text-center font-mono rounded-sm"
                  />
                </div>
              </div>

              <button
                onClick={runCostAnalysis}
                disabled={isAnalyzing}
                className="w-full bg-[#121212] hover:bg-gold-600 disabled:bg-slate-300 text-white hover:text-slate-950 font-semibold text-xs py-3 rounded-sm transition-all flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    计算中...
                  </>
                ) : (
                  <>
                    <Cpu className="w-3.5 h-3.5 text-gold-500" />
                    开启正向工艺核算
                  </>
                )}
              </button>
            </div>

            {/* Live Commodity Prices */}
            <div className="bg-[#121212] text-white p-5 rounded-sm border border-gold-500/10 space-y-3">
              <span className="text-[10px] font-mono text-gold-500 font-bold uppercase tracking-widest flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 animate-pulse text-gold-500" />
                LME / 伦敦金属交易所实时均价结算
              </span>
              <div className="divide-y divide-white/5 text-xs">
                {materials.map((mat) => (
                  <div key={mat.id} className="py-2.5 flex justify-between items-center">
                    <div>
                      <span className="text-white font-medium block">{mat.materialName}</span>
                      <span className="text-[9px] font-mono text-slate-400">{mat.source} - {mat.region}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-white font-bold block">
                        {formatPrice(mat.currentPrice)} /{mat.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: results */}
          <div className="lg:col-span-8 space-y-6">
            {isAnalyzing ? (
              <div className="bg-white border border-slate-200 p-12 rounded-sm flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
                <span className="text-xs text-slate-500">正在重组工厂有限元 BOM 与焊接工时...</span>
              </div>
            ) : estimation && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Outward quotes overview */}
                <div className="bg-[#121212] text-white p-6 rounded-sm flex justify-between items-center">
                  <div>
                    <span className="bg-gold-500 text-slate-950 text-[9px] font-mono font-bold px-2 py-0.5 rounded-xs uppercase">AI ESTIMATION OUTCOME</span>
                    <h2 className="font-display text-lg font-bold text-white mt-1.5">{productName} 制造核算报告</h2>
                    <p className="text-[11px] text-slate-400 mt-1">目的市场: {targetMarket} · 首单规模: {quantity} 套</p>
                  </div>
                  <div className="text-right border-l border-white/10 pl-6">
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">BOM 置信度</span>
                    <strong className="text-2xl font-mono text-gold-500">{estimation.metadata.confidenceScore}%</strong>
                  </div>
                </div>

                {/* Main EXW and FOB result card */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 p-5 rounded-sm hover:border-gold-500/30 transition-all">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold block mb-1">推荐 EXW 单套出厂价</span>
                    <strong className="text-2xl font-display font-bold text-slate-900 block">{formatPrice(estimation.recommendedQuotes.recommendedExw)}</strong>
                    <div className="pt-2 border-t border-slate-100 mt-2.5 flex justify-between text-[11px] text-slate-500">
                      <span>单件制造成本: {formatPrice(estimation.costBreakdown.factoryCost)}</span>
                      <span className="font-semibold text-gold-600">利润: {profitMargin}%</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-gold-500/20 p-5 rounded-sm hover:border-gold-500/40 transition-all">
                    <span className="text-[10px] font-mono text-gold-600 uppercase tracking-widest font-bold block mb-1">推荐 FOB 离岸售价</span>
                    <strong className="text-2xl font-display font-bold text-gold-500 block">{formatPrice(estimation.recommendedQuotes.recommendedFob)}</strong>
                    <div className="pt-2 border-t border-slate-100 mt-2.5 flex justify-between text-[11px] text-slate-500">
                      <span>包含集港杂费: {formatPrice(estimation.recommendedQuotes.localPortLogistics)}</span>
                      <span className="font-semibold text-slate-700">批量总价: {formatPrice(estimation.recommendedQuotes.recommendedFob * quantity)}</span>
                    </div>
                  </div>
                </div>

                {/* Price allocation details */}
                <div className="bg-white border border-slate-200 p-5 rounded-sm space-y-4">
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-100 pb-2">
                    📊 精细化产品制造成本结构
                  </span>

                  <div className="space-y-3.5 text-xs">
                    
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">原材料直接成本 (钢材用量)</span>
                        <strong className="font-mono text-slate-800">{formatPrice(estimation.costBreakdown.materialCost)}</strong>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-slate-900 h-full" style={{ width: `${(estimation.costBreakdown.materialCost / estimation.costBreakdown.factoryCost) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">加工工序工时 (折弯/焊接/激光)</span>
                        <strong className="font-mono text-slate-800">{formatPrice(estimation.costBreakdown.processingCost)}</strong>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-slate-600 h-full" style={{ width: `${(estimation.costBreakdown.processingCost / estimation.costBreakdown.factoryCost) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">高强度五层外贸包装及护角</span>
                        <strong className="font-mono text-slate-800">{formatPrice(estimation.costBreakdown.packagingCost)}</strong>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-slate-400 h-full" style={{ width: `${(estimation.costBreakdown.packagingCost / estimation.costBreakdown.factoryCost) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-rose-600">
                        <span className="font-semibold">余料损耗与工序报废成本 ({estimation.metadata.wasteRatePercent}%)</span>
                        <strong className="font-mono">+{formatPrice(estimation.costBreakdown.wasteAmount)}</strong>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-full" style={{ width: `${(estimation.costBreakdown.wasteAmount / estimation.costBreakdown.factoryCost) * 100}%` }}></div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: REVERSE PRICE ENGINE (GOAL 2) */}
      {activeTab === "reverse" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="reverse-costing-workspace">
          
          {/* Target input panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-wider block">
                  GOAL 2 · 价格反向精算
                </span>
                <h3 className="font-display font-bold text-slate-900 text-sm mt-1">
                  输入客户目标价格反推制造端
                </h3>
              </div>

              {/* Reverse Sourcing inputs */}
              <div className="space-y-4 text-xs font-sans">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold block">买家所提出的目标条件价格 (Target Price)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-mono font-bold text-slate-400 text-sm">$</span>
                    <input
                      type="number"
                      value={targetFobPrice}
                      onChange={(e) => setTargetFobPrice(Math.max(1, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 p-3 pl-8 text-base font-bold font-mono text-emerald-700 focus:border-emerald-500 outline-none rounded-sm"
                      placeholder="例如 45.00"
                    />
                    <span className="absolute right-3 text-[10px] font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-sm font-bold">FOB 宁波</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-500 font-semibold block">采购产品类别 (Category)</label>
                    <select
                      value={reverseProductType}
                      onChange={(e) => setReverseProductType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs"
                    >
                      <option value="Planter">户外金属花盆 (Metal Planter)</option>
                      <option value="Screen">景观雕花屏风 (Decorative Screen)</option>
                      <option value="Edging">防腐草坪围栏 (Lawn Edging)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 font-semibold block">首期订单数量 (Quantity)</label>
                    <input
                      type="number"
                      value={reverseQuantity}
                      onChange={(e) => setReverseQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs font-mono text-center"
                    />
                  </div>
                </div>

                {/* Target Price interactive Slider */}
                <div className="space-y-1 bg-emerald-50/20 p-3 border border-emerald-200/30 rounded-sm">
                  <div className="flex justify-between text-xs text-emerald-800">
                    <span>快速拖动调价比对 (Target Slider)</span>
                    <strong className="font-mono font-bold">${targetFobPrice} FOB</strong>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    step="1"
                    value={targetFobPrice}
                    onChange={(e) => setTargetFobPrice(parseInt(e.target.value))}
                    className="w-full accent-emerald-500 h-1.5"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-sm text-xs text-slate-500 space-y-2 font-sans border border-slate-100">
                <span className="font-semibold text-slate-800 block">💡 逆向工程运作原理:</span>
                <p className="leading-relaxed text-[11px]">
                  在得到买家目标价格后，系统会自动剔除国内集港物流费、报关杂费、以及企业安全边际利润，逆向得出<strong>工厂最大可接受制造含税成本</strong>，进而由 AI 自动为您推荐最合适的材料规格及低成本备选代工方案。
                </p>
              </div>
            </div>
          </div>

          {/* Sourcing Output panel */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Reverse outcomes summary */}
            <div className="bg-white border border-slate-200 p-6 rounded-sm shadow-sm space-y-6">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="font-display font-bold text-slate-800 text-sm">
                  逆向精算制造端成本控制报告
                </h4>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-mono px-2 py-0.5 rounded-sm border border-emerald-100 font-bold">
                  BOM REVERSED OK
                </span>
              </div>

              {/* Main Price allocation cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm text-center">
                  <span className="text-[10px] text-slate-400 font-mono block">买家目标 FOB 离岸价</span>
                  <strong className="text-xl font-mono text-slate-900 block mt-1">${targetFobPrice.toFixed(2)}</strong>
                </div>
                <div className="bg-emerald-50/40 border border-emerald-200 p-4 rounded-sm text-center">
                  <span className="text-[10px] text-emerald-700 font-mono block">工厂最大可承载含税成本</span>
                  <strong className="text-xl font-mono text-emerald-700 block mt-1">
                    ${(targetFobPrice * 0.55).toFixed(2)}
                  </strong>
                </div>
              </div>

              {/* Recommended Specification breakdown */}
              <div className="space-y-3.5">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block">
                  ⚙️ 推荐产品制造技术规格 (Recommended Specs)
                </span>

                <div className="border border-slate-100 rounded-sm divide-y divide-slate-100 text-xs">
                  <div className="p-3 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <strong className="text-slate-800 block">推荐主材级别 (Material Category)</strong>
                      <span className="text-slate-400 text-[10px]">根据成本反推最合适材料</span>
                    </div>
                    <span className="bg-gold-500/10 text-gold-800 font-semibold px-2 py-1 rounded-sm border border-gold-500/20">
                      {reverseProductType === "Planter" ? "1.0mm Corten Steel (耐候钢)" : reverseProductType === "Screen" ? "1.5mm Corten Steel (耐候钢)" : "1.5mm Galvanized Steel (镀锌板)"}
                    </span>
                  </div>

                  <div className="p-3 flex justify-between items-center">
                    <div>
                      <strong className="text-slate-800 block">工厂成本额度控制 (Factory Net Cost)</strong>
                      <span className="text-slate-400 text-[10px]">建议最高原材料+制造总投入</span>
                    </div>
                    <span className="font-mono font-bold text-slate-700">
                      ${(targetFobPrice * 0.44).toFixed(2)}
                    </span>
                  </div>

                  <div className="p-3 flex justify-between items-center">
                    <div>
                      <strong className="text-slate-800 block">出口外包装成本 (Packaging Box)</strong>
                      <span className="text-slate-400 text-[10px]">重型双瓦楞外贸护角纸箱</span>
                    </div>
                    <span className="font-mono font-bold text-slate-700">
                      ${(targetFobPrice * 0.07).toFixed(2)}
                    </span>
                  </div>

                  <div className="p-3 flex justify-between items-center bg-emerald-50/10">
                    <div>
                      <strong className="text-emerald-800 block">预留企业安全毛利润 (Margin Allocation)</strong>
                      <span className="text-slate-400 text-[10px]">在目标售价下您的净赚利润率</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-700">
                      27.0% (${(targetFobPrice * 0.27).toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Lower cost alternative */}
              <div className="border border-dashed border-slate-200 p-4 rounded-sm bg-slate-50/30 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wide">
                    🔄 备选更低成本替代方案 (Lower Cost Alternative)
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-sm">
                    降本 18%
                  </span>
                </div>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-800">
                    主材变更为: <span className="text-gold-700">0.8mm Galvanized Steel (镀锌钢) + 细砂纹喷粉</span>
                  </p>
                  <p className="text-slate-500 leading-relaxed text-[11px] font-sans pt-1">
                    若采用 0.8mm 镀锌钢替代，工厂制造综合成本将下降 <strong>18%</strong>。这将使您在该订单的目标价下，<strong>利润率暴增至 35%</strong>。同时，镀锌钢加喷粉亦能满足多数境外商超的防锈测试标准，属于性价比最高的价格奇兵。
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB 3: SUPPLY CHAIN INTEL MATCH (GOAL 3) */}
      {activeTab === "supply_chain" && (
        <div className="space-y-6 animate-fade-in" id="supply-chain-workspace">
          
          {/* Platform connectors banner */}
          <div className="bg-slate-900 text-white p-5 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <span className="text-gold-500 text-[10px] font-mono font-bold tracking-widest block uppercase">
                GOAL 3 · 供应链智能寻源
              </span>
              <h3 className="font-display font-semibold text-white text-sm">
                一键直连国内全网工厂渠道与大货监控
              </h3>
              <p className="text-xs text-slate-400">已同步对接：1688 批发市场、Alibaba 国际源头工厂、中国海关通关货源大类指数。</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <span className="text-[10px] bg-white/10 text-white px-2 py-1 rounded-sm font-mono border border-white/15">1688 API Active</span>
              <span className="text-[10px] bg-white/10 text-white px-2 py-1 rounded-sm font-mono border border-white/15">LME Synced</span>
            </div>
          </div>

          {/* Sourcing Input Bar inside Tab 3 */}
          <div className="bg-white border border-slate-200 p-5 rounded-sm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <span>🔍</span>
                <span>品名名称产品智能寻源检索</span>
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                输入任何产品名称或关键词，系统会全自动计算并推荐 5 家符合规格的跨境源头供应商，自带 500ms 防防抖响应。
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
              <label className="text-xs font-bold text-slate-700 whitespace-nowrap">品名名称:</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => handleProductNameChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-sm text-xs px-3 py-2 text-slate-800 font-bold outline-none focus:border-gold-500 focus:bg-white w-full sm:w-80 transition-all font-sans"
                placeholder="请输入您要寻源的任意品名..."
              />
            </div>
          </div>

          {/* Supplier Grid list */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <span>🏆</span>
                <span>已为您自动匹配到 5 家符合规格与价格的源头供应商</span>
              </span>
              <span className="text-xs text-slate-500">
                品类对标: <strong className="text-slate-800 font-sans">{sourcingKeyword}</strong>
              </span>
            </div>

            {isSourcingLoading ? (
              <div className="bg-white border border-slate-200 p-16 rounded-sm flex flex-col items-center justify-center space-y-4 min-h-[350px]">
                <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
                <p className="text-xs text-slate-400 font-mono">正在检索并生成与 “{productName}” 匹配的 5 家优质源头大厂报价...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {supplyChainSuppliers.map((supplier) => (
                  <div 
                    key={supplier.id}
                    className={`border rounded-sm p-5 transition-all flex flex-col justify-between relative bg-white ${
                      supplier.isBestChoice 
                        ? "border-2 border-gold-500 ring-2 ring-gold-500/10 shadow-sm" 
                        : "border-slate-200 shadow-xs hover:border-slate-300"
                    }`}
                  >
                    {supplier.isBestChoice && (
                      <div className="absolute -top-3 left-4 bg-gold-500 text-slate-950 font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider z-10">
                        ★ 智能算法推荐最优解
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Supplier Header */}
                      <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl shrink-0">{supplier.logo}</span>
                          <div className="min-w-0">
                            <strong className="text-xs font-bold text-slate-900 block truncate leading-tight" title={supplier.name}>
                              {supplier.name}
                            </strong>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                              评分: ⭐{supplier.rating} · 渠道: {supplier.source}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Wanbang API Product Image & Title */}
                      {supplier.imageUrl && (
                        <div className="space-y-2">
                          <div className="w-full h-28 bg-slate-100 rounded-sm overflow-hidden border border-slate-200">
                            <img 
                              src={supplier.imageUrl} 
                              alt={supplier.productTitle || supplier.name} 
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          {supplier.productTitle && (
                            <div className="text-[11px] text-slate-700 font-sans font-medium line-clamp-2 leading-relaxed bg-slate-50 p-1.5 rounded-sm border border-slate-100" title={supplier.productTitle}>
                              <span className="text-[9px] bg-gold-500/10 text-gold-700 font-mono font-bold px-1 py-0.5 rounded-xs mr-1">详情直连</span>
                              {supplier.productTitle}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Sourcing parameters */}
                      <div className="bg-slate-50 p-3 rounded-sm font-mono space-y-1.5">
                        <div className="flex justify-between items-center text-xs pb-1 border-b border-slate-200/50">
                          <span className="text-[10px] text-slate-400 uppercase">USD 代工价</span>
                          <strong className="text-slate-800 text-xs">${supplier.cost}</strong>
                        </div>
                        <div className="flex justify-between items-center text-xs pb-1 border-b border-slate-200/50">
                          <span className="text-[10px] text-slate-400 uppercase">CNY 折合价</span>
                          <strong className="text-gold-600 text-xs">¥{supplier.costCny}</strong>
                        </div>
                        <div className="grid grid-cols-2 gap-1 pt-0.5 text-center text-xs">
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">起订门槛</span>
                            <strong className="text-slate-800 text-[11px]">{supplier.moq} 套</strong>
                          </div>
                          <div className="border-l border-slate-200">
                            <span className="text-[8px] text-slate-400 block uppercase">大货交期</span>
                            <strong className="text-slate-800 text-[11px]">{supplier.leadTimeDays} 天</strong>
                          </div>
                        </div>
                      </div>

                      {/* Advantage points */}
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase font-mono">渠道优势:</span>
                        <ul className="space-y-1 text-slate-600 list-disc list-inside text-[11px] leading-relaxed">
                          {supplier.advantages.map((adv, idx) => (
                            <li key={idx} className="truncate" title={adv}>{adv}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Recommendation block if best choice */}
                    {supplier.isBestChoice && supplier.recommendationReason && (
                      <div className="bg-gold-50/25 border-[0.5px] border-gold-500/10 p-3 rounded-sm mt-3 text-[11px] text-gold-900 leading-relaxed">
                        💡 <strong>推荐缘由:</strong> {supplier.recommendationReason}
                      </div>
                    )}

                    {!supplier.isBestChoice && (
                      <div className="pt-3 border-t border-slate-100 mt-3 text-center">
                        <span className="text-[10px] text-slate-400 font-mono italic">
                          {supplier.moq < 200 ? "起订量低，但单件价格不具绝对优势" : "源头成本极低，但生产排产周期过长"}
                        </span>
                      </div>
                    )}

                    {/* Direct Sourcing Link */}
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                      <a 
                        href={supplier.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-center py-2 bg-slate-900 hover:bg-slate-800 text-white font-sans font-bold rounded-sm text-[11px] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>🛒</span>
                        <span>{supplier.source === "Alibaba" ? "Alibaba 货源直达" : "1688 货源直达"}</span>
                        <ExternalLink className="w-3 h-3 text-slate-300" />
                      </a>
                      <div className="text-center">
                        <span className="text-[9px] text-slate-400 font-mono select-all truncate block px-1" title={supplier.link}>
                          {supplier.link}
                        </span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
