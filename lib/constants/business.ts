import {
  Factory,
  ShoppingBag,
  Shirt,
  Settings,
  Package,
  Wheat,
  Wrench,
  Globe,
  type LucideIcon,
} from 'lucide-react'

export interface BusinessCategory {
  slug: string
  label: string
  icon: LucideIcon
  color: string
}

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  { slug: 'manufacturing', label: 'Manufacturing', icon: Factory, color: 'bg-blue-50 text-blue-700' },
  { slug: 'wholesale', label: 'Wholesale', icon: ShoppingBag, color: 'bg-teal-50 text-teal-700' },
  { slug: 'textile', label: 'Textile', icon: Shirt, color: 'bg-purple-50 text-purple-700' },
  { slug: 'machinery', label: 'Machinery', icon: Settings, color: 'bg-gray-50 text-gray-700' },
  { slug: 'packaging', label: 'Packaging', icon: Package, color: 'bg-orange-50 text-orange-700' },
  { slug: 'food-fmcg', label: 'Food & FMCG', icon: Wheat, color: 'bg-green-50 text-green-700' },
  { slug: 'hardware', label: 'Hardware', icon: Wrench, color: 'bg-amber-50 text-amber-700' },
  { slug: 'import-export', label: 'Import/Export', icon: Globe, color: 'bg-cyan-50 text-cyan-700' },
]

export const BUSINESS_TYPES = [
  'Manufacturer',
  'Wholesaler',
  'Retailer',
  'Trader',
  'Exporter',
  'Importer',
  'Service Provider',
]

export const BUSINESS_SIZE_FILTERS = [
  { label: '1-3 Years', value: '1-3' },
  { label: '3-5 Years', value: '3-5' },
  { label: '5-10 Years', value: '5-10' },
  { label: '10+ Years', value: '10+' },
]

export const BUSINESS_AREAS_MUMBAI = [
  'Dharavi', 'Bhendi Bazaar', 'Kurla', 'Vikhroli', 'Powai',
  'Thane', 'Navi Mumbai', 'Andheri', 'Bandra Kurla Complex', 'Lower Parel',
]
