import { call } from "frappe-ui";

export const posAPI = {
  products: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Products",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "name1 asc",
      });
    },

    async get(name: string) {
      return await call("frappe.client.get", {
        doctype: "Products",
        name: name,
      });
    },

    async create(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Products",
          ...data,
        },
      });
    },

    async update(name: string, data: any) {
      return await call("frappe.client.set_value", {
        doctype: "Products",
        name: name,
        fieldname: data,
      });
    },

    async updateStock(name: string, newStock: number) {
      return await call("frappe.client.set_value", {
        doctype: "Products",
        name: name,
        fieldname: "stock_level",
        value: newStock,
      });
    },
  },

  customers: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Customer",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "name1 asc",
      });
    },

    async get(name: string) {
      return await call("frappe.client.get", {
        doctype: "Customer",
        name: name,
      });
    },

    async create(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Customer",
          ...data,
        },
      });
    },
  },

  orders: {
    async getInStoreOrders() {
      return await call("frappe.client.get_list", {
        doctype: "In Store Order",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "order_date desc",
      });
    },

    async getOnlinePreOrders() {
      return await call("frappe.client.get_list", {
        doctype: "Online Pre Order",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "order_date desc",
      });
    },

    async createInStoreOrder(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "In Store Order",
          order_date: new Date().toISOString().split("T")[0],
          status: "Pending",
          ...data,
        },
      });
    },

    async createOnlinePreOrder(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Online Pre Order",
          order_date: new Date().toISOString().split("T")[0],
          status: "Pending",
          ...data,
        },
      });
    },

    async updateStatus(doctype: string, name: string, status: string) {
      return await call("frappe.client.set_value", {
        doctype: doctype,
        name: name,
        fieldname: "status",
        value: status,
      });
    },
  },

  sales: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Successful Sale",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "sale_date desc",
      });
    },

    async create(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Successful Sale",
          sale_date: new Date().toISOString().split("T")[0],
          ...data,
        },
      });
    },

    async getByDateRange(startDate: string, endDate: string) {
      return await call("frappe.client.get_list", {
        doctype: "Successful Sale",
        fields: ["*"],
        filters: {
          sale_date: ["between", [startDate, endDate]],
        },
        limit_page_length: 0,
      });
    },
  },

  payments: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Payment",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "creation desc",
      });
    },

    async create(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Payment",
          ...data,
        },
      });
    },
  },

  suppliers: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Supplier",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "name1 asc",
      });
    },

    async get(name: string) {
      return await call("frappe.client.get", {
        doctype: "Supplier",
        name: name,
      });
    },
  },

  transactions: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Transaction History",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "transaction_date desc",
      });
    },

    async create(data: any) {
      return await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_date: new Date().toISOString().split("T")[0],
          ...data,
        },
      });
    },
  },

  deliveries: {
    async getAll() {
      return await call("frappe.client.get_list", {
        doctype: "Delivery",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "creation desc",
      });
    },

    async updateStatus(name: string, status: string) {
      return await call("frappe.client.set_value", {
        doctype: "Delivery",
        name: name,
        fieldname: "status",
        value: status,
      });
    },
  },
};
