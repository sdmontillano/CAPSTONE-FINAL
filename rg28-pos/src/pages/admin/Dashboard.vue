<template>
	<div class="space-y-4 sm:space-y-6">
		<h2 class="text-2xl font-bold text-gray-900">Dashboard Overview</h2>

		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div class="bg-white p-6 rounded-lg shadow">
				<h3 class="text-lg font-medium text-gray-900 mb-2">Today's Sales</h3>
				<p class="text-3xl font-bold text-green-600">
					₱
					{{
						todayRevenue.toLocaleString("en-PH", {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						})
					}}
				</p>
				<p class="text-sm text-gray-500 mt-1">{{ salesCount }} transactions</p>
			</div>
			<div class="bg-white p-6 rounded-lg shadow">
				<h3 class="text-lg font-medium text-gray-900 mb-2">Current Stock Value</h3>
				<p class="text-3xl font-bold text-blue-600">
					₱
					{{
						inventoryValue.toLocaleString("en-PH", {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						})
					}}
				</p>
				<p class="text-sm text-gray-500 mt-1">{{ products.length }} products</p>
			</div>
			<div class="bg-white p-6 rounded-lg shadow">
				<h3 class="text-lg font-medium text-gray-900 mb-2">Active Loyalty Members</h3>
				<p class="text-3xl font-bold text-purple-600">
					{{ totalActiveMembers }}
				</p>
				<p class="text-sm text-gray-500 mt-1">of {{ customers.length }} total customers</p>
			</div>
		</div>

		<!-- Top Customers -->
		<div v-if="canManageCustomers" class="bg-white p-6 rounded-lg shadow">
			<h3 class="text-lg font-medium text-gray-900 mb-4">Top 5 Customers by Spending</h3>
			<div v-if="topCustomers.length > 0" class="space-y-3">
				<div
					v-for="(customer, index) in topCustomers"
					:key="customer.customer"
					class="flex items-center justify-between py-2 border-b last:border-b-0"
				>
					<div class="flex items-center space-x-3">
						<div
							class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center"
						>
							<span class="text-sm font-bold text-blue-600">{{ index + 1 }}</span>
						</div>
						<span class="text-sm font-medium">{{
							customer.customer_name || customer.customer
						}}</span>
					</div>
					<span class="text-sm font-bold text-green-600">
						₱{{
							customer.total_spent.toLocaleString("en-PH", {
								minimumFractionDigits: 2,
							})
						}}
					</span>
				</div>
			</div>
			<div v-else class="text-center py-8 text-gray-500">No customer data available</div>
		</div>

		<!-- Sales Performance Chart -->
		<div class="bg-white p-6 rounded-lg shadow">
			<h3 class="text-lg font-medium text-gray-900 mb-4">
				Sales Performance (Last 30 Days)
			</h3>
			<div class="w-full overflow-x-auto">
				<svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" class="w-full h-64">
					<!-- Grid lines -->
					<g v-for="label in yAxisLabels" :key="label.value" opacity="0.2">
						<line
							:x1="padding.left"
							:y1="label.y"
							:x2="chartWidth - padding.right"
							:y2="label.y"
							stroke="#e5e7eb"
							stroke-width="1"
						/>
					</g>

					<!-- Area fill -->
					<path :d="areaPathData" fill="url(#gradient)" opacity="0.3" />

					<!-- Line -->
					<path
						:d="pathData"
						fill="none"
						stroke="#10b981"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>

					<!-- Data points -->
					<g v-for="(point, index) in chartPoints" :key="index">
						<circle
							:cx="point.x"
							:cy="point.y"
							r="3"
							fill="#10b981"
							class="hover:r-5 cursor-pointer transition-all"
						>
							<title>
								{{ new Date(point.date).toLocaleDateString() }}: ₱{{
									point.amount.toLocaleString("en-PH", {
										minimumFractionDigits: 2,
									})
								}}
							</title>
						</circle>
					</g>

					<!-- Y-axis -->
					<line
						:x1="padding.left"
						:y1="padding.top"
						:x2="padding.left"
						:y2="chartHeight - padding.bottom"
						stroke="#6b7280"
						stroke-width="1"
					/>

					<g v-for="label in yAxisLabels" :key="label.value">
						<text
							:x="padding.left - 10"
							:y="label.y + 4"
							text-anchor="end"
							font-size="10"
							fill="#6b7280"
						>
							₱{{ (label.value / 1000).toFixed(0) }}k
						</text>
					</g>

					<!-- X-axis -->
					<line
						:x1="padding.left"
						:y1="chartHeight - padding.bottom"
						:x2="chartWidth - padding.right"
						:y2="chartHeight - padding.bottom"
						stroke="#6b7280"
						stroke-width="1"
					/>

					<!-- X-axis labels -->
					<g v-for="point in xAxisLabels" :key="point.date">
						<text
							:x="point.x"
							:y="chartHeight - padding.bottom + 15"
							text-anchor="middle"
							font-size="10"
							fill="#6b7280"
						>
							{{ new Date(point.date).getDate() }}/{{
								new Date(point.date).getMonth() + 1
							}}
						</text>
					</g>

					<!-- Gradient definition -->
					<defs>
						<linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
							<stop offset="0%" style="stop-color: #10b981; stop-opacity: 0.4" />
							<stop offset="100%" style="stop-color: #10b981; stop-opacity: 0" />
						</linearGradient>
					</defs>
				</svg>
			</div>
		</div>

		<!-- Low Stock Alerts -->
		<div
			v-if="canManageInventory && stockAlerts.length > 0"
			class="bg-white p-4 sm:p-6 rounded-lg shadow"
		>
			<h3 class="text-lg font-medium text-gray-900 mb-4">
				Low Stock Alerts
				<span class="text-sm text-red-600 ml-2">({{ stockAlerts.length }} items)</span>
			</h3>
			<div class="overflow-x-auto">
				<table class="min-w-full">
					<thead>
						<tr class="border-b">
							<th class="text-left py-2 text-sm sm:text-base">Product Name</th>
							<th class="text-left py-2 text-sm sm:text-base">Stock Left</th>
							<th class="text-left py-2 text-sm sm:text-base hidden md:table-cell">
								Category
							</th>
							<th class="text-left py-2 text-sm sm:text-base">Status</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="item in stockAlerts" :key="item.name" class="border-b">
							<td class="py-3 text-sm">{{ item.product_name }}</td>
							<td class="py-3 text-sm">
								<span
									:class="[
										'font-semibold',
										item.quantity < 10 ? 'text-red-600' : 'text-orange-600',
									]"
								>
									{{ item.current_stock }}
								</span>
							</td>
							<td class="py-3 text-sm hidden md:table-cell">
								{{ item.category || "N/A" }}
							</td>
							<td class="py-3">
								<span
									:class="[
										'px-2 py-1 rounded-full text-xs font-medium',
										item.quantity < 10
											? 'bg-red-100 text-red-800'
											: 'bg-orange-100 text-orange-800',
									]"
								>
									{{ item.quantity < 10 ? "Critical" : "Low" }}
								</span>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from "vue";
