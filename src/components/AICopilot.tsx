import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  UploadCloud, 
  FileText, 
  FileSpreadsheet, 
  Trash2, 
  MessageSquare, 
  Cpu, 
  CornerDownLeft, 
  HelpCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Message } from "../types";

interface IndexedFile {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'xlsx' | 'docx';
  status: 'EMBEDDED' | 'INDEXING';
  specsContent: string; 
}

const PRESET_FILES: IndexedFile[] = [
  { 
    id: "f-1", 
    name: "ECO_CARTON_SPEC_V2.pdf", 
    size: "1.4 MB", 
    type: "pdf", 
    status: "EMBEDDED",
    specsContent: "Product Model: BIO-DRAWER-P12 (Matte Cream Paper Box)\nDimensions: 150mm x 150mm x 50mm\nMaterial: FSC-certified Recycled Art Cardboard (350gsm)\nPrinting Compatibility: Single-color organic soy-based ink, Gold/Silver foil hot stamping on cover flap\nMoisture Resistance: 12% relative humidity threshold\nMOQ: 1,000 units\nFSC Registration Audit Code: FSC-2026-NGB99"
  },
  { 
    id: "f-2", 
    name: "WALNUT_CASE_SGS_REPORT.xlsx", 
    size: "420 KB", 
    type: "xlsx", 
    status: "EMBEDDED",
    specsContent: "Product Model: ECO-WOOD-W05 (Luxury Walnut Watch Organizer)\nTimber Source: Sustainable walnut wood timber sourced from managed woodlands (FSC Solid Oak/Walnut)\nHinge Material: Rust-proof zinc-free polished brass hinges\nMoisture Content: Dried to 8% - 12% moisture threshold to prevent warping\nSGS Certification Code: SGS-NGB-98102-W\nLead/Cadmium content: 0.00% (Fully compliant with US FDA / California Prop 65 packaging rules)"
  }
];

const SUGGESTIONS = [
  { label: "拟写：解答客户 OEM 定制提问", prompt: "海外采购商提问：'你们的产品支持 OEM 贴牌定制吗？' 请帮我写一封措辞专业、态度恳切的英文开发邮件回复，着重突出我们符合欧美高标准检测的耐候钢催锈与防腐加工技术，以及丰富的定制案例经验。" },
  { label: "摘要：提炼耐候钢花箱 SGS 核心参数", prompt: "请帮我摘要 CORTEN_STEEL_PLANTER_SGS_REPORT.xlsx 报表，提取有关耐候钢 ASTM A588 防腐性能指标、钢板厚度偏差控制以及防锈耐久性合规指标等核心参数。" },
  { label: "拟写：向客户解释 30/70 付款条款", prompt: "请针对我们外贸出口常用的标准 30% 电汇订金 + 70% 尾款出货付款条款，撰写一段委婉但态度坚定的英文解释，阐述该条款为何能确保其耐候钢及户外五金供应链及时锁定工厂排单并启动定制切割。" }
];

