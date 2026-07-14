 

export interface DimensionInput {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  hollowPercent?: number;   
  structureType?: "mesh" | "tubular" | "sheet" | "solid" | string;
  meshWireDiameterMm?: number;
  meshSpacingCm?: number;
  tubeDiameterMm?: number;
  tubeWallThicknessMm?: number;
  sheetThicknessMm?: number;
  solidRatio?: number;      
}

export interface EstimationParams {
  productName: string;
  materialCategory: "Q235" | "304SS" | "6061Al" | "Copper" | "Paperboard" | string;
  dimensions: DimensionInput;
  quantity: number;
  targetMarket: string;
  coatingType: "PowderCoating" | "Anodizing" | "ZincPlating" | "None";
  complexity: "Low" | "Medium" | "High";
  wasteRate?: number; 
  profitMargin?: number; 
}

export interface MaterialDensityMap {
  [key: string]: number; 
}

export const MATERIAL_DENSITIES: MaterialDensityMap = {
  "Q235": 7.85,          
  "304SS": 7.93,         
  "6061Al": 2.70,        
  "Copper": 8.96,        
  "Paperboard": 0.85,    
  "Polycarbonate": 1.20, 
  "WhiteOak": 0.75,      
  "Velvet": 0.25,        
  "PLA": 1.24,           
  "MDF": 0.80,           
  "Default": 7.85
};


export const MATERIAL_BASE_PRICES = {
  "Q235": 0.68,          
  "304SS": 2.25,         
  "6061Al": 2.55,        
  "Copper": 8.80,        
  "Paperboard": 0.40,    
  "Polycarbonate": 2.10, 
  "OxfordFabric": 1.80,  
  "WhiteOak": 1.80,      
  "Velvet": 2.60,        
  "PLA": 1.90,           
  "MDF": 0.75,           
  "Default": 0.75
};


export const COATING_UNIT_RATES = {
  "PowderCoating": 1.50,  
  "Anodizing": 4.50,      
  "ZincPlating": 1.20,    
  "None": 0.0
};

