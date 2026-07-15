import React, { useState } from "react";
import { 
  Clock, 
  Send, 
  Mail, 
  Phone, 
  Copy, 
  Check, 
  Sparkles, 
  UserCheck, 
  AlertCircle,
  ChevronRight
} from "lucide-react";
import { FollowUpTask } from "../types";

const DEMO_IDLE_CUSTOMERS: FollowUpTask[] = [
  { 
    id: "idle-1", 
    customerName: "Lucas Meyer", 
    companyName: "Vitra Sourcing (DE)", 
    lastActiveDays: 3, 
    lastMessage: "Sourcing quantity 5,000 units. Sourcing watch box details.",
    suggestedAction: "建议与其沟通降低大货起订量门槛的阶梯报价，或提议免费打样带有其品牌 Logo 的胡桃木样品。" 
  },
  { 
    id: "idle-2", 
    customerName: "Siobhan O'Connor", 
    companyName: "Éire Beauty Group (IE)", 
    lastActiveDays: 4, 
    lastMessage: "Can you send a gold foil cosmetic sample to Dublin? We pay freight.", 
    suggestedAction: "请为客户更新样品寄送的国际快递单号 IE-981A、商业发票（Commercial Invoice）以及预估妥投时效。"
  },
  { 
    id: "idle-3", 
    customerName: "Khalid Al-Mansoori", 
    companyName: "Aura Premium Goods (AE)", 
    lastActiveDays: 6, 
    lastMessage: "Fit perfume slots fit perfectly. We need to finalize contract details.", 
    suggestedAction: "发送已拟定的迪拜 DDP 完税后交货出口合同（PI）草案，并附上我司安全的电汇（T/T）银行账户信息。"
  }
];

const IDLE_CUSTOMERS: FollowUpTask[] = [];

interface FollowUpProps {
  preselectedCustomerName?: string;
}

