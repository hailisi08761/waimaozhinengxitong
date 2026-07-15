import React, { useState } from "react";
import { 
  Database, 
  Search, 
  Plus, 
  Tag, 
  Layers, 
  ShieldCheck, 
  FileText, 
  Trash2,
  Box,
  Scale,
  DollarSign
} from "lucide-react";
import { mockProductData } from "./mockProductData";

export interface ProductSpec {
  id: string;
  name: string;
  sku: string;
  material: string;
  tensileStrength?: string;
  density?: string;
  certifications: string[];
  packagingSize: string;
  weight: string;
  basePrice: number;
}

export const DEFAULT_PRODUCT_SPECS: ProductSpec[] = mockProductData.map(item => {
  
  let certs = ["SGS Tested", "CE Approved"];
  if (item.category.includes("Fencing") || item.productName.includes("Wooden")) {
    certs.push("FSC Certified");
  } else if (item.category.includes("Decor") || item.productName.includes("Solar")) {
    certs.push("IP44 Waterproof");
    certs.push("CE & RoHS");
  } else {
    certs.push("Anti-Rust Tier-1");
  }

  return {
    id: item.id,
    name: item.productName,
    sku: item.sku,
    material: `${item.dimensions.material} (规格: ${item.dimensions.thicknessOrSpecs}, 装配: ${item.dimensions.assemblySize})`,
    density: item.dimensions.thicknessOrSpecs,
    tensileStrength: "工业耐候防风级 (抗冲击构造)",
    certifications: certs,
    packagingSize: `${item.packageSize} (标准箱规)`,
    weight: item.grossWeight,
    basePrice: item.basePriceFob
  };
});