import { useAdminState } from "@/composables/admin/useAdminState";
import { useSales } from "@/composables/orders/useSales";
import { useRole } from "@/composables/auth/useRole";

const {
	products,
	customers,
	todayRevenue,
	salesCount,
	inventoryValue,
	totalActiveMembers,
	topCustomers,
	stockAlerts,
	initializeAdminData,
} = useAdminState();

const { canManageCustomers, canManageInventory } = useRole();

const { sales } = useSales();

// Calculate sales data for last 30 days
const salesChartData = computed(() => {
	const last30Days: { date: string; amount: number }[] = [];
	const today = new Date();

	// Create array of last 30 days
	for (let i = 29; i >= 0; i--) {
		const date = new Date(today);
		date.setDate(date.getDate() - i);
		const dateStr = date.toISOString().split("T")[0];
		last30Days.push({ date: dateStr, amount: 0 });
	}

	// Aggregate sales by date
	sales.value.forEach((sale) => {
		const saleDate = sale.date ? sale.date.split(" ")[0] : "";
		const dayData = last30Days.find((d) => d.date === saleDate);
		if (dayData) {
			dayData.amount += Number(sale.amount) || 0;
		}
	});

	return last30Days;
});

// Chart dimensions and scaling
const chartWidth = 800;
const chartHeight = 200;
const padding = { top: 20, right: 20, bottom: 30, left: 60 };

const maxValue = computed(() => {
	const max = Math.max(...salesChartData.value.map((d) => d.amount), 0);
	return max > 0 ? max * 1.1 : 1000; // Add 10% padding, minimum 1000
});

const chartPoints = computed(() => {
	const width = chartWidth - padding.left - padding.right;
	const height = chartHeight - padding.top - padding.bottom;

	return salesChartData.value.map((data, index) => {
		const x = padding.left + (index / (salesChartData.value.length - 1)) * width;
		const y = padding.top + height - (data.amount / maxValue.value) * height;
		return { x, y, amount: data.amount, date: data.date };
	});
});

const pathData = computed(() => {
	if (chartPoints.value.length === 0) return "";

	let path = `M ${chartPoints.value[0].x} ${chartPoints.value[0].y}`;
	for (let i = 1; i < chartPoints.value.length; i++) {
		path += ` L ${chartPoints.value[i].x} ${chartPoints.value[i].y}`;
	}
	return path;
});

const areaPathData = computed(() => {
	if (chartPoints.value.length === 0) return "";

	const height = chartHeight - padding.bottom;
	let path = `M ${chartPoints.value[0].x} ${height}`;
	path += ` L ${chartPoints.value[0].x} ${chartPoints.value[0].y}`;

	for (let i = 1; i < chartPoints.value.length; i++) {
		path += ` L ${chartPoints.value[i].x} ${chartPoints.value[i].y}`;
	}

	path += ` L ${chartPoints.value[chartPoints.value.length - 1].x} ${height}`;
	path += " Z";
	return path;
});

// Y-axis labels
const yAxisLabels = computed(() => {
	const steps = 5;
	const labels = [];
	for (let i = 0; i <= steps; i++) {
		const value = (maxValue.value / steps) * i;
		const y = padding.top + (chartHeight - padding.top - padding.bottom) * (1 - i / steps);
		labels.push({ value: Math.round(value), y });
	}
	return labels;
});

// X-axis labels (show every 5th day)
const xAxisLabels = computed(() => {
	return chartPoints.value.filter(
		(_, index) => index % 5 === 0 || index === chartPoints.value.length - 1,
	);
});

onMounted(async () => {
	await initializeAdminData();
});
</script>
