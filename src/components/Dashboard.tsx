import React from "react";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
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


const stats = [
  { id: "total-customers", title: "客群总数", value: "142", change: "较上月 +12%", icon: Users, color: "text-gold-500" },
  { id: "pending-followup", title: "待跟进买家", value: "18", change: "4 个高优先级", icon: Clock, color: "text-rose-500" },
  { id: "active-quotations", title: "进行中报价单", value: "36", change: "总价值 $184,500", icon: FileText, color: "text-gold-500" },
  { id: "order-volume", title: "累计出口额", value: "$389,400", change: "同比增长 +24%", icon: DollarSign, color: "text-emerald-600" },
  { id: "net-profit", title: "净利润 (YTD)", value: "$74,800", change: "平均利润率 19.2%", icon: TrendingUp, color: "text-indigo-600" },
  { id: "active-suppliers", title: "货源供应商", value: "29", change: "1688 深度验厂", icon: Briefcase, color: "text-slate-600" },
];

const chartData = [
  { month: "1月", Orders: 18000, Profit: 3400 },
  { month: "2月", Orders: 24000, Profit: 4800 },
  { month: "3月", Orders: 32000, Profit: 6100 },
  { month: "4月", Orders: 28000, Profit: 5200 },
  { month: "5月", Orders: 45000, Profit: 9200 },
  { month: "6月", Orders: 54000, Profit: 11500 },
  { month: "7月", Orders: 62000, Profit: 12800 },
];

const urgentNotifications = [
  { id: "notif-1", title: "超过 3 天未跟进", desc: "Lucas Meyer (德国 Vitra Group) 尚未回复报价单 QT-89102", type: "idle", time: "3天前", status: "高优先级" },
  { id: "notif-2", title: "Alibaba 平台新询盘", desc: "询单：定制降解环保高端硬纸盒 (20,000 套)", type: "inquiry", time: "2小时前", status: "新增" },
  { id: "notif-3", title: "BOM 采购降价通知", desc: "1688 合作商 '义乌市环绿包装有限公司' 批量价更新，降幅 -8%", type: "supplier", time: "5小时前", status: "价格更新" },
  { id: "notif-4", title: "出口单证已签署", desc: "客户 Austin Wood (美国 SustainPack) 已电签商业发票 CI-7729", type: "document", time: "1天前", status: "已签署" },
];

interface DashboardProps {
  onNavigate: (view: ViewType) => void;
  setSelectedCustomerName?: (name: string) => void;
}

export default function Dashboard({ onNavigate, setSelectedCustomerName }: DashboardProps) {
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

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div 
              key={stat.id}
              className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm hover:border-gold-500/40 transition-all duration-300 shadow-[0_1px_3px_rgba(0,0,0,0.02)] relative group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-slate-500 tracking-wide uppercase">{stat.title}</p>
                  <p className="text-2xl font-display font-semibold text-slate-900 mt-2 tracking-tight">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-2 bg-slate-50 rounded-sm group-hover:bg-gold-50 transition-colors duration-300`}>
                  <Icon className={`w-5 h-5 ${stat.color} group-hover:text-gold-500 transition-colors duration-300`} />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">{stat.change}</span>
                <span className="text-slate-300 group-hover:text-gold-500 transition-colors duration-300 font-mono flex items-center gap-1">
                  查看详情 <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        
        <div className="lg:col-span-8 bg-white border-[0.5px] border-slate-200 p-6 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="font-display font-medium text-base text-slate-900">
                营收与利润对比分析
              </h2>
              <p className="text-xs text-slate-400">对比分析累计出口订单总额与扣除各项供应链开支后的净利润空间</p>
            </div>
            <div className="flex space-x-3 text-xs font-mono">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-gold-500 rounded-sm"></span>订单总额 (美元)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-slate-900 inline-block rounded-sm"></span>出口净利润 (美元)</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: "#FFFFFF", border: "0.5px solid #E2E8F0", fontSize: "12px", fontFamily: "sans-serif" }} 
                  labelClassName="font-bold text-slate-800"
                />
                <Bar dataKey="Orders" name="出口订单总额" fill="#C5A880" radius={[2, 2, 0, 0]} barSize={24} />
                <Line type="monotone" dataKey="Profit" name="出口净利润" stroke="#1A1A1A" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2, fill: "#FFFFFF" }} />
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
                      if (setSelectedCustomerName) setSelectedCustomerName("Lucas Meyer");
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

      
      <div className="bg-gold-50/30 border-[0.5px] border-gold-100 p-5 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="space-y-1">
          <p className="text-xs font-mono text-gold-700 tracking-wider uppercase font-semibold">环保高端合规标准 ECO-LUXURY</p>
          <h3 className="text-sm font-display font-medium text-slate-800">
            FSC 采伐采标及可降解资质一键式查验
          </h3>
          <p className="text-xs text-slate-500">
            您当前采购的包装货源平均已达到 <strong className="text-emerald-700">92% 的环保合规指数</strong>。选用带 FSC、GRS 或 OEKO-TEX 认证的包材，能有效突破欧美高端品牌准入门槛，大幅提升客户转化。
          </p>
        </div>
        <button 
          onClick={() => onNavigate(ViewType.SUPPLY_CHAIN)}
          className="mt-4 md:mt-0 text-xs bg-slate-900 text-white hover:bg-gold-600 px-4 py-2 rounded-sm transition-colors font-medium"
        >
          查验货源与供应链
        </button>
      </div>
    </div>
  );
}