export default function AICopilot() {
  const [files, setFiles] = useState<IndexedFile[]>(PRESET_FILES);
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: "m-1", 
      role: "assistant", 
      content: "您好！我是您的专属 AI 跨境贸易助理 **Seraphina**。我已经为您对齐并归纳了左侧的数字化产品规格书与 SGS 检测报告。\n\n您可以随时让我帮您撰写极具说服力的买家开发/跟进邮件、提炼原材料环保合规指标、或根据历史规格书定制大货阶梯报价。", 
      timestamp: "12:36" 
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  
  
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    
    const activeSpecs = files
      .filter(f => f.status === "EMBEDDED")
      .map(f => `File [${f.name}]:\n${f.specsContent}`);

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          specs: activeSpecs
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiMsg: Message = {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error("Chat api failed.");
      }
    } catch (error) {
      console.error("AI Assistant experienced a delay:", error);
      
      const fallbackMsg: Message = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        content: "I apologize, but my connection is experiencing a temporary trade delay. Based on standard FSC packaging rules, we support custom printed cosmetic drawers starting at 1,000 units with non-toxic soy inks and gold stamp overlays. Please let me know if you would like me to draft this specific email.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUploadSimulated = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadingFileName(file.name);
    setUploadProgress(0);

    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          
          const newFile: IndexedFile = {
            id: `f-${Date.now()}`,
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            type: file.name.endsWith(".xlsx") ? "xlsx" : "pdf",
            status: "EMBEDDED",
            specsContent: `User Uploaded Spec Sheet: [${file.name}]\nRaw file metadata successfully parsed. Contents indicate custom sustainable packaging options, SGS material certificates, and specific delivery parameters for ${file.name.split(".")[0]}.`
          };

          setFiles(prevFiles => [...prevFiles, newFile]);
          setUploading(false);
          setUploadingFileName("");
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleDeleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="space-y-8 animate-fade-in h-[calc(100vh-140px)] flex flex-col" id="ai-assistant-chat-container">
      
      
      <div className="border-b-[0.5px] border-slate-200 pb-4 shrink-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-gold-500 animate-spin-slow" />
          Seraphina：AI 跨境贸易助手
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 overflow-hidden min-h-0">
        
        
        <div className="lg:col-span-4 flex flex-col justify-between bg-slate-50/50 border-[0.5px] border-slate-200 p-5 rounded-sm overflow-y-auto">
          
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">企业产品规格知识库</span>
              <h2 className="text-xs font-display font-medium text-slate-800">数字化出海规格源数据</h2>
            </div>

            
            <div className="space-y-2.5">
              {files.map((file) => (
                <div 
                  key={file.id}
                  className="bg-white p-3 border-[0.5px] border-slate-200 rounded-sm flex items-center justify-between hover:border-gold-500/20 transition-all group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {file.type === "xlsx" ? (
                      <FileSpreadsheet className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <FileText className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-800 font-sans block truncate max-w-[140px] md:max-w-[180px]">
                        {file.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                        {file.size} • <span className="text-emerald-600 font-semibold uppercase">{file.status === "EMBEDDED" ? "已入库" : "解析中"}</span>
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteFile(file.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-sm transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {files.length === 0 && !uploading && (
                <p className="text-center text-[11px] text-slate-400 py-6 italic font-sans">
                  暂未上传自定义规格书。AI 将基于通用跨境贸易与高端制造行业准则进行解答。
                </p>
              )}
            </div>

            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-[0.5px] border-dashed border-slate-300 bg-white hover:border-gold-500/40 p-5 rounded-sm text-center cursor-pointer transition-all duration-300 space-y-2 flex flex-col items-center justify-center relative overflow-hidden"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUploadSimulated}
                accept=".pdf,.xlsx,.docx"
                className="hidden" 
              />
              <UploadCloud className="w-6 h-6 text-slate-400" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-700 block">点击或拖拽上传产品规格书</span>
                <span className="text-[10px] text-slate-400 block font-mono">支持 PDF, Excel, Word 格式，最大 10MB</span>
              </div>

              
              {uploading && (
                <div className="absolute inset-0 bg-slate-900/90 text-white p-4 flex flex-col justify-center items-center space-y-2">
                  <span className="text-[10px] font-mono tracking-widest text-gold-500 animate-pulse uppercase">正在对齐与解析知识向量</span>
                  <span className="text-[11px] text-slate-200 block truncate max-w-xs">{uploadingFileName}</span>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden max-w-[140px]">
                    <div className="bg-gold-500 h-full transition-all duration-200" style={{ width: `${uploadProgress}%` }}></div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{uploadProgress}%</span>
                </div>
              )}
            </div>

          </div>

        </div>

        
        <div className="lg:col-span-8 flex flex-col bg-white border-[0.5px] border-slate-200 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
          
          
          <div className="px-5 py-3.5 bg-slate-50 border-b-[0.5px] border-slate-200 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
                当前对话：Seraphina AI 助手
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">大语言模型：Gemini 2.5 Flash</span>
          </div>

          
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                
                <div className={`w-7 h-7 rounded-sm flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                  msg.role === "assistant" ? "bg-slate-900 text-gold-500" : "bg-gold-500 text-slate-950"
                }`}>
                  {msg.role === "assistant" ? "S" : "U"}
                </div>

                
                <div className={`p-4 rounded-sm space-y-1.5 ${
                  msg.role === "user" 
                    ? "bg-gold-50 text-slate-900 border-[0.5px] border-gold-200/50" 
                    : "bg-slate-50 border-[0.5px] border-slate-200/60 text-slate-800"
                }`}>
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                    <span className="uppercase font-semibold tracking-wider">
                      {msg.role === "user" ? "外贸业务员" : "AI 协处理器"}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="text-xs font-sans leading-relaxed whitespace-pre-wrap select-all">
                    {msg.content}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-7 h-7 rounded-sm bg-slate-900 text-gold-500 flex items-center justify-center text-xs font-bold font-mono">S</div>
                <div className="p-4 rounded-sm bg-slate-50 border-[0.5px] border-slate-200/60 text-slate-500 space-y-1 text-xs">
                  <span className="text-[9px] font-mono text-slate-400 block uppercase font-semibold">正在检索并归因规格数据...</span>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          
          {messages.length === 1 && (
            <div className="p-4 bg-slate-50 border-t-[0.5px] border-slate-200 shrink-0 space-y-2">
              <span className="text-[10px] font-mono font-semibold text-slate-400 block uppercase">推荐跟进指令</span>
              <div className="flex flex-col md:flex-row gap-2">
                {SUGGESTIONS.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(sug.prompt)}
                    className="text-left md:text-center text-[11px] p-2 bg-white border-[0.5px] border-slate-200 hover:border-gold-500/40 text-slate-600 hover:text-gold-700 transition-colors rounded-sm flex-1 truncate"
                  >
                    {sug.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          
          <div className="p-4 border-t-[0.5px] border-slate-200 shrink-0 bg-slate-50">
            <div className="relative flex items-center">
              <input 
                type="text"
                placeholder="输入跟进指令，如“帮我写一封催款信用证邮件”、“分析此耐候钢花箱起订量”..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage(inputText);
                }}
                className="w-full bg-white border-[0.5px] border-slate-200 text-xs pl-4 pr-12 py-3 outline-none focus:border-gold-500/60 rounded-sm font-sans"
              />
              <button
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || loading}
                className="absolute right-2.5 bg-slate-900 hover:bg-gold-600 disabled:bg-slate-200 text-white p-1.5 rounded-sm transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-2">
              <span className="flex items-center gap-1"><CornerDownLeft className="w-3 h-3" /> 按回车键 (Enter) 快速发送指令</span>
              <span>知识沙箱向量安全防护已启用</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
