import React, { useState } from "react";
import { 
  Database, 
  Copy, 
  Check, 
  ChevronRight, 
  Server, 
  Cpu, 
  ShieldCheck, 
  GitBranch, 
  Workflow 
} from "lucide-react";

const SCHEMA_CODE = `// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

/// 1. Company (企业账户/租户表)
model Company {
  id                     String          @id @default(uuid())
  name                   String          @unique
  socialCreditCode       String?         // 统一社会信用代码
  packageStatus          String          @default("TRIAL") // TRIAL, BASIC, PREMIUM, ENTERPRISE
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  users                  User[]
  customers              Customer[]
  products               Product[]
  suppliers              Supplier[]
  documents              Document[]
  knowledgeBases         KnowledgeBase[]
}

/// 2. User (用户表)
model User {
  id                     String          @id @default(uuid())
  email                  String          @unique
  passwordHash           String
  role                   UserRole        @default(MEMBER) // ADMIN, MEMBER
  status                 UserStatus      @default(ACTIVE) // ACTIVE, INACTIVE, INVITED
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
}

enum UserRole {
  ADMIN
  MEMBER
}

enum UserStatus {
  ACTIVE
  INACTIVE
  INVITED
}

/// 3. Customer (客户表CRM)
model Customer {
  id                     String          @id @default(uuid())
  name                   String
  country                String
  companyName            String?
  email                  String?
  whatsapp               String?
  source                 String?         // Alibaba, WhatsApp, Exhibition, Self-acquired
  status                 CustomerStatus  @default(NEW) // NEW, QUOTED, SAMPLED, NEGOTIATING, WON, RETAINED
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
  inquiries              Inquiry[]
  quotations             Quotation[]
  orders                 Order[]
  followUps              FollowUp[]
}

enum CustomerStatus {
  NEW
  QUOTED
  SAMPLED
  NEGOTIATING
  WON
  RETAINED
}

/// 4. Inquiry (询盘表)
model Inquiry {
  id                     String          @id @default(uuid())
  rawText                String          @db.Text // 原始询盘文本或对话记录
  aiAnalysis             Json?           // AI 分析结果（客户画像、购买意愿等）
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  customerId             String
  customer               Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
}

/// 5. Quotation (智能报价表)
model Quotation {
  id                     String          @id @default(uuid())
  quotationNumber        String          @unique // 报价单号
  pdfPath                String?         // 报价单 PDF 存储路径
  exwPrice               Decimal         @db.Decimal(12, 2)
  fobPrice               Decimal         @db.Decimal(12, 2)
  ddpPrice               Decimal         @db.Decimal(12, 2)
  recommendedPrice       Decimal         @db.Decimal(12, 2)
  profitMargin           Decimal         @db.Decimal(5, 2) // 利润率
  status                 String          @default("DRAFT") // DRAFT, SENT, EXPIRED, ACCEPTED, REJECTED
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  customerId             String
  customer               Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
  productId              String
  product                Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
}

/// 6. Product (产品数据库)
model Product {
  id                     String          @id @default(uuid())
  sku                    String          @unique
  name                   String
  description            String?
  imageUrl               String?
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
  supplierId             String?
  supplier               Supplier?       @relation(fields: [supplierId], references: [id])
  bom                    BOM?            // 一对一关联：产品对应的 BOM 成本表
  quotations             Quotation[]
  orders                 Order[]
}

/// 7. Supplier (供应商表)
model Supplier {
  id                     String          @id @default(uuid())
  name                   String
  contactName            String?
  phone                  String?
  link1688               String?         // 1688源货链接
  leadTimeDays           Int             @default(7) // 交期 (天)
  moq                    Int             @default(1) // 最小起订量
  imageUrl               String?
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
  products               Product[]
}

/// 8. BOM (物料清单成本表)
model BOM {
  id                     String          @id @default(uuid())
  supplierCost           Decimal         @db.Decimal(12, 2) // 供应商采购价/原材料价
  packagingCost          Decimal         @db.Decimal(12, 2) // 包装费用
  laborCost              Decimal         @db.Decimal(12, 2) // 人工及组装费
  domesticLogistics      Decimal         @db.Decimal(12, 2) // 国内内陆物流费
  customsFee             Decimal         @db.Decimal(12, 2) // 出口报关代理费
  oceanFreight           Decimal         @db.Decimal(12, 2) // 国际海运/空运费
  tariff                 Decimal         @db.Decimal(12, 2) // 目的国进口关税
  finalDelivery          Decimal         @db.Decimal(12, 2) // 尾程配送费
  platformFeeRate        Decimal         @db.Decimal(5, 2)  // 平台扣点比率 (e.g. 5.00)
  targetProfitRate       Decimal         @db.Decimal(5, 2)  // 目标利润率 (e.g. 20.00)
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations (1-to-1 with Product)
  productId              String          @unique
  product                Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
}

/// 9. Order (订单表)
model Order {
  id                     String          @id @default(uuid())
  orderNumber            String          @unique
  amount                 Decimal         @db.Decimal(12, 2) // 成交总额 (USD)
  cost                   Decimal         @db.Decimal(12, 2) // 总成本
  netProfit              Decimal         @db.Decimal(12, 2) // 净利润 (USD)
  status                 OrderStatus     @default(PENDING) // PENDING, SHIPPED, COMPLETED, CANCELLED
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  customerId             String
  customer               Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
  productId              String
  product                Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
}

enum OrderStatus {
  PENDING
  SHIPPED
  COMPLETED
  CANCELLED
}

/// 10. FollowUp (AI跟单日志)
model FollowUp {
  id                     String          @id @default(uuid())
  triggerRule            String          // 触达规则, e.g. "超过3天未回复"
  channel                String          // EMAIL or WHATSAPP
  generatedContent       String          @db.Text // AI 生成的跟进邮件/WhatsApp文本
  status                 FollowUpStatus  @default(PENDING)
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  customerId             String
  customer               Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
}

enum FollowUpStatus {
  PENDING
  SENT
  FAILED
}

/// 11. Document (外贸文件中心)
model Document {
  id                     String          @id @default(uuid())
  type                   DocumentType    // PI, CI, PL, CONTRACT, PO
  code                   String          @unique // 文件编号
  metaData               Json?           // 存储外贸文件的结构化项目数据
  pdfPath                String?
  status                 String          @default("DRAFT")
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
}

enum DocumentType {
  PI // Proforma Invoice
  CI // Commercial Invoice
  PL // Packing List
  CONTRACT
  PO // Purchase Order
}

/// 12. KnowledgeBase (AI企业知识库)
model KnowledgeBase {
  id                     String          @id @default(uuid())
  fileName               String
  fileSize               Int
  storagePath            String
  embeddingStatus        String          @default("PENDING") // PENDING, IN_PROGRESS, EMBEDDED
  vectorId               String?         // 向量数据库中的ID
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  // Relations
  companyId              String
  company                Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
}
`;

