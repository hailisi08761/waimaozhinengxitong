import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Search, 
  Sparkles, 
  MapPin, 
  Phone, 
  Globe, 
  Check, 
  Loader2, 
  ShieldCheck, 
  ArrowRight, 
  Database, 
  Star, 
  Building2,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Download
} from "lucide-react";

interface Lead {
  id: string;
  companyName: string;
  address: string;
  phone: string;
  website: string;
  storeType: string;
  aiAnalysis: {
    matchScore: number;
    customerType: string;
    focusProducts: string;
    verificationStatus: string;
  };
}

export default function MapsLeadRadar() {
  const [keyword, setKeyword] = useState("lawn mower Texas");
  const [isExpanding, setIsExpanding] = useState(false);
  const [expandedKeywords, setExpandedKeywords] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [importedIds, setImportedIds] = useState<string[]>([]);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [searchedProduct, setSearchedProduct] = useState("");
  const [searchedLocation, setSearchedLocation] = useState("");

  useEffect(() => {
    const local = localStorage.getItem("imported_radar_customers");
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          const ids = parsed.map((c: any) => c.notes || "").filter(Boolean);
          setImportedIds(ids);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleExpandKeywords = async () => {
    if (!keyword.trim()) return;
    setIsExpanding(true);
    try {
      const res = await fetch("/api/radar/expand-keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
      });
      if (res.ok) {
        const data = await res.json();
        setExpandedKeywords(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsExpanding(false);
    }
  };

  const handleBadgeClick = (badge: string) => {
    setKeyword(badge);
  };

  const handleSearch = async () => {
    if (!keyword.trim()) return;
    setIsSearching(true);
    setLeads([]);
    try {
      const res = await fetch("/api/radar/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setSearchedProduct(data.product || "");
        setSearchedLocation(data.location || "");
        if (data.expandedQueries && data.expandedQueries.length > 0) {
          setExpandedKeywords(data.expandedQueries);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) return;
    const headers = ["ID", "Company Name", "Website", "Phone", "Physical Address", "Category/Store Type", "Match Score", "Customer Type", "Focus Products", "Verification Status"];
    const csvRows = [
      headers.join(","),
      ...leads.map(lead => [
        `"${lead.id}"`,
        `"${lead.companyName.replace(/"/g, '""')}"`,
        `"${(lead.website || '').replace(/"/g, '""')}"`,
        `"${(lead.phone || '').replace(/"/g, '""')}"`,
        `"${lead.address.replace(/"/g, '""')}"`,
        `"${lead.storeType.replace(/"/g, '""')}"`,
        lead.aiAnalysis.matchScore,
        `"${lead.aiAnalysis.customerType.replace(/"/g, '""')}"`,
        `"${lead.aiAnalysis.focusProducts.replace(/"/g, '""')}"`,
        `"${lead.aiAnalysis.verificationStatus.replace(/"/g, '""')}"`
      ].join(","))
    ];
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `B2B_Leads_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportToCRM = async (lead: Lead) => {
    setImportingId(lead.id);
    try {
      const res = await fetch("/api/radar/import-crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead })
      });
      if (res.ok) {
        const importedCustomersLocal = localStorage.getItem("imported_radar_customers");
        const importedDetailsLocal = localStorage.getItem("imported_radar_customer_details");
        
        let currentCustomers = [];
        let currentDetails: Record<string, any> = {};

        if (importedCustomersLocal) {
          try { currentCustomers = JSON.parse(importedCustomersLocal); } catch(e){}
        }
        if (importedDetailsLocal) {
          try { currentDetails = JSON.parse(importedDetailsLocal); } catch(e){}
        }

        const customerId = `radar-cust-${lead.id}-${Date.now()}`;
        
        const newCustomer = {
          id: customerId,
          name: "采购负责人 (Purchasing Director)",
          company: lead.companyName,
          country: lead.address.includes("TX") || lead.address.includes("Texas") || lead.phone.startsWith("+1") ? "美国 (United States)" : "海外客商群",
          countryCode: "US",
          email: `procurement@${lead.website.replace(/https?:\/\/(www\.)?/, '').split('/')[0]}`,
          whatsapp: lead.phone,
          source: "地图雷达获客",
          status: "NEW",
          createdAt: new Date().toISOString().split('T')[0],
          notes: lead.id 
        };

        const newDetail = {
          customer: newCustomer,
          chatHistory: [
            { id: `ch-${Date.now()}-1`, sender: "ai", text: `[地图雷达获客] 自动探测并抓取主页文本：\n公司类型为: ${lead.aiAnalysis.customerType}。\n主营/分销方向为: ${lead.aiAnalysis.focusProducts}。`, time: new Date().toISOString().replace('T', ' ').slice(0, 16) },
            { id: `ch-${Date.now()}-2`, sender: "agent", text: `已建立新客户交易档案。地图标记地址：${lead.address}。准备起草专属开发信。`, time: new Date().toISOString().replace('T', ' ').slice(0, 16) }
          ],
          quotations: [],
          orders: [],
          followups: [
            { id: `f-${Date.now()}-1`, date: new Date().toISOString().split('T')[0], trigger: "雷达导入跟进", channel: "Email", text: "建议使用 AI 跟进文案生成器，针对其主营方向撰写高匹配度的产品目录开发信。", status: "PENDING" }
          ]
        };

        currentCustomers.push(newCustomer);
        currentDetails[customerId] = newDetail;

        localStorage.setItem("imported_radar_customers", JSON.stringify(currentCustomers));
        localStorage.setItem("imported_radar_customer_details", JSON.stringify(currentDetails));

        setImportedIds(prev => [...prev, lead.id]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-800" id="maps-lead-radar-page">
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b-[0.5px] border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/10 text-amber-600 font-mono text-[10px] px-2 py-0.5 rounded-sm border border-amber-500/20 font-bold uppercase tracking-wider">
              Dynamic lead engine
            </span>
            <span className="text-slate-400 font-mono text-[11px]">Precision Lead Generation Engine</span>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 mt-1.5">
            B2B 实体现货商地图探测雷达系统
          </h1>
        </div>

        <div className="mt-4 md:mt-0 flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-[11px] font-mono text-emerald-700 font-medium">
            AI 意图拓展与安全隔离运行中
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border-[0.5px] border-slate-200 rounded-sm p-5 space-y-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider font-semibold block">
                1. 输入雷达种子词
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="如: lawn mower Texas"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
                  className="w-full bg-slate-50 border-[0.5px] border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-800 outline-none rounded-sm focus:bg-white focus:border-amber-500/40 transition-all font-sans"
                />
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                支持任何外贸品类，如：<strong className="text-slate-500">“金属屏风 California”</strong>、<strong className="text-slate-500">“motorcycle parts Miami”</strong>
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t-[0.5px] border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider font-semibold">
                  2. B2B 智能拓词推荐
                </span>
                <button
                  onClick={handleExpandKeywords}
                  disabled={isExpanding || !keyword.trim()}
                  className="text-[10px] text-amber-600 hover:text-amber-700 font-mono flex items-center gap-1 transition-colors disabled:opacity-50"
                >
                  {isExpanding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  获取 AI 长尾词
                </button>
              </div>

              {expandedKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1 animate-fade-in">
                  {expandedKeywords.map((badge, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleBadgeClick(badge)}
                      className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/60 text-[10px] px-2 py-1 rounded-sm cursor-pointer transition-all flex items-center gap-1 font-medium"
                    >
                      <span>{badge}</span>
                      <ChevronRight className="w-2.5 h-2.5 opacity-50" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-sm text-center">
                  <p className="text-[10px] text-slate-400 italic leading-relaxed">
                    输入种子词后，点击“获取 AI 长尾词”一键拓展极具商业成交价值的多维度采购商搜索词。
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={handleSearch}
              disabled={isSearching || !keyword.trim()}
              className="w-full bg-[#121212] hover:bg-slate-800 text-white border border-slate-800 text-xs py-2.5 rounded-sm transition-all flex items-center justify-center gap-2 font-medium cursor-pointer disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <Compass className="w-4 h-4 animate-spin text-amber-500" />
                  <span>雷达正在深度探测与文本抓取...</span>
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4 text-amber-500" />
                  <span>开始地图雷达扫描 (Start Radar Scan)</span>
                </>
              )}
            </button>
          </div>
        </div>

        
        <div className="lg:col-span-9">
          
          {isSearching ? (
            <div className="bg-white border-[0.5px] border-slate-200 rounded-sm p-12 text-center space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[480px] flex flex-col justify-center items-center">
              <div className="relative">
                <Compass className="w-12 h-12 animate-spin text-amber-500" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold font-mono text-slate-800">AI</span>
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-sm font-semibold text-slate-800">地图获客雷达正在全网并行探测中...</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  正在通过 Google Maps & Grounded Search 双向定位境外本土分销商、零售渠道商与工程承包商，解析其官网产品主营，评估 B2B 意向对齐度，请稍候...
                </p>
              </div>
              <div className="w-48 h-1 bg-slate-100 rounded-full overflow-hidden relative">
                <div className="absolute top-0 left-0 h-full bg-amber-500 animate-pulse w-full"></div>
              </div>
            </div>
          ) : leads.length > 0 ? (
            <div className="bg-white border-[0.5px] border-slate-200 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden animate-fade-in">
              <div className="p-4 bg-slate-50 border-b-[0.5px] border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                    <span className="text-xs font-semibold text-slate-800">
                      雷达搜索完成！已为您锁定 {leads.length} 个高意向境外本地现货商
                    </span>
                  </div>
                  {searchedProduct && searchedLocation && (
                    <p className="text-[10px] text-slate-500">
                      AI 行业分类：<span className="text-amber-700 font-medium">{searchedProduct}</span> | 目标市场区域：<span className="text-amber-700 font-medium">{searchedLocation}</span>
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <button
                    onClick={handleExportCSV}
                    className="bg-white border border-slate-300 hover:border-amber-500/50 hover:bg-amber-50/10 text-slate-700 hover:text-slate-900 text-xs px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-600" />
                    <span>导出为 Excel/CSV (Export)</span>
                  </button>
                  <div className="text-[10px] text-slate-400 font-mono hidden md:block">
                    Search Keyword: "{keyword}"
                  </div>
                </div>
              </div>

              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 font-semibold">公司名称与分类 (Company & Store Type)</th>
                      <th className="py-3 px-4 font-semibold">官方网站 (Website)</th>
                      <th className="py-3 px-4 font-semibold">联系电话 (Phone)</th>
                      <th className="py-3 px-4 font-semibold">物理地址 (Address)</th>
                      <th className="py-3 px-4 font-semibold">AI 匹配度与购买意向 (Intent Analysis)</th>
                      <th className="py-3 px-4 font-semibold text-right">操作 (Action)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {leads.map((lead) => {
                      const isImported = importedIds.includes(lead.id);
                      const isThisImporting = importingId === lead.id;

                      return (
                        <tr key={lead.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-4 space-y-1 max-w-[240px]">
                            <div className="flex items-center gap-1.5">
                              <span className="p-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200 shrink-0">
                                <Building2 className="w-3.5 h-3.5" />
                              </span>
                              <span className="font-display font-semibold text-slate-900 truncate">
                                {lead.companyName}
                              </span>
                            </div>
                            <span className="inline-block bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-sm text-[9px] font-medium">
                              {lead.storeType}
                            </span>
                          </td>
                          
                          <td className="py-4 px-4 max-w-[150px]">
                            {lead.website ? (
                              <a 
                                href={lead.website} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-amber-600 hover:underline flex items-center gap-1 truncate font-mono"
                              >
                                <Globe className="w-3.5 h-3.5 shrink-0 opacity-70" />
                                <span className="truncate">{lead.website.replace(/^https?:\/\/(www\.)?/, "")}</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                              </a>
                            ) : (
                              <span className="text-slate-400 italic">暂无官网</span>
                            )}
                          </td>

                          <td className="py-4 px-4 font-mono text-slate-600 max-w-[130px]">
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{lead.phone || "未公开"}</span>
                            </div>
                          </td>

                          <td className="py-4 px-4 text-slate-500 max-w-[200px]">
                            <div className="flex items-start gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-2" title={lead.address}>{lead.address}</span>
                            </div>
                          </td>

                          <td className="py-4 px-4 space-y-1.5 max-w-[260px]">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                                <div 
                                  className={`h-full rounded-full ${
                                    lead.aiAnalysis.matchScore >= 90 ? "bg-emerald-500" : lead.aiAnalysis.matchScore >= 80 ? "bg-amber-500" : "bg-slate-400"
                                  }`} 
                                  style={{ width: `${lead.aiAnalysis.matchScore}%` }}
                                ></div>
                              </div>
                              <span className="font-mono font-bold text-slate-700 shrink-0">{lead.aiAnalysis.matchScore}%</span>
                            </div>
                            <div className="text-[10px] space-y-0.5 text-slate-500 leading-relaxed bg-slate-50/50 p-1.5 rounded border border-slate-100">
                              <p><span className="text-slate-400">客户类型：</span><span className="font-medium text-slate-700">{lead.aiAnalysis.customerType}</span></p>
                              <p><span className="text-slate-400">主营方向：</span><span className="font-medium text-slate-700">{lead.aiAnalysis.focusProducts}</span></p>
                              <p className="text-emerald-700 flex items-center gap-1 mt-0.5">
                                <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
                                {lead.aiAnalysis.verificationStatus}
                              </p>
                            </div>
                          </td>

                          <td className="py-4 px-4 text-right shrink-0">
                            {isImported ? (
                              <button
                                disabled
                                className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded text-[10px] font-medium"
                              >
                                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                                <span>已入 CRM</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleImportToCRM(lead)}
                                disabled={isThisImporting}
                                className="inline-flex items-center gap-1 bg-white border border-slate-300 hover:border-amber-500/50 hover:bg-amber-50/10 text-slate-700 hover:text-slate-900 px-3 py-1 rounded transition-all text-[10px] font-medium cursor-pointer disabled:opacity-50"
                              >
                                {isThisImporting ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>导入中</span>
                                  </>
                                ) : (
                                  <>
                                    <Database className="w-3 h-3 text-amber-500" />
                                    <span>一键导入</span>
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white border-[0.5px] border-slate-200 rounded-sm p-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[480px] flex flex-col justify-center items-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/15">
                <Compass className="w-8 h-8 text-amber-500 animate-pulse" />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="font-display font-semibold text-slate-800 text-base">准备启动海外实体探测雷达</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  输入任意种子词或点击热门测试词。雷达将自适应产品类目，提取目标市场地理参数，并经由 Places API 精准筛选出 10-15 家境外分销渠道。
                </p>
              </div>

              <div className="border border-slate-150 rounded-sm p-4 bg-slate-50 max-w-lg w-full text-left space-y-2.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">
                  🔍 热门测试搜索组合 (点击直接填入并开始)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button 
                    onClick={() => { setKeyword("lawn mower Texas"); setExpandedKeywords([]); }}
                    className="p-2 border-[0.5px] border-slate-200 bg-white hover:border-amber-500/30 text-left rounded-sm text-slate-700 hover:text-slate-900 transition-colors truncate block"
                  >
                    1. 德州割草机销售渠道
                  </button>
                  <button 
                    onClick={() => { setKeyword("Motorcycle parts Miami"); setExpandedKeywords([]); }}
                    className="p-2 border-[0.5px] border-slate-200 bg-white hover:border-amber-500/30 text-left rounded-sm text-slate-700 hover:text-slate-900 transition-colors truncate block"
                  >
                    2. 迈阿密摩托车零配件现货商
                  </button>
                  <button 
                    onClick={() => { setKeyword("金属屏风 加州"); setExpandedKeywords([]); }}
                    className="p-2 border-[0.5px] border-slate-200 bg-white hover:border-amber-500/30 text-left rounded-sm text-slate-700 hover:text-slate-900 transition-colors truncate block"
                  >
                    3. 加州金属装饰屏风批发商
                  </button>
                  <button 
                    onClick={() => { setKeyword("industrial valve Houston"); setExpandedKeywords([]); }}
                    className="p-2 border-[0.5px] border-slate-200 bg-white hover:border-amber-500/30 text-left rounded-sm text-slate-700 hover:text-slate-900 transition-colors truncate block"
                  >
                    4. 休斯顿工业阀门进口分销商
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
