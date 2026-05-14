import { RetailDataPoint, ProductMetadata } from './types';
import { subDays, format } from 'date-fns';

export const PRODUCTS: ProductMetadata[] = [
  {
    id: 'SKU-001',
    name: 'Organic Milk 1L',
    category: 'Dairy',
    unit_cost: 1.5,
    holding_cost_rate: 0.1,
    ordering_cost: 50,
    lead_time: 2,
    service_level: 0.98,
  },
  {
    id: 'SKU-002',
    name: 'Premium Coffee Beans 500g',
    category: 'Beverages',
    unit_cost: 8.0,
    holding_cost_rate: 0.05,
    ordering_cost: 30,
    lead_time: 5,
    service_level: 0.95,
  },
  {
    id: 'SKU-003',
    name: 'Artisan Sourdough',
    category: 'Bakery',
    unit_cost: 2.2,
    holding_cost_rate: 0.2,
    ordering_cost: 20,
    lead_time: 1,
    service_level: 0.99,
  },
  {
    id: 'SKU-004',
    name: 'Drafting Paper A4 (500 sheets)',
    category: 'Stationery',
    unit_cost: 4.5,
    holding_cost_rate: 0.02,
    ordering_cost: 15,
    lead_time: 7,
    service_level: 0.9,
  },
];

export function generateSyntheticData(productId: string, days: number = 90): RetailDataPoint[] {
  const data: RetailDataPoint[] = [];
  const now = new Date();
  const product = PRODUCTS.find(p => p.id === productId)!;

  // Base demand varies by category
  let baseDemand = 10;
  if (product.category === 'Dairy') baseDemand = 40;
  if (product.category === 'Bakery') baseDemand = 25;
  if (product.category === 'Stationery') baseDemand = 5;

  let currentStock = baseDemand * 5;

  for (let i = days; i >= 0; i--) {
    const date = subDays(now, i);
    const dayOfWeek = date.getDay(); // 0 is Sunday
    
    // Seasonality: More sales on weekends (Friday=5, Saturday=6)
    const seasonality = (dayOfWeek === 5 || dayOfWeek === 6) ? 1.5 : 1.0;
    
    // Promo: Randomly 10% chance
    const on_promo = Math.random() < 0.1;
    const promoLift = on_promo ? 2.0 : 1.0;
    
    // Noise
    const noise = 0.8 + Math.random() * 0.4;

    const qty_sold = Math.floor(baseDemand * seasonality * promoLift * noise);
    
    // Update stock
    currentStock -= qty_sold;
    
    // Simple replenishment simulation: if stock is low i-leaded days ago, it arrives today
    // To keep it simple for the dataset, we'll just ensure stock doesn't stay negative too long
    if (currentStock < 0) {
        currentStock = baseDemand * 10; // "Emergency restock"
    }

    data.push({
      date: format(date, 'yyyy-MM-dd'),
      qty_sold,
      on_promo,
      price: product.unit_cost * 1.5,
      stock_on_hand: Math.max(0, currentStock),
      stockout_flag: currentStock <= 0 ? 1 : 0,
    });
  }

  return data;
}
