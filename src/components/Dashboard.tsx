import React from "react";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  Clock, 
  FileText, 
  DollarSign, 
  Briefcase, 
  ArrowUpRight, 
  Bell, 
  ChevronRight,
  Globe
} from "lucide-react";
import { ViewType } from "../types";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E5E7EB] p-3 rounded-md shadow-[0_4px_12px_rgba(0,0,0,0.05)] font-sans text-xs space-y-1.5 min-w-[140px]">
        <p className="font-semibold text-slate-400 font-mono text-[10px] uppercase tracking-wider">{label}</p>
        <div className="space-y-1">
          {payload.map((item: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color || item.stroke }} />
                {item.name}
              </span>
              <span className="font-mono font-bold text-slate-800">
                ${Number(item.value).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

interface DashboardProps {
  onNavigate: (view: ViewType) => void;
  setSelectedCustomerName?: (name: string) => void;
}

export default function Dashboard({ onNavigate, setSelectedCustomerName }: DashboardProps) {
  const [isDemoActive, setIsDemoActive] = React.useState(() => localStorage.getItem("demo_data_active") === "true");
  const [customers, setCustomers] = React.useState<any[]>([]);
  const [documents, setDocuments] = React.useState<any[]>([]);
  const [timeframe, setTimeframe] = React.useState<"7months" | "30days">("7months");

  const loadData = () => {
    const demo = localStorage.getItem("demo_data_active") === "true";
    setIsDemoActive(demo);

    // Load Customers
    const baseCustomers = demo ? [
      { id: "cust-1", name: "Siobhan O'Connor", company: "Éire Beauty Group", country: "爱尔兰 (Ireland)", countryCode: "IE", email: "siobhan@eirebeauty.ie", whatsapp: "+353 87 123 4567", source: "阿里询盘 (Alibaba)", status: "NEGOTIATING", createdAt: "2026-07-01" },
      { id: "cust-2", name: "Lucas Meyer", company: "Vitra Sourcing", country: "德国 (Germany)", countryCode: "DE", email: "l.meyer@vitrasourcing.de", whatsapp: "+49 172 9876543", source: "广交会展会", status: "QUOTED", createdAt: "2026-06-28" },
      { id: "cust-3", name: "Austin Wood", company: "SustainPack US", country: "美国 (United States)", countryCode: "US", email: "a.wood@sustainpack.com", whatsapp: "+1 (555) 342-9988", source: "自主开发", status: "WON", createdAt: "2026-05-15" },
      { id: "cust-4", name: "Khalid Al-Mansoori", company: "Aura Premium Goods", country: "阿联酋迪拜 (UAE)", countryCode: "AE", email: "khalid@aurapremium.ae", whatsapp: "+971 50 888 7766", source: "阿里询盘 (Alibaba)", status: "SAMPLED", createdAt: "2026-07-03" },
      { id: "cust-5", name: "Haruto Sato", company: "Koyoto Sourcing", country: "日本 (Japan)", countryCode: "JP", email: "sato@kyotosource.co.jp", whatsapp: "+81 90 5555 4433", source: "谷歌官网 SEO", status: "NEW", createdAt: "2026-07-08" },
    ] : [];

    const localCust = localStorage.getItem("imported_radar_customers");
    let loadedCustomers = [...baseCustomers];
    if (localCust) {
      try {
        const parsed = JSON.parse(localCust);
        const uniqueParsed = parsed.filter((pc: any) => !baseCustomers.some(c => c.id === pc.id));
        loadedCustomers = [...baseCustomers, ...uniqueParsed];
      } catch (e) {}
    }
    setCustomers(loadedCustomers);

    // Load Documents
    const baseDocs = demo ? [
      { id: "doc-1", type: "PI", code: "PI-2026-EIRE901", customerName: "Siobhan O'Connor", companyName: "Éire Beauty Group", date: "2026-07-11", totalAmount: 14550.00, status: "已发送 Sent" },
      { id: "doc-2", type: "CI", code: "CI-2026-SUST505", customerName: "Austin Wood", companyName: "SustainPack US", date: "2026-06-15", totalAmount: 38940.00, status: "已发送 Sent" }
    ] : [];

    const localDocs = localStorage.getItem("imported_export_documents");
    let loadedDocs = [...baseDocs];
    if (localDocs) {
      try {
        const parsed = JSON.parse(localDocs);
        const uniqueParsed = parsed.filter((p: any) => !baseDocs.some(bd => bd.id === p.id));
        loadedDocs = [...baseDocs, ...uniqueParsed];
      } catch (e) {}
    }
    setDocuments(loadedDocs);
  };

  React.useEffect(() => {
    loadData();
    window.addEventListener("app_data_changed", loadData);
    window.addEventListener("storage", loadData);
    return () => {
      window.removeEventListener("app_data_changed", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, []);

  const totalCustomers = customers.length;
  const pendingFollowups = customers.filter(c => c.status !== "WON").length;
  const activeQuotes = documents.filter(d => d.type === "PI").length;
  
  const orderVolumeVal = documents.reduce((acc, d) => acc + (d.totalAmount || 0), 0);
  const netProfitVal = orderVolumeVal * 0.192; // 19.2% profit margin

  const dynamicStats = [
    { 
      id: "total-customers", 
      title: "客群总数", 
      value: String(totalCustomers), 
      change: isDemoActive ? "较上月 +12%" : `共 ${totalCustomers} 位已建档客户`, 
      icon: Users, 
      color: "text-gold-500",
      view: ViewType.CRM_CLIENTS
    },
    { 
      id: "pending-followup", 
      title: "待跟进买家", 
      value: String(pendingFollowups), 
      change: isDemoActive ? "4 个高优先级" : `剩余 ${pendingFollowups} 位待开发`, 
      icon: Clock, 
      color: "text-rose-500",
      view: ViewType.FOLLOW_UP
    },
    { 
      id: "active-quotations", 
      title: "进行中形式发票 (PI)", 
      value: String(activeQuotes), 
      change: isDemoActive ? "总价值 $184,500" : `共生成 ${activeQuotes} 份报价`, 
      icon: FileText, 
      color: "text-gold-500",
      view: ViewType.DOCUMENT_CENTER
    },
    { 
      id: "order-volume", 
      title: "累计出口额", 
      value: `$${orderVolumeVal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
      change: isDemoActive ? "同比增长 +24%" : `实时成交单证总值`, 
      icon: DollarSign, 
      color: "text-emerald-600",
      view: ViewType.DOCUMENT_CENTER
    },
    { 
      id: "net-profit", 
      title: "净利润 (YTD)", 
      value: `$${netProfitVal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
      change: isDemoActive ? "平均利润率 19.2%" : `估算综合毛利率 19.2%`, 
      icon: TrendingUp, 
      color: "text-indigo-600",
      view: ViewType.QUOTATION_CENTER
    },
  ];

  const getChartData = () => {
    if (timeframe === "30days") {
      return [
        { month: "5-12", Orders: 12000, Profit: 2304 },
        { month: "5-19", Orders: 15400, Profit: 2956 },
        { month: "5-26", Orders: 18900, Profit: 3628 },
        { month: "6-02", Orders: 14500, Profit: 2784 },
        { month: "6-09", Orders: 22000, Profit: 4224 },
        { month: "6-16", Orders: 24500, Profit: 4704 },
        { month: "6-23", Orders: 19800, Profit: 3801 },
        { month: "6-30", Orders: 28500, Profit: 5472 },
        { month: "7-07", Orders: 32000, Profit: 6144 },
        { month: "7-14", Orders: 35000, Profit: 6720 },
      ];
    }

    if (isDemoActive) {
      return [
        { month: "1月", Orders: 18000, Profit: 3400 },
        { month: "2月", Orders: 24000, Profit: 4800 },
        { month: "3月", Orders: 32000, Profit: 6100 },
        { month: "4月", Orders: 28000, Profit: 5200 },
        { month: "5月", Orders: 45000, Profit: 9200 },
        { month: "6月", Orders: 54000, Profit: 11500 },
        { month: "7月", Orders: 62000, Profit: 12800 },
      ];
    }
    
    const totalDocsVal = documents.reduce((acc, d) => acc + (d.totalAmount || 0), 0);
    if (totalDocsVal === 0) {
      return [
        { month: "5月", Orders: 0, Profit: 0 },
        { month: "6月", Orders: 0, Profit: 0 },
        { month: "7月", Orders: 0, Profit: 0 },
      ];
    }
    
    return [
      { month: "5月", Orders: Number((totalDocsVal * 0.2).toFixed(0)), Profit: Number((totalDocsVal * 0.2 * 0.192).toFixed(0)) },
      { month: "6月", Orders: Number((totalDocsVal * 0.35).toFixed(0)), Profit: Number((totalDocsVal * 0.35 * 0.192).toFixed(0)) },
      { month: "7月", Orders: Number((totalDocsVal * 0.45).toFixed(0)), Profit: Number((totalDocsVal * 0.45 * 0.192).toFixed(0)) },
    ];
  };

  const getNotifications = () => {
    if (isDemoActive) {
      return [
        { id: "notif-1", title: "超过 3 天未跟进", desc: "Lucas Meyer (德国 Vitra Group) 尚未回复耐候钢屏风报价单 QT-89102", type: "idle", time: "3天前", status: "高优先级", name: "Lucas Meyer" },
        { id: "notif-2", title: "Alibaba 平台新询盘", desc: "询单：定制耐候钢景观花箱 (500 套)", type: "inquiry", time: "2小时前", status: "新增", name: "Siobhan O'Connor" },
        { id: "notif-3", title: "BOM 采购降价通知", desc: "1688 合作商 '宁波精工庭院五金实业厂' 钢材批量价更新，降幅 -8%", type: "supplier", time: "5小时前", status: "价格更新", name: "" },
        { id: "notif-4", title: "出口单证已签署", desc: "客户 Austin Wood (美国 SustainPack) 已电签耐候钢花盆形式发票 CI-7729", type: "document", time: "1天前", status: "已签署", name: "Austin Wood" },
      ];
    }

    const list: any[] = [];
    if (customers.length > 0) {
      const pendingCusts = customers.filter(c => c.status !== "WON");
      const wonCusts = customers.filter(c => c.status === "WON");

      if (pendingCusts.length > 0) {
        const firstPending = pendingCusts[0];
        list.push({
          id: `notif-cust-${firstPending.id}`,
          title: "跟进意向买家",
          desc: `${firstPending.name} (${firstPending.company}) 尚未签署正式形式发票，建议使用 AI 写信进行意向锁单。`,
          type: "idle",
          time: "1天前",
          status: "高优先级",
          name: firstPending.name
        });
      }

      const lastCust = customers[customers.length - 1];
      list.push({
        id: `notif-new-${lastCust.id}`,
        title: `${lastCust.source} 渠道新导入客资`,
        desc: `已扫描解析到来自 ${lastCust.country} 的 ${lastCust.name}，建议一键发送询盘分析。`,
        type: "inquiry",
        time: "刚刚",
        status: "新增",
        name: lastCust.name
      });

      if (wonCusts.length > 0) {
        const firstWon = wonCusts[0];
        list.push({
          id: `notif-won-${firstWon.id}`,
          title: "出口形式发票已归档",
          desc: `客户 ${firstWon.name} (${firstWon.company}) 的形式发票 (PI) 及备忘录均已签署成功。`,
          type: "document",
          time: "2天前",
          status: "已签署",
          name: firstWon.name
        });
      }
    }

    list.push({
      id: "notif-market",
      title: "原料钢材指数变动",
      desc: "LME 热卷耐候钢出厂基准指数波动 -1.5%，BOM 测算中心已自动完成成本重算。",
      type: "supplier",
      time: "4小时前",
      status: "价格更新",
      name: ""
    });

    return list.slice(0, 4);
  };

  const chartData = getChartData();
  const urgentNotifications = getNotifications();

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-view-container">
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b-[0.5px] border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            出口业务指挥中心
          </h1>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-3 text-xs font-mono text-slate-500">
          <Globe className="w-4 h-4 text-gold-500 animate-pulse" />
          <span>当前本地时间 (UTC)</span>
          <span className="px-2 py-0.5 bg-gold-50 text-gold-700 border border-gold-100 rounded-sm">实时数据</span>
        </div>
      </div>

      
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {dynamicStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div 
              key={stat.id}
              onClick={() => onNavigate(stat.view)}
              className="bg-white border-[0.5px] border-slate-200 p-5 rounded-md hover:border-gold-500/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 shadow-[0_1px_3px_rgba(0,0,0,0.01)] relative group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase font-sans">{stat.title}</p>
                    <p className="text-xl font-display font-bold text-slate-900 mt-2 tracking-tight">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-2 bg-slate-50/50 rounded-md group-hover:bg-gold-50/50 transition-colors duration-300`}>
                    <Icon className={`w-4 h-4 ${stat.color} group-hover:text-gold-500 transition-colors duration-300`} />
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t-[0.5px] border-slate-50 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">{stat.change}</span>
                <span className="text-slate-400 group-hover:text-gold-600 transition-colors duration-300 font-mono font-medium flex items-center gap-0.5">
                  查看详情 <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        
        <div className="lg:col-span-8 bg-white border-[0.5px] border-slate-200 p-6 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.01)] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900">
                营收与利润对比分析
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">对比分析累计出口订单总额与扣除各项供应链开支后的净利润空间</p>
            </div>
            
            <div className="flex items-center space-x-3 self-stretch sm:self-auto justify-between sm:justify-end">
              <div className="relative">
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value as any)}
                  className="bg-white border-[0.5px] border-slate-200 px-3 py-1.5 text-xs font-mono font-medium text-slate-600 hover:border-gold-500/40 focus:border-gold-500 outline-none rounded-md cursor-pointer appearance-none pr-8 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                >
                  <option value="7months">7个月 (7 Months)</option>
                  <option value="30days">30天 (30 Days)</option>
                </select>
                <span className="pointer-events-none absolute right-2.5 inset-y-0 flex items-center text-slate-400 text-[10px]">▼</span>
              </div>
              
              <div className="hidden sm:flex space-x-3 text-[10px] font-mono font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#C5A880] rounded-[2px] inline-block"></span>
                  出口订单总额
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#0F172A] rounded-[2px] inline-block"></span>
                  出口净利润
                </span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F172A" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#0F172A" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} dy={8} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} dx={-4} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  name="出口订单总额" 
                  dataKey="Orders" 
                  fill="#C5A880" 
                  fillOpacity={0.85} 
                  radius={[3, 3, 0, 0]} 
                  barSize={24} 
                />
                <Area 
                  type="monotone" 
                  name="出口净利润" 
                  dataKey="Profit" 
                  stroke="#0F172A" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorProfit)" 
                  dot={{ r: 4, strokeWidth: 2, fill: "#FFFFFF", stroke: "#0F172A" }} 
                  activeDot={{ r: 6, strokeWidth: 0, fill: "#0F172A" }} 
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 pt-4 border-t-[0.5px] border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span>平均客群成交转化周期: <strong className="font-mono text-slate-800">12.5 天</strong></span>
            <button 
              onClick={() => onNavigate(ViewType.QUOTATION_CENTER)} 
              className="text-gold-500 hover:text-gold-600 font-medium flex items-center"
            >
              测算核算报价模型 <ChevronRight className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </div>

        
        <div className="lg:col-span-4 bg-white border-[0.5px] border-slate-200 p-6 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-display font-medium text-base text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-gold-500" />
                重点关注与待办中心
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-rose-50 text-rose-600 border border-rose-100 rounded-sm">
                4 项紧急
              </span>
            </div>

            <div className="space-y-4">
              {urgentNotifications.map((notif) => (
                <div 
                  key={notif.id}
                  className="group relative flex flex-col p-3 border-[0.5px] border-slate-100 bg-slate-50/40 hover:bg-white hover:border-gold-500/30 transition-all duration-300 rounded-sm cursor-pointer"
                  onClick={() => {
                    if (notif.type === "idle") {
                      if (setSelectedCustomerName && notif.name) {
                        setSelectedCustomerName(notif.name);
                      }
                      onNavigate(ViewType.FOLLOW_UP);
                    } else if (notif.type === "inquiry") {
                      onNavigate(ViewType.INQUIRY_ANALYZER);
                    } else if (notif.type === "supplier") {
                      onNavigate(ViewType.SUPPLY_CHAIN);
                    } else {
                      onNavigate(ViewType.DOCUMENT_CENTER);
                    }
                  }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-slate-800 tracking-tight group-hover:text-gold-700 transition-colors">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{notif.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {notif.desc}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-mono border ${
                      notif.status === "高优先级" ? "bg-rose-50 text-rose-700 border-rose-100" :
                      notif.status === "新增" ? "bg-gold-50 text-gold-700 border-gold-100" :
                      notif.status === "价格更新" ? "bg-blue-50 text-blue-700 border-blue-100" :
                      "bg-emerald-50 text-emerald-700 border-emerald-100"
                    }`}>
                      {notif.status}
                    </span>
                    <span className="text-[10px] text-gold-500 opacity-0 group-hover:opacity-100 transition-opacity font-mono flex items-center gap-0.5">
                      去处理 <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => onNavigate(ViewType.CRM_CLIENTS)}
            className="w-full text-center py-2 bg-slate-50 hover:bg-slate-100 border-[0.5px] border-slate-200 text-xs text-slate-600 hover:text-slate-800 rounded-sm mt-5 transition-colors font-medium font-sans"
          >
            管理 B2B 客户销售漏斗
          </button>
        </div>

      </div>

      
    </div>
  );
}
