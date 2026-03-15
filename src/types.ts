export interface LedgerEntry {
  id: string;
  no: number;
  name: string;
  tl: number;
  saleRate: number;
  buyingRate: number;
  presentRate: number;
  bdt: number;
  recipient: string;
  profit: number;
  date: string;
  accessCode: string;
  userEmail: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'customer';
  isVerified: boolean;
  otp?: string;
}

export interface LedgerSummary {
  totalProfit: number;
  totalBDT: number;
}