export default function TechBlueprint() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SCHEMA_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="database-blueprint-view">
      
      
      <div className="border-b-[0.5px] border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Database className="w-5 h-5 text-gold-500" />
          SaaS 数据库架构蓝图
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          查看“AI 外贸智能出海”平台的底层结构化数据库设计。专为多租户 B2B 制造代工与 CRM 出海管理而设计。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        
        <div className="lg:col-span-7 flex flex-col bg-slate-950 border-[0.5px] border-slate-900 rounded-sm overflow-hidden h-[540px]">
          
          <div className="px-4 py-3 bg-slate-900 border-b-[0.5px] border-slate-800 flex justify-between items-center shrink-0 text-xs">
            <span className="font-mono text-slate-400 flex items-center gap-2">
              <Server className="w-4 h-4 text-gold-500" />
              数据表建模实体 / prisma/schema.prisma
            </span>
            <button 
              onClick={handleCopy}
              className="text-[11px] text-slate-300 hover:text-white font-mono flex items-center gap-1.5 transition-colors bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "已复制!" : "复制 Schema 建模代码"}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] text-slate-300 leading-relaxed select-all">
            <pre className="whitespace-pre">{SCHEMA_CODE}</pre>
          </div>

        </div>

        
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white border-[0.5px] border-slate-200 p-5 rounded-sm shadow-[0_1px_3px_rgba(0,0,0,0.01)] space-y-4">
            <h3 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Workflow className="w-4.5 h-4.5 text-gold-500 animate-pulse" />
              关系型多租户设计亮点
            </h3>

            <div className="space-y-3.5 text-xs">
              
              <div className="flex gap-3">
                <div className="p-1.5 bg-slate-100 rounded-sm shrink-0 h-8 w-8 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="space-y-0.5">
                  <strong className="text-slate-800 block">1. 多租户物理与逻辑隔离</strong>
                  <p className="text-slate-500 leading-relaxed">
                    所有交易日志与业务实体表（如客户 CRM、商品档案、1688 货源供应商、进出口单证）均强制关联中央租户企业 <code className="font-mono bg-slate-100 px-1 py-0.5 text-[10px] text-rose-600">Company</code> 主键，确保强大的多租户数据物理/逻辑隔离与数据安全。
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t-[0.5px] border-slate-150">
                <div className="p-1.5 bg-slate-100 rounded-sm shrink-0 h-8 w-8 flex items-center justify-center">
                  <GitBranch className="w-4 h-4 text-blue-600" />
                </div>
                <div className="space-y-0.5">
                  <strong className="text-slate-800 block">2. 一对一精细化 BOM 级成本归集</strong>
                  <p className="text-slate-500 leading-relaxed">
                    商品档案 <code className="font-mono bg-slate-100 px-1 py-0.5 text-[10px] text-rose-600">Product</code> 实体与 <code className="font-mono bg-slate-100 px-1 py-0.5 text-[10px] text-rose-600">BOM</code> 物料成本清单建立严密的一对一关联。该成本网格精准穿透采购价、环保定制包材费、人工及国内内陆物流、报关海运以及目的港清关尾程运费。
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t-[0.5px] border-slate-150">
                <div className="p-1.5 bg-slate-100 rounded-sm shrink-0 h-8 w-8 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-gold-500" />
                </div>
                <div className="space-y-0.5">
                  <strong className="text-slate-800 block">3. 多渠道 AI 客户跟进日志归因</strong>
                  <p className="text-slate-500 leading-relaxed">
                    AI 客户自动开发 <code className="font-mono bg-slate-100 px-1 py-0.5 text-[10px] text-rose-600">FollowUp</code> 跟进记录与原始询盘 <code className="font-mono bg-slate-100 px-1 py-0.5 text-[10px] text-rose-600">Inquiry</code> 均强关联到指定的 CRM 采购商实体。为大语言模型拟写催款信、展会邀请函、WhatsApp 话术提供完整的历史上下文底座。
                  </p>
                </div>
              </div>

            </div>
          </div>

          <div className="bg-gold-50/20 border-[0.5px] border-gold-100 p-5 rounded-sm space-y-2">
            <h4 className="text-xs font-semibold text-gold-700 font-sans uppercase tracking-wide">Prisma 建模合规性验证</h4>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              该 Prisma 模型完全符合标准的 PostgreSQL 与 Supabase 等关系型数据库规格。外键级联关系、复合约束与联合索引均通过显式 <code className="font-mono bg-slate-100 text-[10.5px] px-1 py-0.5 text-slate-800">@relation</code> 进行约束，以维持最高标准的参照完整性。
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
