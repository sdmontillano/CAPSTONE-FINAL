# Copyright (c) 2025, cl3v and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class Products(Document):
	def validate(self):
		"""Check for low stock and send real-time notification"""
		self.check_low_stock()
	
	def check_low_stock(self):
		"""Check if stock is below reorder threshold and emit socket event"""
		if not self.stock_level or not self.reorder_threshold:
			return
		
		# Check if stock level is at or below reorder threshold
		if self.stock_level <= self.reorder_threshold:
			# Create notification log entry
			notification_doc = frappe.get_doc({
				'doctype': 'Notification Log',
				'subject': f'Low Stock Alert: {self.name1}',
				'for_user': frappe.session.user,
				'type': 'Alert',
				'email_content': f'''
					<p><strong>Product:</strong> {self.name1}</p>
					<p><strong>SKU:</strong> {self.sku}</p>
					<p><strong>Category:</strong> {self.category or 'N/A'}</p>
					<p><strong>Current Stock:</strong> {self.stock_level}</p>
					<p><strong>Reorder Threshold:</strong> {self.reorder_threshold}</p>
					<p class="text-red-600">Stock level is at or below the reorder threshold.</p>
				''',
				'document_type': 'Products',
				'document_name': self.name,
				'read': 0
			})
			notification_doc.insert(ignore_permissions=True)
			
			# Get all users with admin/manager roles to notify
			admin_users = frappe.get_all(
				'Has Role',
				filters={
					'role': ['in', ['System Manager', 'Administrator']],
					'parenttype': 'User'
				},
				fields=['parent'],
				distinct=True
			)
			
			# Emit real-time event for low stock to all admin users
			for admin in admin_users:
				frappe.publish_realtime(
					event='low_stock_alert',
					message={
						'product_name': self.name1,
						'sku': self.sku,
						'stock_level': self.stock_level,
						'reorder_threshold': self.reorder_threshold,
						'category': self.category,
						'notification_id': notification_doc.name
					},
					user=admin['parent']
				)
			
			frappe.msgprint(
				msg=f"Low Stock Alert: {self.name1} (SKU: {self.sku}) has only {self.stock_level} units left. Reorder threshold is {self.reorder_threshold}.",
				title="Low Stock Warning",
				indicator="orange"
			)


@frappe.whitelist()
def get_low_stock_notifications():
	"""Get all low stock notifications for current user with product details"""
	notifications = frappe.get_all(
		'Notification Log',
		filters={
			'type': 'Alert',
			'document_type': 'Products'
		},
		fields=['name', 'subject', 'email_content', 'creation', 'read', 'document_name'],
		order_by='creation desc',
		limit=50
	)
	
	# Get product details for each notification
	result = []
	for notif in notifications:
		product_details = {
			'id': notif.name,
			'product_name': notif.subject.replace('Low Stock Alert: ', ''),
			'timestamp': notif.creation,
			'read': notif.read,
			'document_name': notif.document_name,
			'sku': 'N/A',
			'category': 'N/A',
			'stock_level': 0,
			'reorder_threshold': 0
		}
		
		# Fetch actual product data
		if notif.document_name:
			try:
				product = frappe.get_doc('Products', notif.document_name)
				product_details.update({
					'sku': product.sku or 'N/A',
					'category': product.category or 'N/A',
					'stock_level': product.stock_level or 0,
					'reorder_threshold': product.reorder_threshold or 0
				})
			except Exception as e:
				frappe.logger().warning(f"Could not fetch product {notif.document_name}: {str(e)}")
		
		result.append(product_details)
	
	return result


@frappe.whitelist()
def mark_notification_read(notification_id):
	"""Mark a notification as read"""
	frappe.db.set_value('Notification Log', notification_id, 'read', 1)
	frappe.db.commit()
	return {'success': True}


@frappe.whitelist()
def delete_notification(notification_id):
	"""Delete a notification"""
	frappe.delete_doc('Notification Log', notification_id, ignore_permissions=True)
	return {'success': True}


@frappe.whitelist()
def mark_all_notifications_read():
	"""Mark all notifications as read for current user"""
	frappe.db.sql("""
		UPDATE `tabNotification Log`
		SET `read` = 1
		WHERE for_user = %s AND type = 'Alert' AND document_type = 'Products'
	""", (frappe.session.user,))
	frappe.db.commit()
	return {'success': True}


@frappe.whitelist()
def delete_all_notifications():
	"""Delete all notifications for current user"""
	notifications = frappe.get_all(
		'Notification Log',
		filters={
			'for_user': frappe.session.user,
			'type': 'Alert',
			'document_type': 'Products'
		},
		pluck='name'
	)
	
	for notif_id in notifications:
		frappe.delete_doc('Notification Log', notif_id, ignore_permissions=True)
	
	return {'success': True}
