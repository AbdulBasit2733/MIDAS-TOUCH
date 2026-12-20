export interface Coupon {
  _id: string;
  code: string;
  discount: number;
  isActive: boolean;
  expiryDate: string;
}
