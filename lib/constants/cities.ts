export interface CityArea {
  name: string
  slug: string
}

export interface CityData {
  name: string
  slug: string
  state: string
  areas: CityArea[]
}

export const CITIES: CityData[] = [
  {
    name: 'Mumbai',
    slug: 'mumbai',
    state: 'Maharashtra',
    areas: [
      { name: 'Andheri', slug: 'andheri' },
      { name: 'Bandra', slug: 'bandra' },
      { name: 'Borivali', slug: 'borivali' },
      { name: 'Dadar', slug: 'dadar' },
      { name: 'Dharavi', slug: 'dharavi' },
      { name: 'Goregaon', slug: 'goregaon' },
      { name: 'Juhu', slug: 'juhu' },
      { name: 'Kurla', slug: 'kurla' },
      { name: 'Malad', slug: 'malad' },
      { name: 'Mulund', slug: 'mulund' },
      { name: 'Powai', slug: 'powai' },
      { name: 'Santacruz', slug: 'santacruz' },
      { name: 'Thane', slug: 'thane' },
      { name: 'Versova', slug: 'versova' },
      { name: 'Vile Parle', slug: 'vile-parle' },
      { name: 'Worli', slug: 'worli' },
      { name: 'Chembur', slug: 'chembur' },
      { name: 'Ghatkopar', slug: 'ghatkopar' },
      { name: 'Kandivali', slug: 'kandivali' },
      { name: 'Navi Mumbai', slug: 'navi-mumbai' },
    ],
  },
  {
    name: 'Pune',
    slug: 'pune',
    state: 'Maharashtra',
    areas: [
      { name: 'Aundh', slug: 'aundh' },
      { name: 'Baner', slug: 'baner' },
      { name: 'Deccan', slug: 'deccan' },
      { name: 'Hadapsar', slug: 'hadapsar' },
      { name: 'Hinjewadi', slug: 'hinjewadi' },
      { name: 'Kalyani Nagar', slug: 'kalyani-nagar' },
      { name: 'Kothrud', slug: 'kothrud' },
      { name: 'Magarpatta', slug: 'magarpatta' },
      { name: 'Shivajinagar', slug: 'shivajinagar' },
      { name: 'Viman Nagar', slug: 'viman-nagar' },
      { name: 'Wakad', slug: 'wakad' },
      { name: 'Warje', slug: 'warje' },
    ],
  },
  {
    name: 'Delhi',
    slug: 'delhi',
    state: 'Delhi',
    areas: [
      { name: 'Connaught Place', slug: 'connaught-place' },
      { name: 'Dwarka', slug: 'dwarka' },
      { name: 'Janakpuri', slug: 'janakpuri' },
      { name: 'Karol Bagh', slug: 'karol-bagh' },
      { name: 'Lajpat Nagar', slug: 'lajpat-nagar' },
      { name: 'Nehru Place', slug: 'nehru-place' },
      { name: 'Noida', slug: 'noida' },
      { name: 'Rohini', slug: 'rohini' },
      { name: 'Saket', slug: 'saket' },
      { name: 'South Extension', slug: 'south-extension' },
    ],
  },
  {
    name: 'Bangalore',
    slug: 'bangalore',
    state: 'Karnataka',
    areas: [
      { name: 'Bellandur', slug: 'bellandur' },
      { name: 'Electronic City', slug: 'electronic-city' },
      { name: 'HSR Layout', slug: 'hsr-layout' },
      { name: 'Indiranagar', slug: 'indiranagar' },
      { name: 'Jayanagar', slug: 'jayanagar' },
      { name: 'JP Nagar', slug: 'jp-nagar' },
      { name: 'Koramangala', slug: 'koramangala' },
      { name: 'Marathahalli', slug: 'marathahalli' },
      { name: 'Whitefield', slug: 'whitefield' },
      { name: 'Yelahanka', slug: 'yelahanka' },
    ],
  },
]

export const DEFAULT_CITY = CITIES[0]!

export function getCityBySlug(slug: string): CityData | undefined {
  return CITIES.find((c) => c.slug === slug)
}

export function getCityNames(): string[] {
  return CITIES.map((c) => c.name)
}
