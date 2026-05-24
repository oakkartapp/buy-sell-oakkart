export interface PhotoItem {
  file: File
  preview: string
}

export interface PostListingFormData {
  // Step 1
  category: string
  subcategory: string
  // Step 2
  title: string
  description: string
  condition: 'new' | 'like_new' | 'good' | 'fair'
  price: number
  is_negotiable: boolean
  is_free: boolean
  dynamic_fields: Record<string, string | number | boolean>
  // Step 3
  photos: PhotoItem[]
  // Step 4
  city: string
  area: string
  pincode: string
}

export const EMPTY_FORM: PostListingFormData = {
  category: '',
  subcategory: '',
  title: '',
  description: '',
  condition: 'good',
  price: 0,
  is_negotiable: false,
  is_free: false,
  dynamic_fields: {},
  photos: [],
  city: '',
  area: '',
  pincode: '',
}
