export interface SubCategory {
  name: string
  slug: string
}

export interface CategoryDef {
  name: string
  slug: string
  icon: string
  section: 'market' | 'services' | 'business'
  subcategories: SubCategory[]
}

export const MARKET_CATEGORIES: CategoryDef[] = [
  {
    name: 'Electronics & Appliances',
    slug: 'electronics-appliances',
    icon: 'Laptop',
    section: 'market',
    subcategories: [
      { name: 'Mobile Phones', slug: 'mobile-phones' },
      { name: 'Laptops & Computers', slug: 'laptops-computers' },
      { name: 'TVs & Audio', slug: 'tvs-audio' },
      { name: 'Refrigerators', slug: 'refrigerators' },
      { name: 'Washing Machines', slug: 'washing-machines' },
      { name: 'AC & Coolers', slug: 'ac-coolers' },
      { name: 'Other Appliances', slug: 'other-appliances' },
    ],
  },
  {
    name: 'Furniture & Home',
    slug: 'furniture-home',
    icon: 'Armchair',
    section: 'market',
    subcategories: [
      { name: 'Sofas & Seating', slug: 'sofas-seating' },
      { name: 'Beds & Mattresses', slug: 'beds-mattresses' },
      { name: 'Tables & Chairs', slug: 'tables-chairs' },
      { name: 'Wardrobes & Storage', slug: 'wardrobes-storage' },
      { name: 'Study Furniture', slug: 'study-furniture' },
      { name: 'Home Decor', slug: 'home-decor' },
    ],
  },
  {
    name: 'Vehicles',
    slug: 'vehicles',
    icon: 'Car',
    section: 'market',
    subcategories: [
      { name: 'Cars', slug: 'cars' },
      { name: 'Bikes & Scooters', slug: 'bikes-scooters' },
      { name: 'Cycles', slug: 'cycles' },
      { name: 'Vehicle Parts', slug: 'vehicle-parts' },
    ],
  },
  {
    name: 'Books & Education',
    slug: 'books-education',
    icon: 'BookOpen',
    section: 'market',
    subcategories: [
      { name: 'School Books', slug: 'school-books' },
      { name: 'JEE / NEET Material', slug: 'jee-neet-material' },
      { name: 'College Books', slug: 'college-books' },
      { name: 'Notes & Study Material', slug: 'notes-study-material' },
      { name: 'Stationery', slug: 'stationery' },
    ],
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    icon: 'Shirt',
    section: 'market',
    subcategories: [
      { name: "Men's Clothing", slug: 'mens-clothing' },
      { name: "Women's Clothing", slug: 'womens-clothing' },
      { name: 'Footwear', slug: 'footwear' },
      { name: 'Bags & Accessories', slug: 'bags-accessories' },
      { name: 'Jewellery', slug: 'jewellery' },
    ],
  },
  {
    name: 'Sports & Hobbies',
    slug: 'sports-hobbies',
    icon: 'Dumbbell',
    section: 'market',
    subcategories: [
      { name: 'Fitness Equipment', slug: 'fitness-equipment' },
      { name: 'Sports Gear', slug: 'sports-gear' },
      { name: 'Musical Instruments', slug: 'musical-instruments' },
      { name: 'Games & Toys', slug: 'games-toys' },
    ],
  },
  {
    name: 'Kids Items',
    slug: 'kids-items',
    icon: 'Baby',
    section: 'market',
    subcategories: [
      { name: "Kids' Clothing", slug: 'kids-clothing' },
      { name: 'Toys & Games', slug: 'toys-games' },
      { name: 'Baby Gear', slug: 'baby-gear' },
    ],
  },
  {
    name: 'Pets & Pet Care',
    slug: 'pets-pet-care',
    icon: 'PawPrint',
    section: 'market',
    subcategories: [
      { name: 'Pet Food', slug: 'pet-food' },
      { name: 'Pet Accessories', slug: 'pet-accessories' },
      { name: 'Pet Services', slug: 'pet-services' },
    ],
  },
  {
    name: 'Property',
    slug: 'property',
    icon: 'Home',
    section: 'market',
    subcategories: [
      { name: 'For Rent', slug: 'for-rent' },
      { name: 'For Sale', slug: 'for-sale' },
      { name: 'PG & Guest Houses', slug: 'pg-guest-houses' },
      { name: 'Plots & Land', slug: 'plots-land' },
    ],
  },
  {
    name: 'Other',
    slug: 'other',
    icon: 'Package',
    section: 'market',
    subcategories: [
      { name: 'Miscellaneous', slug: 'miscellaneous' },
    ],
  },
]

