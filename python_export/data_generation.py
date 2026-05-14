import pandas as pd
import numpy as np
import datetime

def generate_retail_dataset(n_days=365):
    """
    Simulates a realistic retail sales dataset with seasonality and promos.
    """
    dates = pd.date_range(start='2023-01-01', periods=n_days)
    skus = ['SKU-001', 'SKU-002', 'SKU-003']
    
    all_data = []
    
    for sku in skus:
        base_demand = np.random.randint(10, 50)
        stock = base_demand * 10
        
        for date in dates:
            # Weekend seasonality
            seasonality = 1.4 if date.dayofweek >= 4 else 1.0
            # Promo (10% chance)
            on_promo = 1 if np.random.random() < 0.1 else 0
            promo_lift = 2.0 if on_promo else 1.0
            # Noise
            noise = np.random.normal(1, 0.1)
            
            qty_sold = int(base_demand * seasonality * promo_lift * noise)
            stock -= qty_sold
            
            if stock < base_demand * 2:
                stock += base_demand * 15 # Simulated replenishment
                
            all_data.append({
                'date': date,
                'sku': sku,
                'qty_sold': qty_sold,
                'on_promo': on_promo,
                'stock_on_hand': max(0, stock),
                'price': 10.0
            })
            
    return pd.DataFrame(all_data)

if __name__ == "__main__":
    df = generate_retail_dataset()
    df.to_csv('retail_sales_history.csv', index=False)
    print("Dataset generated: retail_sales_history.csv")
