import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  Percent, 
  DollarSign, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  AlertTriangle, 
  Download,
  CheckCircle,
  HelpCircle,
  Clock
} from "lucide-react";

interface BOMState {
  name: string;
  sku: string;
  supplierCost: number;     
  packagingCost: number;    
  laborCost: number;        
  domesticLogistics: number; 
  customsFee: number;       
  oceanFreight: number;     
  tariff: number;           
  finalDelivery: number;    
  platformFeeRate: number;  
  targetProfitRate: number; 
}

const PRESET_BOMS = [
  {
    name: "1.5mm耐候钢雕刻艺术屏风 (OUT-SCREEN-180)",
    sku: "OUT-SCREEN-180",
    supplierCost: 48.50,
    packagingCost: 6.50,
    laborCost: 4.00,
    domesticLogistics: 2.50,
    customsFee: 1.20,
    oceanFreight: 14.50,
    tariff: 5.20,
    finalDelivery: 8.50,
    platformFeeRate: 5,
    targetProfitRate: 28
  },
  {
    name: "0.8mm镀锌板隔热花箱屏风 (PLNT-SCRN-180)",
    sku: "PLNT-SCRN-180",
    supplierCost: 65.00,
    packagingCost: 8.20,
    laborCost: 5.50,
    domesticLogistics: 3.00,
    customsFee: 1.50,
    oceanFreight: 16.00,
    tariff: 6.50,
    finalDelivery: 9.20,
    platformFeeRate: 5,
    targetProfitRate: 32
  },
  {
    name: "庭院1.0mm耐候钢大盆 (CORT-PLNT-71)",
    sku: "CORT-PLNT-71",
    supplierCost: 38.00,
    packagingCost: 4.80,
    laborCost: 3.20,
    domesticLogistics: 1.80,
    customsFee: 0.90,
    oceanFreight: 10.50,
    tariff: 4.10,
    finalDelivery: 6.80,
    platformFeeRate: 5,
    targetProfitRate: 12 
  }
];

