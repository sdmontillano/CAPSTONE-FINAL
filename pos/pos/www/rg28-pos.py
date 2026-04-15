import frappe


@frappe.whitelist()
def get_context():
    return frappe.get_site_info()
