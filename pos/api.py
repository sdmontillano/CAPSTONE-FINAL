"""
API methods for POS application
"""
import frappe
from frappe import _


# Helper functions to bypass permissions for cashier operations
@frappe.whitelist()
def get_list_ignore_permissions(doctype, filters=None, fields=None, order_by=None, limit_page_length=None):
	"""Get list of documents ignoring permissions - for cashier operations"""
	import json
	
	frappe.logger().info(f"get_list_ignore_permissions called - doctype: {doctype}")
	frappe.logger().info(f"Raw parameters - filters: {filters}, fields: {fields}, order_by: {order_by}, limit: {limit_page_length}")
	print("+++++++++++++", doctype, filters, fields, order_by, limit_page_length)
	# Parse filters if it's a string (from JSON)
	if isinstance(filters, str):
		try:
			filters = json.loads(filters)
		except:
			pass
	
	# Parse fields if it's a string
	if isinstance(fields, str):
		try:
			fields = json.loads(fields)
		except:
			pass
	
	# Handle empty filters list or None
	if filters == [] or filters == "null" or filters == "None" or not filters:
		filters = {}
	
	# Parse limit_page_length if it's a string
	if isinstance(limit_page_length, str):
		try:
			limit_page_length = int(limit_page_length)
		except:
			limit_page_length = 100
	
	# Ensure fields is a list
	if not fields or fields == "null":
		fields = ["*"]
	elif not isinstance(fields, list):
		fields = [fields]
	
	try:
		frappe.logger().info(f"Executing query - doctype: {doctype}, filters: {filters}, fields: {fields}, limit: {limit_page_length}")
		# Use frappe.db.get_all instead for better permission handling
		result = frappe.db.get_all(
			doctype,
			filters=filters,
			fields=fields,
			order_by=order_by or "modified desc",
			limit=limit_page_length or 100
		)
		frappe.logger().info(f"get_list_ignore_permissions: {doctype}, found {len(result)} records")
		return result
	except Exception as e:
		error_msg = f"Error in get_list_ignore_permissions for {doctype}: {str(e)}\nFilters: {filters}\nFields: {fields}"
		frappe.log_error(error_msg, "get_list_ignore_permissions")
		frappe.logger().error(error_msg)
		import traceback
		frappe.logger().error(traceback.format_exc())
		# Return empty list on error instead of raising
		return []


@frappe.whitelist()
def get_doc_ignore_permissions(doctype, name):
	"""Get document ignoring permissions - for cashier operations"""
	return frappe.get_doc(doctype, name, ignore_permissions=True).as_dict()


@frappe.whitelist()
def get_payment_transactions(date_from=None, date_to=None, limit=100):
	"""Get payment transactions for cashier - bypassing permissions"""
	filters = {}
	
	if date_from:
		filters["date"] = [">=", date_from]
	if date_to:
		if "date" in filters:
			filters["date"] = [[">=", date_from], ["<=", date_to]]
		else:
			filters["date"] = ["<=", date_to]
	
	try:
		# Get payment records
		payments = frappe.db.get_all(
			"Payment",
			filters=filters,
			fields=["name", "method", "amount", "change", "date", "history", "creation"],
			order_by="creation desc",
			limit=int(limit) if limit else 100
		)
		
		# For each payment, get the child table items
		for payment in payments:
			items = frappe.db.get_all(
				"Bought Product",
				filters={"parent": payment.name},
				fields=["product", "quantity", "price", "total_price"]
			)
			payment["items"] = items
		
		frappe.logger().info(f"get_payment_transactions: Found {len(payments)} records")
		return payments
	except Exception as e:
		frappe.log_error(f"Error in get_payment_transactions: {str(e)}", "get_payment_transactions")
		frappe.logger().error(f"Error getting payment transactions: {str(e)}")
		return []


