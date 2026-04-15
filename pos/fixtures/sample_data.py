"""
Sample Data Script for POS App
Usage:
    bench --site <site-name> execute pos.fixtures.sample_data.add_sample_data
"""

import frappe


def add_sample_data():
    """Add sample data for all POS doctypes"""
    print("\n" + "="*60)
    print("Adding sample data for POS app...")
    print("="*60 + "\n")
    
    # Create data in order of dependencies
    create_suppliers()
    create_products()
    create_customers()
    create_loyalty_cards()
    create_payments()
    create_deliveries()
    create_in_store_orders()
    create_online_pre_orders()
    create_successful_sales()
    create_transaction_history()
    
    frappe.db.commit()
    
    print("\n" + "="*60)
    print("✓ Sample data creation completed!")
    print("="*60 + "\n")


def create_suppliers():
    """Create sample Suppliers"""
    print("Creating Suppliers...")
    
    suppliers = [
        {"name1": "Honda Parts Philippines", "contact_no": "+63 912 345 6789"},
        {"name1": "Yamaha Genuine Parts", "contact_no": "+63 923 456 7890"},
        {"name1": "Suzuki Motor Parts", "contact_no": "+63 934 567 8901"},
        {"name1": "Kawasaki Parts Supply", "contact_no": "+63 945 678 9012"},
        {"name1": "Racing Boy Distributor", "contact_no": "+63 956 789 0123"},
    ]
    
    for supplier_data in suppliers:
        if not frappe.db.exists("Supplier", {"name1": supplier_data["name1"]}):
            doc = frappe.get_doc({
                "doctype": "Supplier",
                **supplier_data
            })
            doc.insert()
            print(f"  Created Supplier: {supplier_data['name1']}")


def create_products():
    """Create sample Products"""
    print("Creating Products...")
    
    # Get a supplier for reference
    supplier = frappe.get_all("Supplier", limit=1)
    supplier_name = supplier[0].name if supplier else None
    
    products = [
        {
            "name1": "Performance Exhaust System",
            "price": 4500.00,
            "category": "Exhaust Systems",
            "description": "High-performance stainless steel exhaust system for improved power and sound",
            "stock_level": 15,
            "sku": "EXH-001",
            "reorder_threshold": 5,
            "supplier": supplier_name,
        },
        {
            "name1": "Racing Air Filter",
            "price": 750.00,
            "category": "Air Filters",
            "description": "High-flow air filter for better engine performance and fuel efficiency",
            "stock_level": 45,
            "sku": "AIR-001",
            "reorder_threshold": 10,
            "supplier": supplier_name,
        },
        {
            "name1": "Sport Seat Cover",
            "price": 1200.00,
            "category": "Seat Covers",
            "description": "Premium waterproof seat cover with ergonomic design",
            "stock_level": 30,
            "sku": "SEAT-001",
            "reorder_threshold": 8,
            "supplier": supplier_name,
        },
        {
            "name1": "Off-Road Tires (Pair)",
            "price": 5000.00,
            "category": "Tires",
            "description": "Durable off-road motorcycle tires with excellent grip",
            "stock_level": 8,
            "sku": "TIRE-001",
            "reorder_threshold": 4,
            "supplier": supplier_name,
        },
        {
            "name1": "LED Headlight Bulb",
            "price": 850.00,
            "category": "Lighting",
            "description": "Super bright LED headlight bulb, energy efficient",
            "stock_level": 60,
            "sku": "LIGHT-001",
            "reorder_threshold": 15,
            "supplier": supplier_name,
        },
        {
            "name1": "Brake Pads Set",
            "price": 680.00,
            "category": "Brake System",
            "description": "High-quality brake pads for superior stopping power",
            "stock_level": 40,
            "sku": "BRAKE-001",
            "reorder_threshold": 12,
            "supplier": supplier_name,
        },
        {
            "name1": "Chain and Sprocket Kit",
            "price": 2200.00,
            "category": "Drive Train",
            "description": "Complete chain and sprocket kit for smooth power transmission",
            "stock_level": 20,
            "sku": "CHAIN-001",
            "reorder_threshold": 6,
            "supplier": supplier_name,
        },
        {
            "name1": "Engine Oil 10W-40 (1L)",
            "price": 320.00,
            "category": "Lubricants",
            "description": "Premium synthetic engine oil for optimal engine protection",
            "stock_level": 100,
            "sku": "OIL-001",
            "reorder_threshold": 25,
            "supplier": supplier_name,
        },
        {
            "name1": "Clutch Lever Set",
            "price": 580.00,
            "category": "Controls",
            "description": "CNC aluminum clutch lever with adjustable reach",
            "stock_level": 35,
            "sku": "LEVER-001",
            "reorder_threshold": 10,
            "supplier": supplier_name,
        },
        {
            "name1": "Motorcycle Battery 12V",
            "price": 1800.00,
            "category": "Electrical",
            "description": "Maintenance-free motorcycle battery with high starting power",
            "stock_level": 25,
            "sku": "BATT-001",
            "reorder_threshold": 8,
            "supplier": supplier_name,
        },
        {
            "name1": "Side Mirror Pair",
            "price": 450.00,
            "category": "Mirrors",
            "description": "Aerodynamic side mirrors with wide viewing angle",
            "stock_level": 50,
            "sku": "MIRR-001",
            "reorder_threshold": 12,
            "supplier": supplier_name,
        },
        {
            "name1": "Racing Handlebar Grips",
            "price": 380.00,
            "category": "Controls",
            "description": "Comfortable non-slip handlebar grips for better control",
            "stock_level": 55,
            "sku": "GRIP-001",
            "reorder_threshold": 15,
            "supplier": supplier_name,
        },
    ]
    
    for product_data in products:
        if not frappe.db.exists("Products", {"sku": product_data["sku"]}):
            doc = frappe.get_doc({
                "doctype": "Products",
                **product_data
            })
            doc.insert()
            print(f"  Created Product: {product_data['name1']}")