export const SERVICES_CATEGORIES: CategoryDef[] = [
  {
    name: 'Home Services',
    slug: 'home-services',
    icon: 'Home',
    section: 'services',
    subcategories: [
      { name: 'Plumber', slug: 'plumber' },
      { name: 'Electrician', slug: 'electrician' },
      { name: 'Carpenter', slug: 'carpenter' },
      { name: 'Painter', slug: 'painter' },
      { name: 'AC Repair & Service', slug: 'ac-repair' },
      { name: 'Appliance Repair', slug: 'appliance-repair' },
      { name: 'Deep Cleaning', slug: 'deep-cleaning' },
      { name: 'Pest Control', slug: 'pest-control' },
      { name: 'CCTV & Security', slug: 'cctv-security' },
    ],
  },
  {
    name: 'Move & Relocate',
    slug: 'move-relocate',
    icon: 'Truck',
    section: 'services',
    subcategories: [
      { name: 'Packers & Movers', slug: 'packers-movers' },
      { name: 'House Shifting', slug: 'house-shifting' },
      { name: 'Office Relocation', slug: 'office-relocation' },
      { name: 'Loading & Transport', slug: 'loading-transport' },
      { name: 'Storage Services', slug: 'storage-services' },
    ],
  },
  {
    name: 'Education & Tutoring',
    slug: 'education-tutoring',
    icon: 'GraduationCap',
    section: 'services',
    subcategories: [
      { name: 'Home Tutor (School)', slug: 'home-tutor' },
      { name: 'JEE / NEET Coaching', slug: 'jee-neet-coaching' },
      { name: 'Language Classes', slug: 'language-classes' },
      { name: 'Music / Dance Classes', slug: 'music-dance' },
      { name: 'Computer Courses', slug: 'computer-courses' },
    ],
  },
  {
    name: 'Beauty & Wellness',
    slug: 'beauty-wellness',
    icon: 'Sparkles',
    section: 'services',
    subcategories: [
      { name: 'Salon at Home', slug: 'salon-home' },
      { name: 'Massage & Spa', slug: 'massage-spa' },
      { name: 'Yoga & Fitness', slug: 'yoga-fitness' },
      { name: 'Dietitian & Nutrition', slug: 'dietitian' },
    ],
  },
  {
    name: 'Events & Occasions',
    slug: 'events-occasions',
    icon: 'PartyPopper',
    section: 'services',
    subcategories: [
      { name: 'Catering', slug: 'catering' },
      { name: 'Event Decoration', slug: 'event-decoration' },
      { name: 'Photography', slug: 'photography' },
      { name: 'Mehendi Artist', slug: 'mehendi' },
      { name: 'DJ & Sound', slug: 'dj-sound' },
    ],
  },
  {
    name: 'Professional Services',
    slug: 'professional-services',
    icon: 'Briefcase',
    section: 'services',
    subcategories: [
      { name: 'CA & Tax Filing', slug: 'ca-tax' },
      { name: 'Legal Services', slug: 'legal' },
      { name: 'Web Design', slug: 'web-design' },
      { name: 'Graphic Design', slug: 'graphic-design' },
      { name: 'Digital Marketing', slug: 'digital-marketing' },
    ],
  },
  {
    name: 'Vehicle Services',
    slug: 'vehicle-services',
    icon: 'Wrench',
    section: 'services',
    subcategories: [
      { name: 'Car Wash & Detailing', slug: 'car-wash' },
      { name: 'Bike Servicing', slug: 'bike-servicing' },
      { name: 'Driving School', slug: 'driving-school' },
      { name: 'RTO Services', slug: 'rto-services' },
    ],
  },
]

export const BUSINESS_CATEGORIES: CategoryDef[] = [
  {
    name: 'Manufacturing & Industrial',
    slug: 'manufacturing-industrial',
    icon: 'Factory',
    section: 'business',
    subcategories: [
      { name: 'Building & Construction', slug: 'building-construction' },
      { name: 'Machinery & Equipment', slug: 'machinery-equipment' },
      { name: 'Chemicals & Materials', slug: 'chemicals-materials' },
      { name: 'Packaging Materials', slug: 'packaging-materials' },
    ],
  },
  {
    name: 'Wholesale & Distribution',
    slug: 'wholesale-distribution',
    icon: 'Warehouse',
    section: 'business',
    subcategories: [
      { name: 'FMCG & Grocery', slug: 'fmcg-grocery' },
      { name: 'Electronics Wholesale', slug: 'electronics-wholesale' },
      { name: 'Textile & Fabric', slug: 'textile-fabric' },
      { name: 'Furniture Wholesale', slug: 'furniture-wholesale' },
      { name: 'Hardware & Tools', slug: 'hardware-tools' },
    ],
  },
  {
    name: 'Food & Beverage',
    slug: 'food-beverage',
    icon: 'UtensilsCrossed',
    section: 'business',
    subcategories: [
      { name: 'Raw Materials', slug: 'raw-materials' },
      { name: 'Processed Foods', slug: 'processed-foods' },
      { name: 'Spices & Condiments', slug: 'spices' },
      { name: 'Beverages', slug: 'beverages' },
    ],
  },
  {
    name: 'Garments & Textile',
    slug: 'garments-textile',
    icon: 'Scissors',
    section: 'business',
    subcategories: [
      { name: 'Fabric Suppliers', slug: 'fabric-suppliers' },
      { name: 'Garment Manufacturers', slug: 'garment-manufacturers' },
      { name: 'Export Houses', slug: 'export-houses' },
      { name: 'Tailoring Units', slug: 'tailoring-units' },
    ],
  },
  {
    name: 'Import / Export',
    slug: 'import-export',
    icon: 'Globe',
    section: 'business',
    subcategories: [
      { name: 'Verified Exporters', slug: 'verified-exporters' },
      { name: 'Import Agents', slug: 'import-agents' },
      { name: 'Customs Brokers', slug: 'customs-brokers' },
    ],
  },
]

export const ALL_CATEGORIES = [
  ...MARKET_CATEGORIES,
  ...SERVICES_CATEGORIES,
  ...BUSINESS_CATEGORIES,
]

export function getCategoryBySlug(slug: string): CategoryDef | undefined {
  return ALL_CATEGORIES.find((c) => c.slug === slug)
}
