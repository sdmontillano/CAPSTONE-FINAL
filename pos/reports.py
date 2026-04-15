"""
Reports API for POS application
Generates various reports and exports them as PDF
"""
import frappe
from frappe import _
from frappe.utils import today, add_days, get_first_day, get_last_day, now_datetime, getdate
import json
from datetime import datetime, timedelta


@frappe.whitelist()
def generate_daily_sales_report(date=None, **kwargs):
    """
    Generate daily sales report
    
    Args:
        date: Date for the report (defaults to today)
        
    Returns:
        dict: Report data with sales summary
    """
    if not date:
        date = today()
    
    # Get all payments for the specified date
    payments = frappe.get_all(
        "Payment",
        filters={
            "date": date
        },
        fields=["name", "date", "amount", "method"]
    )
    
    # Calculate total sales and get payment details
    total_sales = 0
    payment_details = []
    payment_breakdown = {"Cash": 0, "Card": 0, "QR Code": 0, "Gcash": 0}
    
    for payment in payments:
        payment_amount = float(payment.amount or 0)
        total_sales += payment_amount
        
        # Update payment breakdown
        payment_method = payment.method or "Cash"
        if payment_method in payment_breakdown:
            payment_breakdown[payment_method] += payment_amount
        
        # Get products for this payment
        products = frappe.get_all(
            "Bought Product",
            filters={"parent": payment.name},
            fields=["product", "quantity", "price", "total_price"]
        )
        
        payment_details.append({
            "payment_id": payment.name,
            "date": payment.date,
            "payment_method": payment_method,
            "total": payment_amount,
            "products_count": len(products),
            "products": products
        })
    
    return {
        "success": True,
        "date": date,
        "total_sales_count": len(payments),
        "total_sales": total_sales,
        "payment_breakdown": payment_breakdown,
        "sales": payment_details
    }


@frappe.whitelist()
def generate_monthly_sales_report(month=None, year=None, **kwargs):
    """
    Generate monthly sales report
    
    Args:
        month: Month number (1-12)
        year: Year
        
    Returns:
        dict: Monthly sales summary
    """
    if not month or not year:
        today_date = getdate(today())
        month = today_date.month
        year = today_date.year
    
    month = int(month)
    year = int(year)
    
    # Get first and last day of the month
    first_day = getdate(f"{year}-{month:02d}-01")
    if month == 12:
        last_day = getdate(f"{year}-{month:02d}-31")
    else:
        next_month = getdate(f"{year}-{month+1:02d}-01")
        last_day = add_days(next_month, -1)
    
    # Get all payments for the month
    payments = frappe.get_all(
        "Payment",
        filters={
            "date": ["between", [first_day, last_day]]
        },
        fields=["name", "date", "amount"]
    )
    
    # Calculate daily breakdown
    daily_sales = {}
    total_sales = 0
    
    for payment in payments:
        payment_amount = float(payment.amount or 0)
        total_sales += payment_amount
        
        # Group by date
        payment_date = str(payment.date)
        if payment_date not in daily_sales:
            daily_sales[payment_date] = {"count": 0, "total": 0}
        daily_sales[payment_date]["count"] += 1
        daily_sales[payment_date]["total"] += payment_amount
    
    return {
        "success": True,
        "month": month,
        "year": year,
        "total_orders": len(payments),
        "total_sales": total_sales,
        "average_daily_sales": total_sales / len(daily_sales) if daily_sales else 0,
        "daily_breakdown": daily_sales
    }


@frappe.whitelist()
def generate_revenue_by_category_report(start_date=None, end_date=None, **kwargs):
    """
    Generate revenue breakdown by product category
    
    Args:
        start_date: Start date for the report
        end_date: End date for the report
        
    Returns:
        dict: Revenue by category
    """
    if not start_date:
        start_date = add_days(today(), -30)  # Last 30 days
    if not end_date:
        end_date = today()
    
    # Get all payments in the date range
    payments = frappe.get_all(
        "Payment",
        filters={
            "date": ["between", [start_date, end_date]]
        },
        fields=["name"]
    )
    
    category_revenue = {}
    
    for payment in payments:
        # Get bought products for this payment
        products = frappe.get_all(
            "Bought Product",
            filters={"parent": payment.name},
            fields=["product", "quantity", "total_price"]
        )
        
        for item in products:
            # Get product category
            product_info = frappe.get_all(
                "Products",
                filters={"name1": item.product},  # Assuming name1 is the product name
                fields=["category"],
                limit=1
            )
            
            if product_info:
                category = product_info[0].category or "Uncategorized"
                if category not in category_revenue:
                    category_revenue[category] = {
                        "total": 0,
                        "quantity": 0,
                        "sales": 0
                    }
                category_revenue[category]["total"] += float(item.total_price or 0)
                category_revenue[category]["quantity"] += int(item.quantity or 0)
                category_revenue[category]["sales"] += 1
    
    return {
        "success": True,
        "start_date": start_date,
        "end_date": end_date,
        "categories": category_revenue
    }


