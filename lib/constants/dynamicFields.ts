export type FieldType = 'pills' | 'select' | 'toggle' | 'text' | 'number'

export interface DynamicField {
  key: string
  label: string
  type: FieldType
  options?: string[]
  placeholder?: string
}

export const DYNAMIC_FIELDS: Record<string, DynamicField[]> = {
  furniture: [
    {
      key: 'item_type',
      label: 'Item Type',
      type: 'pills',
      options: ['Sofa', 'Bed', 'Table', 'Chair', 'Wardrobe', 'Other'],
    },
    {
      key: 'material',
      label: 'Material',
      type: 'pills',
      options: ['Wood', 'Metal', 'Fabric', 'Plastic', 'Other'],
    },
    {
      key: 'age',
      label: 'Age',
      type: 'pills',
      options: ['Less than 1 year', '1–3 years', '3–5 years', 'More than 5 years'],
    },
  ],
  mobiles: [
    {
      key: 'brand',
      label: 'Brand',
      type: 'select',
      options: ['Samsung', 'Apple', 'OnePlus', 'Xiaomi', 'Realme', 'Vivo', 'Oppo', 'Nothing', 'Other'],
    },
    {
      key: 'storage',
      label: 'Storage',
      type: 'pills',
      options: ['16GB', '32GB', '64GB', '128GB', '256GB', '512GB+'],
    },
    { key: 'with_box', label: 'With original box?', type: 'toggle' },
    { key: 'with_charger', label: 'With charger?', type: 'toggle' },
  ],
  electronics: [
    { key: 'brand', label: 'Brand', type: 'text' },
    { key: 'model', label: 'Model Number', type: 'text' },
    {
      key: 'age',
      label: 'Age',
      type: 'pills',
      options: ['Less than 1 year', '1–2 years', '2–4 years', 'More than 4 years'],
    },
    { key: 'working_condition', label: 'Working condition?', type: 'toggle' },
    { key: 'warranty_remaining', label: 'Warranty remaining?', type: 'toggle' },
  ],
  vehicles: [
    {
      key: 'make',
      label: 'Make (Brand)',
      type: 'select',
      options: ['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda', 'Toyota', 'Hero', 'Bajaj', 'TVS', 'Royal Enfield', 'Other'],
    },
    {
      key: 'year',
      label: 'Year of Purchase',
      type: 'select',
      options: Array.from({ length: 30 }, (_, i) => String(2025 - i)),
    },
    { key: 'kms_driven', label: 'KMs Driven', type: 'number', placeholder: 'e.g. 15000' },
    {
      key: 'fuel_type',
      label: 'Fuel Type',
      type: 'pills',
      options: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'],
    },
    {
      key: 'transmission',
      label: 'Transmission',
      type: 'pills',
      options: ['Manual', 'Automatic'],
    },
  ],
  property: [
    {
      key: 'property_type',
      label: 'Property Type',
      type: 'pills',
      options: ['Flat/Apartment', 'Independent House', 'Villa', 'PG/Hostel', 'Plot/Land'],
    },
    {
      key: 'bhk',
      label: 'BHK',
      type: 'pills',
      options: ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '4+ BHK'],
    },
    {
      key: 'furnishing',
      label: 'Furnishing',
      type: 'pills',
      options: ['Furnished', 'Semi-Furnished', 'Unfurnished'],
    },
    { key: 'area_sqft', label: 'Area (sq.ft)', type: 'number', placeholder: 'e.g. 850' },
    {
      key: 'listed_by',
      label: 'Listed By',
      type: 'pills',
      options: ['Owner', 'Dealer', 'Builder'],
    },
    { key: 'bachelors_allowed', label: 'Bachelors allowed?', type: 'toggle' },
  ],
  books: [
    {
      key: 'subject',
      label: 'Subject/Exam',
      type: 'pills',
      options: ['JEE', 'NEET', 'CBSE Class 10', 'CBSE Class 12', 'College', 'Other'],
    },
    { key: 'author', label: 'Author', type: 'text' },
    { key: 'edition', label: 'Edition/Year', type: 'text', placeholder: 'e.g. 2023' },
  ],
  fashion: [
    {
      key: 'gender',
      label: 'For',
      type: 'pills',
      options: ['Men', 'Women', 'Kids', 'Unisex'],
    },
    {
      key: 'size',
      label: 'Size',
      type: 'pills',
      options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'],
    },
  ],
  sports: [
    {
      key: 'sport_type',
      label: 'Type',
      type: 'pills',
      options: ['Fitness Equipment', 'Sports Gear', 'Musical Instruments', 'Games & Toys', 'Other'],
    },
  ],
  pets: [
    {
      key: 'pet_type',
      label: 'Pet',
      type: 'pills',
      options: ['Dog', 'Cat', 'Bird', 'Fish', 'Other'],
    },
  ],
}

export type PostingCategorySlug =
  | 'furniture'
  | 'mobiles'
  | 'electronics'
  | 'vehicles'
  | 'property'
  | 'books'
  | 'fashion'
  | 'sports'
  | 'pets'
  | 'other'

export interface PostingCategory {
  value: PostingCategorySlug
  label: string
  color: string
  subs: string[]
}

export const POSTING_CATEGORIES: PostingCategory[] = [
  {
    value: 'furniture',
    label: 'Furniture',
    color: 'text-amber-600 bg-amber-50',
    subs: ['Sofas & Seating', 'Beds & Mattresses', 'Tables & Chairs', 'Wardrobes', 'Other'],
  },
  {
    value: 'mobiles',
    label: 'Mobiles',
    color: 'text-blue-600 bg-blue-50',
    subs: ['Smartphones', 'Feature Phones', 'Tablets', 'Accessories'],
  },
  {
    value: 'electronics',
    label: 'Electronics',
    color: 'text-indigo-600 bg-indigo-50',
    subs: ['Laptops', 'TVs & Monitors', 'Audio', 'Cameras', 'Appliances', 'Other'],
  },
  {
    value: 'vehicles',
    label: 'Vehicles',
    color: 'text-red-600 bg-red-50',
    subs: ['Cars', 'Motorcycles & Scooters', 'Cycles', 'Spare Parts'],
  },
  {
    value: 'property',
    label: 'Property',
    color: 'text-green-600 bg-green-50',
    subs: ['For Rent', 'For Sale', 'PG & Hostels', 'Plots & Land'],
  },
  {
    value: 'books',
    label: 'Books & Study',
    color: 'text-purple-600 bg-purple-50',
    subs: ['JEE / NEET', 'School Books', 'College Books', 'Notes', 'Other'],
  },
  {
    value: 'fashion',
    label: 'Fashion',
    color: 'text-pink-600 bg-pink-50',
    subs: ["Men's Clothing", "Women's Clothing", 'Footwear', 'Accessories'],
  },
  {
    value: 'sports',
    label: 'Sports & Hobbies',
    color: 'text-orange-600 bg-orange-50',
    subs: ['Fitness Equipment', 'Sports Gear', 'Musical Instruments', 'Games & Toys'],
  },
  {
    value: 'pets',
    label: 'Pets',
    color: 'text-teal-600 bg-teal-50',
    subs: ['Dogs', 'Cats', 'Birds', 'Pet Accessories'],
  },
  {
    value: 'other',
    label: 'Other',
    color: 'text-gray-600 bg-gray-50',
    subs: ['Miscellaneous'],
  },
]
