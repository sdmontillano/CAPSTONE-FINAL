"""
PDF Generator utility for POS reports
Uses weasyprint to generate PDFs from HTML templates
"""
import frappe
from frappe import _
from frappe.utils import now_datetime, get_datetime_str
import os
from weasyprint import HTML, CSS
import base64


def get_report_template(report_type):
    """
    Get the HTML template for a specific report type
    
    Args:
        report_type: Type of report
        
    Returns:
        str: Path to template file
    """
    template_map = {
        "daily_sales": "templates/reports/daily_sales.html",
        "monthly_sales": "templates/reports/monthly_sales.html",
        "revenue_by_category": "templates/reports/revenue_by_category.html",
        "stock_levels": "templates/reports/stock_levels.html",
        "stock_movement": "templates/reports/stock_movement.html",
        "customer_database": "templates/reports/customer_database.html",
        "top_customers": "templates/reports/top_customers.html"
    }
    
    return template_map.get(report_type)


def generate_pdf_from_report(report_type, report_data):
    """
    Generate PDF from report data
    
    Args:
        report_type: Type of report
        report_data: Data for the report
        
    Returns:
        dict: PDF file information with base64 encoded content
    """
    try:
        # Get template path
        template_path = get_report_template(report_type)
        if not template_path:
            frappe.throw(_("Template not found for report type: {0}").format(report_type))
        
        # Add common data for all reports
        report_data.update({
            "generated_at": now_datetime(),
            "company_name": "RG28 Motors",
            "company_address": "Cagayan de Oro City, Philippines",
            "company_phone": "+63 912 345 6789",
            "company_email": "info@rg28motors.com",
            "base_css": get_base_css()
        })
        
        # Render HTML template with data
        html_content = frappe.render_template(template_path, report_data)
        
        # Generate PDF
        pdf_bytes = HTML(string=html_content).write_pdf()
        
        # Encode to base64 for transfer
        pdf_base64 = base64.b64encode(pdf_bytes).decode('utf-8')
        
        # Generate filename
        timestamp = now_datetime().strftime("%Y%m%d_%H%M%S")
        filename = f"{report_type}_report_{timestamp}.pdf"
        
        return {
            "success": True,
            "filename": filename,
            "content": pdf_base64,
            "size": len(pdf_bytes),
            "mime_type": "application/pdf"
        }
        
    except Exception as e:
        frappe.log_error(f"PDF Generation Error: {str(e)}", "PDF Generator")
        frappe.throw(_("Failed to generate PDF: {0}").format(str(e)))


def get_base_css():
    """
    Get base CSS for PDF reports
    
    Returns:
        str: CSS styles
    """
    return """
        @page {
            size: A4;
            margin: 2cm;
        }
        
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 10pt;
            color: #333;
            line-height: 1.6;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
        }
        
        .company-name {
            font-size: 24pt;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
        }
        
        .company-details {
            font-size: 9pt;
            color: #666;
        }
        
        .report-title {
            font-size: 18pt;
            font-weight: bold;
            margin: 20px 0;
            color: #1e40af;
        }
        
        .report-meta {
            font-size: 9pt;
            color: #666;
            margin-bottom: 20px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        
        th {
            background-color: #2563eb;
            color: white;
            padding: 10px;
            text-align: left;
            font-weight: bold;
        }
        
        td {
            padding: 8px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        
        .summary-box {
            background-color: #eff6ff;
            border-left: 4px solid #2563eb;
            padding: 15px;
            margin: 20px 0;
        }
        
        .summary-item {
            display: inline-block;
            margin-right: 30px;
            margin-bottom: 10px;
        }
        
        .summary-label {
            font-size: 9pt;
            color: #666;
            display: block;
        }
        
        .summary-value {
            font-size: 14pt;
            font-weight: bold;
            color: #1e40af;
        }
        
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 8pt;
            color: #999;
        }
        
        .text-right {
            text-align: right;
        }
        
        .text-center {
            text-align: center;
        }
        
        .category-section {
            margin: 30px 0;
            page-break-inside: avoid;
        }
        
        .category-title {
            font-size: 12pt;
            font-weight: bold;
            color: #1e40af;
            margin: 15px 0 10px 0;
            border-bottom: 1px solid #2563eb;
            padding-bottom: 5px;
        }
        
        .low-stock {
            color: #dc2626;
            font-weight: bold;
        }
        
        .status-claimed {
            color: #16a34a;
        }
        
        .status-pending {
            color: #ea580c;
        }
    """
