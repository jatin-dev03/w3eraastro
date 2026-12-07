export interface PricingCurrency {
  code: string;
  symbol: string;
  country: string | null;
  converted: boolean;
  fallback?: boolean;
}
