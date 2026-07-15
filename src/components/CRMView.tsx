import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  MapPin, 
  Mail, 
  Phone, 
  ExternalLink, 
  Briefcase, 
  TrendingUp, 
  MessageSquare, 
  FileText, 
  ShoppingBag, 
  ChevronRight,
  Filter,
  Layers,
  ArrowUpRight,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Customer, CustomerDetail } from "../types";

const DEMO_CUSTOMERS: Customer[] = [
  { id: "cust-1", name: "Siobhan O'Connor", company: "Éire Beauty Group", country: "爱尔兰 (Ireland)", countryCode: "IE", email: "siobhan@eirebeauty.ie", whatsapp: "+353 87 123 4567", source: "阿里询盘 (Alibaba)", status: "NEGOTIATING", createdAt: "2026-07-01" },
  { id: "cust-2", name: "Lucas Meyer", company: "Vitra Sourcing", country: "德国 (Germany)", countryCode: "DE", email: "l.meyer@vitrasourcing.de", whatsapp: "+49 172 9876543", source: "广交会展会", status: "QUOTED", createdAt: "2026-06-28" },
  { id: "cust-3", name: "Austin Wood", company: "SustainPack US", country: "美国 (United States)", countryCode: "US", email: "a.wood@sustainpack.com", whatsapp: "+1 (555) 342-9988", source: "自主开发", status: "WON", createdAt: "2026-05-15" },
  { id: "cust-4", name: "Khalid Al-Mansoori", company: "Aura Premium Goods", country: "阿联酋迪拜 (UAE)", countryCode: "AE", email: "khalid@aurapremium.ae", whatsapp: "+971 50 888 7766", source: "阿里询盘 (Alibaba)", status: "SAMPLED", createdAt: "2026-07-03" },
  { id: "cust-5", name: "Haruto Sato", company: "Koyoto Sourcing", country: "日本 (Japan)", countryCode: "JP", email: "sato@kyotosource.co.jp", whatsapp: "+81 90 5555 4433", source: "谷歌官网 SEO", status: "NEW", createdAt: "2026-07-08" },
];

const DEMO_CUSTOMER_DETAILS: Record<string, CustomerDetail> = {
  "cust-1": {
    customer: DEMO_CUSTOMERS[0],
    chatHistory: [
      { id: "ch-1", sender: "client", text: "We need custom Corten steel tapered planters with antique pre-rusting finish. What is the MOQ?", time: "2026-07-01 14:32" },
      { id: "ch-2", sender: "agent", text: "Hello Siobhan, standard custom Corten steel planters start at 200 units. We use genuine ASTM A588 weathering steel.", time: "2026-07-01 15:10" },
      { id: "ch-3", sender: "client", text: "Excellent. Can you send a quick sample to Dublin? We will cover freight.", time: "2026-07-02 09:40" },
      { id: "ch-4", sender: "ai", text: "AI 助理代拟: We have arranged an express courier dispatch for the sample. Freight estimated at $35 DDP. Code: IE-981A.", time: "2026-07-02 10:05" }
    ],
    quotations: [
      { id: "q-1", code: "QT-EIRE-901", date: "2026-07-02", amount: 4850, status: "客户审核中" }
    ],
    orders: [],
    followups: [
      { id: "f-1", date: "2026-07-05", trigger: "自动查询样品投递妥投状态", channel: "Email", text: "确认定制耐候钢景观花盆样品是否已安全投递至爱尔兰 Éire Beauty 总部。", status: "SENT" }
    ]
  },
  "cust-2": {
    customer: DEMO_CUSTOMERS[1],
    chatHistory: [
      { id: "ch-5", sender: "client", text: "Please send quotation for SCRN-180-C-15. Sourcing quantity 5,000 units.", time: "2026-06-28 11:22" },
      { id: "ch-6", sender: "agent", text: "Working on Inland port rates now. Will deliver FOB Ningbo quote shortly.", time: "2026-06-28 12:40" }
    ],
    quotations: [
      { id: "q-2", code: "QT-VIT-802", date: "2026-06-28", amount: 84500, status: "已发报价" }
    ],
    orders: [],
    followups: [
      { id: "f-2", date: "2026-07-01", trigger: "报价单超时自动跟进 (3天)", channel: "WhatsApp", text: "Lucas 先生您好，关于为您精算的耐候钢雕花屏风 FOB 离岸价是否符合预期？如有需要，我们可为您提供到不莱梅港的 CIF 海运费预算。", status: "SENT" }
    ]
  },
  "cust-3": {
    customer: DEMO_CUSTOMERS[2],
    chatHistory: [
      { id: "ch-7", sender: "client", text: "The contract is signed. Sourcing wire sent.", time: "2026-05-15 16:30" },
      { id: "ch-8", sender: "agent", text: "Payment received. Factory commencing Corten steel raw material blanking.", time: "2026-05-16 09:12" }
    ],
    quotations: [
      { id: "q-3", code: "QT-SUST-505", date: "2026-05-12", amount: 125000, status: "已签合同" }
    ],
    orders: [
      { id: "o-1", orderNo: "ORD-980012", date: "2026-05-16", amount: 125000, profit: 24200, status: "已发大货" }
    ],
    followups: []
  },
  "cust-4": {
    customer: DEMO_CUSTOMERS[3],
    chatHistory: [
      { id: "ch-9", sender: "client", text: "Corten planter samples reached. Scent slots fit perfectly. We need to finalize contract.", time: "2026-07-03 10:15" }
    ],
    quotations: [
      { id: "q-4", code: "QT-AURA-122", date: "2026-07-04", amount: 22400, status: "草案中" }
    ],
    orders: [],
    followups: []
  },
  "cust-5": {
    customer: DEMO_CUSTOMERS[4],
    chatHistory: [
      { id: "ch-10", sender: "client", text: "Inquiry: Spiked Lawn Edging Borders MOQ and catalogs.", time: "2026-07-08 09:00" }
    ],
    quotations: [],
    orders: [],
    followups: []
  }
};