@frappe.whitelist()
def generate_stock_levels_report(**kwargs):
    """
    Generate current stock levels report
    
    Returns:
        dict: Stock levels for all products
    """
    products = frappe.get_all(
        "Products",
        fields=["sku", "name1", "category", "stock_level", "price"],
        order_by="category, name1"
    )
    
    # Group by category
    by_category = {}
    total_value = 0
    low_stock_count = 0
    
    for product in products:
        category = product.category or "Uncategorized"
        if category not in by_category:
            by_category[category] = []
        
        product_value = product.stock_level * product.price
        total_value += product_value
        
        # Use default reorder level of 10 since not in database
        reorder_level = 10
        product_data = {
            "sku": product.sku,
            "name": product.name1,
            "stock_level": product.stock_level,
            "price": product.price,
            "value": product_value,
            "reorder_level": reorder_level,
            "is_low_stock": product.stock_level <= reorder_level
        }
        
        if product_data["is_low_stock"]:
            low_stock_count += 1
        
        by_category[category].append(product_data)
    
    return {
        "success": True,
        "total_products": len(products),
        "total_inventory_value": total_value,
        "low_stock_count": low_stock_count,
        "by_category": by_category
    }


@frappe.whitelist()
def generate_stock_movement_report(start_date=None, end_date=None, **kwargs):
    """
    Generate stock movement report
    Shows products sold and their quantities
    
    Args:
        start_date: Start date for the report
        end_date: End date for the report
        
    Returns:
        dict: Stock movement data
    """
    if not start_date:
        start_date = add_days(today(), -30)
    if not end_date:
        end_date = today()
    
    # Get all payments in the date range
    payments = frappe.get_all(
        "Payment",
        filters={
            "date": ["between", [start_date, end_date]]
        },
        fields=["name"]
    )
    
    product_movement = {}
    
    for payment in payments:
        products = frappe.get_all(
            "Bought Product",
            filters={"parent": payment.name},
            fields=["product", "quantity", "total_price"]
        )
        
        for item in products:
            product_name = item.product
            if product_name not in product_movement:
                # Get product details
                product = frappe.get_all(
                    "Products",
                    filters={"name1": product_name},
                    fields=["sku", "category", "stock_level"],
                    limit=1
                )
                
                product_movement[product_name] = {
                    "sku": product[0].sku if product else "Unknown",
                    "name": product_name,
                    "category": product[0].category if product else "Uncategorized",
                    "current_stock": product[0].stock_level if product else 0,
                    "quantity_sold": 0,
                    "revenue": 0
                }
            
            product_movement[product_name]["quantity_sold"] += int(item.quantity or 0)
            product_movement[product_name]["revenue"] += float(item.total_price or 0)
    
    # Sort by quantity sold
    sorted_movement = sorted(
        product_movement.values(),
        key=lambda x: x["quantity_sold"],
        reverse=True
    )
    
    return {
        "success": True,
        "start_date": start_date,
        "end_date": end_date,
        "products": sorted_movement
    }