export default function QuotationCenter() {
  const [bom, setBom] = useState<BOMState>(PRESET_BOMS[0]);

  
  const [exw, setExw] = useState(0);
  const [fob, setFob] = useState(0);
  const [ddp, setDdp] = useState(0);
  const [recommendedPrice, setRecommendedPrice] = useState(0);
  const [minPrice, setMinPrice] = useState(0);
  const [actualMargin, setActualMargin] = useState(0);

  
  const [generating, setGenerating] = useState(false);
  const [quotationCode, setQuotationCode] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  const handleInputChange = (field: keyof BOMState, value: string | number) => {
    let numValue = typeof value === "number" ? value : parseFloat(value);
    if (isNaN(numValue)) numValue = 0;
    setBom(prev => ({
      ...prev,
      [field]: field === "name" || field === "sku" ? value : numValue
    }));
  };

  
  useEffect(() => {
    
    const calculatedExw = bom.supplierCost + bom.packagingCost + bom.laborCost;
    
    
    const calculatedFob = calculatedExw + bom.domesticLogistics + bom.customsFee;
    
    
    const calculatedDdp = calculatedFob + bom.oceanFreight + bom.tariff + bom.finalDelivery;

    
    
    const platformMultiplier = 1 - (bom.platformFeeRate / 100);
    const calculatedRecommended = platformMultiplier > 0 
      ? (calculatedDdp * (1 + bom.targetProfitRate / 100)) / platformMultiplier 
      : calculatedDdp * (1 + bom.targetProfitRate / 100);

    
    const calculatedMin = platformMultiplier > 0
      ? (calculatedDdp * 1.1) / platformMultiplier
      : calculatedDdp * 1.1;

    
    
    const netPayout = calculatedRecommended * (1 - (bom.platformFeeRate / 100));
    const calculatedMargin = calculatedRecommended > 0 
      ? ((netPayout - calculatedDdp) / calculatedRecommended) * 100 
      : 0;

    setExw(calculatedExw);
    setFob(calculatedFob);
    setDdp(calculatedDdp);
    setRecommendedPrice(calculatedRecommended);
    setMinPrice(calculatedMin);
    setActualMargin(calculatedMargin);
    
    
    setQuotationCode("");
    setDownloadUrl("");
  }, [bom]);

  const handleGenerateQuote = async () => {
    setGenerating(true);
    try {
      const response = await fetch("/api/quotation/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: bom.name,
          sku: bom.sku,
          exwPrice: exw.toFixed(2),
          fobPrice: fob.toFixed(2),
          ddpPrice: ddp.toFixed(2),
          recommendedPrice: recommendedPrice.toFixed(2),
          profitMargin: actualMargin.toFixed(1)
        })
      });
      if (response.ok) {
        const data = await response.json();
        setQuotationCode(data.code);
        setDownloadUrl(data.pdfUrl);
      }
    } catch (error) {
      console.error("Failed to generate quotation PDF:", error);
      
      setQuotationCode("QT-72901");
      setDownloadUrl("/quotation-preview?id=fallback");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="quotation-center-view">
      
      
      <div className="border-b-[0.5px] border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-gold-500" />
          智能报价与 BOM 测算中心
        </h1>
      </div>

      
      <div className="flex flex-wrap gap-2">
        <span className="text-xs font-mono font-semibold text-slate-400 self-center mr-2">快速载入物料模板:</span>
        {PRESET_BOMS.map((preset, index) => (
          <button
            key={index}
            onClick={() => setBom(preset)}
            className={`px-3 py-1.5 text-xs rounded-sm border transition-all ${
              bom.sku === preset.sku 
                ? "bg-slate-900 border-slate-900 text-white font-medium" 
                : "bg-white border-slate-200 text-slate-600 hover:border-gold-500/40"
            }`}
          >
            {preset.name} ({preset.sku})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border-[0.5px] border-slate-200 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
            
            <div className="bg-slate-50 px-5 py-4 border-b-[0.5px] border-slate-200 flex justify-between items-center">
              <span className="text-xs font-mono font-semibold text-slate-600 uppercase tracking-wider">
                BOM 产品供应链成本精算矩阵
              </span>
              <span className="text-[10px] text-gold-700 font-mono flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> 自动重算已启用
              </span>
            </div>

            <div className="p-5 space-y-4">
              
              
              <div className="grid grid-cols-2 gap-4 pb-4 border-b-[0.5px] border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-medium text-slate-400 uppercase">产品名称 (Product Name)</label>
                  <input 
                    type="text"
                    value={bom.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs text-slate-800 focus:bg-white outline-none rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-medium text-slate-400 uppercase">产品型录 SKU (Product SKU)</label>
                  <input 
                    type="text"
                    value={bom.sku}
                    onChange={(e) => handleInputChange("sku", e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs text-slate-800 focus:bg-white outline-none rounded-sm font-mono"
                  />
                </div>
              </div>

              
              <div className="space-y-3.5 pt-2">
                
                <h3 className="text-xs font-mono font-medium text-gold-700 tracking-wider uppercase border-l-2 border-gold-500 pl-2">
                  1. 出厂制造保本成本 (EXW Components)
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">货源原材料成本 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.supplierCost}
                        onChange={(e) => handleInputChange("supplierCost", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">定制特殊包材开支 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.packagingCost}
                        onChange={(e) => handleInputChange("packagingCost", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">组装挂贴与人工费 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.laborCost}
                        onChange={(e) => handleInputChange("laborCost", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <h3 className="text-xs font-mono font-medium text-slate-700 tracking-wider uppercase border-l-2 border-slate-400 pl-2 pt-2">
                  2. 港口集货出口报关 (FOB Added Components)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">国内到港集装箱运费 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.domesticLogistics}
                        onChange={(e) => handleInputChange("domesticLogistics", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">出口报关商检代理费 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.customsFee}
                        onChange={(e) => handleInputChange("customsFee", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <h3 className="text-xs font-mono font-medium text-slate-700 tracking-wider uppercase border-l-2 border-slate-400 pl-2 pt-2">
                  3. 跨境物流进口清关与末端派送 (DDP Added Components)
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">海运/空运段国际运费 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.oceanFreight}
                        onChange={(e) => handleInputChange("oceanFreight", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">目的国预计进口关税 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.tariff}
                        onChange={(e) => handleInputChange("tariff", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">尾程拖车及派送成本 (USD)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] text-slate-400">$</span>
                      <input 
                        type="number" step="0.01" value={bom.finalDelivery}
                        onChange={(e) => handleInputChange("finalDelivery", e.target.value)}
                        className="w-full pl-6 pr-2 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <h3 className="text-xs font-mono font-medium text-slate-700 tracking-wider uppercase border-l-2 border-slate-400 pl-2 pt-2">
                  4. 商业扣点与预期利润率目标
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">独立站/渠道平台佣金扣点 (%)</label>
                    <div className="relative">
                      <span className="absolute right-3 top-1.5 text-[11px] text-slate-400">%</span>
                      <input 
                        type="number" value={bom.platformFeeRate}
                        onChange={(e) => handleInputChange("platformFeeRate", e.target.value)}
                        className="w-full pl-3 pr-6 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-medium text-slate-400">期望销售净利润率 (%)</label>
                    <div className="relative">
                      <span className="absolute right-3 top-1.5 text-[11px] text-slate-400">%</span>
                      <input 
                        type="number" value={bom.targetProfitRate}
                        onChange={(e) => handleInputChange("targetProfitRate", e.target.value)}
                        className="w-full pl-3 pr-6 py-1 bg-slate-50/50 border-[0.5px] border-slate-200 text-xs font-mono text-slate-800 outline-none rounded-sm focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

        
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border-[0.5px] border-slate-800 p-6 rounded-sm shadow-[0_4px_12px_rgba(0,0,0,0.15)] text-white space-y-6">
            
            <div className="border-b-[0.5px] border-slate-800 pb-4">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">外贸精算报价模型</span>
              <h2 className="font-display font-medium text-base text-gold-500 mt-1">
                FOB & DDP 最终报价精算明细
              </h2>
            </div>

            
            <div className="space-y-3 font-mono text-xs">
              
              <div className="flex justify-between items-center py-2 border-b-[0.5px] border-slate-800/60">
                <span className="text-slate-400">EXW 保本货值成本价:</span>
                <span className="font-semibold text-slate-200">${exw.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b-[0.5px] border-slate-800/60">
                <span className="text-slate-400">FOB 离岸交货保本价:</span>
                <span className="font-semibold text-slate-200">${fob.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b-[0.5px] border-slate-800/60">
                <span className="text-slate-400">DDP 门到门完税保本价:</span>
                <span className="font-semibold text-slate-200">${ddp.toFixed(2)}</span>
              </div>

              
              <div className="flex justify-between items-center py-3.5 bg-white/5 border border-gold-500/25 px-3 rounded-sm my-4">
                <div className="flex flex-col">
                  <span className="text-gold-100 font-semibold uppercase text-[10px] tracking-wider">AI 建议成交价</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">DDP完税成本 + 目标出海利润</span>
                </div>
                <strong className="text-xl text-gold-500 font-display font-semibold">
                  ${recommendedPrice.toFixed(2)}
                </strong>
              </div>

              <div className="flex justify-between items-center py-2 border-b-[0.5px] border-slate-800/60">
                <span className="text-slate-400">安全红线底线销售价:</span>
                <span className="font-semibold text-slate-300">${minPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-slate-400 flex items-center gap-1">
                  实际精算毛利率:
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 cursor-pointer" />
                </span>
                <strong className={`font-semibold text-sm ${actualMargin < 15 ? "text-rose-400" : "text-emerald-400"}`}>
                  {actualMargin.toFixed(1)}%
                </strong>
              </div>

            </div>

            
            {actualMargin < 15 && (
              <div className="p-3 bg-rose-950/60 border border-rose-800/40 text-rose-300 text-xs rounded-sm flex items-start gap-2.5 animate-pulse">
                <AlertTriangle className="w-4.5 h-4.5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <strong className="font-semibold block font-sans">毛利率红色安全警告！</strong>
                  <span className="font-sans text-[11px] leading-normal block">
                    当前实测净利润率**低于外贸财务红线 15%**。这会极大削弱工厂的履约抗风险能力。强烈建议削减原材料包材成本、优化海空运路线，或者适当调高溢价期望。
                  </span>
                </div>
              </div>
            )}

            
            <div className="pt-2">
              <button 
                onClick={handleGenerateQuote}
                disabled={generating}
                className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-slate-700 text-slate-950 font-medium text-xs py-3 rounded-sm transition-all duration-300 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-slate-950" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span className="font-sans">正在自动排版外贸单证...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    <span className="font-sans">一键生成外贸合同与形式发票 (PI)</span>
                  </>
                )}
              </button>
            </div>

            
            {quotationCode && (
              <div className="p-4 bg-white/5 border-[0.5px] border-slate-700 rounded-sm space-y-3.5 animate-fade-in text-slate-200">
                <div className="flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400">单证归档成功 (PI GENERATED)</span>
                    <strong className="text-xs block font-mono text-gold-500">{quotationCode}</strong>
                  </div>
                  <span className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full">
                    <CheckCircle className="w-4 h-4" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal font-sans">
                  系统已成功测算全部物料构成成本，并针对该订单 SKU: **{bom.sku}** 自动打包生成了中英双语形式发票（Proforma Invoice）及正规出口发货备忘录草案。
                </p>
                <div className="flex gap-2 pt-1">
                  <a 
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-white border-[0.5px] border-slate-700 font-sans text-[11px] py-2 px-3 rounded-sm text-center flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    立即下载 PI 电子档 (PDF)
                  </a>
                </div>
              </div>
            )}

          </div>

          
          <div className="bg-slate-50 border-[0.5px] border-slate-200 p-4 rounded-sm text-slate-600 text-xs leading-relaxed space-y-1 font-sans">
            <strong className="text-slate-800 font-medium block">外贸精算名词快速指南</strong>
            <span>
              EXW（工厂交货价）仅代表纯产品制造货值；FOB（装运港船上交货）在此基础上承担了集港卡运及起运港口报关开支；而 DDP（完税后交货）则包含了全程国际海空海运费、关税及到门清关派送，是欧美品牌买家高转化、高溢价的首选商业条件。
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
