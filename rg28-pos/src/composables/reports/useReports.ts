/**
 * Composable for generating and downloading reports
 * Provides functions to generate various reports and download them as PDF
 */
import { ref } from "vue";
import { createResource } from "frappe-ui";

export function useReports() {
  const isGenerating = ref(false);
  const error = ref<string | null>(null);

  /**
   * Download a base64-encoded PDF file
   */
  const downloadPDF = (filename: string, base64Content: string) => {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(base64Content);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading PDF:", err);
      error.value = "Failed to download PDF file";
    }
  };

  /**
   * Generate a PDF report
   */
  const generatePDFReport = async (
    reportType: string,
    params: Record<string, any> = {},
  ) => {
    isGenerating.value = true;
    error.value = null;

    try {
      const resource = createResource({
        url: "pos.reports.generate_pdf_report",
        params: {
          report_type: reportType,
          ...params,
        },
        auto: true,
      });

      await resource.fetch();

      if (resource.data?.success) {
        const { filename, content } = resource.data;
        downloadPDF(filename, content);
        return { success: true };
      } else {
        throw new Error("Failed to generate report");
      }
    } catch (err: any) {
      console.error("Error generating PDF report:", err);
      error.value = err.message || "Failed to generate report";
      return { success: false, error: error.value };
    } finally {
      isGenerating.value = false;
    }
  };

  /**
   * Generate Daily Sales Report
   */
  const generateDailySalesReport = async (date?: string) => {
    const today = new Date();
    const localDate =
      today.getFullYear() +
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");
    return generatePDFReport("daily_sales", { date: date || localDate });
  };

  /**
   * Generate Monthly Sales Report
   */
  const generateMonthlySalesReport = async (month?: number, year?: number) => {
    return generatePDFReport("monthly_sales", { month, year });
  };

  /**
   * Generate Revenue by Category Report
   */
  const generateRevenueByCategoryReport = async (
    startDate?: string,
    endDate?: string,
  ) => {
    return generatePDFReport("revenue_by_category", {
      start_date: startDate,
      end_date: endDate,
    });
  };

  /**
   * Generate Stock Levels Report
   */
  const generateStockLevelsReport = async () => {
    return generatePDFReport("stock_levels");
  };

  /**
   * Generate Stock Movement Report
   */
  const generateStockMovementReport = async (
    startDate?: string,
    endDate?: string,
  ) => {
    return generatePDFReport("stock_movement", {
      start_date: startDate,
      end_date: endDate,
    });
  };

  /**
   * Generate Customer Database Report
   */
  const generateCustomerDatabaseReport = async () => {
    return generatePDFReport("customer_database");
  };

  /**
   * Generate Top Customers Report
   */
  const generateTopCustomersReport = async (
    limit: number = 10,
    startDate?: string,
    endDate?: string,
  ) => {
    return generatePDFReport("top_customers", {
      limit,
      start_date: startDate,
      end_date: endDate,
    });
  };

  /**
   * Get report data without generating PDF (for preview or export in other formats)
   */
  const getReportData = async (
    reportType: string,
    params: Record<string, any> = {},
  ) => {
    try {
      const functionMap: Record<string, string> = {
        daily_sales: "pos.reports.generate_daily_sales_report",
        monthly_sales: "pos.reports.generate_monthly_sales_report",
        revenue_by_category: "pos.reports.generate_revenue_by_category_report",
        stock_levels: "pos.reports.generate_stock_levels_report",
        stock_movement: "pos.reports.generate_stock_movement_report",
        customer_database: "pos.reports.generate_customer_database_report",
        top_customers: "pos.reports.generate_top_customers_report",
      };

      const resource = createResource({
        url: functionMap[reportType],
        params,
        auto: true,
      });

      await resource.fetch();
      return resource.data;
    } catch (err: any) {
      console.error("Error getting report data:", err);
      error.value = err.message || "Failed to get report data";
      return null;
    }
  };

  /**
   * Export report data as JSON
   */
  const exportReportAsJSON = async (
    reportType: string,
    params: Record<string, any> = {},
  ) => {
    const data = await getReportData(reportType, params);
    if (!data) return;

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reportType}_report_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  /**
   * Export report data as CSV (for tabular data)
   */
  const exportReportAsCSV = async (
    reportType: string,
    params: Record<string, any> = {},
  ) => {
    const data = await getReportData(reportType, params);
    if (!data) return;

    // Convert data to CSV based on report type
    let csv = "";
    let filename = `${reportType}_report_${Date.now()}.csv`;

    // This is a simplified CSV export - you may want to customize per report type
    try {
      if (reportType === "daily_sales" && data.orders) {
        csv = "Order ID,Customer,Payment Method,Items,Total\n";
        data.orders.forEach((order: any) => {
          csv += `${order.order_id},${order.customer},${order.payment_method},${order.items_count},${order.total}\n`;
        });
      } else if (reportType === "stock_levels" && data.by_category) {
        csv = "Category,SKU,Product Name,Stock Level,Price,Value\n";
        Object.entries(data.by_category).forEach(
          ([category, products]: [string, any]) => {
            products.forEach((product: any) => {
              csv += `${category},${product.sku},${product.name},${product.stock_level},${product.price},${product.value}\n`;
            });
          },
        );
      } else if (reportType === "customer_database" && data.customers) {
        csv = "Name,Email,Contact,Orders,Total Spent,Loyalty Points\n";
        data.customers.forEach((customer: any) => {
          csv += `${customer.name},${customer.email},${customer.contact_number || ""},${customer.order_count},${customer.total_spent},${customer.loyalty_points || 0}\n`;
        });
      }

      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error exporting CSV:", err);
      error.value = "Failed to export as CSV";
    }
  };

  return {
    isGenerating,
    error,
    generateDailySalesReport,
    generateMonthlySalesReport,
    generateRevenueByCategoryReport,
    generateStockLevelsReport,
    generateStockMovementReport,
    generateCustomerDatabaseReport,
    generateTopCustomersReport,
    getReportData,
    exportReportAsJSON,
    exportReportAsCSV,
  };
}
