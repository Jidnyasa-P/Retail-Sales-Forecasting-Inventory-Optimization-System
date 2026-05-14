from data_generation import generate_retail_dataset
from analytics import InventoryOptimizer, croston_forecast
import pandas as pd

def main():
    print("--- Starting Retail Supply Chain Optimization ---")
    
    # 1. Load/Generate Data
    df = generate_retail_dataset(n_days=180)
    
    for sku in df['sku'].unique():
        print(f"\nAnalyzing SKU: {sku}")
        sku_data = df[df['sku'] == sku]
        
        # 2. Forecasting (7 days)
        forecast = croston_forecast(sku_data['qty_sold'])
        print(f"Forecasted Next 7 Days (Avg): {forecast[0]:.2f} units/day")
        
        # 3. Inventory Optimization
        optimizer = InventoryOptimizer(lead_time=3, service_level=0.95)
        metrics = optimizer.calculate_metrics(sku_data)
        
        print(f"Calculated Safety Stock: {metrics['safety_stock']}")
        print(f"Reorder Point (ROP): {metrics['reorder_point']}")
        print(f"Economic Order Quantity (EOQ): {metrics['eoq']}")
        
        # 4. Check Current Status
        current_stock = sku_data['stock_on_hand'].iloc[-1]
        if current_stock < metrics['reorder_point']:
            print("ALERT: Stock below ROP. Order recommended.")
        else:
            print("Status: Stock Healthy")

if __name__ == "__main__":
    main()