export default function ProductLibrary() {
  const [specs, setSpecs] = useState<ProductSpec[]>(() => {
    const local = localStorage.getItem("imported_product_library_specs");
    if (local) {
      try {
        const parsed = JSON.parse(local) as ProductSpec[];
        return [...DEFAULT_PRODUCT_SPECS, ...parsed];
      } catch (e) {
        return DEFAULT_PRODUCT_SPECS;
      }
    }
    return DEFAULT_PRODUCT_SPECS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    material: "",
    density: "",
    tensileStrength: "",
    certsString: "",
    packagingSize: "",
    weight: "",
    basePrice: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSpec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku) return;

    const newSpec: ProductSpec = {
      id: `spec-${Date.now()}`,
      name: formData.name,
      sku: formData.sku,
      material: formData.material || "未知规格 N/A",
      density: formData.density || undefined,
      tensileStrength: formData.tensileStrength || undefined,
      certifications: formData.certsString ? formData.certsString.split(",").map(c => c.trim()) : ["SGS Pending"],
      packagingSize: formData.packagingSize || "标准装 (Custom)",
      weight: formData.weight || "0.5 KGS",
      basePrice: parseFloat(formData.basePrice) || 1.00
    };

    const updated = [...specs, newSpec];
    setSpecs(updated);
    
    localStorage.setItem("imported_product_library_specs", JSON.stringify(updated.filter(s => !DEFAULT_PRODUCT_SPECS.some(d => d.id === s.id))));
    
    
    setFormData({
      name: "",
      sku: "",
      material: "",
      density: "",
      tensileStrength: "",
      certsString: "",
      packagingSize: "",
      weight: "",
      basePrice: ""
    });
    setIsAddOpen(false);
  };

  const handleDeleteSpec = (id: string) => {
    const filtered = specs.filter(s => s.id !== id);
    setSpecs(filtered);
    localStorage.setItem("imported_product_library_specs", JSON.stringify(filtered.filter(s => !DEFAULT_PRODUCT_SPECS.some(d => d.id === s.id))));
  };

  const filteredSpecs = specs.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.material.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in" id="product-library-view">
      
      <div className="border-b-[0.5px] border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Database className="w-5 h-5 text-gold-500" />
          产品资料库
        </h1>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        
        <div className="relative w-full max-w-sm shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
          <input 
            type="text" 
            placeholder="搜寻材质、SKU、工艺等级参数..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-white border-[0.5px] border-slate-200 pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none rounded-sm focus:border-gold-500/40"
          />
        </div>

        <button
          onClick={() => setIsAddOpen(!isAddOpen)}
          className="bg-slate-950 hover:bg-gold-600 hover:text-slate-950 text-white text-xs px-3.5 py-1.5 rounded-sm transition-colors font-medium flex items-center gap-1.5 self-end"
        >
          <Plus className="w-4 h-4" />
          {isAddOpen ? "收起面板" : "新增产品技术规格"}
        </button>
      </div>

      
      {isAddOpen && (
        <form onSubmit={handleAddSpec} className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm shadow-sm space-y-4 animate-fade-in">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-xs font-mono font-semibold text-gold-500 uppercase tracking-widest">录入全新大宗产品规格参数 (SGS 认证标准)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
            <div className="space-y-1">
              <label className="text-slate-500 block">产品名称 *</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="例: CORT-PLNT-71 户外耐候钢花箱"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">出海特配 SKU *</label>
              <input 
                type="text" 
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                required
                placeholder="例: CORT-PLNT-71"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">基础单价 (USD) *</label>
              <input 
                type="number" 
                step="0.01"
                name="basePrice"
                value={formData.basePrice}
                onChange={handleInputChange}
                required
                placeholder="12.50"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-slate-500 block">材质级配与原料配方 (Material Grade)</label>
              <input 
                type="text" 
                name="material"
                value={formData.material}
                onChange={handleInputChange}
                placeholder="例: 350gsm 优质原木白卡纸板 + 环保金箔"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">材料密度 (Density)</label>
              <input 
                type="text" 
                name="density"
                value={formData.density}
                onChange={handleInputChange}
                placeholder="例: 0.75 g/cm³"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">拉伸/撕裂负荷强力 (Tensile Strength)</label>
              <input 
                type="text" 
                name="tensileStrength"
                value={formData.tensileStrength}
                onChange={handleInputChange}
                placeholder="例: 95 MPa"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">标准箱规/尺寸 (Packaging Size)</label>
              <input 
                type="text" 
                name="packagingSize"
                value={formData.packagingSize}
                onChange={handleInputChange}
                placeholder="例: 350x250x180 mm (Carton)"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-500 block">单件重/总重 (Unit Weight)</label>
              <input 
                type="text" 
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                placeholder="例: 1.2 KGS/pc"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
            <div className="space-y-1 md:col-span-3">
              <label className="text-slate-500 block">国际环保/行业认证 (英文逗号隔开多个认证)</label>
              <input 
                type="text" 
                name="certsString"
                value={formData.certsString}
                onChange={handleInputChange}
                placeholder="例: FSC-C12431, GRS Certified, OEKO-TEX 100"
                className="w-full border-[0.5px] border-slate-200 p-2 outline-none rounded-sm focus:border-gold-500/40"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="bg-gold-500 hover:bg-gold-600 text-slate-950 font-sans font-bold text-xs px-4 py-2 rounded-sm transition-all"
            >
              录入并存储至规格库
            </button>
          </div>
        </form>
      )}

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSpecs.map((spec) => (
          <div key={spec.id} className="bg-white border-[0.5px] border-slate-200 hover:border-gold-500/40 rounded-sm p-5 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.01)] transition-all flex flex-col justify-between group">
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-[10px] bg-slate-900 text-gold-500 border border-slate-800 font-mono px-2 py-0.5 rounded-sm font-semibold tracking-wider uppercase shrink-0">
                  SKU: {spec.sku}
                </span>
                
                
                {!DEFAULT_PRODUCT_SPECS.some(d => d.id === spec.id) && (
                  <button 
                    onClick={() => handleDeleteSpec(spec.id)}
                    className="text-slate-300 hover:text-rose-600 p-1 rounded-sm transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-display font-semibold text-slate-900 text-sm">{spec.name}</h3>
                <p className="text-[11px] text-slate-500 font-sans flex items-center gap-1">
                  <Tag className="w-3 h-3 text-gold-500" />
                  原料说明: {spec.material}
                </p>
              </div>

              
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-slate-50/50 p-2.5 rounded-sm border border-slate-100">
                <div className="space-y-0.5">
                  <span className="text-slate-400 block font-sans">材料密度 Density</span>
                  <span className="text-slate-700 font-semibold flex items-center gap-1">
                    <Layers className="w-3 h-3 text-slate-400" />
                    {spec.density || "0.85 g/cm³"}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block font-sans">力学载荷 Tensile</span>
                  <span className="text-slate-700 font-semibold flex items-center gap-1">
                    <Box className="w-3 h-3 text-slate-400" />
                    {spec.tensileStrength || "高 burst-resistant"}
                  </span>
                </div>
                <div className="space-y-0.5 pt-1 border-t border-slate-100">
                  <span className="text-slate-400 block font-sans">标准箱规 Standard Packing</span>
                  <span className="text-slate-700 font-semibold flex items-center gap-1">
                    <FileText className="w-3 h-3 text-slate-400" />
                    {spec.packagingSize}
                  </span>
                </div>
                <div className="space-y-0.5 pt-1 border-t border-slate-100">
                  <span className="text-slate-400 block font-sans">单品毛重 Weight</span>
                  <span className="text-slate-700 font-semibold flex items-center gap-1">
                    <Scale className="w-3 h-3 text-slate-400" />
                    {spec.weight}
                  </span>
                </div>
              </div>

              
              <div className="flex flex-wrap gap-1.5">
                {spec.certifications.map((cert, idx) => (
                  <span key={idx} className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] px-2 py-0.5 rounded-sm font-semibold flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t-[0.5px] border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-sans">出海参考基础单价 (FOB)</span>
              <strong className="text-slate-900 font-mono text-sm flex items-center">
                <DollarSign className="w-3.5 h-3.5 text-slate-500 -mr-0.5" />
                {spec.basePrice.toFixed(2)}
              </strong>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
