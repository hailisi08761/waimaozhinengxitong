import React, { useState, useEffect } from "react";
import { 
  Globe, 
  ChevronDown, 
  Layers, 
  Sparkles, 
  Bell, 
  Search, 
  HelpCircle, 
  User, 
  LayoutDashboard, 
  Zap, 
  Calculator, 
  Users, 
  Briefcase, 
  Clock, 
  FileText, 
  Database,
  Menu,
  X,
  Plus,
  ChevronRight,
  Compass
} from "lucide-react";
import { ViewType } from "./types";


import Dashboard from "./components/Dashboard";
import InquiryAnalyzer from "./components/InquiryAnalyzer";
import QuotationCenter from "./components/QuotationCenter";
import CRMView from "./components/CRMView";
import FollowUp from "./components/FollowUp";
import DocumentCenter from "./components/DocumentCenter";
import AICopilot from "./components/AICopilot";
import TechBlueprint from "./components/TechBlueprint";
import MapsLeadRadar from "./components/MapsLeadRadar";
import ProductLibrary from "./components/ProductLibrary";
import CostEstimator from "./components/CostEstimator";

const TENANT_COMPANIES = [
  { name: "智能外贸制造集团", code: "宁波总部", logo: "⚜️" },
  { name: "绿包环保包装有限公司", code: "广东分部", logo: "🌿" },
  { name: "奢雅生态木业", code: "四川木工基地", logo: "🪵" }
];

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>(ViewType.DASHBOARD);
  const [selectedCompany, setSelectedCompany] = useState(TENANT_COMPANIES[0]);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerName, setSelectedCustomerName] = useState("");
  const [currentEstimatedProduct, setCurrentEstimatedProduct] = useState("环保包装盒");

  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  
  const searchableViews = [
    { title: "出口指挥中心 (看板 Dashboard)", view: ViewType.DASHBOARD, keywords: "data grid summary charts tasks 数据 图表 任务 统计 看板 控制台" },
    { title: "AI 询盘深度解析 (AI Inquiry Analyzer)", view: ViewType.INQUIRY_ANALYZER, keywords: "extract analysis mail customer 提取 邮件 客户 智能 意向" },
    { title: "智能报价与 BOM 成本计价 (Smart Quotation & BOM)", view: ViewType.QUOTATION_CENTER, keywords: "exw fob ddp pricing margins cost 定价 利润 成本 工厂 价格" },
    { title: "B2B 客户管理 CRM 与供应商面板", view: ViewType.CRM_CLIENTS, keywords: "customer database table details 客户 数据库 表格 详情 1688 供应链" },
    { title: "地图雷达获客 (Maps Lead Radar)", view: ViewType.MAPS_LEAD_RADAR, keywords: "maps google radar search lead grab scratcher scraper scraper 采集 地图 搜客 雷达 获客 拓客 境外 本地" },
    { title: "1688 采购监控看板", view: ViewType.SUPPLY_CHAIN, keywords: "china wholesale sourcing suppliers links 批发 供应商 货源 链接" },
    { title: "AI 客户跟进邮件文案生成器", view: ViewType.FOLLOW_UP, keywords: "zombie dormant email draft templates copy 激活 沉默 邮件 模板 草稿 撰写" },
    { title: "出口单证中心 (HTML PI/CI)", view: ViewType.DOCUMENT_CENTER, keywords: "invoice proforma ci pi packing list 形式发票 商业发票 装箱单" },
    { title: "Seraphina AI 智能采购助理聊天", view: ViewType.AI_COPILOT, keywords: "pdf spec index embedding vectors chatgpt claude 规范 向量 搜索 聊天 智能 知识库" },
    { title: "SaaS 数据库 Prisma 模型蓝图", view: ViewType.TECH_BLUEPRINT, keywords: "prisma database architecture postgres sql 数据 架构 关系 实体" }
  ];

  const filteredSearch = searchableViews.filter(v => 
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.keywords.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex font-sans" id="applet-viewport">
      
      
      {searchOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center pt-24 px-4 animate-fade-in" onClick={() => setSearchOpen(false)}>
          <div className="bg-white border-[0.5px] border-slate-300 w-full max-w-xl rounded-sm shadow-[0_8px_32px_rgba(0,0,0,0.15)] overflow-hidden" onClick={e => e.stopPropagation()}>
            
            <div className="p-4 border-b-[0.5px] border-slate-200 flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="搜索工具、指令、文档... (按 ESC 退出)"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full text-xs text-slate-800 outline-none"
              />
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-mono rounded-sm text-slate-400">ESC</kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 px-3 py-1.5 block uppercase tracking-wide">快速导航链接</span>
              {filteredSearch.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveView(item.view);
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  className="w-full text-left p-2 px-3 hover:bg-slate-50 transition-colors flex justify-between items-center text-xs text-slate-700 rounded-sm"
                >
                  <span className="font-medium">{item.title}</span>
                  <span className="text-[10px] text-gold-500 font-mono flex items-center gap-1">立即跳转 <ChevronRight className="w-3.5 h-3.5" /></span>
                </button>
              ))}
              {filteredSearch.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-6 italic font-sans">未找到匹配的采购参数或页面。</p>
              )}
            </div>
          </div>
        </div>
      )}

      <aside className={`fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 w-64 z-40 transform lg:translate-x-0 transition-transform duration-300 flex flex-col justify-between ${
        mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`} id="sidebar-panel">
        
        <div className="flex flex-col flex-1 min-h-0">
          
          <div className="p-4 border-b border-slate-800 relative">
            <div 
              onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              className="flex items-center justify-between p-2 hover:bg-slate-800/60 transition-colors duration-200 rounded-md cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="text-base bg-slate-800 w-7 h-7 rounded-sm flex items-center justify-center border border-slate-700">
                  {selectedCompany.logo}
                </span>
                <div>
                  <h2 className="text-xs font-semibold text-white tracking-tight">{selectedCompany.name}</h2>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{selectedCompany.code}</p>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {showCompanyMenu && (
              <div className="absolute left-4 right-4 top-16 bg-slate-800 border border-slate-700 p-1.5 rounded-md shadow-lg z-50 text-xs text-slate-300">
                {TENANT_COMPANIES.map((company, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedCompany(company);
                      setShowCompanyMenu(false);
                    }}
                    className="w-full text-left p-2 hover:bg-slate-700/60 transition-colors rounded-sm flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-200">{company.name} ({company.code})</span>
                    <span>{company.logo}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5 scrollbar-none">
            {[
              { label: "数据中心", view: ViewType.DASHBOARD, icon: <LayoutDashboard className="w-4 h-4" /> },
              { label: "询盘分析", view: ViewType.INQUIRY_ANALYZER, icon: <Zap className="w-4 h-4" /> },
              { label: "智能报价", view: ViewType.QUOTATION_CENTER, icon: <Calculator className="w-4 h-4" /> },
              { label: "客户管理", view: ViewType.CRM_CLIENTS, icon: <Users className="w-4 h-4" /> },
              { label: "产品报价与供应", view: ViewType.COST_ESTIMATOR, icon: <Briefcase className="w-4 h-4" /> },
              { label: "外贸获客", view: ViewType.MAPS_LEAD_RADAR, icon: <Compass className="w-4 h-4" /> },
              { label: "跟进文案", view: ViewType.FOLLOW_UP, icon: <Clock className="w-4 h-4" /> },
              { label: "形式发票", view: ViewType.DOCUMENT_CENTER, icon: <FileText className="w-4 h-4" /> },
              { label: "产品数据", view: ViewType.PRODUCT_LIBRARY, icon: <Database className="w-4 h-4" /> },
              { label: "智能采购", view: ViewType.SUPPLY_CHAIN, icon: <Sparkles className="w-4 h-4" /> }
            ].map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => { setActiveView(item.view); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium transition-all rounded-md text-left ${
                    isActive 
                      ? "bg-slate-800 text-white font-semibold" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                  }`}
                >
                  <span className={isActive ? "text-white" : "text-slate-400"}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-between items-center text-xs text-slate-400 font-sans">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-xs border border-slate-700">
              SM
            </span>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-slate-200 truncate font-sans">采购运营主管</h4>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">songziming0831@g...</p>
            </div>
          </div>
          <HelpCircle className="w-4 h-4 text-slate-400 hover:text-slate-200 cursor-pointer transition-colors shrink-0" />
        </div>

      </aside>

      
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        
        
        <header className="h-14 bg-white border-b-[0.5px] border-slate-200 px-5 flex items-center justify-between shrink-0 sticky top-0 z-30" id="header-toolbar">
          
          <div className="flex items-center gap-4">
            
            <button 
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden p-1.5 border-[0.5px] border-slate-200 text-slate-600 rounded-sm hover:bg-slate-50"
            >
              {mobileSidebarOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
            </button>

            
            <div className="flex items-center space-x-2 text-xs font-medium">
              <span className="text-slate-400">企业采购管理</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <span className="text-slate-800 font-semibold uppercase tracking-wide">
                {activeView === ViewType.DASHBOARD ? "出口指挥中心" : 
                 activeView === ViewType.INQUIRY_ANALYZER ? "AI 询盘深度解析" :
                 activeView === ViewType.QUOTATION_CENTER ? "BOM 成本计价与报价" :
                 activeView === ViewType.CRM_CLIENTS ? "客户 CRM 数据库" :
                 activeView === ViewType.COST_ESTIMATOR ? "AI 智能产品估算报价 (MVP)" :
                 activeView === ViewType.MAPS_LEAD_RADAR ? "地图雷达获客" :
                 activeView === ViewType.FOLLOW_UP ? "AI 跟进文案生成器" :
                 activeView === ViewType.DOCUMENT_CENTER ? "形式/商业发票文档" :
                 activeView === ViewType.PRODUCT_LIBRARY ? "产品资料库" :
                 activeView === ViewType.AI_COPILOT ? "Seraphina AI 智能采购工作区" :
                 "Prisma 数据库架构蓝图"}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            
            {/* Global cross-module product anchor state input */}
            <div className="flex items-center gap-2 bg-slate-50 border border-[#E5E7EB] rounded-sm px-2.5 py-1 shrink-0">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1 font-sans">
                <span className="text-gold-600 font-display">⚓</span>
                <span>商品锚定</span>
              </span>
              <input
                type="text"
                value={currentEstimatedProduct}
                onChange={(e) => setCurrentEstimatedProduct(e.target.value)}
                placeholder="输入任意商品关键词..."
                className="bg-white border border-[#E5E7EB] text-xs px-2 py-0.5 rounded-sm outline-none text-slate-800 font-semibold w-32 sm:w-44 focus:border-slate-400 transition-all font-sans"
              />
            </div>
            
            <div 
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex items-center gap-2.5 px-3 py-1.5 border-[0.5px] border-slate-200 hover:border-gold-500/40 bg-slate-50/50 hover:bg-white text-xs text-slate-400 hover:text-slate-600 rounded-sm cursor-pointer transition-all w-48 lg:w-56"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-1 text-left font-sans text-[11px]">搜索采购资源与指令...</span>
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 text-[9px] font-mono rounded-sm text-slate-400 font-semibold shadow-xs">⌘K</kbd>
            </div>

            
            <button 
              onClick={() => setActiveView(ViewType.DASHBOARD)}
              className="p-2 border-[0.5px] border-slate-200 hover:border-gold-500/30 text-slate-500 hover:text-slate-800 rounded-sm relative bg-white transition-all duration-300"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
            </button>

          </div>

        </header>

        
        <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto" id="main-content-flow">
          {activeView === ViewType.DASHBOARD && (
            <Dashboard 
              onNavigate={(view) => setActiveView(view)} 
              setSelectedCustomerName={setSelectedCustomerName} 
            />
          )}
          {activeView === ViewType.INQUIRY_ANALYZER && <InquiryAnalyzer />}
          {activeView === ViewType.QUOTATION_CENTER && <QuotationCenter />}
          {activeView === ViewType.CRM_CLIENTS && (
            <CRMView 
              currentEstimatedProduct={currentEstimatedProduct} 
              setCurrentEstimatedProduct={setCurrentEstimatedProduct} 
              initialSubTab="crm" 
            />
          )}
          {activeView === ViewType.COST_ESTIMATOR && (
            <CostEstimator 
              currentEstimatedProduct={currentEstimatedProduct} 
              setCurrentEstimatedProduct={setCurrentEstimatedProduct} 
            />
          )}
          {activeView === ViewType.SUPPLY_CHAIN && (
            <CRMView 
              currentEstimatedProduct={currentEstimatedProduct} 
              setCurrentEstimatedProduct={setCurrentEstimatedProduct} 
              initialSubTab="sourcing" 
            />
          )} 
          {activeView === ViewType.FOLLOW_UP && (
            <FollowUp preselectedCustomerName={selectedCustomerName} />
          )}
          {activeView === ViewType.DOCUMENT_CENTER && <DocumentCenter />}
          {activeView === ViewType.PRODUCT_LIBRARY && <ProductLibrary />}
          {activeView === ViewType.MAPS_LEAD_RADAR && <MapsLeadRadar />}
          {activeView === ViewType.AI_COPILOT && <AICopilot />}
          {activeView === ViewType.TECH_BLUEPRINT && <TechBlueprint />}
        </main>

      </div>

    </div>
  );
}
