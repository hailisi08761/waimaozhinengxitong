import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Printer, 
  Download, 
  Check, 
  HelpCircle, 
  DollarSign, 
  User, 
  Briefcase, 
  Globe,
  Database,
  Plus,
  Trash2,
  RefreshCw,
  Coins
} from "lucide-react";
import { ExportDocument, Customer } from "../types";
import { DEFAULT_PRODUCT_SPECS, ProductSpec } from "./ProductLibrary";


const EXPORTER_INFO = {
  company: "AI EXPORT MANUFACTURING LTD",
  address: "Donghai Industrial Zone, Sourcing Road, Ningbo, Zhejiang, China 315000",
  email: "sales@aiexportmanufacturing.com",
  phone: "+86 574 8888 9999",
  sgsCode: "SGS CN-2026-FSC",
  bankName: "HSBC Hong Kong",
  swiftCode: "HSBCKHHX981",
  beneficiary: "AI Export Manufacturing Ltd",
  accountNo: "450-89102-001-HKD"
};

const DEMO_CUSTOMERS: Customer[] = [
  { id: "cust-1", name: "Siobhan O'Connor", company: "Éire Beauty Group", country: "爱尔兰 (Ireland)", countryCode: "IE", email: "siobhan@eirebeauty.ie", whatsapp: "+353 87 123 4567", source: "阿里询盘 (Alibaba)", status: "NEGOTIATING", createdAt: "2026-07-01" },
  { id: "cust-2", name: "Lucas Meyer", company: "Vitra Sourcing", country: "德国 (Germany)", countryCode: "DE", email: "l.meyer@vitrasourcing.de", whatsapp: "+49 172 9876543", source: "广交会展会", status: "QUOTED", createdAt: "2026-06-28" },
  { id: "cust-3", name: "Austin Wood", company: "SustainPack US", country: "美国 (United States)", countryCode: "US", email: "a.wood@sustainpack.com", whatsapp: "+1 (555) 342-9988", source: "自主开发", status: "WON", createdAt: "2026-05-15" },
  { id: "cust-4", name: "Khalid Al-Mansoori", company: "Aura Premium Goods", country: "阿联酋迪拜 (UAE)", countryCode: "AE", email: "khalid@aurapremium.ae", whatsapp: "+971 50 888 7766", source: "阿里询盘 (Alibaba)", status: "SAMPLED", createdAt: "2026-07-03" },
  { id: "cust-5", name: "Haruto Sato", company: "Koyoto Sourcing", country: "日本 (Japan)", countryCode: "JP", email: "sato@kyotosource.co.jp", whatsapp: "+81 90 5555 4433", source: "谷歌官网 SEO", status: "NEW", createdAt: "2026-07-08" },
];

const DEMO_DOCUMENTS: ExportDocument[] = [
  {
    id: "doc-1",
    type: "PI",
    code: "PI-2026-EIRE901",
    customerName: "Siobhan O'Connor",
    companyName: "Éire Beauty Group",
    date: "2026-07-11",
    totalAmount: 14550.00,
    status: "已发送 Sent",
    items: [
      { description: "[CORT-PLNT-71] Corten Steel Tapered Square Planter (71x30x71cm, 1.0mm) - 规格: Weathering Steel Anti-Rust Finish", quantity: 300, unitPrice: 38.00, amount: 11400.00 },
      { description: "[CORT-PLNT-40] Corten Steel Cube Garden Planter (40x40x43cm, 1.2mm) - 规格: Heavy Duty Landscape Planter Box", quantity: 112, unitPrice: 28.00, amount: 3136.00 }
    ],
    paymentTerm: "30% Telegraphic Transfer (T/T) Deposit, 70% Balance before dispatch",
    shippingTerm: "DDP Dublin Port (Incoterms 2020)"
  },
  {
    id: "doc-2",
    type: "CI",
    code: "CI-2026-SUST505",
    customerName: "Austin Wood",
    companyName: "SustainPack US",
    date: "2026-06-15",
    totalAmount: 89500.00,
    status: "已付款 Paid",
    items: [
      { description: "[SCRN-180-C-15] Heavy Duty Outdoor Corten Steel Screen Panel (180x120x40cm, 1.5mm) - 规格: Art Decorative Hollow Screens", quantity: 1500, unitPrice: 48.50, amount: 72750.00 },
      { description: "[SPLN-180-C-15] Integrated Corten Steel Screen Planter Box Combo (180x120x40cm, 1.5mm)", quantity: 200, unitPrice: 65.00, amount: 13000.00 }
    ],
    paymentTerm: "100% Telegraphic Transfer (T/T) Paid In Advance",
    shippingTerm: "FOB Ningbo Port (Incoterms 2020)"
  }
];

