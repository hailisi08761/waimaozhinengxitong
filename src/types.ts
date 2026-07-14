export enum ViewType {
  DASHBOARD = "dashboard",
  INQUIRY_ANALYZER = "inquiry_analyzer",
  QUOTATION_CENTER = "quotation_center",
  CRM_CLIENTS = "crm_clients",
  COST_ESTIMATOR = "cost_estimator",
  SUPPLY_CHAIN = "supply_chain",
  FOLLOW_UP = "follow_up",
  DOCUMENT_CENTER = "document_center",
  AI_COPILOT = "ai_copilot",
  TECH_BLUEPRINT = "tech_blueprint",
  MAPS_LEAD_RADAR = "maps_lead_radar",
  PRODUCT_LIBRARY = "product_library"
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  country: string;
  countryCode: string;
  email: string;
  whatsapp: string;
  source: string;
  status: 'NEW' | 'QUOTED' | 'SAMPLED' | 'NEGOTIATING' | 'WON';
  avatarUrl?: string;
  notes?: string;
  notesTimeline?: { id: string; date: string; content: string; milestoneDate?: string }[];
  createdAt: string;
}

export interface CustomerDetail {
  customer: Customer;
  chatHistory: { id: string; sender: 'client' | 'agent' | 'ai'; text: string; time: string }[];
  quotations: { id: string; code: string; date: string; amount: number; status: string }[];
  orders: { id: string; orderNo: string; date: string; amount: number; profit: number; status: string }[];
  followups: { id: string; date: string; trigger: string; channel: 'Email' | 'WhatsApp'; text: string; status: 'SENT' | 'PENDING' }[];
}

export interface ProductBOM {
  id: string;
  name: string;
  sku: string;
  supplierCost: number;
  packagingCost: number;
  laborCost: number;
  domesticLogistics: number;
  customsFee: number;
  oceanFreight: number;
  tariff: number;
  finalDelivery: number;
  platformFeeRate: number;
  targetProfitRate: number;
  exwPrice: number;
  fobPrice: number;
  ddpPrice: number;
  recommendedPrice: number;
  minPrice: number;
  profitMargin: number;
}

export interface Supplier1688 {
  id: string;
  name: string;
  productName: string;
  price: number;
  moq: number;
  leadTime: number;
  link: string;
  imageUrl: string;
}

export interface ExportDocument {
  id: string;
  type: 'PI' | 'CI' | 'PL';
  code: string;
  customerName: string;
  companyName: string;
  date: string;
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Completed' | '已发送 Sent' | '已付款 Paid' | '已完成 Completed';
  items: { description: string; quantity: number; unitPrice: number; amount: number }[];
  paymentTerm: string;
  shippingTerm: string;
}

export interface FollowUpTask {
  id: string;
  customerName: string;
  companyName: string;
  lastActiveDays: number;
  lastMessage: string;
  suggestedAction: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