def create_customers():
    """Create sample Customers"""
    print("Creating Customers...")
    
    customers = [
        {
            "name1": "Juan Dela Cruz",
            "contact_number": "+63 917 123 4567",
            "customer_type": "Regular",
        },
        {
            "name1": "Maria Santos",
            "contact_number": "+63 928 234 5678",
            "customer_type": "VIP",
        },
        {
            "name1": "Pedro Garcia",
            "contact_number": "+63 939 345 6789",
            "customer_type": "Regular",
        },
        {
            "name1": "Ana Reyes",
            "contact_number": "+63 940 456 7890",
            "customer_type": "VIP",
        },
        {
            "name1": "Jose Hernandez",
            "contact_number": "+63 951 567 8901",
            "customer_type": "Regular",
        },
    ]
    
    for customer_data in customers:
        if not frappe.db.exists("Customer", {"contact_number": customer_data["contact_number"]}):
            doc = frappe.get_doc({
                "doctype": "Customer",
                **customer_data
            })
            doc.insert()
            print(f"  Created Customer: {customer_data['name1']}")


def create_loyalty_cards():
    """Create sample Loyalty Cards"""
    print("Creating Loyalty Cards...")
    
    # Get customers for reference
    customers = frappe.get_all("Customer", fields=["name", "name1"], limit=3)
    
    for idx, customer in enumerate(customers):
        card_number = f"LC-{str(idx + 1).zfill(6)}"
        if not frappe.db.exists("Loyalty Card", {"name": card_number}):
            doc = frappe.get_doc({
                "doctype": "Loyalty Card",
                "name": card_number,
                # Add other fields as per your doctype structure
            })
            doc.insert()
            print(f"  Created Loyalty Card: {card_number} for {customer.name1}")


def create_payments():
    """Create sample Payments"""
    print("Creating Payments...")
    
    payments = [
        {
            "payment_method": "Cash",
            "amount": 500.00,
            "status": "Completed",
        },
        {
            "payment_method": "Credit Card",
            "amount": 750.00,
            "status": "Completed",
        },
        {
            "payment_method": "GCash",
            "amount": 320.00,
            "status": "Completed",
        },
    ]
    
    for payment_data in payments:
        doc = frappe.get_doc({
            "doctype": "Payment",
            **payment_data
        })
        doc.insert()
        print(f"  Created Payment: {payment_data['payment_method']} - {payment_data['amount']}")


