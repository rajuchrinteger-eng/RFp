export interface ServiceItem {
  id: string;
  category: string;
  subcategory: string;
  name: string;
  unit: string;
  price: number;
  monthlyPrice?: number; // Added for recurring subscription support
  priceRange?: string; 
  deliverables: string;
  description?: string;
  active: boolean;
}

export interface CartItem extends ServiceItem {
  quantity: number;
}

export interface ClientInfo {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  date: string;
}

export interface Customer {
  id: string;
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  businessCategory?: string;
  proposalCount: number;
  lastDownloaded?: string;
  joinedDate: string;
  lastCart?: CartItem[];
  lastExecutiveSummary?: string;
}

export interface TemplateSection {
  id: string;
  title: string;
  content: string;
}

export interface ProposalTemplate {
  id: string;
  name: string;
  headerTitle: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl?: string;
  senderAddress: string[];
  introduction: string;
  sections: TemplateSection[];
  termsAndConditions: string[];
  accentColor: string;
}

export interface AppState {
  view: 'catalog' | 'admin' | 'preview' | 'signup';
  activeCategory: string | null;
  currentUser: Customer | null;
  customers: Customer[];
  cart: CartItem[];
  clientInfo: ClientInfo;
  services: ServiceItem[];
  templates: ProposalTemplate[];
  activeTemplateId: string;
}

export enum ProposalStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
}

export interface CategoryConfig {
  id: string;
  iconName: string;
  color: string;
  desc: string;
  active: boolean;
}

export interface SectionConfig {
  id: string;
  label: string;
  iconName: string;
  desc: string;
  active: boolean;
  categoryId: string;
}