export interface EstimationResult {
  physicalSpecifications: {
    volumeCm3: number;
    surfaceAreaM2: number;
    solidRatio: number;
    calculatedWeightKg: number;
    structureType: string;
    specSummary: string;
  };
  costBreakdown: {
    materialCost: number;
    coatingCost: number;
    processingCost: number;
    packagingCost: number;
    wasteAmount: number;
    factoryCost: number;
  };
  recommendedQuotes: {
    recommendedExw: number;
    recommendedFob: number;
    localPortLogistics: number;
    marginAmount: number;
  };
  metadata: {
    confidenceScore: number;
    wasteRatePercent: number;
    profitMarginPercent: number;
    quantityDiscountFactor: number;
  };
}

 
export function estimateProductCost(params: EstimationParams): EstimationResult {
  const {
    productName,
    materialCategory,
    coatingType,
    complexity,
    quantity,
    wasteRate = 0.08, 
    profitMargin = 0.15 
  } = params;

  const {
    lengthCm,
    widthCm,
    heightCm,
    hollowPercent = 85,
    structureType = "mesh",
    meshWireDiameterMm = 3.5,
    meshSpacingCm = 4.0,
    tubeDiameterMm = 25.0,
    tubeWallThicknessMm = 1.2,
    sheetThicknessMm = 1.2,
    solidRatio: solidRatioInput = 100
  } = params.dimensions;

  
  const volumeCm3 = lengthCm * widthCm * heightCm;
  const surfaceAreaCm2 = 2 * (lengthCm * widthCm + widthCm * heightCm + lengthCm * heightCm);
  const surfaceAreaM2 = surfaceAreaCm2 / 10000;

  const nameLower = productName.toLowerCase();
  const materialDensity = MATERIAL_DENSITIES[materialCategory] || MATERIAL_DENSITIES["Default"];

  
  let calculatedWeightKg = 0;
  let computedSolidRatio = 1.0;
  let specSummary = "";

  
  const isRolledProduct = nameLower.includes("卷") || nameLower.includes("roll") || lengthCm >= 1000;

  
  const hasWheels = nameLower.includes("轮") || nameLower.includes("wheel") || nameLower.includes("caster");
  const hasHammock = nameLower.includes("吊床") || nameLower.includes("hammock");
  const hasOxfordFabric = nameLower.includes("牛津布") || nameLower.includes("fabric") || nameLower.includes("布围");
  const hasPolycarbonate = nameLower.includes("聚碳酸酯") || nameLower.includes("pc板") || nameLower.includes("薄板") || nameLower.includes("polycarbonate");
  const hasAluminumRoofFrame = nameLower.includes("铝管") || nameLower.includes("aluminum tube") || nameLower.includes("铝合金管");

  if (isRolledProduct) {
    
    
    
    const thicknessCm = nameLower.includes("0.5mm") ? 0.05 : 0.03;
    const computedVolume = lengthCm * widthCm * thicknessCm;
    calculatedWeightKg = (computedVolume * materialDensity) / 1000;
    computedSolidRatio = thicknessCm / Math.max(1, heightCm);
    specSummary = `超长打卷板材/箔类 (30米卷)：宽度 ${widthCm}cm, 厚度 ${thicknessCm * 10}mm`;
  }
  else if (hasPolycarbonate && hasOxfordFabric) {
    
    
    const roofAreaM2 = (lengthCm * widthCm) / 10000;
    const wallAreaM2 = (2 * (lengthCm * heightCm + widthCm * heightCm)) / 10000;

    
    
    const steelWeight = (lengthCm + widthCm + heightCm) * 0.06; 
    
    const aluminumWeight = (lengthCm + widthCm) * 0.025; 
    
    const pcWeight = roofAreaM2 * 6 * 1.2; 
    
    const fabricWeight = wallAreaM2 * 0.15;

    calculatedWeightKg = steelWeight + aluminumWeight + pcWeight + fabricWeight;
    computedSolidRatio = calculatedWeightKg / (volumeCm3 * 0.001);
    specSummary = `户外混装：钢构主体 + 铝质屋架 + 6mm PC顶板 + 210D牛津布围`;
  }
  else if (structureType === "mesh") {
    
    const wireDiamCm = meshWireDiameterMm / 10;
    const spacingCm = Math.max(1, meshSpacingCm);
    
    
    
    const totalWireLengthCm = (surfaceAreaCm2 * 2 / spacingCm) * 1.15;
    const crossSectionalAreaCm2 = Math.PI * Math.pow(wireDiamCm / 2, 2);
    
    const metalVolumeCm3 = crossSectionalAreaCm2 * totalWireLengthCm;
    calculatedWeightKg = (metalVolumeCm3 * materialDensity) / 1000;
    computedSolidRatio = metalVolumeCm3 / volumeCm3;
    specSummary = `网格线材结构：线径 ${meshWireDiameterMm}mm，网格间距 ${meshSpacingCm}cm`;
  }
  else if (structureType === "tubular") {
    
    const totalTubeLengthCm = 1.35 * 4 * (lengthCm + widthCm + heightCm); 
    const odCm = tubeDiameterMm / 10;
    const tCm = tubeWallThicknessMm / 10;
    
    
    const crossSectionalAreaCm2 = 4 * tCm * (odCm - tCm);
    
    const metalVolumeCm3 = crossSectionalAreaCm2 * totalTubeLengthCm;
    calculatedWeightKg = (metalVolumeCm3 * materialDensity) / 1000;
    computedSolidRatio = metalVolumeCm3 / volumeCm3;
    specSummary = `管材焊接框架：外径 ${tubeDiameterMm}mm，壁厚 ${tubeWallThicknessMm}mm`;
  }
  else if (structureType === "sheet") {
    
    const totalSheetAreaCm2 = surfaceAreaCm2 * 1.15; 
    const thicknessCm = sheetThicknessMm / 10;
    
    const metalVolumeCm3 = totalSheetAreaCm2 * thicknessCm;
    calculatedWeightKg = (metalVolumeCm3 * materialDensity) / 1000;
    computedSolidRatio = metalVolumeCm3 / volumeCm3;
    specSummary = `板金剪切折弯：厚度 ${sheetThicknessMm}mm`;
  }
  else {
    
    const ratio = Math.max(0.01, Math.min(100, solidRatioInput)) / 100;
    const metalVolumeCm3 = volumeCm3 * ratio;
    calculatedWeightKg = (metalVolumeCm3 * materialDensity) / 1000;
    computedSolidRatio = ratio;
    specSummary = `实体铸件/重型实心类：${(ratio * 100).toFixed(0)}% 实心配比`;
  }

  
  if (calculatedWeightKg < 0.02) calculatedWeightKg = 0.02;

  
  let materialCost = 0;

  if (hasPolycarbonate && hasOxfordFabric) {
    
    const roofAreaM2 = (lengthCm * widthCm) / 10000;
    const wallAreaM2 = (2 * (lengthCm * heightCm + widthCm * heightCm)) / 10000;

    const steelWeight = (lengthCm + widthCm + heightCm) * 0.06;
    const aluminumWeight = (lengthCm + widthCm) * 0.025;
    const pcWeight = roofAreaM2 * 6 * 1.2;
    const fabricWeight = wallAreaM2 * 0.15;

    const steelPrice = MATERIAL_BASE_PRICES["Q235"];
    const alPrice = MATERIAL_BASE_PRICES["6061Al"];
    const pcPrice = MATERIAL_BASE_PRICES["Polycarbonate"];
    const fabricPrice = MATERIAL_BASE_PRICES["OxfordFabric"];

    materialCost = (steelWeight * steelPrice) + (aluminumWeight * alPrice) + (pcWeight * pcPrice) + (fabricWeight * fabricPrice);
  } else {
    
    const basePricePerKg = MATERIAL_BASE_PRICES[materialCategory] || MATERIAL_BASE_PRICES["Default"];
    materialCost = calculatedWeightKg * basePricePerKg;
  }

  
  let materialDiscount = 1.0;
  if (quantity >= 2000) {
    materialDiscount = 0.94; 
  } else if (quantity >= 500) {
    materialDiscount = 0.97; 
  } else if (quantity >= 200) {
    materialDiscount = 0.985; 
  }
  materialCost *= materialDiscount;

  
  let coatingCost = 0;
  if (coatingType !== "None") {
    const baseCoatingRate = COATING_UNIT_RATES[coatingType] || 1.50;
    
    let activeSurfaceAreaM2 = surfaceAreaM2;
    if (structureType === "mesh" && !isRolledProduct) {
      const wireDiamCm = meshWireDiameterMm / 10;
      const spacingCm = Math.max(1, meshSpacingCm);
      const totalWireLengthCm = (surfaceAreaCm2 * 2 / spacingCm) * 1.15;
      const wireSurfaceAreaCm2 = Math.PI * wireDiamCm * totalWireLengthCm;
      activeSurfaceAreaM2 = wireSurfaceAreaCm2 / 10000;
    }
    
    
    let coatingSetupFactor = 1.0;
    if (quantity <= 50) {
      coatingSetupFactor = 1.15; 
    } else if (quantity <= 200) {
      coatingSetupFactor = 1.05;
    } else {
      coatingSetupFactor = 0.95; 
    }
    coatingCost = activeSurfaceAreaM2 * baseCoatingRate * coatingSetupFactor;
  }

  
  
  let baseProcessingCost = 0;
  if (isRolledProduct) {
    
    baseProcessingCost = calculatedWeightKg * 0.12 + 0.50;
  } else if (hasPolycarbonate && hasOxfordFabric) {
    
    baseProcessingCost = (calculatedWeightKg * 0.22) + 6.50; 
  } else {
    
    let processingRatePerKg = 0.22; 
    if (structureType === "mesh") {
      processingRatePerKg = 0.18;  
    } else if (structureType === "tubular") {
      processingRatePerKg = 0.28;  
    } else if (structureType === "sheet") {
      processingRatePerKg = 0.35;  
    } else if (structureType === "solid") {
      processingRatePerKg = 0.10;  
    }

    
    if (materialCategory === "304SS") {
      processingRatePerKg *= 1.25;
    } else if (materialCategory === "6061Al") {
      processingRatePerKg *= 1.10; 
    }

    baseProcessingCost = calculatedWeightKg * processingRatePerKg + 0.80; 
  }

  
  let complexityFactor = 1.0;
  if (complexity === "High") {
    complexityFactor = 1.12; 
  } else if (complexity === "Low") {
    complexityFactor = 0.90; 
  }
  baseProcessingCost *= complexityFactor;

  
  let quantityScaleFactor = 1.0;
  if (quantity <= 50) {
    quantityScaleFactor = 1.22; 
  } else if (quantity <= 200) {
    quantityScaleFactor = 1.10;
  } else if (quantity <= 500) {
    quantityScaleFactor = 1.00; 
  } else if (quantity <= 1500) {
    quantityScaleFactor = 0.92; 
  } else {
    quantityScaleFactor = 0.84; 
  }
  const processingCost = baseProcessingCost * quantityScaleFactor;

  
  let accessoryCost = 0;
  if (hasWheels) {
    
    accessoryCost += 2.20;
  }
  if (hasHammock) {
    
    accessoryCost += 0.85;
  }

  
  let packagingCost = 0;
  if (isRolledProduct) {
    
    packagingCost = 0.60;
  } else {
    
    
    const boxBuffer = 4.0; 
    const boxL = lengthCm + boxBuffer;
    const boxW = widthCm + boxBuffer;
    const boxH = Math.max(12, structureType === "mesh" ? 15 : heightCm + boxBuffer); 
    
    const boxAreaM2 = (2 * (boxL * boxW + boxW * boxH + boxL * boxH)) / 10000;
    
    const cardboardCost = boxAreaM2 * 0.75;
    const insertFoamCost = 0.80; 
    
    let packagingQtyDiscount = 1.0;
    if (quantity >= 1000) {
      packagingQtyDiscount = 0.82; 
    } else if (quantity >= 500) {
      packagingQtyDiscount = 0.90;
    } else if (quantity <= 50) {
      packagingQtyDiscount = 1.20; 
    }

    packagingCost = (cardboardCost + insertFoamCost) * packagingQtyDiscount;
  }

  
  const subtotalBeforeWaste = materialCost + coatingCost + processingCost + accessoryCost + packagingCost;
  const wasteAmount = subtotalBeforeWaste * wasteRate;
  const factoryCost = subtotalBeforeWaste + wasteAmount;

  
  const marginAmount = factoryCost * profitMargin;
  const recommendedExw = factoryCost + marginAmount;

  
  
  
  const localPortLogistics = Math.max(0.12, 180 / quantity);
  const recommendedFob = recommendedExw + localPortLogistics;

  
  let confidenceScore = 98;
  if (hasPolycarbonate && hasOxfordFabric) confidenceScore = 93; 
  if (quantity < 100) confidenceScore -= 2;

  return {
    physicalSpecifications: {
      volumeCm3: Math.round(volumeCm3),
      surfaceAreaM2: parseFloat(surfaceAreaM2.toFixed(3)),
      solidRatio: parseFloat(computedSolidRatio.toFixed(5)),
      calculatedWeightKg: parseFloat(calculatedWeightKg.toFixed(2)),
      structureType: hasPolycarbonate && hasOxfordFabric ? "hybrid_shelter" : structureType,
      specSummary
    },
    costBreakdown: {
      materialCost: parseFloat(materialCost.toFixed(3)),
      coatingCost: parseFloat(coatingCost.toFixed(3)),
      processingCost: parseFloat(processingCost.toFixed(3)),
      packagingCost: parseFloat(packagingCost.toFixed(3)),
      wasteAmount: parseFloat(wasteAmount.toFixed(3)),
      factoryCost: parseFloat(factoryCost.toFixed(3))
    },
    recommendedQuotes: {
      recommendedExw: parseFloat(recommendedExw.toFixed(2)),
      recommendedFob: parseFloat(recommendedFob.toFixed(2)),
      localPortLogistics: parseFloat(localPortLogistics.toFixed(2)),
      marginAmount: parseFloat(marginAmount.toFixed(2))
    },
    metadata: {
      confidenceScore,
      wasteRatePercent: Math.round(wasteRate * 100),
      profitMarginPercent: Math.round(profitMargin * 100),
      quantityDiscountFactor: parseFloat(quantityScaleFactor.toFixed(2))
    }
  };
}
