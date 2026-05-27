import {
  Wind,
  Droplets,
  Zap,
  Truck,
  Sparkles,
  Hammer,
  GraduationCap,
  PaintBucket,
  Bug,
  Car,
  Wrench,
  PartyPopper,
  Archive,
  BookOpen,
  Monitor,
  Layers,
  Flower2,
  UtensilsCrossed,
  Armchair,
  type LucideIcon,
} from 'lucide-react'

export interface ServiceCategory {
  slug: string
  label: string
  icon: LucideIcon
  time: string
  color: string
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { slug: 'ac-repair', label: 'AC Repair', icon: Wind, time: '~60 mins', color: 'bg-blue-50 text-blue-600' },
  { slug: 'plumber', label: 'Plumber', icon: Droplets, time: '~30 mins', color: 'bg-cyan-50 text-cyan-600' },
  { slug: 'electrician', label: 'Electrician', icon: Zap, time: '~45 mins', color: 'bg-yellow-50 text-yellow-600' },
  { slug: 'packers-movers', label: 'Packers & Movers', icon: Truck, time: 'Same day', color: 'bg-orange-50 text-orange-600' },
  { slug: 'cleaning', label: 'Cleaning', icon: Sparkles, time: '~2 hrs', color: 'bg-green-50 text-green-600' },
  { slug: 'carpenter', label: 'Carpenter', icon: Hammer, time: '~1 hr', color: 'bg-amber-50 text-amber-600' },
  { slug: 'tutor', label: 'Tutors', icon: GraduationCap, time: '~1 hr', color: 'bg-purple-50 text-purple-600' },
  { slug: 'painting', label: 'Home Painting', icon: PaintBucket, time: '~2 days', color: 'bg-rose-50 text-rose-600' },
  { slug: 'pest-control', label: 'Pest Control', icon: Bug, time: '~2 hrs', color: 'bg-lime-50 text-lime-600' },
  { slug: 'book-a-driver', label: 'Book a Driver', icon: Car, time: '~4 hrs', color: 'bg-slate-50 text-slate-600' },
  { slug: 'interior-design', label: 'Interior Design', icon: PaintBucket, time: 'Varies', color: 'bg-violet-50 text-violet-600' },
  { slug: 'appliance-repair', label: 'Appliance Repair', icon: Wrench, time: '~2 hrs', color: 'bg-indigo-50 text-indigo-600' },
  { slug: 'sofa-cleaning', label: 'Sofa Cleaning', icon: Armchair, time: '~2 hrs', color: 'bg-amber-50 text-amber-600' },
  { slug: 'waterproofing', label: 'Waterproofing', icon: Droplets, time: '~1 day', color: 'bg-cyan-50 text-cyan-600' },
  { slug: 'event-decorator', label: 'Event Decorator', icon: PartyPopper, time: 'Varies', color: 'bg-purple-50 text-purple-600' },
  { slug: 'house-shifting', label: 'House Shifting', icon: Truck, time: 'Same day', color: 'bg-zinc-50 text-zinc-600' },
  { slug: 'vehicle-transport', label: 'Vehicle Transport', icon: Car, time: 'Flexible', color: 'bg-amber-50 text-amber-700' },
  { slug: 'jee-neet', label: 'JEE / NEET', icon: BookOpen, time: '~1 hr', color: 'bg-blue-50 text-blue-700' },
  { slug: 'computer-classes', label: 'Computer Classes', icon: Monitor, time: '~1 hr', color: 'bg-indigo-50 text-indigo-700' },
  { slug: 'false-ceiling', label: 'False Ceiling', icon: Layers, time: '~2 days', color: 'bg-stone-50 text-stone-600' },
  { slug: 'storage', label: 'Storage', icon: Archive, time: 'Flexible', color: 'bg-gray-50 text-gray-600' },
  { slug: 'gardening', label: 'Gardening', icon: Flower2, time: '~2 hrs', color: 'bg-green-50 text-green-600' },
  { slug: 'kitchen-cleaning', label: 'Kitchen Cleaning', icon: UtensilsCrossed, time: '~1.5 hrs', color: 'bg-orange-50 text-orange-600' },
]

export interface ServiceGroup {
  title: string
  slug: string
  services: string[]
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    title: 'Repairs & Home',
    slug: 'repairs',
    services: ['ac-repair', 'electrician', 'plumber', 'carpenter', 'appliance-repair', 'geyser-repair'],
  },
  {
    title: 'Cleaning & Pest Control',
    slug: 'cleaning',
    services: ['cleaning', 'kitchen-cleaning', 'sofa-cleaning', 'pest-control'],
  },
  {
    title: 'Painting & Renovation',
    slug: 'painting',
    services: ['painting', 'waterproofing', 'false-ceiling', 'gardening'],
  },
  {
    title: 'Move & Relocate',
    slug: 'moving',
    services: ['packers-movers', 'house-shifting', 'vehicle-transport'],
  },
  {
    title: 'Education',
    slug: 'education',
    services: ['tutor', 'jee-neet', 'computer-classes'],
  },
  {
    title: 'Professional Services',
    slug: 'professional',
    services: ['book-a-driver', 'interior-design', 'event-decorator'],
  },
]

export const SERVICE_AREAS_MUMBAI = [
  'Andheri', 'Bandra', 'Thane', 'Borivali', 'Malad',
  'Dadar', 'Powai', 'Kurla', 'Goregaon', 'Kandivali',
]

export const CATEGORY_QUALIFICATIONS: Record<string, { question: string; options: string[] }> = {
  'ac-repair': { question: 'Type of AC?', options: ['Window AC', 'Split AC', 'Cassette AC'] },
  'cleaning': { question: 'Property size?', options: ['1 BHK', '2 BHK', '3 BHK', '4 BHK+'] },
  'plumber': { question: 'Type of work?', options: ['Leakage', 'New Installation', 'Blockage', 'Other'] },
  'electrician': { question: 'Type of work?', options: ['Wiring', 'Fan/Light', 'Switchboard', 'Other'] },
  'packers-movers': { question: 'Moving distance?', options: ['Within city', 'Intercity', 'Interstate'] },
  'painting': { question: 'Area to paint?', options: ['1 Room', '2-3 Rooms', 'Full Flat', 'Commercial'] },
  'pest-control': { question: 'Property size?', options: ['1 BHK', '2 BHK', '3 BHK', 'Commercial'] },
}
