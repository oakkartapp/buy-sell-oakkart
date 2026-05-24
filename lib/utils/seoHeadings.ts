import { CITIES } from '@/lib/constants/cities'

export function getAreaDisplayName(areaSlug: string): string | undefined {
  for (const city of CITIES) {
    const found = city.areas.find((a) => a.slug === areaSlug)
    if (found) return found.name
  }
  return undefined
}

type HeadingFn = (loc: string) => string

const CATEGORY_HEADINGS: Record<string, HeadingFn> = {
  'vehicles':               (loc) => `Second Hand Vehicles in ${loc}`,
  'electronics-appliances': (loc) => `Second Hand Electronics & Appliances in ${loc}`,
  'furniture-home':         (loc) => `Buy & Sell Used Furniture in ${loc}`,
  'books-education':        (loc) => `Buy & Sell Used Books in ${loc}`,
  'fashion':                (loc) => `Second Hand Clothes & Fashion in ${loc}`,
  'sports-hobbies':         (loc) => `Second Hand Sports Gear in ${loc}`,
  'kids-items':             (loc) => `Buy & Sell Used Kids Items in ${loc}`,
  'pets-pet-care':          (loc) => `Buy & Sell Pets & Accessories in ${loc}`,
  'property':               (loc) => `Property for Rent & Sale in ${loc}`,
  'other':                  (loc) => `Buy & Sell Locally in ${loc}`,
}

const SUBCATEGORY_HEADINGS: Record<string, HeadingFn> = {
  // Vehicles
  'cars':           (loc) => `Second Hand Cars in ${loc}`,
  'bikes-scooters': (loc) => `Second Hand Bikes & Scooters in ${loc}`,
  'cycles':         (loc) => `Second Hand Cycles in ${loc}`,
  'vehicle-parts':  (loc) => `Buy & Sell Vehicle Parts in ${loc}`,
  // Electronics & Appliances
  'mobile-phones':      (loc) => `Second Hand Mobile Phones in ${loc}`,
  'laptops-computers':  (loc) => `Second Hand Laptops & Computers in ${loc}`,
  'tvs-audio':          (loc) => `Second Hand TVs & Audio in ${loc}`,
  'refrigerators':      (loc) => `Second Hand Refrigerators in ${loc}`,
  'washing-machines':   (loc) => `Second Hand Washing Machines in ${loc}`,
  'ac-coolers':         (loc) => `Second Hand AC & Coolers in ${loc}`,
  'other-appliances':   (loc) => `Second Hand Appliances in ${loc}`,
  // Furniture & Home
  'sofas-seating':      (loc) => `Buy & Sell Used Sofas in ${loc}`,
  'beds-mattresses':    (loc) => `Buy & Sell Used Beds & Mattresses in ${loc}`,
  'tables-chairs':      (loc) => `Buy & Sell Used Tables & Chairs in ${loc}`,
  'wardrobes-storage':  (loc) => `Buy & Sell Used Wardrobes in ${loc}`,
  'study-furniture':    (loc) => `Buy & Sell Used Study Furniture in ${loc}`,
  'home-decor':         (loc) => `Buy & Sell Home Decor in ${loc}`,
  // Books & Education
  'school-books':           (loc) => `Buy & Sell Used School Books in ${loc}`,
  'college-books':          (loc) => `Buy & Sell Used College Books in ${loc}`,
  'jee-neet-material':      (loc) => `Buy & Sell JEE / NEET Material in ${loc}`,
  'notes-study-material':   (loc) => `Buy & Sell Notes & Study Material in ${loc}`,
  'stationery':             (loc) => `Buy & Sell Stationery in ${loc}`,
  // Fashion
  'mens-clothing':    (loc) => `Second Hand Men's Clothing in ${loc}`,
  'womens-clothing':  (loc) => `Second Hand Women's Clothing in ${loc}`,
  'footwear':         (loc) => `Buy & Sell Used Footwear in ${loc}`,
  'bags-accessories': (loc) => `Buy & Sell Used Bags & Accessories in ${loc}`,
  'jewellery':        (loc) => `Buy & Sell Used Jewellery in ${loc}`,
  // Sports & Hobbies
  'fitness-equipment':   (loc) => `Second Hand Fitness Equipment in ${loc}`,
  'sports-gear':         (loc) => `Second Hand Sports Gear in ${loc}`,
  'musical-instruments': (loc) => `Second Hand Musical Instruments in ${loc}`,
  'games-toys':          (loc) => `Buy & Sell Used Games & Toys in ${loc}`,
  // Kids Items
  'kids-clothing': (loc) => `Buy & Sell Used Kids Clothing in ${loc}`,
  'toys-games':    (loc) => `Buy & Sell Used Toys & Games in ${loc}`,
  'baby-gear':     (loc) => `Buy & Sell Used Baby Gear in ${loc}`,
  // Pets & Pet Care
  'pet-food':        (loc) => `Pet Food for Sale in ${loc}`,
  'pet-accessories': (loc) => `Pet Accessories in ${loc}`,
  'pet-services':    (loc) => `Pet Services in ${loc}`,
  // Property
  'for-rent':        (loc) => `Flats for Rent in ${loc}`,
  'for-sale':        (loc) => `Flats for Sale in ${loc}`,
  'pg-guest-houses': (loc) => `Paying Guest in ${loc}`,
  'plots-land':      (loc) => `Plots & Land for Sale in ${loc}`,
}

export function getSEOHeading(
  categorySlug: string | undefined,
  location: string,
  subcategorySlug?: string | null,
): string {
  if (subcategorySlug && SUBCATEGORY_HEADINGS[subcategorySlug]) {
    return SUBCATEGORY_HEADINGS[subcategorySlug](location)
  }
  if (categorySlug && CATEGORY_HEADINGS[categorySlug]) {
    return CATEGORY_HEADINGS[categorySlug](location)
  }
  return `Buy & Sell Locally in ${location}`
}