const CUSTOMERS: Customer[] = [];
const CUSTOMER_DETAILS: Record<string, CustomerDetail> = {};

export interface Supplier1688 {
  id: string;
  supplierName: string;
  productName: string;
  price: number;
  moq: number;
  leadTime: number;
  link: string;
  imageUrl: string;
  location?: string;
  sales?: number;
  tiers: { qty: string; price: number }[];
}

export async function fetch1688Suppliers(keyword: string): Promise<Supplier1688[]> {
  try {
    const res = await fetch(`/api/sourcing/1688?q=${encodeURIComponent(keyword)}`);
    const data = await res.json();
    if (data && data.success && Array.isArray(data.items)) {
      return data.items;
    }
  } catch (error) {
    console.error("Failed to fetch 1688 suppliers from proxy:", error);
  }
  const cleanKeyword = keyword ? keyword.trim() : "景观花箱/五金护栏";
  return [
    {
      id: "local-fallback-1",
      supplierName: `浙江义乌市精工 ${cleanKeyword} 制品智造厂`,
      productName: `高规格外贸级 ${cleanKeyword} (源头跨境大厂直供)`,
      price: 8.5,
      moq: 100,
      leadTime: 7,
      link: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(cleanKeyword)}`,
      imageUrl: "📦",
      location: "浙江省义乌市",
      sales: 1500,
      tiers: [
        { qty: "≥100 个", price: 8.5 },
        { qty: "≥500 个", price: 7.2 },
        { qty: "≥1500 个", price: 6.5 }
      ]
    }
  ];
}

export default function CRMView({
  currentEstimatedProduct,
  setCurrentEstimatedProduct,
  initialSubTab = "crm"
}: {
  currentEstimatedProduct: string;
  setCurrentEstimatedProduct: (val: string) => void;
  initialSubTab?: "crm" | "sourcing";
}) {
  const [activeSubTab, setActiveSubTab] = useState<"crm" | "sourcing">(initialSubTab);
  
  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMemoText, setNewMemoText] = useState("");
  const [newMemoMilestone, setNewMemoMilestone] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    country: "",
    email: "",
    whatsapp: "",
    source: "Alibaba",
    status: "NEW" as 'NEW' | 'QUOTED' | 'SAMPLED' | 'NEGOTIATING' | 'WON',
    notesContent: "",
    milestoneDate: ""
  });
  
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseCustomers = isDemoActive ? DEMO_CUSTOMERS : [];
    const local = localStorage.getItem("imported_radar_customers");
    if (local) {
      try {
        const parsed = JSON.parse(local) as Customer[];
        const uniqueParsed = parsed.filter(pc => !baseCustomers.some(c => c.id === pc.id));
        return [...baseCustomers, ...uniqueParsed];
      } catch (e) {
        return baseCustomers;
      }
    }
    return baseCustomers;
  });

  const [customerDetails, setCustomerDetails] = useState<Record<string, CustomerDetail>>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseDetails = isDemoActive ? DEMO_CUSTOMER_DETAILS : {};
    const local = localStorage.getItem("imported_radar_customer_details");
    if (local) {
      try {
        const parsed = JSON.parse(local) as Record<string, CustomerDetail>;
        return { ...baseDetails, ...parsed };
      } catch (e) {
        return baseDetails;
      }
    }
    return baseDetails;
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseCustomers = isDemoActive ? DEMO_CUSTOMERS : [];
    const local = localStorage.getItem("imported_radar_customers");
    let allCusts = [...baseCustomers];
    if (local) {
      try {
        const parsed = JSON.parse(local) as Customer[];
        const uniqueParsed = parsed.filter(pc => !baseCustomers.some(c => c.id === pc.id));
        allCusts = [...baseCustomers, ...uniqueParsed];
      } catch (e) {}
    }
    return allCusts[0]?.id || null;
  });

  const [detailTab, setDetailTab] = useState<"chat" | "quote" | "order" | "follow">("chat");
  const [searchQuery, setSearchQuery] = useState("");
  const [resolvedTasks, setResolvedTasks] = useState<string[]>([]);

  const [supplyChainItems, setSupplyChainItems] = useState<Supplier1688[]>([]);
  const [isSourcingLoading, setIsSourcingLoading] = useState(false);

  useEffect(() => {
    const handleReload = () => {
      const isDemoActive = localStorage.getItem("demo_data_active") === "true";
      const baseCustomers = isDemoActive ? DEMO_CUSTOMERS : [];
      const localCust = localStorage.getItem("imported_radar_customers");
      let loadedCust = baseCustomers;
      if (localCust) {
        try {
          const parsed = JSON.parse(localCust) as Customer[];
          const uniqueParsed = parsed.filter(pc => !baseCustomers.some(c => c.id === pc.id));
          loadedCust = [...baseCustomers, ...uniqueParsed];
        } catch (e) {}
      }
      setCustomers(loadedCust);

      const baseDetails = isDemoActive ? DEMO_CUSTOMER_DETAILS : {};
      const localDetails = localStorage.getItem("imported_radar_customer_details");
      let loadedDetails = baseDetails;
      if (localDetails) {
        try {
          const parsed = JSON.parse(localDetails) as Record<string, CustomerDetail>;
          loadedDetails = { ...baseDetails, ...parsed };
        } catch (e) {}
      }
      setCustomerDetails(loadedDetails);

      if (loadedCust.length > 0) {
        setSelectedCustomerId(prev => {
          if (prev && loadedCust.some(c => c.id === prev)) return prev;
          return loadedCust[0].id;
        });
      } else {
        setSelectedCustomerId(null);
      }
    };

    window.addEventListener("app_data_changed", handleReload);
    window.addEventListener("storage", handleReload);
    return () => {
      window.removeEventListener("app_data_changed", handleReload);
      window.removeEventListener("storage", handleReload);
    };
  }, []);

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setIsSourcingLoading(true);
    fetch1688Suppliers(currentEstimatedProduct).then((items) => {
      setSupplyChainItems(items);
      setIsSourcingLoading(false);
    });
  }, [currentEstimatedProduct]);

  const getCustomerUrgency = (cust: Customer): { level: "Red" | "Yellow" | "Blue" | "None"; reason: string } => {
    const notes = (cust.notes || "").toLowerCase();
    const timeline = cust.notesTimeline || [];
    
    const redKeywords = ["urgent", "overdue", "milestone", "紧急", "延期", "逾期", "立即跟进"];
    const yellowKeywords = ["expect payment", "payment milestone", "打款", "付款", "预计", "15th", "定金"];
    const blueKeywords = ["sample", "quoted", "询问", "询盘", "打样", "报价"];

    const today = new Date().toISOString().split("T")[0];
    for (const t of timeline) {
      if (t.milestoneDate) {
        if (t.milestoneDate < today) {
          return { level: "Red", reason: `里程碑逾期 (${t.milestoneDate})` };
        } else if (t.milestoneDate === today) {
          return { level: "Red", reason: "今日付款截止" };
        } else {
          const diffTime = Math.abs(new Date(t.milestoneDate).getTime() - new Date(today).getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays <= 3) {
            return { level: "Yellow", reason: `${diffDays}天内付款节点` };
          }
        }
      }
    }

    let hasRed = redKeywords.some(kw => notes.includes(kw));
    let hasYellow = yellowKeywords.some(kw => notes.includes(kw));
    let hasBlue = blueKeywords.some(kw => notes.includes(kw));

    for (const t of timeline) {
      const content = t.content.toLowerCase();
      if (redKeywords.some(kw => content.includes(kw))) hasRed = true;
      if (yellowKeywords.some(kw => content.includes(kw))) hasYellow = true;
      if (blueKeywords.some(kw => content.includes(kw))) hasBlue = true;
    }

    if (hasRed || cust.status === "NEW") {
      return { level: "Red", reason: cust.status === "NEW" ? "新询盘未跟进" : "高优先级紧急事项" };
    }
    if (hasYellow || cust.status === "NEGOTIATING" || cust.status === "QUOTED") {
      return { level: "Yellow", reason: "商谈与付款推进中" };
    }
    if (hasBlue || cust.status === "SAMPLED") {
      return { level: "Blue", reason: "打样及常规交互" };
    }

    return { level: "None", reason: "暂无挂起事件" };
  };

  const handleResolveOverdue = (taskId: string) => {
    setResolvedTasks([...resolvedTasks, taskId]);
  };

  const getOverdueTasks = () => {
    const today = new Date().toISOString().split("T")[0];
    const list: any[] = [];

    if (!resolvedTasks.includes("default-overdue-1")) {
      list.push({
        id: "default-overdue-1",
        customerName: "Siobhan O'Connor",
        company: "Éire Beauty Group",
        content: "买家预计于 10 号前打款花盆样板费 $350，至今仍未到账，需催款跟进。",
        daysOverdue: 1,
        milestoneDate: "2026-07-10"
      });
    }

    if (!resolvedTasks.includes("default-overdue-2")) {
      list.push({
        id: "default-overdue-2",
        customerName: "Marcus Vance",
        company: "Vance Logistics Ltd",
        content: "原定于 8 号前发送最新的耐候钢护栏定制一揽子打板报价，仍未发出。",
        daysOverdue: 3,
        milestoneDate: "2026-07-08"
      });
    }

    customers.forEach(cust => {
      if (cust.notesTimeline) {
        cust.notesTimeline.forEach(t => {
          if (t.milestoneDate && t.milestoneDate < today) {
            const taskId = `overdue-${t.id}`;
            if (!resolvedTasks.includes(taskId)) {
              const diffTime = Math.abs(new Date(today).getTime() - new Date(t.milestoneDate).getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              list.push({
                id: taskId,
                customerName: cust.name,
                company: cust.company,
                content: t.content,
                daysOverdue: diffDays,
                milestoneDate: t.milestoneDate
              });
            }
          }
        });
      }
    });

    return list;
  };

  const overdueTasks = getOverdueTasks();

  const handleRowClick = (id: string) => {
    setSelectedCustomerId(id);
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/crm/customers/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          company: formData.company,
          country: formData.country,
          countryCode: "US",
          email: formData.email,
          whatsapp: formData.whatsapp,
          source: formData.source,
          status: formData.status,
          notes: formData.notesContent,
          notesTimeline: formData.notesContent ? [{
            id: `timeline-${Date.now()}`,
            date: new Date().toISOString().split("T")[0],
            content: formData.notesContent,
            milestoneDate: formData.milestoneDate
          }] : []
        })
      });

      const data = await response.json();
      if (data.success && data.customer) {
        const newCust = data.customer;
        const updatedList = [...customers, newCust];
        setCustomers(updatedList);
        
        const localList = updatedList.filter(c => !CUSTOMERS.some(oc => oc.id === c.id));
        localStorage.setItem("imported_radar_customers", JSON.stringify(localList));

        const updatedDetails = { ...customerDetails };
        updatedDetails[newCust.id] = {
          customer: newCust,
          chatHistory: [
            { id: `ch-${Date.now()}-1`, sender: "agent", text: "已为买家创建交易专属 CRM 深度档案。", time: new Date().toISOString().replace("T", " ").slice(0, 16) }
          ],
          quotations: [],
          orders: [],
          followups: []
        };
        setCustomerDetails(updatedDetails);
        localStorage.setItem("imported_radar_customer_details", JSON.stringify(updatedDetails));

        setFormData({
          name: "",
          company: "",
          country: "",
          email: "",
          whatsapp: "",
          source: "Alibaba",
          status: "NEW",
          notesContent: "",
          milestoneDate: ""
        });
        setIsModalOpen(false);
        setSelectedCustomerId(newCust.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMemo = (customerId: string) => {
    if (!newMemoText.trim()) return;
    
    const updatedCustomers = customers.map(cust => {
      if (cust.id === customerId) {
        const timeline = cust.notesTimeline || [];
        return {
          ...cust,
          notesTimeline: [
            ...timeline,
            {
              id: `note-${Date.now()}`,
              date: new Date().toISOString().split("T")[0],
              content: newMemoText,
              milestoneDate: newMemoMilestone
            }
          ]
        };
      }
      return cust;
    });

    setCustomers(updatedCustomers);
    
    const localList = updatedCustomers.filter(c => !CUSTOMERS.some(oc => oc.id === c.id));
    localStorage.setItem("imported_radar_customers", JSON.stringify(localList));

    const updatedDetails = { ...customerDetails };
    if (updatedDetails[customerId]) {
      const custObj = updatedCustomers.find(c => c.id === customerId)!;
      updatedDetails[customerId] = {
        ...updatedDetails[customerId],
        customer: custObj
      };
      setCustomerDetails(updatedDetails);
      localStorage.setItem("imported_radar_customer_details", JSON.stringify(updatedDetails));
    }

    setNewMemoText("");
    setNewMemoMilestone("");
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeDetail = selectedCustomerId ? customerDetails[selectedCustomerId] : null;

  return (
    <div className="space-y-6 animate-fade-in" id="crm-sourcing-panel">
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-[#E5E7EB] pb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            客户关系管理与 1688 跨境供货监控
          </h1>
        </div>

        <div className="mt-4 md:mt-0 flex bg-white p-1 rounded-sm border border-[#E5E7EB] text-xs font-medium">
          <button
            onClick={() => setActiveSubTab("crm")}
            className={`px-4 py-1.5 rounded-sm transition-all ${
              activeSubTab === "crm" 
                ? "bg-slate-100 text-slate-950 font-semibold" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            B2B 客户管理 (CRM)
          </button>
          <button
            onClick={() => setActiveSubTab("sourcing")}
            className={`px-4 py-1.5 rounded-sm transition-all ${
              activeSubTab === "sourcing" 
                ? "bg-slate-100 text-slate-950 font-semibold" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            1688 跨境供货监控
          </button>
        </div>
      </div>

      {activeSubTab === "crm" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-sm p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-[#E5E7EB] flex justify-between items-center gap-2">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="搜索海外买家、公司、国家..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-[#E5E7EB] pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none rounded-sm focus:border-gold-500/40 focus:bg-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 border border-[#E5E7EB] hover:border-gold-500/40 rounded-sm bg-white text-slate-500 transition-colors">
                    <Filter className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-slate-950 hover:bg-gold-600 hover:text-slate-950 text-white font-sans text-xs px-3.5 py-1.5 rounded-sm transition-colors font-semibold flex items-center gap-1 shrink-0"
                  >
                    + 新增客群
                  </button>
                </div>
              </div>
  
              <div className="my-4 p-4 bg-white border border-red-200 rounded-sm space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 text-rose-700 font-sans text-xs font-semibold">
                    <span className="animate-pulse">🚨</span>
                    <span>跨境商机流失预警: 逾期未跟进任务 ({overdueTasks.length} 项)</span>
                  </div>
                  <span className="text-[9px] bg-rose-50 text-rose-800 border border-rose-200 px-1.5 py-0.5 rounded-sm font-mono font-bold">商机流失高风险</span>
                </div>
                
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {overdueTasks.map((task) => (
                    <div key={task.id} className="bg-white p-2.5 border border-[#E5E7EB] rounded-sm flex justify-between items-center text-[11px] hover:border-rose-300 transition-colors gap-4">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-slate-800 font-sans font-semibold">{task.customerName}</strong>
                          <span className="text-[9px] text-slate-400 font-mono truncate">({task.company})</span>
                          <span className="text-[9px] bg-red-50 text-red-600 px-1.5 rounded-xs font-mono font-semibold border border-red-100 shrink-0">逾期 {task.daysOverdue} 天</span>
                        </div>
                        <p className="text-slate-500 font-sans leading-tight text-[10px] truncate">{task.content}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResolveOverdue(task.id)}
                        className="bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 text-[10px] px-2.5 py-0.5 rounded-sm transition-all font-semibold whitespace-nowrap shrink-0"
                      >
                        标记已跟进
                      </button>
                    </div>
                  ))}
                  {overdueTasks.length === 0 && (
                    <p className="text-center text-[11px] text-slate-400 py-2 italic">暂无任何逾期任务，所有客户都在高效跟进中！</p>
                  )}
                </div>
              </div>
  
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] bg-slate-50 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 font-semibold">海外买家姓名</th>
                      <th className="py-3 px-4 font-semibold">公司 / 目标市场</th>
                      <th className="py-3 px-4 font-semibold">来源渠道</th>
                      <th className="py-3 px-4 font-semibold">交易阶段</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-xs">
                    {filteredCustomers.map((cust) => (
                      <tr 
                        key={cust.id}
                        onClick={() => handleRowClick(cust.id)}
                        className={`cursor-pointer hover:bg-slate-50 transition-colors ${
                          selectedCustomerId === cust.id ? "bg-slate-50 font-medium" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display font-semibold text-slate-900">{cust.name}</span>
                            {(() => {
                              const urgency = getCustomerUrgency(cust);
                              if (urgency.level === "Red") {
                                return <span className="bg-rose-50 text-rose-700 border border-rose-200 text-[9px] px-1.5 py-0.2 rounded-xs font-mono flex items-center gap-0.5 shrink-0">🚨 {urgency.reason}</span>;
                              } else if (urgency.level === "Yellow") {
                                return <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[9px] px-1.5 py-0.2 rounded-xs font-mono flex items-center gap-0.5 shrink-0">⚠️ {urgency.reason}</span>;
                              } else if (urgency.level === "Blue") {
                                return <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[9px] px-1.5 py-0.2 rounded-xs font-mono flex items-center gap-0.5 shrink-0">💬 {urgency.reason}</span>;
                              }
                              return null;
                            })()}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">{cust.email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-700 font-sans font-medium">{cust.company}</div>
                          <div className="text-[10px] text-slate-400 font-sans flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-gold-500 shrink-0" />
                            {cust.country} ({cust.countryCode})
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 font-sans">{cust.source}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 text-[10px] font-mono rounded-sm border ${
                            cust.status === "WON" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            cust.status === "NEGOTIATING" ? "bg-gold-50 text-gold-700 border-gold-100" :
                            cust.status === "SAMPLED" ? "bg-purple-50 text-purple-700 border-purple-100" :
                            cust.status === "QUOTED" ? "bg-blue-50 text-blue-700 border-blue-100" :
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}>
                            {cust.status === "WON" ? "已成交 WON" :
                             cust.status === "NEGOTIATING" ? "商谈中 NEGOTIATING" :
                             cust.status === "SAMPLED" ? "已寄样 SAMPLED" :
                             cust.status === "QUOTED" ? "已报价 QUOTED" : "新询盘 NEW"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#E5E7EB] text-[10px] text-slate-400 font-mono flex justify-between items-center">
              <span>共加载 {filteredCustomers.length} 个海外客户名录</span>
              <span>已连接 SGS 认证优质供应链企业厂</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-sm p-6 space-y-6 flex flex-col justify-between">
            {activeDetail ? (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-start border-b border-[#E5E7EB] pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-gold-600 uppercase tracking-widest font-semibold">客户深度交易档案</span>
                    <h3 className="font-display font-semibold text-slate-900 text-base">{activeDetail.customer.name}</h3>
                    <p className="text-xs text-slate-500 font-sans font-medium">{activeDetail.customer.company}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-mono rounded-sm border ${
                    activeDetail.customer.status === "WON" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                    activeDetail.customer.status === "NEGOTIATING" ? "bg-gold-50 text-gold-700 border-gold-100" :
                    "bg-slate-100 text-slate-600 border-slate-200"
                  }`}>
                    {activeDetail.customer.status === "WON" ? "已签约" : "商谈中"}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-sans text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{activeDetail.customer.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{activeDetail.customer.whatsapp}</span>
                  </div>
                </div>

                <div className="flex border-b border-[#E5E7EB] text-[11px] font-semibold font-sans">
                  <button 
                    onClick={() => setDetailTab("chat")}
                    className={`flex-1 text-center pb-2 border-b-2 transition-all ${
                      detailTab === "chat" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    沟通日志
                  </button>
                  <button 
                    onClick={() => setDetailTab("quote")}
                    className={`flex-1 text-center pb-2 border-b-2 transition-all ${
                      detailTab === "quote" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    历史报价
                  </button>
                  <button 
                    onClick={() => setDetailTab("order")}
                    className={`flex-1 text-center pb-2 border-b-2 transition-all ${
                      detailTab === "order" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    大货订单
                  </button>
                  <button 
                    onClick={() => setDetailTab("follow")}
                    className={`flex-1 text-center pb-2 border-b-2 transition-all ${
                      detailTab === "follow" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    跟进提醒
                  </button>
                </div>

                <div className="min-h-[220px]">
                  {detailTab === "chat" && (
                    <div className="space-y-3.5">
                      {activeDetail.chatHistory.map((ch) => (
                        <div 
                          key={ch.id}
                          className={`flex flex-col p-4 rounded-sm text-xs ${
                            ch.sender === "client" 
                              ? "bg-slate-50 border border-[#E5E7EB] text-slate-800" 
                              : ch.sender === "ai"
                              ? "bg-gold-50/50 border border-gold-200 text-gold-700"
                              : "bg-slate-900 text-white"
                          }`}
                        >
                          <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 mb-1">
                            <span className="font-semibold uppercase tracking-wider">
                              {ch.sender === "client" ? "买家" : ch.sender === "ai" ? "外贸 AI 助理" : "我方外贸业务员"}
                            </span>
                            <span>{ch.time}</span>
                          </div>
                          <p className="leading-relaxed font-sans">{ch.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {detailTab === "quote" && (
                    <div className="space-y-2">
                      {activeDetail.quotations.map((q) => (
                        <div key={q.id} className="p-4 border border-[#E5E7EB] bg-white rounded-sm flex justify-between items-center text-xs">
                          <div>
                            <div className="font-semibold text-slate-900">{q.code}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">创建于: {q.date}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-semibold text-slate-900">${q.amount.toLocaleString()}</div>
                            <div className="text-[10px] text-amber-600 font-semibold mt-0.5">{q.status}</div>
                          </div>
                        </div>
                      ))}
                      {activeDetail.quotations.length === 0 && (
                        <p className="text-center text-xs text-slate-400 py-6 italic">暂无历史报价。点击顶部报价菜单为客户新建报价。</p>
                      )}
                    </div>
                  )}

                  {detailTab === "order" && (
                    <div className="space-y-2">
                      {activeDetail.orders.map((o) => (
                        <div key={o.id} className="p-4 border border-[#E5E7EB] bg-white rounded-sm space-y-1.5 text-xs">
                          <div className="flex justify-between items-center">
                            <strong className="text-slate-900 font-mono">{o.orderNo}</strong>
                            <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-mono rounded-xs">{o.status}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] text-slate-500">
                            <div>合同额: <span className="text-slate-800 font-semibold">${o.amount.toLocaleString()}</span></div>
                            <div className="text-right">预估利润: <span className="text-emerald-600 font-semibold">${o.profit.toLocaleString()}</span></div>
                          </div>
                        </div>
                      ))}
                      {activeDetail.orders.length === 0 && (
                        <p className="text-center text-xs text-slate-400 py-6 italic">暂无大货交易订单纪录。</p>
                      )}
                    </div>
                  )}

                  {detailTab === "follow" && (
                    <div className="space-y-4">
                      <div className="space-y-2 bg-slate-50 border border-[#E5E7EB] p-4 rounded-sm">
                        <span className="text-[10px] font-bold text-slate-600 block uppercase">添加客户交易备忘 / 付款里程碑节点</span>
                        <div className="space-y-3">
                          <textarea
                            value={newMemoText}
                            onChange={(e) => setNewMemoText(e.target.value)}
                            placeholder="输入要保存的备忘场景。例如: 买家表示需下周二前安排寄样，若合格可于15日打款..."
                            className="w-full bg-white border border-[#E5E7EB] rounded-sm p-2 text-xs outline-none focus:border-slate-400 resize-none h-16"
                          />
                          <div className="flex justify-between items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-medium text-slate-500">设置付款截止期:</span>
                              <input
                                type="date"
                                value={newMemoMilestone}
                                onChange={(e) => setNewMemoMilestone(e.target.value)}
                                className="bg-white border border-[#E5E7EB] rounded-sm text-[10px] p-1 text-slate-700 outline-none font-mono"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddMemo(activeDetail.customer.id)}
                              className="bg-slate-950 hover:bg-gold-600 hover:text-slate-950 text-white text-[10px] px-3 py-1.5 rounded-sm transition-colors font-semibold"
                            >
                              保存备忘
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider font-sans border-b border-[#E5E7EB] pb-1 flex items-center gap-1.5">
                          <span>⏰</span> 系统自动跟进提醒
                        </h4>
                        <div className="space-y-2">
                          {activeDetail.followups.map((f) => (
                            <div key={f.id} className="p-3 border border-[#E5E7EB] bg-slate-50/50 rounded-sm space-y-1.5 text-xs">
                              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                                <span>触发事件: {f.trigger}</span>
                                <span>{f.date}</span>
                              </div>
                              <p className="text-slate-600 leading-normal font-sans font-medium">{f.text}</p>
                              <div className="flex justify-between items-center pt-1">
                                <span className="text-[10px] font-mono px-1.5 bg-slate-100 text-slate-600 border border-[#E5E7EB] rounded-sm">{f.channel}</span>
                                <span className="text-[10px] text-emerald-600 font-semibold font-mono">{f.status}</span>
                              </div>
                            </div>
                          ))}
                          {activeDetail.followups.length === 0 && (
                            <p className="text-center text-xs text-slate-400 py-4 italic">暂无挂起的后续跟进提醒。</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 pt-16 italic">请在左侧列表中点击选择一位采购商以查看日志详情。</p>
            )}

            <div className="border-t border-[#E5E7EB] pt-4 mt-4 flex gap-2">
              <button className="flex-1 bg-slate-950 hover:bg-gold-600 text-white font-sans text-xs py-2 rounded-sm transition-colors text-center font-semibold">
                查看 SGS 深度验厂与资质报告 (PDF)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in" id="sourcing-panel">
          
          <div className="bg-white border border-[#E5E7EB] p-6 rounded-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <span className="text-gold-600">🎯</span>
                  <span>1688 跨境源头采选决策舱</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  实时检索中国产业带一手制造源头批发价，通过锚定全局商品同步获取，支持一键穿透 1688 采购大厅
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">⚓ 当前产品锚点:</span>
                <input
                  type="text"
                  value={currentEstimatedProduct}
                  onChange={(e) => setCurrentEstimatedProduct(e.target.value)}
                  className="bg-slate-50 border border-[#E5E7EB] rounded-sm text-xs px-3 py-1.5 text-slate-800 font-bold outline-none focus:border-gold-500/60 focus:bg-white w-48"
                  placeholder="输入任意品类品名..."
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] p-4 rounded-sm flex items-center justify-between text-xs text-slate-700 font-sans font-semibold">
            <span className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-gold-500 shrink-0" />
              <span>本看板实时跟踪由全球商品锚定同步的 1688（阿里巴巴国内内贸网）工厂原货报价，对标离岸 FOB 极具议价优势。</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap pl-4">数据更新：刚刚</span>
          </div>

          {isSourcingLoading ? (
            <div className="bg-white border border-[#E5E7EB] p-16 rounded-sm flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
              <p className="text-xs text-slate-400 font-mono">正在穿透 1688 跨境源头工厂数据库...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {supplyChainItems.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white border border-slate-100 p-6 rounded-xl shadow-sm hover:border-gold-500/50 transition-all duration-300 relative group flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center text-3xl shrink-0 group-hover:bg-gold-50 transition-colors">
                        {item.imageUrl && item.imageUrl.startsWith("http") ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.productName} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span>{item.imageUrl || "📦"}</span>
                        )}
                      </div>

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-[9px] font-mono text-gold-700 tracking-wider font-bold uppercase block">1688 金牌跨境大厂</span>
                          {item.location && (
                            <span className="text-[9px] text-slate-400 font-medium px-1.5 py-0.2 bg-slate-100 rounded-full">{item.location}</span>
                          )}
                        </div>
                        <h3 className="text-sm font-display font-semibold text-slate-900 group-hover:text-gold-700 transition-colors truncate">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-slate-500 font-sans leading-relaxed font-semibold truncate">
                          {item.supplierName}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">批发梯度定价 (Multi-Tier Wholesale)</span>
                      <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                        {item.tiers?.map((t, idx) => (
                          <div key={idx} className="bg-slate-50/60 py-2 border border-slate-100 rounded-sm text-center">
                            <span className="text-[9px] text-slate-400 block font-sans font-semibold">{t.qty}</span>
                            <strong className="text-slate-800 text-xs block mt-0.5">¥{t.price}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center pt-2 font-mono text-[11px]">
                      <div className="bg-slate-50/60 py-2 border border-slate-100 rounded-sm">
                        <span className="text-[9px] text-slate-400 block font-sans font-semibold">首批起订量 (MOQ)</span>
                        <strong className="text-slate-800 text-xs block mt-0.5">{item.moq.toLocaleString()} 个起</strong>
                      </div>
                      <div className="bg-slate-50/60 py-2 border border-slate-100 rounded-sm">
                        <span className="text-[9px] text-slate-400 block font-sans font-semibold">首打样交期</span>
                        <strong className="text-slate-800 text-xs block mt-0.5">{item.leadTime} 天</strong>
                      </div>
                      <div className="bg-slate-50/60 py-2 border border-slate-100 rounded-sm">
                        <span className="text-[9px] text-slate-400 block font-sans font-semibold">成交销量</span>
                        <strong className="text-slate-800 text-xs block mt-0.5">{item.sales ? `${item.sales.toLocaleString()}+ 件` : "暂无"}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-mono">货源编号: {item.id}</span>
                    <a 
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gold-600 hover:text-gold-700 font-semibold font-sans flex items-center gap-1"
                    >
                      直达 1688 实时货源网关 <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-sm w-full max-w-lg overflow-hidden text-slate-800">
            
            <div className="bg-slate-950 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gold-500" />
                <h3 className="font-display font-semibold text-sm">新增海外 B2B 客群档案</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors text-base font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">海外买家姓名 *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="例如: Siobhan O'Connor"
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">海外公司名称 *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="例如: Éire Beauty Group"
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">目标市场 / 国家 *</label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="例如: 爱尔兰 (Ireland)"
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">跟进渠道来源 *</label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  >
                    <option value="阿里询盘 (Alibaba)">阿里询盘 (Alibaba)</option>
                    <option value="广交会展会">广交会展会</option>
                    <option value="自主开发">自主开发</option>
                    <option value="谷歌官网 SEO">谷歌官网 SEO</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">电子邮箱 *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="例如: siobhan@eirebeauty.ie"
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">WhatsApp 账号</label>
                  <input
                    type="text"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="例如: +353 87 123 4567"
                    className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 uppercase">当前交易阶段 *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full bg-slate-50 border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 focus:bg-white text-xs"
                >
                  <option value="NEW">新询盘 NEW</option>
                  <option value="QUOTED">已报价 QUOTED</option>
                  <option value="SAMPLED">已寄样 SAMPLED</option>
                  <option value="NEGOTIATING">商谈中 NEGOTIATING</option>
                  <option value="WON">已成交 WON</option>
                </select>
              </div>

              <div className="border border-[#E5E7EB] p-4 rounded-sm bg-slate-50 space-y-3">
                <span className="text-[10px] font-bold text-slate-600 block uppercase">✍️ 高级交易备忘与账期/付款里程碑</span>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">首单交易情况或备忘详情</label>
                  <textarea
                    value={formData.notesContent}
                    onChange={(e) => setFormData({ ...formData, notesContent: e.target.value })}
                    placeholder="记录具体的买家交易场景（例：买家表示急需打样，首单如通过则可在 15 号前打款定金）"
                    className="w-full bg-white border border-[#E5E7EB] p-2 rounded-sm h-16 outline-none focus:border-gold-500/60 resize-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">关键支付/成交里程碑预计日期</label>
                  <input
                    type="date"
                    value={formData.milestoneDate}
                    onChange={(e) => setFormData({ ...formData, milestoneDate: e.target.value })}
                    className="w-full bg-white border border-[#E5E7EB] p-2 rounded-sm outline-none focus:border-gold-500/60 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-[#E5E7EB] hover:bg-slate-50 px-4 py-2 rounded-sm font-sans font-semibold transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="bg-slate-950 hover:bg-gold-600 hover:text-slate-950 text-white border border-slate-950 hover:border-gold-600 px-5 py-2 rounded-sm font-sans font-semibold transition-colors"
                >
                  创建并存入 CRM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