def create_deliveries():
    """Create sample Deliveries"""
    print("Creating Deliveries...")
    
    deliveries = [
        {
            "status": "Pending",
            "delivery_address": "123 Main St, Manila",
        },
        {
            "status": "In Transit",
            "delivery_address": "456 Oak Ave, Quezon City",
        },
        {
            "status": "Delivered",
            "delivery_address": "789 Pine Rd, Makati",
        },
    ]
    
    for delivery_data in deliveries:
        doc = frappe.get_doc({
            "doctype": "Delivery",
            **delivery_data
        })
        doc.insert()
        print(f"  Created Delivery: {delivery_data['status']}")


def create_in_store_orders():
    """Create sample In Store Orders"""
    print("Creating In Store Orders...")
    
    # Get customers and products
    customers = frappe.get_all("Customer", limit=2)
    products = frappe.get_all("Products", limit=3)
    
    for idx, customer in enumerate(customers):
        doc = frappe.get_doc({
            "doctype": "In Store Order",
            "customer": customer.name if customers else None,
            "order_date": frappe.utils.today(),
            "status": "Completed" if idx % 2 == 0 else "Pending",
        })
        doc.insert()
        print(f"  Created In Store Order: {doc.name}")


def create_online_pre_orders():
    """Create sample Online Pre Orders"""
    print("Creating Online Pre Orders...")
    
    customers = frappe.get_all("Customer", limit=2)
    
    for idx, customer in enumerate(customers):
        doc = frappe.get_doc({
            "doctype": "Online Pre Order",
            "customer": customer.name if customers else None,
            "order_date": frappe.utils.today(),
            "pickup_date": frappe.utils.add_days(frappe.utils.today(), 1),
            "status": "Confirmed" if idx % 2 == 0 else "Pending",
        })
        doc.insert()
        print(f"  Created Online Pre Order: {doc.name}")


def create_successful_sales():
    """Create sample Successful Sales"""
    print("Creating Successful Sales...")
    
    customers = frappe.get_all("Customer", limit=3)
    products = frappe.get_all("Products", limit=3)
    
    for idx, customer in enumerate(customers):
        if products and idx < len(products):
            doc = frappe.get_doc({
                "doctype": "Successful Sale",
                "customer": customer.name,
                "sale_date": frappe.utils.today(),
                "total_amount": (idx + 1) * 250.00,
            })
            doc.insert()
            print(f"  Created Successful Sale: {doc.name}")


def create_transaction_history():
    """Create sample Transaction History"""
    print("Creating Transaction History...")
    
    transactions = [
        {
            "transaction_type": "Sale",
            "amount": 500.00,
            "transaction_date": frappe.utils.today(),
        },
        {
            "transaction_type": "Refund",
            "amount": -120.00,
            "transaction_date": frappe.utils.today(),
        },
        {
            "transaction_type": "Sale",
            "amount": 750.00,
            "transaction_date": frappe.utils.today(),
        },
    ]
    
    for transaction_data in transactions:
        doc = frappe.get_doc({
            "doctype": "Transaction History",
            **transaction_data
        })
        doc.insert()
        print(f"  Created Transaction: {transaction_data['transaction_type']} - {transaction_data['amount']}")


def remove_sample_data():
    """Remove all sample data (use with caution!)"""
    print("\n" + "="*60)
    print("WARNING: Removing all sample data...")
    print("="*60 + "\n")
    
    doctypes = [
        "Transaction History",
        "Successful Sale",
        "Online Pre Order",
        "In Store Order",
        "Ordered Item",
        "Delivery",
        "Payment",
        "Loyalty Card",
        "Customer",
        "Products",
        "Supplier",
    ]
    
    total_deleted = 0
    for doctype in doctypes:
        try:
            records = frappe.get_all(doctype)
            for record in records:
                frappe.delete_doc(doctype, record.name, force=1)
            if records:
                print(f"  ✓ Deleted {len(records)} records from {doctype}")
                total_deleted += len(records)
        except Exception as e:
            print(f"  ✗ Error with {doctype}: {str(e)}")
    
    frappe.db.commit()
    
    print("\n" + "="*60)
    print(f"✓ Removed {total_deleted} records total")
    print("="*60 + "\n")