@frappe.whitelist(allow_guest=True)
def create_customer_account(full_name, email, phone=None, password=None, enroll_loyalty=False, rfid_tag=None):
    """
    Create a new customer account with User and Customer records
    
    Args:
        full_name: Customer's full name
        email: Customer's email address (will be used as username)
        phone: Optional phone number
        password: Password for the account
        enroll_loyalty: Whether to create a loyalty card
        rfid_tag: Optional RFID tag for the loyalty card
        
    Returns:
        dict: Success status and message
    """
    try:
        # Validate required fields
        if not full_name or not email:
            return {
                "success": False,
                "message": "Full name and email are required"
            }
        
        # Check if email already exists
        if frappe.db.exists("User", email):
            return {
                "success": False,
                "message": "An account with this email already exists"
            }
        
        # Check if customer with this email already exists
        existing_customer = frappe.db.exists("Customer", {"user_account": email})
        if existing_customer:
            return {
                "success": False,
                "message": "A customer account with this email already exists"
            }
        
        # Create User document
        user_doc = frappe.get_doc({
            "doctype": "User",
            "email": email,
            "first_name": full_name.split()[0] if full_name else email,
            "last_name": " ".join(full_name.split()[1:]) if len(full_name.split()) > 1 else "",
            "full_name": full_name,
            "mobile_no": phone or "",
            "enabled": 1,
            "send_welcome_email": 0,
            "user_type": "Website User"
        })
        
        # Set password if provided
        if password:
            user_doc.new_password = password
        
        user_doc.insert(ignore_permissions=True)
        
        # Add Customer role to the user
        user_doc.add_roles("Customer")
        
        # Generate customer ID (CUST-XXX format)
        last_customer = frappe.db.sql("""
            SELECT name FROM `tabCustomer` 
            WHERE name LIKE 'CUST-%' 
            ORDER BY name DESC 
            LIMIT 1
        """, as_dict=True)
        
        if last_customer:
            # Extract number from CUST-XXX and increment
            last_num = int(last_customer[0]['name'].replace('CUST-', ''))
            customer_id = f"CUST-{str(last_num + 1).zfill(3)}"
        else:
            customer_id = "CUST-001"
        
        # Create Customer document with generated name
        customer_doc = frappe.get_doc({
            "doctype": "Customer",
            "name": customer_id,
            "name1": full_name,
            "user_account": email,
            "customer_type": "Individual"  # Default type
        })
        customer_doc.insert(ignore_permissions=True)
        
        # Create Loyalty Card only if enrollment is requested
        if enroll_loyalty:
            loyalty_card = frappe.get_doc({
                "doctype": "Loyalty Card",
                "customer_id": customer_doc.name,  # Link to the customer document
                "points_balance": "0",  # String value as per field type
                "rfid_tag": rfid_tag or ""  # Add RFID tag if provided
            })
            loyalty_card.insert(ignore_permissions=True)
            
            # Link loyalty card to customer
            customer_doc.loyalty_card = loyalty_card.name
            customer_doc.save(ignore_permissions=True)
        
        frappe.db.commit()
        
        return {
            "success": True,
            "message": "Account created successfully",
            "user": email,
            "customer": customer_doc.name
        }
        
    except Exception as e:
        frappe.db.rollback()
        frappe.log_error(f"Error creating customer account: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist()
def update_customer_account(customer_name, full_name=None, email=None, phone=None, customer_type=None):
    """
    Update an existing customer account
    Updates both Customer and User records
    
    Args:
        customer_name: Customer document name
        full_name: Customer's full name (optional)
        email: Customer's email address (optional) 
        phone: Phone number (optional)
        customer_type: Customer type (optional)
        
    Returns:
        dict: Success status and message
    """
    try:
        print(f"Updating customer: {customer_name}, full_name={full_name}, email={email}, phone={phone}, customer_type={customer_type}")
        customer_doc = frappe.get_doc("Customer", customer_name)
        old_email = customer_doc.user_account
        
        if full_name:
            customer_doc.name1 = full_name
        if customer_type:
            customer_doc.customer_type = customer_type
            
        customer_doc.save(ignore_permissions=True)

        if customer_doc.user_account:
            if full_name:
                frappe.db.set_value("User", customer_doc.user_account, "full_name", full_name)
                first_name = full_name.split()[0] if full_name else ""
                last_name = " ".join(full_name.split()[1:]) if len(full_name.split()) > 1 else ""
                frappe.db.set_value("User", customer_doc.user_account, "first_name", first_name)
                frappe.db.set_value("User", customer_doc.user_account, "last_name", last_name)

            if email is not None:
                frappe.db.set_value("User", customer_doc.user_account, "email", email)

            if phone is not None:
                frappe.db.set_value("User", customer_doc.user_account, "mobile_no", phone)

        frappe.db.commit()
        
        return {
            "success": True,
            "message": "Customer updated successfully",
            "customer": customer_doc.name
        }
        
    except Exception as e:
        frappe.db.rollback()
        frappe.log_error(f"Error updating customer account: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist(allow_guest=True)
def get_products_public(limit=50, search_term=None):
    """
    Get products list - accessible to guests for browsing
    
    Args:
        limit: Maximum number of products to return
        search_term: Optional search term to filter products
        
    Returns:
        list: Products with basic information
    """
    try:
        # Ensure limit is an integer
        limit = int(limit) if limit else 50
        
        if search_term:
            # Search in name and category
            products = frappe.db.sql("""
                SELECT sku, name1, price, category, stock_level, product_image, description, reorder_threshold, supplier
                FROM `tabProducts`
                WHERE name1 LIKE %(search)s OR category LIKE %(search)s
                ORDER BY creation DESC
                LIMIT %(limit)s
            """, {
                'search': f'%{search_term}%',
                'limit': limit
            }, as_dict=True)
        else:
            # Use SQL query to ensure LIMIT is properly applied
            products = frappe.db.sql("""
                SELECT sku, name1, price, category, stock_level, product_image, description, reorder_threshold, supplier
                FROM `tabProducts`
                ORDER BY creation DESC
                LIMIT %(limit)s
            """, {
                'limit': limit
            }, as_dict=True)
        
        return products
        
    except Exception as e:
        frappe.log_error(f"Error getting products: {str(e)}")
        return []


@frappe.whitelist(allow_guest=True)
def get_product_by_sku(sku):
    """
    Get a single product by SKU - accessible to guests
    
    Args:
        sku: Product SKU to search for
        
    Returns:
        dict: Product information or None if not found
    """
    try:
        product = frappe.db.sql("""
            SELECT sku, name1, price, category, stock_level, product_image, description, reorder_threshold, supplier
            FROM `tabProducts`
            WHERE sku = %(sku)s
            LIMIT 1
        """, {
            'sku': sku
        }, as_dict=True)
        
        return product[0] if product else None
        
    except Exception as e:
        frappe.log_error(f"Error getting product by SKU: {str(e)}")
        return None


@frappe.whitelist(allow_guest=True, methods=["GET", "POST"])
def get_current_user_with_roles():
    """
    Get current logged-in user with their roles
    Returns user information including roles for role-based access control
    Returns guest information if not logged in
    """
    if not frappe.session.user or frappe.session.user == "Guest":
        return {
            "name": "Guest",
            "email": None,
            "full_name": "Guest",
            "first_name": "Guest",
            "last_name": "",
            "user_image": None,
            "roles": ["Guest"],
            "enabled": False
        }
    
    user = frappe.session.user
    
    user_doc = frappe.get_doc("User", user)
    
    user_roles = frappe.get_roles(user)
    
    return {
        "name": user_doc.name,
        "email": user_doc.email,
        "full_name": user_doc.full_name or user_doc.name,
        "first_name": user_doc.first_name,
        "last_name": user_doc.last_name,
        "user_image": user_doc.user_image,
        "roles": user_roles,
        "enabled": user_doc.enabled
    }


@frappe.whitelist()
def check_user_permission(required_roles):
    """
    Check if current user has any of the required roles
    
    Args:
        required_roles: List of role names or comma-separated string
        
    Returns:
        dict: {"has_permission": bool, "user_roles": list}
    """
    if not frappe.session.user or frappe.session.user == "Guest":
        return {"has_permission": False, "user_roles": ["Guest"]}
    
    # Convert to list if string
    if isinstance(required_roles, str):
        required_roles = [role.strip() for role in required_roles.split(",")]
    
    user_roles = frappe.get_roles()
    has_permission = any(role in user_roles for role in required_roles)
    
    return {
        "has_permission": has_permission,
        "user_roles": user_roles
    }


@frappe.whitelist()
def create_online_pre_order(customer, items, payment_method="Cash"):
    """
    Create an online pre-order with items
    
    Args:
        customer: Customer name or "Guest"
        items: JSON string of items array [{sku, name, quantity, price}, ...]
        payment_method: Payment method (Cash/Card/QR Code)
    
    Returns:
        Order ID and details
    """
    import json
    
    try:
        # Parse items if it's a JSON string
        if isinstance(items, str):
            items = json.loads(items)
        
        # Calculate total
        total_amount = sum(item['price'] * item['quantity'] for item in items)
        
        # Create a summary of ordered items for the ordered_item field
        ordered_items_summary = ", ".join([
            f"{item['name']} (x{item['quantity']})" 
            for item in items
        ])
        
        # Create the Online Pre Order document with ignore_permissions
        pre_order = frappe.get_doc({
            "doctype": "Online Pre Order",
            "date": frappe.utils.today(),
            "user_account": customer,
            "ordered_item": ordered_items_summary,
            "payment": payment_method,
            "claimed": 0,
            "expiry": frappe.utils.add_days(frappe.utils.today(), 7)  # 7 days expiry
        })
        pre_order.insert(ignore_permissions=True)
        
        # Create individual Ordered Item records with ignore_permissions
        for item in items:
            ordered_item = frappe.get_doc({
                "doctype": "Ordered Item",
                "online_pre_order": pre_order.name,
                "product_id": item.get('sku'),
                "quality": item.get('quantity', 1),  # "quality" field is actually quantity
                "subtotal": item.get('price', 0) * item.get('quantity', 1),
                "loyalty_points_used": 0,
                "discount": 0
            })
            ordered_item.insert(ignore_permissions=True)
        
        frappe.db.commit()
        
        return {
            "success": True,
            "order_id": pre_order.name,
            "order_date": pre_order.date,
            "total_amount": total_amount,
            "items_count": len(items)
        }
        
    except Exception as e:
        frappe.log_error(f"Error creating online pre-order: {str(e)}")
        frappe.throw(_("Failed to create pre-order: {0}").format(str(e)))


@frappe.whitelist()
def get_pre_order_details(order_id):
    """
    Get pre-order details with items
    """
    try:
        # Get the pre-order
        pre_order = frappe.get_doc("Online Pre Order", order_id)
        
        # Get all ordered items
        ordered_items = frappe.get_all(
            "Ordered Item",
            filters={"online_pre_order": order_id},
            fields=["product_id", "quality", "subtotal", "loyalty_points_used", "discount"]
        )
        
        return {
            "order_id": pre_order.name,
            "date": pre_order.date,
            "user_account": pre_order.user_account,
            "ordered_item": pre_order.ordered_item,
            "payment": pre_order.payment,
            "claimed": pre_order.claimed,
            "expiry": pre_order.expiry,
            "items": ordered_items
        }
        
    except Exception as e:
        frappe.log_error(f"Error getting pre-order details: {str(e)}")
        frappe.throw(_("Failed to get pre-order details: {0}").format(str(e)))


@frappe.whitelist()
def claim_pre_order(order_id, loyalty_points_used=0):
    """
    Mark pre-order as claimed and process payment
    """
    try:
        pre_order = frappe.get_doc("Online Pre Order", order_id)
        pre_order.claimed = 1
        pre_order.save(ignore_permissions=True)
        frappe.db.commit()
        
        return {
            "success": True,
            "order_id": order_id,
            "message": "Pre-order claimed successfully"
        }
        
    except Exception as e:
        frappe.log_error(f"Error claiming pre-order: {str(e)}")
        frappe.throw(_("Failed to claim pre-order: {0}").format(str(e)))


@frappe.whitelist()
def update_product_stock(sku, quantity_change):
    """
    Update product stock level
    
    Args:
        sku: Product SKU (the actual SKU field, not document name)
        quantity_change: Amount to add (positive) or subtract (negative) from stock
        
    Returns:
        dict: Updated product info
    """
    try:
        quantity_change = int(quantity_change)
        
        # Get product by SKU field, not by document name
        products = frappe.get_all("Products", 
            filters={"sku": sku}, 
            fields=["name", "sku", "stock_level"],
            limit=1
        )
        
        if not products:
            frappe.throw(_("Product with SKU {0} not found").format(sku))
        
        # Get the full product document using the actual document name
        product = frappe.get_doc("Products", products[0].name)
        
        new_stock = product.stock_level + quantity_change
        
        if new_stock < 0:
            frappe.throw(_("Insufficient stock. Available: {0}").format(product.stock_level))
        
        product.stock_level = new_stock
        product.save(ignore_permissions=True)
        frappe.db.commit()
        
        return {
            "success": True,
            "sku": product.sku,
            "new_stock_level": product.stock_level,
            "message": _("Stock updated successfully")
        }
        
    except frappe.ValidationError:
        raise
    except Exception as e:
        frappe.log_error(f"Error updating product stock: {str(e)}")
        frappe.throw(_("Failed to update stock: {0}").format(str(e)))


@frappe.whitelist()
def create_product(product_data):
    """
    Create a new product
    
    Args:
        product_data: Dictionary containing product fields
        
    Returns:
        dict: Created product info
    """
    try:
        # Check if SKU already exists
        existing = frappe.get_all("Products", 
            filters={"sku": product_data.get("sku")}, 
            limit=1
        )
        
        if existing:
            return {
                "success": False,
                "message": f"Product with SKU {product_data.get('sku')} already exists"
            }

        # Create new product document
        product = frappe.get_doc({
            "doctype": "Products",
            "name1": product_data.get("name1"),
            "sku": product_data.get("sku"),
            "category": product_data.get("category", "Uncategorized"),
            "stock_level": product_data.get("stock_level", 0),
            "price": product_data.get("price", 0),
            "description": product_data.get("description", ""),
            "product_image": product_data.get("product_image", ""),
            "reorder_threshold": product_data.get("reorder_threshold", 10),
            "supplier": product_data.get("supplier", "")
        })
        
        product.insert(ignore_permissions=True)
        frappe.db.commit()

        return {
            "success": True,
            "message": "Product created successfully",
            "product": {
                "sku": product.sku,
                "name1": product.name1,
                "category": product.category,
                "stock_level": product.stock_level,
                "price": product.price,
                "description": product.description,
                "product_image": product.product_image
            }
        }
        
    except Exception as e:
        frappe.log_error(f"Error creating product: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist()
def update_product(sku, product_data):
    """
    Update product information
    
    Args:
        sku: Product SKU (the actual SKU field, not document name)
        product_data: Dictionary containing fields to update
        
    Returns:
        dict: Updated product info
    """
    try:
        products = frappe.get_all("Products", 
            filters={"sku": sku}, 
            fields=["name"],
            limit=1
        )
        
        if not products:
            return {
                "success": False,
                "message": f"Product with SKU {sku} not found"
            }

        product = frappe.get_doc("Products", products[0].name)

        allowed_fields = ["name1", "sku", "category", "stock_level", "price", 
                          "description", "product_image", "reorder_threshold", "supplier"]
        
        for field, value in product_data.items():
            if field in allowed_fields and hasattr(product, field):
                setattr(product, field, value)
        
        product.save(ignore_permissions=True)
        frappe.db.commit()

        return {
            "success": True,
            "message": "Product updated successfully",
            "product": {
                "sku": product.sku,
                "name1": product.name1,
                "category": product.category,
                "stock_level": product.stock_level,
                "price": product.price,
                "description": product.description,
                "product_image": product.product_image
            }
        }
        
    except Exception as e:
        frappe.log_error(f"Error updating product: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist()
def delete_product(sku):
    """
    Delete a product by SKU
    
    Args:
        sku: Product SKU
        
    Returns:
        dict: Success status
    """
    try:
        products = frappe.get_all("Products", 
            filters={"sku": sku}, 
            fields=["name"],
            limit=1
        )
        
        if not products:
            return {
                "success": False,
                "message": f"Product with SKU {sku} not found"
            }

        product = frappe.get_doc("Products", products[0].name)
        product.delete(ignore_permissions=True)
        frappe.db.commit()

        return {
            "success": True,
            "message": "Product deleted successfully"
        }
        
    except Exception as e:
        frappe.log_error(f"Error deleting product: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist()
def get_customer_orders_with_images(customer_email):
    """
    Get customer orders with first product image
    
    Args:
        customer_email: Customer's email/user account
        
    Returns:
        list: Orders with first_product_image field
    """
    try:
        # Get all orders for the customer
        orders = frappe.get_all(
            "Online Pre Order",
            filters={"user_account": customer_email},
            fields=["name", "user_account", "date", "ordered_item", "payment", "claimed", "expiry"],
            order_by="date desc"
        )
        
        # For each order, get the first product image
        for order in orders:
            # Get the first ordered item
            first_item = frappe.get_all(
                "Ordered Item",
                filters={"online_pre_order": order.name},
                fields=["product_id"],
                limit=1
            )
            
            if first_item and len(first_item) > 0:
                # Get the product details
                product = frappe.get_all(
                    "Products",
                    filters={"sku": first_item[0].product_id},
                    fields=["product_image"],
                    limit=1
                )
                
                if product and len(product) > 0:
                    order["first_product_image"] = product[0].product_image
                else:
                    order["first_product_image"] = None
            else:
                order["first_product_image"] = None
        
        return orders
        
    except Exception as e:
        frappe.log_error(f"Error getting customer orders with images: {str(e)}")
        frappe.throw(_("Failed to get orders: {0}").format(str(e)))


@frappe.whitelist()
def get_customers_with_loyalty():
    """
    Get all customers with their loyalty card information including points and tier
    Fetches email and phone from User doctype
    
    Returns:
        list: Customers with loyalty card details
    """
    try:
        customers = frappe.db.sql("""
            SELECT 
                c.name,
                c.name1,
                c.customer_type,
                c.loyalty_card,
                c.user_account,
                u.email,
                u.mobile_no as phone,
                u.enabled,
                lc.points_balance,
                lc.rfid_tag
            FROM `tabCustomer` c
            LEFT JOIN `tabUser` u ON c.user_account = u.email
            LEFT JOIN `tabLoyalty Card` lc ON c.loyalty_card = lc.name
            ORDER BY c.creation DESC
        """, as_dict=True)
        
        return customers
        
    except Exception as e:
        frappe.log_error(f"Error getting customers with loyalty: {str(e)}")
        return []


@frappe.whitelist()
def get_loyalty_card_details(loyalty_card_name):
    """
    Get loyalty card details including points and tier
    
    Args:
        loyalty_card_name: Name/ID of the loyalty card
        
    Returns:
        dict: Loyalty card information
    """
    try:
        if not loyalty_card_name:
            return None
            
        loyalty_card = frappe.get_doc("Loyalty Card", loyalty_card_name)
        
        points = int(loyalty_card.points_balance or 0)
        
        # Calculate tier based on points
        tier = "Bronze"
        if points >= 5000:
            tier = "Platinum"
        elif points >= 3000:
            tier = "Gold"
        elif points >= 1000:
            tier = "Silver"
        
        return {
            "name": loyalty_card.name,
            "total_points": points,
            "tier": tier,
            "customer": loyalty_card.customer_id
        }
        
    except Exception as e:
        frappe.log_error(f"Error getting loyalty card details: {str(e)}")
        return None


@frappe.whitelist()
def register_rfid_card(card_uid, customer_name):
    """
    Register an RFID card UID to a customer
    
    Args:
        card_uid: The RFID card UID (e.g., "613F0F06")
        customer_name: The customer's name
        
    Returns:
        dict: Success status and message
    """
    try:
        # Check if loyalty card exists
        if frappe.db.exists("Loyalty Card", card_uid):
            loyalty_card = frappe.get_doc("Loyalty Card", card_uid)
        else:
            # Create new loyalty card with card_uid as the name
            loyalty_card = frappe.get_doc({
                "doctype": "Loyalty Card",
                "name": card_uid,
                "points_balance": "0",
                "tier": "Bronze"  # New cards start at Bronze tier
            })
            loyalty_card.insert()
        
        # Link to customer
        customer = frappe.get_doc("Customer", customer_name)
        customer.loyalty_card = card_uid
        customer.save()
        
        frappe.db.commit()
        
        return {
            "success": True, 
            "message": f"Card {card_uid} registered to {customer_name}",
            "loyalty_card": card_uid
        }
        
    except Exception as e:
        frappe.log_error(f"Error registering RFID card: {str(e)}")
        return {
            "success": False, 
            "message": str(e)
        }


@frappe.whitelist(allow_guest=True)
def verify_rfid_card(card_uid):
    """
    Verify RFID card and get customer details - designed for ESP32 to call via HTTP
    Updates the Loyalty Card's rfid_tag field with the scanned card UID
    
    Args:
        card_uid: The RFID card UID (e.g., "613F0F06")
        
    Returns:
        dict: Customer information if found, or error message
    """
    try:
        if not card_uid:
            return {
                "success": False,
                "message": "Card UID is required"
            }

        loyalty_cards = frappe.get_all(
            "Loyalty Card",
            filters={"rfid_tag": card_uid},
            fields=["name", "points_balance"],
            limit=1
        )
        if not loyalty_cards:
            # Card not registered - emit socket event with card_uid for enrollment
            response_data = {
                "success": False,
                "message": f"No loyalty card found with RFID: {card_uid}",
                "card_uid": card_uid,
                "registered": False
            }
            frappe.publish_realtime(
                event="rfid_card_scanned",
                message=response_data
            )
            return response_data
        
        loyalty_card_name = loyalty_cards[0].name
        loyalty_points = loyalty_cards[0].points_balance or 0
        
        customers = frappe.get_all(
            "Customer",
            filters={"loyalty_card": loyalty_card_name},
            fields=["name", "name1", "contact_number", "user_account", "loyalty_card"],
            limit=1
        )
        
        if not customers:
            return {
                "success": False,
                "message": f"No customer linked to card: {card_uid}",
                "card_uid": card_uid,
                "registered": False
            }
        
        customer = customers[0]
        
        try:
            rfid_doc = frappe.get_doc({
                "doctype": "RFID Scanner",
                "rfid": card_uid,
                "loyalty_card_holder": loyalty_card_name
            })
            rfid_doc.insert(ignore_permissions=True)
            frappe.db.commit()
        except Exception as rfid_error:
            frappe.log_error(f"Error creating RFID Scanner entry: {str(rfid_error)}")
        
        # Emit realtime event for socket communication
        response_data = {
            "success": True,
            "message": "Customer found",
            "customer": {
                "name": customer.name,
                "display_name": customer.name1,
                "contact": customer.contact_number,
                "user_account": customer.user_account,
                "loyalty_card": customer.loyalty_card,
                "loyalty_points": loyalty_points,
            },
            "card_uid": card_uid,
            "registered": True
        }
        
        frappe.publish_realtime(
            event="rfid_card_scanned",
            message=response_data
        )
        return response_data
        
    except Exception as e:
        frappe.log_error(f"Error verifying RFID card: {str(e)}")
        return {
            "success": False,
            "message": f"Error: {str(e)}",
            "card_uid": card_uid
        }


@frappe.whitelist()
def link_rfid_to_loyalty_card(loyalty_card_name, rfid_tag):
    """
    Link an RFID tag to a loyalty card
    
    Args:
        loyalty_card_name: Name of the loyalty card document
        rfid_tag: The RFID card UID (e.g., "613F0F06")
        
    Returns:
        dict: Success status and message
    """
    try:
        if not loyalty_card_name or not rfid_tag:
            return {
                "success": False,
                "message": "Both loyalty card name and RFID tag are required"
            }
        
        # Update the loyalty card with the RFID tag
        frappe.db.set_value("Loyalty Card", loyalty_card_name, "rfid_tag", rfid_tag)
        frappe.db.commit()
        
        return {
            "success": True,
            "message": f"RFID tag {rfid_tag} linked to loyalty card {loyalty_card_name}"
        }
        
    except Exception as e:
        frappe.log_error(f"Error linking RFID to loyalty card: {str(e)}")
        return {
            "success": False,
            "message": str(e)
        }


@frappe.whitelist()
def get_payments_with_products():
    """
    Get all payments with their bought products in a single efficient query
    Returns payments with their table_vvbe child records
    
    Returns:
        list: Payments with products array
    """
    try:
        # Get all payments with their child table data using SQL JOIN
        payments_data = frappe.db.sql("""
            SELECT 
                p.name,
                p.date,
                p.amount,
                p.method,
                bp.product,
                bp.quantity,
                bp.price,
                bp.total_price
            FROM `tabPayment` p
            LEFT JOIN `tabBought Product` bp ON bp.parent = p.name
            ORDER BY p.date DESC, p.name
        """, as_dict=True)
        
        # Group products by payment
        payments_dict = {}
        for row in payments_data:
            payment_name = row.name
            
            if payment_name not in payments_dict:
                payments_dict[payment_name] = {
                    "name": row.name,
                    "date": row.date,
                    "amount": row.amount,
                    "method": row.method,
                    "products": []
                }
            
            # Add product if it exists (LEFT JOIN might have NULL products)
            if row.product:
                payments_dict[payment_name]["products"].append({
                    "product": row.product,
                    "quantity": row.quantity,
                    "price": row.price,
                    "total_price": row.total_price
                })
        
        return list(payments_dict.values())
        
    except Exception as e:
        frappe.log_error(f"Error getting payments with products: {str(e)}")
        return []


@frappe.whitelist()
def create_pos_order(items, subtotal, tax, total, payment_method, amount_received=0, change=0, loyalty_points_used=0, loyalty_card_id=None, pre_order_id=None, customer_name=None, customer_email=None):
    """
    Create a POS order with payment and in-store order records
    
    Args:
        items: List of items with product details
        subtotal: Subtotal amount
        tax: Tax amount
        total: Total amount
        payment_method: Payment method (cash/card/gcash)
        amount_received: Amount received from customer
        change: Change to return
        loyalty_points_used: Loyalty points used
        loyalty_card_id: Loyalty card ID if applicable
        pre_order_id: Pre-order ID to claim if this order fulfills a pre-order
        customer_name: Customer name (from POS selection)
        customer_email: Customer email (from POS selection)
        
    Returns:
        dict: Success status with order details
    """
    try:
        from datetime import datetime
        
        frappe.logger().info(f"[POS ORDER] === CREATE_POS_ORDER STARTED ===")
        frappe.logger().info(f"[POS ORDER] Items: {items}")
        frappe.logger().info(f"[POS ORDER] Total: {total}, Payment: {payment_method}")
        
        # Parse items if it's a string
        if isinstance(items, str):
            import json
            items = json.loads(items)
            frappe.logger().info(f"[POS ORDER] Parsed items: {items}")
        
        # Create Payment record with bought products child table
        payment_doc = frappe.get_doc({
            "doctype": "Payment",
            "method": payment_method.title(),
            "amount": float(total),
            "change": float(change) if change else 0.0,
            "points_used": str(loyalty_points_used) if loyalty_points_used else "0",
            "date": datetime.now().date(),
            "history": f"POS Order - {payment_method.upper()}",
            "table_vvbe": []  # Child table for bought products
        })
        
        # Add products to the child table
        for item in items:
            payment_doc.append("table_vvbe", {
                "product": item.get("name1") or item.get("sku"),
                "quantity": str(item.get("quantity", 1)),
                "price": float(item.get("price", 0)),
                "total_price": float(item.get("price", 0)) * int(item.get("quantity", 1))
            })
        
        payment_doc.insert(ignore_permissions=True)
        
        # Resolve customer ID for Transaction History and Successful Sale
        # Priority: customer_name (POS selection) > loyalty_card_id > "Guest"
        resolved_customer_id = None
        transaction_customer_display = customer_name if customer_name else (loyalty_card_id if loyalty_card_id else "Guest")
        
        if customer_name:
            # Look up customer by name (name1 field)
            customer_by_name = frappe.db.get_value("Customer", {"name1": customer_name}, "name")
            if customer_by_name:
                resolved_customer_id = customer_by_name
        
        if not resolved_customer_id and loyalty_card_id:
            # Try to find customer by loyalty card
            loyalty_card = frappe.db.get_value("Loyalty Card", {"rfid_tag": loyalty_card_id}, "customer_id")
            if loyalty_card:
                resolved_customer_id = loyalty_card
        
        # Use resolved ID if found, otherwise use "Guest"
        final_customer_id = resolved_customer_id if resolved_customer_id else "Guest"
        
        # Create Successful Sale record
        successful_sale_doc = frappe.get_doc({
            "doctype": "Successful Sale",
            "date": str(datetime.now().date()),
            "customer_id": final_customer_id,
            "employee_id": frappe.session.user,  # Current logged-in user
            "sale_type": "POS"
        })
        successful_sale_doc.insert(ignore_permissions=True)
        
        # Create Transaction History record
        transaction_history_doc = frappe.get_doc({
            "doctype": "Transaction History",
            "customer_id": final_customer_id,
            "payment_id": payment_doc.name,
            "in_store_data_id": None,  # Will be populated after In Store Orders are created
            "online_preorder_id": pre_order_id if pre_order_id else None
        })
        transaction_history_doc.insert(ignore_permissions=True)
        
        order_records = []
        for item in items:
            order_doc = frappe.get_doc({
                "doctype": "In Store Order",
                "order_date": datetime.now().date(),
                "product": item.get("name") or item.get("sku"),
                "quantity": int(item.get("quantity", 1)),
                "subtotal": float(item.get("price", 0)) * int(item.get("quantity", 1)),
                "discount": 0,
                "loyalty_points_used": int(loyalty_points_used) if loyalty_points_used else 0,
                "payment": payment_doc.name,
                "customer": final_customer_id
            })
            order_doc.insert(ignore_permissions=True)
            order_records.append(order_doc.name)
            
            # Update product stock and check for low stock
            product_sku = item.get("sku")
            frappe.logger().info(f"[POS ORDER] Processing item with SKU: {product_sku}, quantity: {item.get('quantity', 1)}")
            
            if product_sku:
                # Use get_all instead of get_value with dict filter (more reliable)
                products = frappe.get_all("Products", 
                    filters={"sku": product_sku}, 
                    fields=["name", "sku", "stock_level"],
                    limit=1
                )
                
                if products:
                    product_name = products[0].name
                    frappe.logger().info(f"[POS ORDER] Found product: {product_name}, current stock: {products[0].stock_level}")
                    
                    product = frappe.get_doc("Products", product_name)
                    new_stock = product.stock_level - int(item.get("quantity", 1))
                    frappe.logger().info(f"[POS ORDER] New stock will be: {new_stock}")
                    
                    product.stock_level = new_stock
                    
                    # Save the product to trigger validate() and low stock check
                    product.save(ignore_permissions=True)
                    
                    # Commit immediately after saving to ensure stock update persists
                    frappe.db.commit()
                    frappe.logger().info(f"[POS ORDER] Stock updated and committed for product: {product_name}")
                else:
                    frappe.logger().warning(f"[POS ORDER] Product with SKU {product_sku} not found in database")
        
        loyalty_card_warning = None
        updated_loyalty_balance = None
        
        if loyalty_card_id:
            card_name = frappe.db.get_value("Loyalty Card", {"rfid_tag": loyalty_card_id}, "name")
            if card_name:
                # Get current points directly from database
                current_points_str = frappe.db.get_value("Loyalty Card", card_name, "points_balance")
                current_points = int(current_points_str or 0)
                original_points = current_points
                
                # Get current points_used
                current_points_used_str = frappe.db.get_value("Loyalty Card", card_name, "points_used")
                current_points_used = int(current_points_used_str or 0)
                
                # Deduct points used
                if loyalty_points_used:
                    current_points = current_points - int(loyalty_points_used)
                    current_points_used = current_points_used + int(loyalty_points_used)
                
                # Only earn points if NO loyalty points were used in this transaction
                # If customer used points to pay, they don't earn points on this purchase
                if not loyalty_points_used or int(loyalty_points_used) == 0:
                    from pos.pos.doctype.pos_settings.pos_settings import get_pos_settings
                    pos_settings = get_pos_settings()
                    
                    if pos_settings.get("enable_loyalty_program"):
                        points_per_currency = float(pos_settings.get("points_per_currency", 1))
                        # Calculate earned points from the final total (amount actually paid)
                        # Exclude tax from earned points calculation
                        amount_for_points = float(total) - float(tax)
                        earned_points = int(amount_for_points * points_per_currency)
                        current_points = current_points + earned_points
                
                # Update points balance and points_used using SQL to ensure it's written
                frappe.db.sql("""
                    UPDATE `tabLoyalty Card` 
                    SET points_balance = %s, points_used = %s, modified = NOW(), modified_by = %s
                    WHERE name = %s
                """, (str(current_points), str(current_points_used), frappe.session.user, card_name))
                
                updated_loyalty_balance = str(current_points)
                
                # Verify the update worked
                verify_points = frappe.db.get_value("Loyalty Card", card_name, "points_balance")
                verify_points_used = frappe.db.get_value("Loyalty Card", card_name, "points_used")
                frappe.logger().info(f"Loyalty Card Update - Card: {card_name}, Original: {original_points}, Used: {loyalty_points_used or 0}, New Balance: {current_points}, Total Used: {current_points_used}, Verified Balance: {verify_points}, Verified Used: {verify_points_used}")
            else:
                loyalty_card_warning = f"Loyalty card {loyalty_card_id} not registered. Please register this card to earn points."
        
        # Update Transaction History with In Store Order IDs
        if order_records:
            frappe.db.set_value("Transaction History", transaction_history_doc.name, "in_store_data_id", ",".join(order_records))
        
        # Claim pre-order if provided
        if pre_order_id:
            try:
                claim_result = claim_pre_order(pre_order_id)
                if not claim_result.get("success"):
                    frappe.logger().warning(f"Failed to claim pre-order {pre_order_id}: {claim_result.get('message')}")
            except Exception as e:
                frappe.logger().error(f"Error claiming pre-order {pre_order_id}: {str(e)}")
        
        frappe.db.commit()
        
        frappe.logger().info(f"[POS ORDER] === CREATE_POS_ORDER COMPLETED SUCCESSFULLY ===")
        frappe.logger().info(f"[POS ORDER] Payment ID: {payment_doc.name}, Order IDs: {order_records}")
        
        response = {
            "success": True,
            "message": "Order created successfully",
            "payment_id": payment_doc.name,
            "successful_sale_id": successful_sale_doc.name,
            "transaction_history_id": transaction_history_doc.name,
            "order_ids": order_records,
            "total": total,
            "change": change,
            "updated_loyalty_balance": updated_loyalty_balance
        }
        
        if loyalty_card_warning:
            response["warning"] = loyalty_card_warning
        
        return response
        
    except Exception as e:
        frappe.db.rollback()
        frappe.log_error(f"Error creating POS order: {str(e)}")
        frappe.logger().error(f"[POS ORDER] === CREATE_POS_ORDER FAILED ===")
        frappe.logger().error(f"[POS ORDER] Error: {str(e)}")
        import traceback
        frappe.logger().error(f"[POS ORDER] Traceback: {traceback.format_exc()}")
        return {
            "success": False,
            "message": f"Error creating order: {str(e)}"
        }