@frappe.whitelist()
def generate_customer_database_report(**kwargs):
    """
    Generate customer database report
    
    Returns:
        dict: Customer list with details
    """
    customers = frappe.get_all(
        "Customer",
        fields=["name", "name1", "user_account", "contact_number", "creation"],
        order_by="creation desc"
    )
    
    # Get all payments first for lookup
    all_payments = frappe.get_all(
        "Payment",
        fields=["name", "amount"]
    )
    payment_amounts = {p.name: float(p.amount or 0) for p in all_payments}
    
    # Get all transaction history
    all_transactions = frappe.get_all(
        "Transaction History",
        fields=["customer_id", "payment_id"]
    )
    
    # Get all loyalty cards to map RFID tags and loyalty card IDs to customers
    loyalty_cards = frappe.get_all(
        "Loyalty Card",
        fields=["name", "customer_id", "rfid_tag"]
    )
    
    # Create mappings
    loyalty_card_to_customer = {card.name: card.customer_id for card in loyalty_cards if card.name}
    rfid_to_customer = {card.rfid_tag: card.customer_id for card in loyalty_cards if card.rfid_tag}
    
    # Get order count and total spent for each customer
    for customer in customers:
        # Get loyalty points from linked loyalty card if exists
        loyalty_points = 0
        loyalty_card_id = None
        if customer.get("name"):  # name is the docname
            try:
                customer_doc = frappe.get_doc("Customer", customer.name)
                if hasattr(customer_doc, "loyalty_card") and customer_doc.loyalty_card:
                    loyalty_card_id = customer_doc.loyalty_card
                    loyalty_card = frappe.get_doc("Loyalty Card", customer_doc.loyalty_card)
                    loyalty_points = int(loyalty_card.points_balance or 0) if hasattr(loyalty_card, "points_balance") else 0
            except:
                pass
        
        customer["loyalty_points"] = loyalty_points
        customer["email"] = customer.user_account  # Use user_account as email for display
        
        # Find all possible customer identifiers
        customer_identifiers = set()
        customer_identifiers.add(customer.name)  # Direct customer ID
        
        if loyalty_card_id:
            customer_identifiers.add(loyalty_card_id)  # Loyalty card name
        
        # Add RFID tags that map to this customer
        for rfid, cust_id in rfid_to_customer.items():
            if cust_id == customer.name:
                customer_identifiers.add(rfid)
        
        # Find all transactions for this customer
        total_spent = 0
        payment_ids = set()
        
        for transaction in all_transactions:
            if transaction.customer_id in customer_identifiers:
                if transaction.payment_id and transaction.payment_id in payment_amounts:
                    total_spent += payment_amounts[transaction.payment_id]
                    payment_ids.add(transaction.payment_id)
        
        customer["order_count"] = len(payment_ids)
        customer["total_spent"] = total_spent
    
    # Check if there are "Guest" transactions and add Guest entry
    guest_total_spent = 0
    guest_payment_ids = set()
    
    for transaction in all_transactions:
        if transaction.customer_id == "Guest":
            if transaction.payment_id and transaction.payment_id in payment_amounts:
                guest_total_spent += payment_amounts[transaction.payment_id]
                guest_payment_ids.add(transaction.payment_id)
    
    if guest_total_spent > 0:
        customers.append({
            "name": "Guest",
            "name1": "Guest",
            "user_account": None,
            "contact_number": None,
            "creation": None,
            "loyalty_points": 0,
            "email": "N/A",
            "order_count": len(guest_payment_ids),
            "total_spent": guest_total_spent
        })
    
    return {
        "success": True,
        "total_customers": len(customers),
        "customers": customers
    }