const DEFAULT_CUSTOMERS: Customer[] = [];
const INITIAL_MOCK_DOCUMENTS: ExportDocument[] = [];

export default function DocumentCenter() {
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseCustomers = isDemoActive ? DEMO_CUSTOMERS : [];
    const local = localStorage.getItem("imported_radar_customers");
    let imported: Customer[] = [];
    if (local) {
      try {
        imported = JSON.parse(local) as Customer[];
      } catch (e) {}
    }
    const filteredImported = imported.filter(ic => !baseCustomers.some(dc => dc.email === ic.email));
    return [...baseCustomers, ...filteredImported];
  });

  const [specs, setSpecs] = useState<ProductSpec[]>(() => {
    const local = localStorage.getItem("imported_product_library_specs");
    let imported: ProductSpec[] = [];
    if (local) {
      try {
        imported = JSON.parse(local) as ProductSpec[];
      } catch (e) {}
    }
    return [...DEFAULT_PRODUCT_SPECS, ...imported];
  });

  const [docs, setDocs] = useState<ExportDocument[]>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseDocs = isDemoActive ? DEMO_DOCUMENTS : [];
    const local = localStorage.getItem("imported_export_documents");
    if (local) {
      try {
        const parsed = JSON.parse(local) as ExportDocument[];
        const filteredParsed = parsed.filter(p => !baseDocs.some(bd => bd.id === p.id));
        return [...baseDocs, ...filteredParsed];
      } catch (e) {}
    }
    return baseDocs;
  });

  const [activeDoc, setActiveDoc] = useState<ExportDocument>(() => {
    const isDemoActive = localStorage.getItem("demo_data_active") === "true";
    const baseDocs = isDemoActive ? DEMO_DOCUMENTS : [];
    const local = localStorage.getItem("imported_export_documents");
    let allDocs = [...baseDocs];
    if (local) {
      try {
        const parsed = JSON.parse(local) as ExportDocument[];
        const filteredParsed = parsed.filter(p => !baseDocs.some(bd => bd.id === p.id));
        allDocs = [...baseDocs, ...filteredParsed];
      } catch (e) {}
    }
    return allDocs[0] || {
      id: "temp-empty",
      type: "PI",
      code: "PI-TEMP",
      customerName: "请先添加客户",
      companyName: "无",
      date: new Date().toISOString().split('T')[0],
      totalAmount: 0,
      status: "待拟草案 Draft",
      items: [],
      paymentTerm: "",
      shippingTerm: ""
    };
  });

  const [boundCustomerId, setBoundCustomerId] = useState<string>(() => {
    const found = customers.find(c => c.name === activeDoc.customerName || c.company === activeDoc.companyName);
    return found ? found.id : "cust-1";
  });

  useEffect(() => {
    const handleReload = () => {
      const isDemoActive = localStorage.getItem("demo_data_active") === "true";
      const baseCustomers = isDemoActive ? DEMO_CUSTOMERS : [];
      const localCust = localStorage.getItem("imported_radar_customers");
      let loadedCust = baseCustomers;
      if (localCust) {
        try {
          const parsed = JSON.parse(localCust) as Customer[];
          const filteredImported = parsed.filter(ic => !baseCustomers.some(dc => dc.email === ic.email));
          loadedCust = [...baseCustomers, ...filteredImported];
        } catch (e) {}
      }
      setCustomers(loadedCust);

      const baseDocs = isDemoActive ? DEMO_DOCUMENTS : [];
      const localDocs = localStorage.getItem("imported_export_documents");
      let loadedDocs = baseDocs;
      if (localDocs) {
        try {
          const parsed = JSON.parse(localDocs) as ExportDocument[];
          const filteredParsed = parsed.filter(p => !baseDocs.some(bd => bd.id === p.id));
          loadedDocs = [...baseDocs, ...filteredParsed];
        } catch (e) {}
      }
      setDocs(loadedDocs);

      if (loadedDocs.length > 0) {
        setActiveDoc(prev => {
          if (prev && loadedDocs.some(d => d.id === prev.id)) return loadedDocs.find(d => d.id === prev.id)!;
          return loadedDocs[0];
        });
      } else {
        setActiveDoc({
          id: "temp-empty",
          type: "PI",
          code: "PI-TEMP",
          customerName: "请先添加客户",
          companyName: "无",
          date: new Date().toISOString().split('T')[0],
          totalAmount: 0,
          status: "待拟草案 Draft",
          items: [],
          paymentTerm: "",
          shippingTerm: ""
        });
      }
    };

    window.addEventListener("app_data_changed", handleReload);
    window.addEventListener("storage", handleReload);
    return () => {
      window.removeEventListener("app_data_changed", handleReload);
      window.removeEventListener("storage", handleReload);
    };
  }, []);

  const [printed, setPrinted] = useState(false);
  const [selectedSpecId, setSelectedSpecId] = useState<string>(specs[0]?.id || "");
  const [addQty, setAddQty] = useState<number>(1000);
  const [addPrice, setAddPrice] = useState<number>(specs[0]?.basePrice || 1.00);

  
  const [customDesc, setCustomDesc] = useState("");
  const [customQty, setCustomQty] = useState(1000);
  const [customPrice, setCustomPrice] = useState(1.00);

  
  useEffect(() => {
    const found = customers.find(c => c.name === activeDoc.customerName || c.company === activeDoc.companyName);
    if (found) {
      setBoundCustomerId(found.id);
    }
  }, [activeDoc, customers]);

  
  const handleCustomerBindChange = (custId: string) => {
    setBoundCustomerId(custId);
    const cust = customers.find(c => c.id === custId);
    if (cust) {
      const updatedDoc = {
        ...activeDoc,
        customerName: cust.name,
        companyName: cust.company
      };
      setActiveDoc(updatedDoc);
      saveDocToStateAndStorage(updatedDoc);
    }
  };

  
  const saveDocToStateAndStorage = (updated: ExportDocument) => {
    const index = docs.findIndex(d => d.id === updated.id);
    let newDocs = [...docs];
    if (index !== -1) {
      newDocs[index] = updated;
    } else {
      newDocs.push(updated);
    }
    setDocs(newDocs);
    localStorage.setItem("imported_export_documents", JSON.stringify(newDocs));
  };

  const handleFieldChange = (field: keyof ExportDocument, value: any) => {
    const updated = { ...activeDoc, [field]: value };
    setActiveDoc(updated);
    saveDocToStateAndStorage(updated);
  };

  
  const handleSpecSelect = (specId: string) => {
    setSelectedSpecId(specId);
    const spec = specs.find(s => s.id === specId);
    if (spec) {
      setAddPrice(spec.basePrice);
    }
  };

  
  const handleAddItemFromLibrary = () => {
    const spec = specs.find(s => s.id === selectedSpecId);
    if (!spec) return;

    const desc = `[${spec.sku}] ${spec.name} - 材质/规格: ${spec.material}, 认证: ${spec.certifications.join("/")}`;
    const newItem = {
      description: desc,
      quantity: addQty,
      unitPrice: addPrice,
      amount: addQty * addPrice
    };

    const updatedItems = [...activeDoc.items, newItem];
    const totalAmount = updatedItems.reduce((sum, i) => sum + i.amount, 0);

    const updatedDoc = {
      ...activeDoc,
      items: updatedItems,
      totalAmount: parseFloat(totalAmount.toFixed(2))
    };

    setActiveDoc(updatedDoc);
    saveDocToStateAndStorage(updatedDoc);
  };

  
  const handleAddCustomItem = () => {
    if (!customDesc) return;
    const newItem = {
      description: customDesc,
      quantity: customQty,
      unitPrice: customPrice,
      amount: customQty * customPrice
    };

    const updatedItems = [...activeDoc.items, newItem];
    const totalAmount = updatedItems.reduce((sum, i) => sum + i.amount, 0);

    const updatedDoc = {
      ...activeDoc,
      items: updatedItems,
      totalAmount: parseFloat(totalAmount.toFixed(2))
    };

    setActiveDoc(updatedDoc);
    saveDocToStateAndStorage(updatedDoc);
    setCustomDesc("");
  };

  
  const handleRemoveItem = (index: number) => {
    const updatedItems = activeDoc.items.filter((_, i) => i !== index);
    const totalAmount = updatedItems.reduce((sum, i) => sum + i.amount, 0);

    const updatedDoc = {
      ...activeDoc,
      items: updatedItems,
      totalAmount: parseFloat(totalAmount.toFixed(2))
    };

    setActiveDoc(updatedDoc);
    saveDocToStateAndStorage(updatedDoc);
  };

  
  const handleCreateNewDocument = (type: 'PI' | 'CI') => {
    const code = `${type}-2026-NEW${Math.floor(1000 + Math.random() * 9000)}`;
    const cust = customers[0];
    const newDoc: ExportDocument = {
      id: `doc-${Date.now()}`,
      type,
      code,
      customerName: cust.name,
      companyName: cust.company,
      date: new Date().toISOString().split('T')[0],
      totalAmount: 0,
      status: "Draft",
      items: [],
      paymentTerm: "30% Telegraphic Transfer (T/T) Deposit, 70% Balance before dispatch",
      shippingTerm: type === "PI" ? "DDP Dublin Port (Incoterms 2020)" : "FOB Shanghai Port (Incoterms 2020)"
    };

    const updated = [...docs, newDoc];
    setDocs(updated);
    setActiveDoc(newDoc);
    localStorage.setItem("imported_export_documents", JSON.stringify(updated));
  };

  const handlePrint = () => {
    setPrinted(true);
    setTimeout(() => {
      window.print();
      setPrinted(false);
    }, 500);
  };

  const selectedCust = customers.find(c => c.id === boundCustomerId) || customers[0];

  return (
    <div className="space-y-8 animate-fade-in" id="document-center-view">
      
      
      <div className="border-b-[0.5px] border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-gold-500" />
          出海契约与单证签发中心
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        
        <div className="lg:col-span-5 space-y-6">
          
          
          <div className="bg-white border-[0.5px] border-slate-200 p-4 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                当前挂载贸易单证 ({docs.length})
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => handleCreateNewDocument("PI")}
                  className="bg-gold-50 hover:bg-gold-100 text-gold-800 border border-gold-200 text-[10px] px-2 py-0.5 rounded-sm font-semibold transition-all"
                >
                  + 新增形式发票 PI
                </button>
                <button
                  onClick={() => handleCreateNewDocument("CI")}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-[10px] px-2 py-0.5 rounded-sm font-semibold transition-all"
                >
                  + 新增商业发票 CI
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setActiveDoc(doc)}
                  className={`p-3 border rounded-sm cursor-pointer transition-all ${
                    activeDoc.id === doc.id 
                      ? "bg-slate-950 border-slate-950 text-white" 
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100/50 text-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px]">
                    <span className={`px-1.5 py-0.2 text-[9px] font-mono rounded-xs font-semibold uppercase ${
                      activeDoc.id === doc.id 
                        ? "bg-gold-500 text-slate-950" 
                        : doc.type === "PI" ? "bg-gold-50 text-gold-700 border border-gold-100" : "bg-blue-50 text-blue-700 border border-blue-100"
                    }`}>
                      {doc.type}
                    </span>
                    <span className="font-mono text-slate-400">{doc.date}</span>
                  </div>
                  <h4 className="font-mono font-bold text-xs mt-1.5">{doc.code}</h4>
                  <p className={`text-[10px] font-sans truncate ${activeDoc.id === doc.id ? "text-slate-300" : "text-slate-500"}`}>
                    {doc.companyName}
                  </p>
                  <div className="flex justify-between items-center text-[11px] pt-1.5 mt-1.5 border-t border-slate-100/10">
                    <span className="font-mono font-semibold">${doc.totalAmount.toLocaleString()}</span>
                    <span className="text-[9px] font-mono text-slate-400">{doc.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          
          <div className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-4 font-sans text-xs">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-mono font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-gold-500" />
                形式 / 商业发票参数配置面板
              </h3>
            </div>

            
            <div className="space-y-1.5">
              <label className="text-slate-500 font-medium block">🔗 绑定 CRM 海外买家档案 (自动提取收发货要素)</label>
              <select
                value={boundCustomerId}
                onChange={(e) => handleCustomerBindChange(e.target.value)}
                className="w-full bg-slate-50 border-[0.5px] border-slate-200 p-2 outline-none rounded-sm font-semibold text-slate-800"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.company}) - {c.country}
                  </option>
                ))}
              </select>
            </div>

            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500 block">单证编号 (Reference Code)</label>
                <input 
                  type="text"
                  value={activeDoc.code}
                  onChange={(e) => handleFieldChange("code", e.target.value)}
                  className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm font-mono text-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500 block">签发日期 (Date)</label>
                <input 
                  type="date"
                  value={activeDoc.date}
                  onChange={(e) => handleFieldChange("date", e.target.value)}
                  className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm font-mono text-slate-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 block">国际贸易条款 (Incoterms & Port)</label>
              <input 
                type="text"
                value={activeDoc.shippingTerm}
                onChange={(e) => handleFieldChange("shippingTerm", e.target.value)}
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 block">大宗货收汇条款 (Payment Terms)</label>
              <input 
                type="text"
                value={activeDoc.paymentTerm}
                onChange={(e) => handleFieldChange("paymentTerm", e.target.value)}
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm text-slate-800 animate-fade-in"
              />
            </div>

            
            <div className="border-t border-slate-100 pt-4 space-y-3 bg-gold-50/10 p-3 rounded-sm border border-gold-200/20">
              <h4 className="font-semibold text-slate-900 flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-gold-500" />
                从产品技术规格图书馆导入货物
              </h4>
              <div className="grid grid-cols-1 gap-2">
                <select
                  value={selectedSpecId}
                  onChange={(e) => handleSpecSelect(e.target.value)}
                  className="w-full bg-white border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm text-slate-800"
                >
                  {specs.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.sku}] {s.name} - 离岸基础: ${s.basePrice}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400">大宗起订数量 Qty</span>
                    <input 
                      type="number"
                      value={addQty}
                      onChange={(e) => setAddQty(parseInt(e.target.value) || 0)}
                      className="w-full border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm font-mono text-slate-800 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400">核算含税单价 (USD)</span>
                    <input 
                      type="number"
                      step="0.001"
                      value={addPrice}
                      onChange={(e) => setAddPrice(parseFloat(e.target.value) || 0)}
                      className="w-full border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm font-mono text-slate-800 bg-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddItemFromLibrary}
                  className="w-full bg-slate-950 hover:bg-gold-500 hover:text-slate-950 text-white font-semibold p-2 rounded-sm transition-all text-xs"
                >
                  将该规格产品导入单证表格
                </button>
              </div>
            </div>

            
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="font-semibold text-slate-800">手动新增非标件说明 (Custom Cargo)</h4>
              <div className="space-y-2">
                <input 
                  type="text"
                  placeholder="货物说明与非标参数 (Description / Dimensions)"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  className="w-full border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm text-slate-800"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="number"
                    placeholder="数量 Quantity"
                    value={customQty}
                    onChange={(e) => setCustomQty(parseInt(e.target.value) || 0)}
                    className="w-full border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm font-mono text-slate-800"
                  />
                  <input 
                    type="number"
                    step="0.01"
                    placeholder="单价 Unit Price (USD)"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                    className="w-full border-[0.5px] border-slate-200 p-1.5 outline-none rounded-sm font-mono text-slate-800"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddCustomItem}
                  className="w-full border-[0.5px] border-slate-300 hover:bg-slate-50 text-slate-600 p-2 rounded-sm transition-all text-xs"
                >
                  添加非标件品名
                </button>
              </div>
            </div>

          </div>

        </div>

        
        <div className="lg:col-span-7 space-y-4">
          
          <div className="flex justify-between items-center text-xs bg-slate-100 p-2 border border-slate-200/60 rounded-sm">
            <span className="font-mono text-slate-600 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-slate-400" />
              国际合规出海发票电子联: <strong>{activeDoc.code}</strong>
            </span>
            <div className="flex gap-2">
              <button 
                onClick={handlePrint}
                className="bg-white hover:bg-slate-50 border-[0.5px] border-slate-200 font-sans text-slate-600 px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[11px] transition-colors shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                {printed ? "正在唤醒打印机..." : "打印/下载单证 PDF"}
              </button>
            </div>
          </div>

          
          <div className="bg-white border-[0.5px] border-slate-300 p-8 shadow-sm rounded-sm font-sans text-slate-800 max-w-4xl mx-auto space-y-8 select-all leading-relaxed relative overflow-hidden">
            
            
            <div className="absolute right-12 top-48 w-28 h-28 border-4 border-dashed border-red-500/30 rounded-full flex items-center justify-center rotate-12 pointer-events-none select-none text-red-500/30 font-bold font-mono text-xs text-center leading-tight uppercase">
              AI EXPORT<br />APPROVED<br />SERAPHINA
            </div>

            
            <div className="flex justify-between items-start border-b-[2px] border-slate-900 pb-6">
              <div>
                <h1 className="text-xl font-display font-semibold tracking-tight uppercase text-slate-950">
                  {activeDoc.type === "PI" ? "形式发票 (PROFORMA INVOICE)" : "商业发票 (COMMERCIAL INVOICE)"}
                </h1>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Reference Code: {activeDoc.code}</p>
              </div>
              <div className="text-right text-xs">
                <strong className="text-slate-950 block font-display tracking-tight text-sm uppercase">{EXPORTER_INFO.company}</strong>
                <p className="text-slate-500">{EXPORTER_INFO.address}</p>
                <p className="text-slate-500">SGS Audit Reference: {EXPORTER_INFO.sgsCode}</p>
              </div>
            </div>

            
            <div className="grid grid-cols-2 gap-8 text-xs pb-4 border-b-[0.5px] border-slate-200">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">Consignee / 境外买家登记联</span>
                <strong className="text-slate-950 block font-display text-sm">{selectedCust.company}</strong>
                <p className="text-slate-600 font-sans">Attn: {selectedCust.name}</p>
                <p className="text-slate-500 font-sans">WhatsApp: {selectedCust.whatsapp || "N/A"}</p>
                <p className="text-slate-500 font-sans">Email: {selectedCust.email}</p>
                <p className="text-slate-500 font-sans font-semibold">Destination: {selectedCust.country}</p>
              </div>
              <div className="space-y-1.5 text-right font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans font-semibold">单证签署日期 (Date)</span>
                  <span className="text-slate-950 font-bold">{activeDoc.date}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans font-semibold">国际贸易条款 (Incoterms)</span>
                  <span className="text-slate-950 font-bold">{activeDoc.shippingTerm}</span>
                </div>
              </div>
            </div>

            
            <div className="space-y-3">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b-[1.5px] border-slate-900 bg-slate-50/20 text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                    <th className="py-2.5 px-2">货物描述与物理规范 (Cargo Description & Specifications)</th>
                    <th className="py-2.5 px-2 text-center w-20">数量 (QTY)</th>
                    <th className="py-2.5 px-2 text-right w-24">单价 (USD)</th>
                    <th className="py-2.5 px-2 text-right w-28">总计 (Amount)</th>
                    <th className="py-2.5 px-2 text-center w-12 print:hidden">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y-[0.5px] divide-slate-200">
                  {activeDoc.items.map((item, i) => (
                    <tr key={i} className="text-slate-700 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-2">
                        <div className="font-semibold text-slate-950">{item.description}</div>
                      </td>
                      <td className="py-3 px-2 text-center font-mono">{item.quantity.toLocaleString()}</td>
                      <td className="py-3 px-2 text-right font-mono">${item.unitPrice.toFixed(3)}</td>
                      <td className="py-3 px-2 text-right font-mono text-slate-900 font-bold">
                        ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-2 text-center print:hidden">
                        <button
                          onClick={() => handleRemoveItem(i)}
                          className="text-slate-300 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {activeDoc.items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 text-xs italic">
                        单证表格为空。请在左侧面板中选择产品规格库导入，或手动添加非标件物品。
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5 border-t-[1.5px] border-slate-900 text-xs">
              
              
              <div className="md:col-span-7 space-y-2 bg-slate-50 p-4 border-[0.5px] border-slate-200/60 rounded-sm">
                <strong className="text-slate-800 font-display font-bold block uppercase tracking-wider text-[10px]">
                  出口收汇受益人境外银行账户信息 (Swift TT wire)
                </strong>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-600 leading-tight">
                  <span>开户银行: {EXPORTER_INFO.bankName}</span>
                  <span>SWIFT 国际编码: {EXPORTER_INFO.swiftCode}</span>
                  <span>受益人户名: {EXPORTER_INFO.beneficiary}</span>
                  <span>收汇账户: {EXPORTER_INFO.accountNo}</span>
                </div>
                <p className="text-[9px] text-slate-400 font-sans mt-2 italic">
                  *买家请务必于境外电汇水单中备注单证编号: **{activeDoc.code}** 以便财务极速入账、锁舱排单大货制造。
                </p>
              </div>

              
              <div className="md:col-span-5 text-right space-y-2 bg-slate-50/50 p-4 border border-slate-100 rounded-sm">
                <div className="flex justify-between items-center text-xs font-sans">
                  <span className="text-slate-400">商品品类总数:</span>
                  <span className="font-semibold text-slate-800">{activeDoc.items.length} 种货物清单</span>
                </div>
                <div className="flex justify-between items-center text-xs font-sans">
                  <span className="text-slate-400">交易汇率 (FX Rate):</span>
                  <span className="font-mono text-slate-800 font-bold">1 USD = 7.25 CNY</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t-[0.5px] border-slate-200">
                  <span className="text-slate-500 font-semibold text-xs">单证应收总金额 (Grand Total):</span>
                  <strong className="text-base font-display font-bold text-slate-950">
                    USD ${activeDoc.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>

            </div>

            
            <div className="pt-8 border-t-[0.5px] border-slate-200 flex justify-between items-end text-xs font-sans">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-400 block uppercase">买家授权盖章签字 (Buyer Authorized Stamp)</span>
                <div className="w-40 h-8 border-b-[0.5px] border-slate-400"></div>
                <p className="text-[10px] text-slate-500 mt-1">{selectedCust.company} 采购授权代表</p>
              </div>
              <div className="space-y-1 text-right">
                <span className="text-[9px] font-mono text-slate-400 block uppercase">卖家授权盖章签字 (Seller Authorized Stamp)</span>
                <div className="relative w-40 h-8 flex items-center justify-end">
                  <span className="font-mono text-xs text-slate-400 italic">Seraphina AI Signature</span>
                </div>
                <div className="w-40 h-8 border-b-[0.5px] border-slate-400"></div>
                <p className="text-[10px] text-slate-500 mt-1">{EXPORTER_INFO.company}</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
