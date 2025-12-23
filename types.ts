
export interface Product {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
  province: string;
  district: string;
  neighborhood: string;
  description: string;
  imageUrl: string;
  isVip: boolean;
  seller: Seller;
}

export interface Seller {
  id: string;
  name: string;
  fullName?: string;
  avatar: string;
  rating: number;
  reviewsCount: number;
  phone: string;
  location: string;
  isVip: boolean;
  isTrusted?: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'VIP' | 'TRUST' | 'SYSTEM' | 'ORDER' | 'MESSAGE';
  timestamp: Date;
  read: boolean;
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  buyerName: string;
  buyerPhone: string;
  buyerProvince: string;
  buyerNeighborhood: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  order?: Order;
  timestamp: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  avatar: string;
  shopName?: string;
  province: string;
  district: string;
  trustedSellerIds: string[];
  cartItemIds: string[];
  notifications: Notification[];
  rating?: number;
  isVip?: boolean;
}

export type ViewState = 
  | 'HOME' 
  | 'PUBLISH' 
  | 'PROFILE' 
  | 'EDIT_PROFILE'
  | 'CHAT'
  | 'PRODUCT_DETAIL' 
  | 'SELLER_DETAIL' 
  | 'REGISTER' 
  | 'LOGIN'
  | 'ASK_PAY';