export default function FollowUp({ preselectedCustomerName }: FollowUpProps) {
  const [isDemoActive, setIsDemoActive] = React.useState(() => localStorage.getItem("demo_data_active") === "true");
  const [customers, setCustomers] = React.useState<any[]>(() => {
    const local = localStorage.getItem("imported_radar_customers");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {}
    }
    return [];
  });

  const idleCustomersList = isDemoActive ? DEMO_IDLE_CUSTOMERS : [];
  const customIdle: FollowUpTask[] = [];
  customers.forEach((c: any, index: number) => {
    if (c.status !== "WON" && !idleCustomersList.some(i => i.customerName === c.name)) {
      customIdle.push({
        id: `custom-idle-${c.id}`,
        customerName: c.name,
        companyName: `${c.company} (${c.countryCode})`,
        lastActiveDays: index + 2,
        lastMessage: `Sourcing custom landscape products from ${c.source}.`,
        suggestedAction: `建议与其深度沟通产品规格、防腐工艺及大货MOQ政策，并提议邮寄真实样品。`
      });
    }
  });

  const allIdleCustomers = [...idleCustomersList, ...customIdle];
  
  const initialIndex = preselectedCustomerName 
    ? allIdleCustomers.findIndex(c => c.customerName.toLowerCase().includes(preselectedCustomerName.toLowerCase()))
    : 0;
  
  const selectedIndex = initialIndex !== -1 ? initialIndex : 0;
  
  const [activeCustomer, setActiveCustomer] = React.useState<FollowUpTask | null>(() => allIdleCustomers[selectedIndex] || null);
  const [generating, setGenerating] = React.useState(false);
  
  const [emailCopy, setEmailCopy] = React.useState("");
  const [whatsAppCopy, setWhatsAppCopy] = React.useState("");
  
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = React.useState(false);

  React.useEffect(() => {
    const handleReload = () => {
      const demo = localStorage.getItem("demo_data_active") === "true";
      setIsDemoActive(demo);
      const local = localStorage.getItem("imported_radar_customers");
      let custs: any[] = [];
      if (local) {
        try {
          custs = JSON.parse(local);
        } catch (e) {}
      }
      setCustomers(custs);

      const list = demo ? DEMO_IDLE_CUSTOMERS : [];
      const custIdle: FollowUpTask[] = [];
      custs.forEach((c: any, index: number) => {
        if (c.status !== "WON" && !list.some(i => i.customerName === c.name)) {
          custIdle.push({
            id: `custom-idle-${c.id}`,
            customerName: c.name,
            companyName: `${c.company} (${c.countryCode})`,
            lastActiveDays: index + 2,
            lastMessage: `Sourcing custom landscape products from ${c.source}.`,
            suggestedAction: `建议与其深度沟通产品规格、防腐工艺及大货MOQ政策，并提议邮寄真实样品。`
          });
        }
      });
      const merged = [...list, ...custIdle];
      
      setActiveCustomer(prev => {
        if (prev && merged.some(m => m.id === prev.id)) return merged.find(m => m.id === prev.id)!;
        return merged[0] || null;
      });
    };

    window.addEventListener("app_data_changed", handleReload);
    window.addEventListener("storage", handleReload);
    return () => {
      window.removeEventListener("app_data_changed", handleReload);
      window.removeEventListener("storage", handleReload);
    };
  }, []);

  const handleGenerateCopy = async () => {
    if (!activeCustomer) return;
    setGenerating(true);
    setEmailCopy("");
    setWhatsAppCopy("");
    try {
      const response = await fetch("/api/followup/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: activeCustomer.customerName,
          companyName: activeCustomer.companyName,
          lastMessage: activeCustomer.lastMessage,
          source: "AI Export CRM Logs"
        })
      });
      if (response.ok) {
        const data = await response.json();
        setEmailCopy(data.email);
        setWhatsAppCopy(data.whatsapp);
      }
    } catch (error) {
      console.error("AI Follow up copywriting failed:", error);
      
      setEmailCopy(`Subject: Sourcing Follow-up: Custom parameters for ${activeCustomer.companyName}\n\nDear ${activeCustomer.customerName},\n\nI hope you are doing well.\n\nI wanted to follow up on your last message: "${activeCustomer.lastMessage}".\n\nWe would love to coordinate the dispatch of specialized B2B samples or custom prints. Please let me know your preferred parameters.\n\nWarm regards,\nSourcing Manager`);
      setWhatsAppCopy(`Hi ${activeCustomer.customerName}, following up regarding your packaging draft for ${activeCustomer.companyName}. Let me know if you have a moment for a 5-min briefing. Thanks!`);
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: "email" | "whatsapp") => {
    navigator.clipboard.writeText(text);
    if (type === "email") {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2000);
    }
  };

  if (allIdleCustomers.length === 0 || !activeCustomer) {
    return (
      <div className="space-y-8 animate-fade-in" id="follow-up-view">
        <div className="border-b-[0.5px] border-slate-200 pb-5">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-gold-500" />
            AI CRM 智能跟进助手
          </h1>
        </div>
        <div className="bg-white border border-[#E5E7EB] p-12 text-center rounded-sm">
          <p className="text-slate-400 italic text-sm">暂无处于闲置未跟进状态的海外采购商。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in" id="follow-up-view">
      
      
      <div className="border-b-[0.5px] border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-gold-500" />
          AI CRM 智能跟进助手
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        
        <div className="lg:col-span-5 space-y-4">
          <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider block">
            未活跃海外客户名录 ({allIdleCustomers.length})
          </span>

          <div className="space-y-3.5">
            {allIdleCustomers.map((cust) => (
              <div
                key={cust.id}
                onClick={() => {
                  setActiveCustomer(cust);
                  setEmailCopy("");
                  setWhatsAppCopy("");
                }}
                className={`p-4 border rounded-sm cursor-pointer transition-all ${
                  activeCustomer.id === cust.id 
                    ? "bg-white border-gold-500/40 shadow-[0_2px_8px_rgba(0,0,0,0.03)]" 
                    : "bg-slate-50/50 border-slate-200 hover:bg-white"
                }`}
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-display font-medium text-slate-900 text-xs">{cust.customerName}</h3>
                  <span className="text-[10px] font-mono text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-sm">
                    已搁置 {cust.lastActiveDays} 天
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-1">{cust.companyName}</p>
                
                <div className="bg-slate-100/50 p-2.5 rounded-sm mt-3 border-[0.5px] border-slate-200/60 text-[10px] text-slate-600 leading-relaxed font-sans">
                  <strong>最后一次发信:</strong> "{cust.lastMessage}"
                </div>

                <div className="text-[10px] text-slate-400 mt-3 font-mono flex items-center justify-between">
                  <span>系统推荐立即跟进</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                </div>
              </div>
            ))}
          </div>

        </div>

        
        <div className="lg:col-span-7 space-y-5">
          
          <div className="bg-white border-[0.5px] border-slate-200 p-6 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-5">
            
            <div className="border-b-[0.5px] border-slate-100 pb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase">当前跟进目标</span>
                <strong className="text-slate-800 text-sm font-display">{activeCustomer.customerName} @ {activeCustomer.companyName}</strong>
              </div>
              <button
                onClick={handleGenerateCopy}
                disabled={generating}
                className="bg-slate-900 hover:bg-gold-600 disabled:bg-slate-300 text-white text-xs px-4 py-2 rounded-sm transition-colors flex items-center gap-1.5 font-medium"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>AI 深度润色撰写中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-gold-300" />
                    <span>一键生成跟进话术</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1 bg-slate-50 p-3 border-[0.5px] border-slate-150 rounded-sm">
              <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-slate-500" /> 推荐跟进策略行动：
              </span>
              <p className="text-xs text-slate-600 leading-relaxed pt-1 font-sans">{activeCustomer.suggestedAction}</p>
            </div>

            
            {!emailCopy && !whatsAppCopy && !generating && (
              <div className="h-64 border-[0.5px] border-dashed border-slate-300 bg-slate-50/20 p-8 rounded-sm flex flex-col items-center justify-center text-center space-y-3.5">
                <Sparkles className="w-8 h-8 text-slate-300 animate-pulse" />
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-700">撰写专属外贸 B2B 沟通文案</h4>
                  <p className="text-xs text-slate-400 max-w-xs leading-normal">
                    点击右上角的“一键生成跟进话术”按钮，系统将根据客户历史沟通记录，自动为您撰写高转化率的外贸邮件及即时通讯模板。
                  </p>
                </div>
              </div>
            )}

            {(emailCopy || whatsAppCopy) && !generating && (
              <div className="space-y-6 animate-fade-in">
                
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-medium text-gold-700 uppercase tracking-wide flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> 1. 专业级外贸跟进邮件模板
                    </span>
                    <button 
                      onClick={() => copyToClipboard(emailCopy, "email")}
                      className="text-[10px] text-slate-500 hover:text-gold-700 font-mono flex items-center gap-1 bg-slate-50 border-[0.5px] border-slate-200 px-2 py-1 rounded-sm"
                    >
                      {copiedEmail ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedEmail ? "复制成功!" : "复制邮件内容"}
                    </button>
                  </div>
                  <pre className="w-full max-h-48 p-3.5 bg-slate-50 border-[0.5px] border-slate-200 text-[11px] text-slate-700 font-sans whitespace-pre-wrap overflow-y-auto leading-relaxed rounded-sm select-all">
                    {emailCopy}
                  </pre>
                </div>

                
                <div className="space-y-2 border-t-[0.5px] border-slate-100 pt-5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-medium text-slate-700 uppercase tracking-wide flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> 2. WhatsApp 即时通讯开发话术
                    </span>
                    <button 
                      onClick={() => copyToClipboard(whatsAppCopy, "whatsapp")}
                      className="text-[10px] text-slate-500 hover:text-gold-700 font-mono flex items-center gap-1 bg-slate-50 border-[0.5px] border-slate-200 px-2 py-1 rounded-sm"
                    >
                      {copiedWhatsApp ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedWhatsApp ? "复制成功!" : "复制简讯内容"}
                    </button>
                  </div>
                  <pre className="w-full p-3.5 bg-slate-50 border-[0.5px] border-slate-200 text-[11px] text-slate-700 font-sans whitespace-pre-wrap leading-relaxed rounded-sm select-all">
                    {whatsAppCopy}
                  </pre>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