@frappe.whitelist()
def generate_top_customers_report(limit=10, start_date=None, end_date=None, **kwargs):
    """
    Generate top customers report by total spending
    
    Args:
        limit: Number of top customers to return
        start_date: Start date for the period
        end_date: End date for the period
        
    Returns:
        dict: Top customers list
    """
    if not start_date:
        start_date = add_days(today(), -90)  # Last 90 days
    if not end_date:
        end_date = today()
    
    limit = int(limit)
    
    # Get all payments (no date filter if no dates provided)
    if start_date and end_date:
        payment_filters = {
            "date": ["between", [start_date, end_date]]
        }
    else:
        payment_filters = {}
    
    payments = frappe.get_all(
        "Payment",
        filters=payment_filters,
        fields=["name", "amount"]
    )
    
    if not payments:
        return {
            "success": True,
            "start_date": start_date or "All Time",
            "end_date": end_date or "All Time",
            "top_customers": []
        }
    
    # Get payment IDs
    payment_ids = [p.name for p in payments]
    
    # Get transaction history for these payments
    transactions = frappe.get_all(
        "Transaction History",
        filters={
            "payment_id": ["in", payment_ids]
        },
        fields=["customer_id", "payment_id"]
    )
    
    # Create payment amount lookup
    payment_amounts = {p.name: float(p.amount or 0) for p in payments}
    
    # Calculate total spending per customer
    customer_spending = {}
    for transaction in transactions:
        customer_id = transaction.customer_id
        payment_id = transaction.payment_id
        
        if customer_id and payment_id and payment_id in payment_amounts:
            customer_spending[customer_id] = customer_spending.get(customer_id, 0) + payment_amounts[payment_id]
    
    # Get customer IDs (excluding empty ones)
    customer_ids = [cid for cid in customer_spending.keys() if cid]
    
    if not customer_ids:
        return {
            "success": True,
            "start_date": start_date,
            "end_date": end_date,
            "top_customers": []
        }
    
    # Resolve customer information
    # customer_id can be RFID tag or "Guest" (matching dashboard logic)
    customer_info = {}
    
    # Handle "Guest" separately
    if "Guest" in customer_ids:
        customer_info["Guest"] = {
            "name": "Guest",
            "email": "N/A",
            "contact_number": "N/A",
            "loyalty_points": 0
        }
    
    # Get loyalty cards by RFID tag (customer_id is the RFID tag)
    loyalty_cards = frappe.get_all(
        "Loyalty Card",
        filters=[["rfid_tag", "in", customer_ids]],
        fields=["name", "customer_id", "rfid_tag", "points_balance"]
    )
    
    # Create RFID to customer_id mapping
    rfid_to_customer_id = {}
    for card in loyalty_cards:
        if card.rfid_tag:
            rfid_to_customer_id[card.rfid_tag] = card.customer_id
    
    # Also check for "Guest" and direct customer IDs
    for cid in customer_ids:
        if cid not in rfid_to_customer_id:
            rfid_to_customer_id[cid] = cid  # Keep as is if not an RFID
    
    # Get unique customer IDs
    actual_customer_ids = list(set(rfid_to_customer_id.values()))
    
    # Fetch customers
    customers = frappe.get_all(
        "Customer",
        filters=[["name", "in", actual_customer_ids]],
        fields=["name", "name1", "user_account", "contact_number"]
    )
    
    # Get user account emails
    user_emails = [c.user_account for c in customers if c.user_account]
    
    users = []
    if user_emails:
        users = frappe.get_all(
            "User",
            filters=[["email", "in", user_emails]],
            fields=["email", "full_name"]
        )
    
    # Create user name lookup
    user_names = {u.email: u.full_name for u in users}
    
    # Create customer name lookup
    customer_names_by_customer_id = {}
    for customer in customers:
        user_name = user_names.get(customer.user_account) if customer.user_account else None
        customer_names_by_customer_id[customer.name] = user_name or customer.name1 or customer.name
    
    # Map RFID/ID to customer name
    customer_names = {}
    for rfid_or_id in customer_ids:
        customer_id = rfid_to_customer_id[rfid_or_id]
        customer_names[rfid_or_id] = customer_names_by_customer_id.get(customer_id, "Guest")
    
    # Build final customer spending list - consolidate by customer name
    consolidated_spending = {}
    customer_loyalty_points = {}
    
    for customer_id, total_spent in customer_spending.items():
        customer_name = customer_names.get(customer_id, "Unknown Customer")
        
        # Get loyalty points if available
        loyalty_points = 0
        for card in loyalty_cards:
            if card.rfid_tag == customer_id:
                loyalty_points = int(card.points_balance or 0)
                break
        
        # Consolidate spending by customer name
        if customer_name not in consolidated_spending:
            consolidated_spending[customer_name] = 0
            customer_loyalty_points[customer_name] = loyalty_points
        
        consolidated_spending[customer_name] += total_spent
    
    # Build customer spending list from consolidated data
    customer_spending_list = []
    for customer_name, total_spent in consolidated_spending.items():
        customer_spending_list.append({
            "name": customer_name,
            "email": "N/A",  # Not available in current logic
            "contact_number": "N/A",  # Not available in current logic
            "loyalty_points": customer_loyalty_points.get(customer_name, 0),
            "total_spent": total_spent,
            "order_count": 1
        })
    
    # Sort by spending and get top N
    customer_spending_list.sort(key=lambda x: x["total_spent"], reverse=True)
    top_customers = customer_spending_list[:limit]
    
    return {
        "success": True,
        "start_date": start_date or "All Time",
        "end_date": end_date or "All Time",
        "top_customers": top_customers
    }


@frappe.whitelist()
def generate_pdf_report(report_type, **kwargs):
    """
    Generate a PDF report based on report type
    
    Args:
        report_type: Type of report (daily_sales, monthly_sales, etc.)
        **kwargs: Additional parameters for the report
        
    Returns:
        dict: PDF file info
    """
    from pos.utils.pdf_generator import generate_pdf_from_report
    
    # Map report types to their generator functions
    report_generators = {
        "daily_sales": generate_daily_sales_report,
        "monthly_sales": generate_monthly_sales_report,
        "revenue_by_category": generate_revenue_by_category_report,
        "stock_levels": generate_stock_levels_report,
        "stock_movement": generate_stock_movement_report,
        "customer_database": generate_customer_database_report,
        "top_customers": generate_top_customers_report
    }
    
    if report_type not in report_generators:
        frappe.throw(_("Invalid report type: {0}").format(report_type))
    
    # Remove Frappe-specific parameters that shouldn't be passed to report functions
    frappe_params = ['cmd', 'report_type']
    filtered_kwargs = {k: v for k, v in kwargs.items() if k not in frappe_params}
    
    # Generate report data
    report_data = report_generators[report_type](**filtered_kwargs)
    
    # Generate PDF
    pdf_result = generate_pdf_from_report(report_type, report_data)
    
    return pdf_result
