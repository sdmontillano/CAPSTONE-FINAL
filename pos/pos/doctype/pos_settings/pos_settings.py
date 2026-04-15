# Copyright (c) 2025, RG28 and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class POSSettings(Document):
	def validate(self):
		if not self.store_name:
			self.store_name = "RG28 Auto Parts"
		if not self.currency:
			self.currency = "PHP"
		if not self.tax_rate:
			self.tax_rate = 0
		if not self.receipt_footer:
			self.receipt_footer = "Thank you for your business!"

		if self.enable_loyalty_program is None:
			self.enable_loyalty_program = 1
		if not self.points_per_currency:
			self.points_per_currency = 1
		if not self.points_to_currency_conversion:
			self.points_to_currency_conversion = 0.01
		if not self.minimum_points_to_redeem:
			self.minimum_points_to_redeem = 100
		if not self.max_discount_percentage:
			self.max_discount_percentage = 50
		
		# Set default values for POS settings
		if self.enable_rfid_scanner is None:
			self.enable_rfid_scanner = 1
		if self.auto_print_receipt is None:
			self.auto_print_receipt = 0
		if self.allow_negative_stock is None:
			self.allow_negative_stock = 0
		if self.show_stock_warning is None:
			self.show_stock_warning = 1


@frappe.whitelist()
def get_pos_settings():
	"""
	Get POS settings for frontend use
	
	Returns:
		dict: POS settings configuration
	"""
	try:
		if not frappe.db.exists("POS Settings", "POS Settings"):
			return {
				"store_name": "RG28 Auto Parts",
				"store_address": "",
				"store_contact": "",
				"currency": "PHP",
				"tax_rate": 12,
				"receipt_footer": "Thank you for your business!",
				"enable_loyalty_program": True,
				"points_per_currency": 1,
				"points_to_currency_conversion": 0.01,
				"minimum_points_to_redeem": 100,
				"max_discount_percentage": 50,
				"enable_rfid_scanner": True,
				"auto_print_receipt": False,
				"allow_negative_stock": False,
				"show_stock_warning": True
			}
		
		settings = frappe.get_single("POS Settings")
		print(settings)
		if settings:
			return {
				"store_name": settings.store_name,
				"store_address": settings.store_address,
				"store_contact": settings.store_contact,
				"currency": settings.currency,
				"tax_rate": settings.tax_rate,
				"receipt_footer": settings.receipt_footer,
				"enable_loyalty_program": settings.enable_loyalty_program,
				"points_per_currency": settings.points_per_currency,
				"points_to_currency_conversion": settings.points_to_currency_conversion,
				"minimum_points_to_redeem": settings.minimum_points_to_redeem,
				"max_discount_percentage": settings.max_discount_percentage,
				"enable_rfid_scanner": settings.enable_rfid_scanner,
				"auto_print_receipt": settings.auto_print_receipt,
				"allow_negative_stock": settings.allow_negative_stock,
				"show_stock_warning": settings.show_stock_warning
			}
		else:
			# Return default settings if not configured
			return {
				"store_name": "RG28 Auto Parts",
				"store_address": "",
				"store_contact": "",
				"currency": "PHP",
				"tax_rate": 12,
				"receipt_footer": "Thank you for your business!",
				"enable_loyalty_program": True,
				"points_per_currency": 1,
				"points_to_currency_conversion": 0.01,
				"minimum_points_to_redeem": 100,
				"max_discount_percentage": 50,
				"enable_rfid_scanner": True,
				"auto_print_receipt": False,
				"allow_negative_stock": False,
				"show_stock_warning": True
			}
	except Exception as e:
		frappe.log_error(f"Error getting POS settings: {str(e)}")
		return {}


@frappe.whitelist()
def save_pos_settings(settings):
	"""
	Save POS settings from frontend
	
	Args:
		settings (dict): Settings to save
	
	Returns:
		dict: Updated settings
	"""
	try:
		import json
		if isinstance(settings, str):
			settings = json.loads(settings)
		
		# Get or create the singleton document
		if not frappe.db.exists("POS Settings", "POS Settings"):
			doc = frappe.new_doc("POS Settings")
		else:
			doc = frappe.get_doc("POS Settings", "POS Settings")
		
		# Update fields
		for key, value in settings.items():
			if hasattr(doc, key):
				setattr(doc, key, value)
		
		# Save
		doc.save(ignore_permissions=True)
		frappe.db.commit()
		
		return get_pos_settings()
	except Exception as e:
		frappe.log_error(f"Error saving POS settings: {str(e)}")
		frappe.throw(f"Failed to save settings: {str(e)}")
