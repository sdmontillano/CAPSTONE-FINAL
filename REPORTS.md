# Reports Feature

This document describes the reports functionality added to the POS system.

## Overview

The reports feature allows users to generate and download various reports as PDF files. Reports can also be exported as CSV or JSON for further analysis.

## Backend API

### Available Report Types

The following report APIs are available in `pos/reports.py`:

1. **Daily Sales Report** (`generate_daily_sales_report`)

   - Shows sales summary for a specific day
   - Includes order details, payment breakdown, and totals
   - Parameters: `date` (optional, defaults to today)

2. **Monthly Sales Report** (`generate_monthly_sales_report`)

   - Shows sales performance for an entire month
   - Includes daily breakdown and trends
   - Parameters: `month`, `year` (optional, defaults to current month)

3. **Revenue by Category** (`generate_revenue_by_category_report`)

   - Breaks down revenue by product category
   - Parameters: `start_date`, `end_date` (optional, defaults to last 30 days)

4. **Stock Levels Report** (`generate_stock_levels_report`)

   - Shows current inventory levels for all products
   - Highlights low stock items
   - No parameters required

5. **Stock Movement Report** (`generate_stock_movement_report`)

   - Shows products sold and their quantities over a period
   - Parameters: `start_date`, `end_date` (optional, defaults to last 30 days)

6. **Customer Database Report** (`generate_customer_database_report`)

   - Lists all customers with their purchase history
   - No parameters required

7. **Top Customers Report** (`generate_top_customers_report`)
   - Shows top customers by spending
   - Parameters: `limit` (default 10), `start_date`, `end_date`

### PDF Generation

The `generate_pdf_report` API endpoint generates PDF files for any report type:

```python
# Example call from frontend
frappe.call({
    method: "pos.reports.generate_pdf_report",
    args: {
        report_type: "daily_sales",
        date: "2024-11-25"
    }
})
```

The API returns:

- `filename`: Generated PDF filename
- `content`: Base64-encoded PDF content
- `size`: File size in bytes
- `mime_type`: "application/pdf"

## Frontend Integration

### Composable: useReports

The frontend provides a `useReports` composable in `src/composables/reports/useReports.ts` with the following functions:

```typescript
const {
  isGenerating,
  error,
  generateDailySalesReport,
  generateMonthlySalesReport,
  generateRevenueByCategoryReport,
  generateStockLevelsReport,
  generateStockMovementReport,
  generateCustomerDatabaseReport,
  generateTopCustomersReport,
  exportReportAsCSV,
  exportReportAsJSON,
} = useReports();
```

### Usage Example

```vue
<script setup>
import { useReports } from "@/composables/reports/useReports";

const { generateDailySalesReport, isGenerating } = useReports();

const handleGenerateReport = async () => {
  await generateDailySalesReport();
  // PDF will be automatically downloaded
};
</script>

<template>
  <button @click="handleGenerateReport" :disabled="isGenerating">
    Generate Daily Sales Report
  </button>
</template>
```

## PDF Templates

PDF templates are located in `pos/templates/reports/` and use Jinja2 templating:

- `daily_sales.html`
- `monthly_sales.html`
- `revenue_by_category.html`
- `stock_levels.html`
- `stock_movement.html`
- `customer_database.html`
- `top_customers.html`

### Template Structure

Each template includes:

- Company header with branding
- Report title and metadata
- Summary statistics in styled boxes
- Detailed data tables
- Footer with generation timestamp

### Styling

Templates use inline CSS defined in `pos/utils/pdf_generator.py` (`get_base_css()`) for consistent styling across all reports.

## Export Formats

In addition to PDF, reports can be exported as:

1. **CSV**: Tabular data suitable for Excel/spreadsheet applications
2. **JSON**: Raw data for programmatic processing

## Dependencies

- **weasyprint**: PDF generation from HTML (already installed)
- **frappe-ui**: Frontend UI components

## Admin Dashboard Integration

The reports are accessible from the Admin Dashboard under the "Reports" tab. Users with appropriate permissions can:

1. Click on any report type to generate and download a PDF
2. Use export buttons to download data in CSV or JSON format
3. See a loading indicator while reports are being generated

## Permissions

Report generation respects the existing role-based access control:

- Requires `canViewReports` permission
- Configured through the existing role system in `useRole` composable

## Future Enhancements

Potential improvements:

- Scheduled report generation and email delivery
- Custom date range pickers for all reports
- Chart/graph visualizations in PDFs
- Report templates customization interface
- Sales target progress tracking
- Dead stock analysis
- Loyalty program statistics
- Purchase pattern analysis
