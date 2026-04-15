# Sample Data for POS App

Simple Python scripts to add sample data to your POS application.

## Usage

### Add Sample Data

```bash
bench --site dev execute pos.fixtures.sample_data.add_sample_data
```

### Remove Sample Data

```bash
bench --site dev execute pos.fixtures.sample_data.remove_sample_data
```

## What's Included

The script creates sample data for:

- **Suppliers** (5 records) - Motorcycle parts suppliers (Honda, Yamaha, Suzuki, etc.)
- **Products** (12 records) - Motorcycle parts with prices, SKU, stock levels
- **Customers** (5 records) - Regular and VIP customers
- **Loyalty Cards** (3+ records)
- **Payments** (3+ records)
- **Deliveries** (3+ records)
- **In Store Orders** (2+ records)
- **Online Pre Orders** (2+ records)
- **Successful Sales** (3+ records)
- **Transaction History** (3+ records)

## Sample Motorcycle Parts

- Performance Exhaust System - ₱4,500
- Racing Air Filter - ₱750
- Sport Seat Cover - ₱1,200
- Off-Road Tires (Pair) - ₱5,000
- LED Headlight Bulb - ₱850
- Brake Pads Set - ₱680
- Chain and Sprocket Kit - ₱2,200
- Engine Oil 10W-40 - ₱320
- Clutch Lever Set - ₱580
- Motorcycle Battery 12V - ₱1,800
- Side Mirror Pair - ₱450
- Racing Handlebar Grips - ₱380

## Customization

Edit `sample_data.py` to add or modify records. Each function creates specific doctype records.

Example:

```python
def create_products():
    products = [
        {
            "name1": "Your Product",
            "price": 100.00,
            "category": "Your Category",
            "description": "Product description",
            "stock_level": 50,
            "sku": "SKU-001",
            "reorder_threshold": 10,
        },
        # Add more products here
    ]
```

## Notes

- Script checks for existing records to avoid duplicates
- Data is created in dependency order
- Use `remove_sample_data()` carefully - it deletes ALL records from POS doctypes!
- Run `bench --site dev migrate` before adding data
