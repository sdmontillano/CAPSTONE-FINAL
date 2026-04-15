<template>
	<div class="min-h-screen bg-gray-100 flex flex-col">
		<AppNavigation
			:isAdminMode="true"
			:availableTabs="availableTabs"
			:activeTab="activeTab"
			:displayName="displayName"
			:userEmail="userEmail"
			:roleBadge="roleBadge"
			@logout="logout"
		>
			<template #notification-bell>
				<!-- Low Stock Notifications Bell (hidden for cashier-only users) -->
				<div v-if="!isCashier || isAdmin || isManager" class="relative">
					<button
						@click="showLowStockNotifications = !showLowStockNotifications"
						class="bg-white p-2 rounded-full shadow hover:shadow-md transition-shadow relative border border-gray-200"
						:class="{ 'ring-2 ring-orange-400': unreadLowStockCount > 0 }"
					>
						<svg
							class="w-5 h-5"
							:class="unreadLowStockCount > 0 ? 'text-orange-500' : 'text-gray-600'"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
							/>
						</svg>
						<span
							v-if="unreadLowStockCount > 0"
							class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1"
						>
							{{ unreadLowStockCount > 9 ? "9+" : unreadLowStockCount }}
						</span>
					</button>

					<!-- Notifications Dropdown -->
					<div
						v-if="showLowStockNotifications"
						class="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 max-h-[500px] overflow-hidden flex flex-col z-50"
					>
						<!-- Header -->
						<div
							class="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50"
						>
							<h3 class="font-semibold text-gray-900">
								Low Stock Alerts
								<span v-if="unreadLowStockCount > 0" class="text-orange-500 ml-2">
									({{ unreadLowStockCount }})
								</span>
							</h3>
							<div class="flex gap-2">
								<button
									v-if="lowStockAlertsList.length > 0"
									@click="markAllAlertsAsRead"
									class="text-xs text-blue-600 hover:text-blue-800"
								>
									Mark all read
								</button>
								<button
									v-if="lowStockAlertsList.length > 0"
									@click="clearAllAlerts"
									class="text-xs text-red-600 hover:text-red-800"
								>
									Clear all
								</button>
							</div>
						</div>

						<!-- Notifications List -->
						<div class="overflow-y-auto flex-1">
							<div
								v-if="lowStockAlertsList.length === 0"
								class="p-8 text-center text-gray-500"
							>
								<svg
									class="w-16 h-16 mx-auto mb-3 text-gray-300"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
								<p>No low stock alerts</p>
							</div>

							<div
								v-for="alert in lowStockAlertsList"
								:key="alert.id"
								class="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
								:class="{ 'bg-orange-50': !alert.read }"
							>
								<div class="flex justify-between items-start gap-3">
									<div class="flex-1">
										<div class="flex items-center gap-2 mb-1">
											<span
												v-if="!alert.read"
												class="w-2 h-2 bg-orange-500 rounded-full"
											></span>
											<h4 class="font-semibold text-gray-900">
												{{ alert.product_name }}
											</h4>
										</div>
										<p class="text-sm text-gray-600 mb-2">
											SKU: {{ alert.sku }} • {{ alert.category }}
										</p>
										<div class="flex items-center gap-4 text-sm">
											<span class="text-red-600 font-semibold">
												Stock: {{ alert.stock_level }}
											</span>
											<span class="text-gray-500">
												Threshold: {{ alert.reorder_threshold }}
											</span>
										</div>
										<p class="text-xs text-gray-400 mt-2">
											{{ formatTimestamp(alert.timestamp) }}
										</p>
									</div>
									<div class="flex flex-col gap-1">
										<button
											v-if="!alert.read"
											@click="markAlertAsRead(alert.id)"
											class="text-xs text-blue-600 hover:text-blue-800"
											title="Mark as read"
										>
											✓
										</button>
										<button
											@click="clearAlert(alert.id)"
											class="text-xs text-red-600 hover:text-red-800"
											title="Remove"
										>
											✕
										</button>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</template>
		</AppNavigation>

		<div class="flex-1 py-4 sm:py-6">
			<div class="container mx-auto px-2 sm:px-4">
				<router-view v-if="activeTab === 'dashboard'" />
				<div v-else-if="activeTab === 'dashboard-old'" class="space-y-4 sm:space-y-6">
					<h2 class="text-2xl font-bold text-gray-900">Dashboard Overview</h2>

					<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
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
							<h3 class="text-lg font-medium text-gray-900 mb-2">
								Current Stock Value
							</h3>
							<p class="text-3xl font-bold text-blue-600">
								₱
								{{
									inventoryValue.toLocaleString("en-PH", {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})
								}}
							</p>
							<p class="text-sm text-gray-500 mt-1">
								{{ products.length }} products
							</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-lg font-medium text-gray-900 mb-2">
								Active Loyalty Members
							</h3>
							<p class="text-3xl font-bold text-purple-600">
								{{ totalActiveMembers }}
							</p>
							<p class="text-sm text-gray-500 mt-1">
								of {{ customers.length }} total customers
							</p>
						</div>
					</div>
					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">
							Sales Performance (Last 30 Days)
						</h3>
						<div class="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
							<span class="text-gray-500"
								>[Sample Performance Chart Placeholder]</span
							>
						</div>
					</div>

					<!-- Low Stock Alerts -->
					<div v-if="canManageInventory" class="bg-white p-4 sm:p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">
							Low Stock Alerts
							<span class="text-sm text-red-600 ml-2"
								>({{ stockAlerts.length }} items)</span
							>
						</h3>
						<div v-if="stockAlerts.length > 0" class="overflow-x-auto">
							<table class="min-w-full">
								<thead>
									<tr class="border-b">
										<th class="text-left py-2 text-sm sm:text-base">
											Product Name
										</th>
										<th class="text-left py-2 text-sm sm:text-base">
											Stock Left
										</th>
										<th
											class="text-left py-2 text-sm sm:text-base hidden md:table-cell"
										>
											Category
										</th>
										<th class="text-left py-2 text-sm sm:text-base">Status</th>
									</tr>
								</thead>
								<tbody>
									<tr
										v-for="item in stockAlerts"
										:key="item.name"
										class="border-b"
									>
										<td class="py-3 text-sm">{{ item.product_name }}</td>
										<td class="py-3 text-sm">
											<span
												:class="[
													'font-semibold',
													item.current_stock < 10
														? 'text-red-600'
														: 'text-orange-600',
												]"
											>
												{{ item.current_stock }} units
											</span>
										</td>
										<td class="py-3 text-sm hidden md:table-cell">
											{{ item.category || "N/A" }}
										</td>
										<td class="py-3">
											<span
												:class="[
													'px-2 py-1 rounded-full text-xs font-medium',
													item.current_stock < 10
														? 'bg-red-100 text-red-800'
														: 'bg-orange-100 text-orange-800',
												]"
											>
												{{ item.current_stock < 10 ? "Critical" : "Low" }}
											</span>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
						<div v-else class="text-center py-8 text-gray-500">
							All products have adequate stock levels ✓
						</div>
					</div>
				</div>
				<div
					v-else-if="activeTab === 'loyalty' && canManageLoyalty"
					class="space-y-4 sm:space-y-6"
				>
					<h2 class="text-2xl font-bold text-gray-900">Loyalty Program Management</h2>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">Total Members</h3>
							<p class="text-3xl font-bold text-purple-600">
								{{ totalActiveMembers }}
							</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">
								Total Points Issued
							</h3>
							<p class="text-3xl font-bold text-green-600">
								{{
									programs.reduce(
										(sum, p) => sum + (parseInt(p.total_points_earned) || 0),
										0,
									)
								}}
							</p>
						</div>
					</div>
					<!-- Loyalty Members Table -->
					<div class="bg-white p-6 rounded-lg shadow">
						<div
							class="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4"
						>
							<h3 class="text-lg font-medium text-gray-900">All Loyalty Members</h3>
							<input
								v-model="loyaltySearchQuery"
								type="text"
								placeholder="Search by customer, card ID, or RFID..."
								class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 w-full sm:w-80"
							/>
						</div>
						<div v-if="programs.length > 0" class="overflow-x-auto -mx-2 sm:mx-0">
							<table class="min-w-full">
								<thead>
									<tr class="border-b">
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Customer
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Card ID
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Points Balance
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											RFID Tag
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Member Since
										</th>
									</tr>
								</thead>
								<tbody>
									<tr
										v-for="program in displayedLoyaltyPrograms"
										:key="program.name"
										class="border-b hover:bg-gray-50"
									>
										<td class="py-3 px-4">
											{{
												program.customer_name ||
												program.customer_id ||
												"N/A"
											}}
										</td>
										<td class="py-3 px-4 text-sm text-gray-600">
											{{ program.name }}
										</td>
										<td class="py-3 px-4">
											<div class="flex flex-col gap-1">
												<span
													class="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800"
												>
													{{ program.points_balance || 0 }} pts
												</span>
												<span
													v-if="
														program.points_used &&
														program.points_used > 0
													"
													class="text-xs text-gray-500"
												>
													Used: {{ program.points_used }} pts
												</span>
											</div>
										</td>
										<td class="py-3 px-4 text-sm">
											<span
												v-if="program.rfid_tag"
												class="text-blue-600 font-mono"
											>
												{{ program.rfid_tag }}
											</span>
											<span v-else class="text-gray-400">No RFID</span>
										</td>
										<td class="py-3 px-4 text-sm text-gray-600">
											{{
												program.creation
													? new Date(
															program.creation,
														).toLocaleDateString()
													: "N/A"
											}}
										</td>
									</tr>
								</tbody>
							</table>
							<!-- Load More Button -->
							<div
								v-if="filteredLoyaltyPrograms.length > loyaltyDisplayLimit"
								class="mt-4 text-center"
							>
								<button
									@click="loyaltyDisplayLimit += 20"
									class="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
								>
									Load More ({{
										filteredLoyaltyPrograms.length - loyaltyDisplayLimit
									}}
									remaining)
								</button>
							</div>
						</div>
						<div v-else class="text-center py-8 text-gray-500">
							No loyalty members yet
						</div>
					</div>
				</div>

				<!-- Inventory Management Tab -->
				<div
					v-else-if="activeTab === 'inventory' && canManageInventory"
					class="space-y-4 sm:space-y-6"
				>
					<h2 class="text-2xl font-bold text-gray-900">Inventory Management</h2>

					<!-- Inventory Controls -->
					<div class="bg-white p-6 rounded-lg shadow">
						<div
							class="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-6"
						>
							<div class="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
								<input
									v-model="inventorySearch"
									type="text"
									placeholder="Search Product Bar"
									class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
								/>
								<select
									v-model="inventoryFilter"
									class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
								>
									<option value="">Filter By: Type</option>
									<option
										v-for="category in categories"
										:key="category"
										:value="category"
									>
										{{ category }}
									</option>
								</select>
								<select
									v-model="inventoryStockFilter"
									class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
								>
									<option value="">Filter By: Stock</option>
									<option value="in-stock">In Stock</option>
									<option value="low-stock">Low Stock (&lt;10)</option>
									<option value="out-of-stock">Out of Stock</option>
								</select>
								<select
									v-model="inventorySortBy"
									class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
								>
									<option value="">Sort By</option>
									<option value="name-asc">Name (A-Z)</option>
									<option value="name-desc">Name (Z-A)</option>
									<option value="price-asc">Price (Low-High)</option>
									<option value="price-desc">Price (High-Low)</option>
									<option value="stock-asc">Stock (Low-High)</option>
									<option value="stock-desc">Stock (High-Low)</option>
								</select>
							</div>
							<Button
								variant="solid"
								class="bg-blue-600 hover:bg-blue-700 text-white px-6 w-full lg:w-auto"
								@click="showAddProductModal = true"
							>
								<svg
									class="w-5 h-5 mr-2 inline-block"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 4v16m8-8H4"
									/>
								</svg>
								Add Product
							</Button>
						</div>

						<div class="overflow-x-auto">
							<table class="min-w-full">
								<thead>
									<tr class="border-b bg-gray-50">
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Image
										</th>
										<th
											class="text-left py-3 px-4 font-medium text-gray-700 cursor-pointer hover:bg-gray-100"
											@click="toggleSort('name')"
										>
											Name
											<span
												v-if="inventorySortBy.startsWith('name')"
												class="ml-1"
											>
												{{ inventorySortBy === "name-asc" ? "↑" : "↓" }}
											</span>
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											SKU
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Category
										</th>
										<th
											class="text-left py-3 px-4 font-medium text-gray-700 cursor-pointer hover:bg-gray-100"
											@click="toggleSort('stock')"
										>
											Stock
											<span
												v-if="inventorySortBy.startsWith('stock')"
												class="ml-1"
											>
												{{ inventorySortBy === "stock-asc" ? "↑" : "↓" }}
											</span>
										</th>
										<th
											class="text-left py-3 px-4 font-medium text-gray-700 cursor-pointer hover:bg-gray-100"
											@click="toggleSort('price')"
										>
											Price
											<span
												v-if="inventorySortBy.startsWith('price')"
												class="ml-1"
											>
												{{ inventorySortBy === "price-asc" ? "↑" : "↓" }}
											</span>
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Actions
										</th>
									</tr>
								</thead>
								<tbody>
									<tr
										v-for="product in paginatedProducts"
										:key="product.sku"
										class="border-b hover:bg-gray-50"
									>
										<td class="py-3 px-4">
											<div
												class="w-12 h-12 bg-gray-200 rounded flex items-center justify-center overflow-hidden"
											>
												<img
													:src="
														product.product_image || placeholderImage
													"
													:alt="product.name1"
													class="w-full h-full object-cover"
													@error="$event.target.src = placeholderImage"
												/>
											</div>
										</td>
										<td class="py-3 px-4">{{ product.name1 }}</td>
										<td class="py-3 px-4">{{ product.sku }}</td>
										<td class="py-3 px-4">{{ product.category }}</td>
										<td class="py-3 px-4">
											<span
												:class="[
													'font-semibold',
													product.stock_level < 10
														? 'text-red-600'
														: product.stock_level < 30
															? 'text-orange-600'
															: 'text-green-600',
												]"
											>
												{{ product.stock_level }}
											</span>
										</td>
										<td class="py-3 px-4">
											₱
											{{
												product.price.toLocaleString("en-PH", {
													minimumFractionDigits: 2,
												})
											}}
										</td>
										<td class="py-3 px-4">
											<div class="flex gap-2">
												<Button
													@click="editProduct(product)"
													variant="outline"
													size="sm"
													class="text-blue-600 hover:bg-blue-50"
												>
													Edit
												</Button>
												<Button
													@click="confirmDeleteProduct(product)"
													variant="outline"
													size="sm"
													class="text-red-600 hover:bg-red-50"
												>
													Del
												</Button>
											</div>
										</td>
									</tr>
								</tbody>
							</table>
						</div>

						<!-- Load More -->
						<div class="mt-6 flex flex-col items-center gap-3">
							<div class="text-sm text-gray-600">
								Showing {{ paginatedProducts.length }} of
								{{ filteredProducts.length }} products
							</div>
							<Button
								v-if="hasMoreProducts"
								@click="loadMoreProducts"
								variant="outline"
								class="px-6 py-2"
							>
								Load More
							</Button>
						</div>
					</div>
				</div>

				<!-- Sales Tab -->
				<div v-else-if="activeTab === 'sales'" class="space-y-6">
					<h2 class="text-2xl font-bold text-gray-900">Sales Overview</h2>

					<!-- <div class="bg-white p-6 rounded-lg shadow">
					<h3 class="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
						<input
							v-model="salesFilters.dateRange"
							type="text"
							placeholder="Date Range Picker Placeholder"
							class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
						<select
							v-model="salesFilters.channel"
							class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="">Sales Channel: Dropdown</option>
							<option value="in-store">In-Store</option>
							<option value="online">Online</option>
							<option value="pre-order">Pre-Order</option>
						</select>
						<select
							v-model="salesFilters.category"
							class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="">Product Category: Dropdown</option>
							<option
								v-for="category in categories"
								:key="category"
								:value="category"
							>
								{{ category }}
							</option>
						</select>
						<input
							v-model="salesFilters.transactionId"
							type="text"
							placeholder="Search by Transaction ID"
							class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
						<Button
							@click="applySalesFilters"
							variant="solid"
							class="bg-blue-600 hover:bg-blue-700 text-white"
						>
							Apply Filters
						</Button>
					</div>
				</div> -->

					<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">
								Total Sales (Period)
							</h3>
							<p class="text-3xl font-bold text-gray-900">
								₱
								{{
									todayRevenue.toLocaleString("en-PH", {
										minimumFractionDigits: 2,
									})
								}}
							</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">
								Average Transaction
							</h3>
							<p class="text-3xl font-bold text-gray-900">₱ 1,286.50</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">
								Number of Transactions
							</h3>
							<p class="text-3xl font-bold text-gray-900">{{ salesCount }}</p>
						</div>
					</div>

					<div class="bg-white p-6 rounded-lg shadow">
						<div class="flex items-center justify-between mb-4">
							<h3 class="text-lg font-medium text-gray-900">Sales Trend Chart</h3>
							<div class="flex gap-2">
								<button
									v-for="period in ['7d', '30d', '90d']"
									:key="period"
									@click="salesPeriod = period"
									:class="[
										'px-3 py-1 text-sm font-medium rounded-md transition-colors',
										salesPeriod === period
											? 'bg-blue-600 text-white'
											: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
									]"
								>
									{{
										period === "7d"
											? "7 Days"
											: period === "30d"
												? "30 Days"
												: "90 Days"
									}}
								</button>
							</div>
						</div>
						<div class="w-full overflow-x-auto">
							<svg
								:viewBox="`0 0 ${trendChartWidth} ${trendChartHeight}`"
								class="w-full h-80"
							>
								<!-- Grid lines -->
								<g
									v-for="label in trendYAxisLabels"
									:key="label.value"
									opacity="0.2"
								>
									<line
										:x1="trendPadding.left"
										:y1="label.y"
										:x2="trendChartWidth - trendPadding.right"
										:y2="label.y"
										stroke="#e5e7eb"
										stroke-width="1"
									/>
								</g>

								<!-- Area fill -->
								<path
									:d="trendAreaPath"
									fill="url(#trendGradient)"
									opacity="0.3"
								/>

								<!-- Line -->
								<path
									:d="trendLinePath"
									fill="none"
									stroke="#3b82f6"
									stroke-width="3"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>

								<!-- Data points -->
								<g v-for="(point, index) in trendChartPoints" :key="index">
									<circle
										:cx="point.x"
										:cy="point.y"
										r="4"
										fill="#3b82f6"
										stroke="white"
										stroke-width="2"
										class="cursor-pointer hover:r-6 transition-all"
									>
										<title>
											{{ formatChartDate(point.date) }}: ₱{{
												point.amount.toLocaleString("en-PH", {
													minimumFractionDigits: 2,
												})
											}}
										</title>
									</circle>
								</g>

								<!-- Y-axis -->
								<line
									:x1="trendPadding.left"
									:y1="trendPadding.top"
									:x2="trendPadding.left"
									:y2="trendChartHeight - trendPadding.bottom"
									stroke="#6b7280"
									stroke-width="2"
								/>

								<!-- Y-axis labels -->
								<g v-for="label in trendYAxisLabels" :key="label.value">
									<text
										:x="trendPadding.left - 10"
										:y="label.y + 4"
										text-anchor="end"
										font-size="12"
										fill="#6b7280"
										font-weight="500"
									>
										₱{{ formatAmount(label.value) }}
									</text>
								</g>

								<!-- X-axis -->
								<line
									:x1="trendPadding.left"
									:y1="trendChartHeight - trendPadding.bottom"
									:x2="trendChartWidth - trendPadding.right"
									:y2="trendChartHeight - trendPadding.bottom"
									stroke="#6b7280"
									stroke-width="2"
								/>

								<!-- X-axis labels -->
								<g v-for="point in trendXAxisLabels" :key="point.date">
									<text
										:x="point.x"
										:y="trendChartHeight - trendPadding.bottom + 20"
										text-anchor="middle"
										font-size="11"
										fill="#6b7280"
										font-weight="500"
									>
										{{ formatChartDate(point.date) }}
									</text>
								</g>

								<!-- Gradient definition -->
								<defs>
									<linearGradient
										id="trendGradient"
										x1="0%"
										y1="0%"
										x2="0%"
										y2="100%"
									>
										<stop
											offset="0%"
											style="stop-color: #3b82f6; stop-opacity: 0.5"
										/>
										<stop
											offset="100%"
											style="stop-color: #3b82f6; stop-opacity: 0"
										/>
									</linearGradient>
								</defs>
							</svg>
						</div>
						<!-- Summary stats -->
						<div class="mt-4 grid grid-cols-3 gap-4 pt-4 border-t">
							<div class="text-center">
								<p class="text-sm text-gray-600">Total Sales</p>
								<p class="text-lg font-bold text-gray-900">
									₱{{
										trendTotalSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
							<div class="text-center">
								<p class="text-sm text-gray-600">Average Daily</p>
								<p class="text-lg font-bold text-gray-900">
									₱{{
										trendAverageSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
							<div class="text-center">
								<p class="text-sm text-gray-600">Peak Day</p>
								<p class="text-lg font-bold text-gray-900">
									₱{{
										trendPeakSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
						</div>
					</div>
					<!-- Recent Transactions Table -->
					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">
							Recent Transactions (Table)
						</h3>
						<div class="overflow-x-auto">
							<table class="min-w-full">
								<thead>
									<tr class="border-b bg-gray-50">
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Trans ID
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Date/Time
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Customer Name
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Total Amount
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Payment Method
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Points Used
										</th>
									</tr>
								</thead>
								<tbody>
									<tr v-if="recentSales.length === 0" class="border-b">
										<td
											colspan="6"
											class="py-8 px-4 text-center text-gray-500"
										>
											No transactions found
										</td>
									</tr>
									<tr
										v-for="sale in recentSales"
										:key="sale.name"
										class="border-b hover:bg-gray-50"
									>
										<td class="py-3 px-4 text-sm font-mono">
											{{ sale.name }}
										</td>
										<td class="py-3 px-4 text-sm">
											{{ formatDateTime(sale.creation) }}
										</td>
										<td class="py-3 px-4 text-sm">
											{{ sale.customer_name || "Guest" }}
										</td>
										<td class="py-3 px-4 text-sm font-semibold text-green-600">
											₱{{
												sale.amount.toLocaleString("en-PH", {
													minimumFractionDigits: 2,
												})
											}}
										</td>
										<td class="py-3 px-4 text-sm">
											<span
												class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
												:class="{
													'bg-green-100 text-green-800':
														sale.method === 'Cash',
													'bg-blue-100 text-blue-800':
														sale.method === 'Card',
													'bg-purple-100 text-purple-800':
														sale.method === 'Gcash',
												}"
											>
												{{ sale.method }}
											</span>
										</td>
										<td class="py-3 px-4 text-sm">
											<span
												v-if="sale.points_used && sale.points_used !== '0'"
												class="text-orange-600 font-medium"
											>
												{{ sale.points_used }} pts
											</span>
											<span v-else class="text-gray-400">-</span>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>

				<!-- Cashier/POS Tab -->
				<div v-else-if="activeTab === 'cashier'" class="h-[calc(100vh-12rem)]">
					<!-- Cashier Header with Show Transactions and Online Pre Orders Buttons -->
					<div class="flex justify-between items-center mb-4">
						<h2 class="text-2xl font-bold text-gray-900">Point of Sale</h2>
						<div class="flex gap-2">
							<Button
								@click="openOnlinePreOrdersModal"
								theme="green"
								variant="solid"
							>
								<svg
									class="w-5 h-5 inline mr-2"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
									/>
								</svg>
								Online Pre Orders
							</Button>
							<Button @click="openTransactionsModal" theme="blue" variant="solid">
								<svg
									class="w-5 h-5 inline mr-2"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
									/>
								</svg>
								Show Transactions
							</Button>
						</div>
					</div>
					<!-- POS Layout: Products (Left) + Cart (Right) -->
					<div class="flex gap-4 h-full">
						<!-- Left Side: Products -->
						<div
							class="flex-1 bg-white rounded-lg shadow overflow-hidden flex flex-col"
						>
							<!-- Product Search & Filters -->
							<div class="p-4 border-b bg-gray-50">
								<div class="flex gap-3 mb-3">
									<div class="flex-1 relative">
										<input
											v-model="posProductSearch"
											type="text"
											placeholder="Search products by name, SKU, or category..."
											class="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
											@focus="showSearchDropdown = true"
											@blur="hideSearchDropdown"
										/>
										<!-- Clear button -->
										<button
											v-if="posProductSearch"
											@click="posProductSearch = ''"
											class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
										>
											<svg
												class="w-5 h-5"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="2"
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										</button>
										<!-- Search Results Dropdown -->
										<div
											v-if="
												showSearchDropdown &&
												posProductSearch &&
												posFilteredProducts.length > 0
											"
											class="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-80 overflow-y-auto"
										>
											<div
												v-for="product in posFilteredProducts.slice(0, 8)"
												:key="product.sku"
												@mousedown="addToCart(product)"
												class="flex items-center gap-3 p-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
											>
												<div
													class="w-12 h-12 bg-gray-100 rounded flex-shrink-0 overflow-hidden"
												>
													<img
														:src="
															product.product_image ||
															placeholderImage
														"
														:alt="product.name1"
														class="w-full h-full object-cover"
														@error="
															$event.target.src = placeholderImage
														"
													/>
												</div>
												<div class="flex-1 min-w-0">
													<p
														class="font-medium text-sm text-gray-900 truncate"
													>
														{{ product.name1 }}
													</p>
													<p class="text-xs text-gray-500">
														{{ product.sku }} • {{ product.category }}
													</p>
												</div>
												<div class="text-right flex-shrink-0">
													<p class="font-bold text-blue-600">
														₱{{ product.price.toFixed(2) }}
													</p>
													<p class="text-xs text-gray-500">
														{{ product.stock_level }} in stock
													</p>
												</div>
											</div>
											<div
												v-if="posFilteredProducts.length > 8"
												class="p-2 text-center text-xs text-gray-500 bg-gray-50"
											>
												+{{ posFilteredProducts.length - 8 }} more results
											</div>
										</div>
										<!-- No results message -->
										<div
											v-if="
												showSearchDropdown &&
												posProductSearch &&
												posFilteredProducts.length === 0
											"
											class="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4 text-center text-gray-500"
										>
											No products found matching "{{ posProductSearch }}"
										</div>
									</div>
									<select
										v-model="posCategoryFilter"
										class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									>
										<option value="">All Categories</option>
										<option
											v-for="category in categories"
											:key="category"
											:value="category"
										>
											{{ category }}
										</option>
									</select>
								</div>
								<!-- Results count -->
								<div
									v-if="posProductSearch || posCategoryFilter"
									class="text-sm text-gray-600"
								>
									<span class="font-medium">{{
										posFilteredProducts.length
									}}</span>
									product{{ posFilteredProducts.length !== 1 ? "s" : "" }} found
								</div>
							</div>

							<!-- Products Grid -->
							<div class="flex-1 overflow-y-auto p-4">
								<div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
									<div
										v-for="product in posFilteredProducts"
										:key="product.sku"
										@click="addToCart(product)"
										class="bg-white border-2 border-gray-200 rounded-lg p-3 cursor-pointer hover:border-blue-500 hover:shadow-md transition"
									>
										<div
											class="aspect-square bg-gray-100 rounded-lg mb-2 overflow-hidden"
										>
											<img
												:src="product.product_image || placeholderImage"
												:alt="product.name1"
												class="w-full h-full object-cover"
												@error="$event.target.src = placeholderImage"
											/>
										</div>
										<h4
											class="font-semibold text-sm text-gray-900 line-clamp-2 mb-1"
										>
											{{ product.name1 }}
										</h4>
										<p class="text-xs text-gray-500 mb-1">{{ product.sku }}</p>
										<div class="flex justify-between items-center">
											<span class="text-lg font-bold text-blue-600">
												₱{{ product.price.toFixed(2) }}
											</span>
											<span
												:class="[
													'text-xs font-medium px-2 py-1 rounded',
													product.stock_level > 10
														? 'bg-green-100 text-green-800'
														: product.stock_level > 0
															? 'bg-orange-100 text-orange-800'
															: 'bg-red-100 text-red-800',
												]"
											>
												{{ product.stock_level }} left
											</span>
										</div>
									</div>
								</div>
								<div
									v-if="posFilteredProducts.length === 0"
									class="text-center py-12 text-gray-500"
								>
									<svg
										class="w-16 h-16 mx-auto mb-3 text-gray-300"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
										/>
									</svg>
									<p>No products found</p>
								</div>
							</div>
						</div>

						<!-- Right Side: Cart & Checkout -->
						<div class="w-96 bg-white rounded-lg shadow flex flex-col overflow-hidden">
							<!-- Customer Selection Section -->
							<div
								class="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50"
							>
								<div class="flex items-center justify-between mb-2">
									<h3 class="text-sm font-medium text-gray-700">
										Customer (Optional)
									</h3>
									<button
										v-if="selectedPOSCustomer"
										type="button"
										@click.prevent="clearPOSCustomer"
										class="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
									>
										Clear
									</button>
								</div>
								<div v-if="selectedPOSCustomer" class="px-3 py-2 rounded text-xs">
									<div class="font-medium">
										{{ selectedPOSCustomer.name1 || selectedPOSCustomer.name }}
									</div>
									<div class="text-indigo-100">
										{{ selectedPOSCustomer.email || "No email" }}
									</div>
								</div>
								<div v-else class="relative">
									<input
										v-model="posCustomerSearch"
										type="text"
										placeholder="Search or add customer..."
										class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
										@focus="showPOSCustomerDropdown = true"
										@input="showPOSCustomerDropdown = true"
									/>
									<!-- Customer Dropdown -->
									<div
										v-if="showPOSCustomerDropdown && posCustomerSearch"
										class="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg overflow-hidden"
									>
										<!-- Search Results -->
										<div
											v-if="posFitleredCustomers.length > 0"
											class="max-h-48 overflow-y-auto"
										>
											<button
												v-for="customer in posFitleredCustomers.slice(
													0,
													5,
												)"
												:key="customer.name"
												@click="selectPOSCustomer(customer)"
												class="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 border-b last:border-b-0"
											>
												<div class="font-medium text-gray-900">
													{{ customer.name1 }}
												</div>
												<div class="text-xs text-gray-500">
													{{ customer.email || "N/A" }}
												</div>
											</button>
										</div>
									</div>
								</div>
							</div>

							<div
								class="p-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50"
							>
								<h3 class="text-sm font-medium text-gray-700 mb-2">
									Online Pre-Order (Optional)
								</h3>
								<input
									v-model="preOrderId"
									type="text"
									placeholder="Scan or enter pre-order ID"
									class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
									@keydown.enter="loadPreOrder"
									@blur="loadPreOrder"
								/>
								<div
									v-if="selectedPreOrder"
									class="mt-2 bg-green-600 text-white px-3 py-2 rounded text-xs"
								>
									<div class="flex items-start justify-between">
										<div class="flex-1">
											<div class="font-medium mb-1">
												Order: {{ selectedPreOrder.name }}
											</div>
											<div class="text-xs opacity-90">
												{{ selectedPreOrder.ordered_item }}
											</div>
										</div>
										<button
											@click="clearPreOrder"
											class="ml-2 text-green-200 hover:text-white flex-shrink-0"
										>
											✕
										</button>
									</div>
								</div>
							</div>

							<!-- Loyalty Card Section -->
							<div
								class="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50"
							>
								<h3 class="text-sm font-medium text-gray-700 mb-2">
									Loyalty Card (Optional)
								</h3>
								<input
									v-model="loyaltyCardId"
									type="text"
									placeholder="Enter loyalty card ID"
									class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
									@blur="verifyLoyaltyCard"
								/>
								<div
									v-if="selectedCustomerLoyalty"
									class="mt-2 bg-purple-600 text-white px-3 py-2 rounded text-xs"
								>
									<div class="flex items-start justify-between">
										<div class="flex-1">
											<div class="font-medium mb-1">
												{{ selectedCustomerLoyalty.customer_name }}
											</div>
											<div class="flex items-center">
												<span class="font-medium">Loyalty Points:</span>
												<span class="font-bold ml-1">
													{{ selectedCustomerLoyalty.total_points || 0 }}
												</span>
												<span class="ml-1 opacity-75">
													(₱{{
														getPointsValue(
															selectedCustomerLoyalty.total_points ||
																0,
														).toFixed(2)
													}})
												</span>
											</div>
										</div>
										<button
											@click="clearLoyaltyCard"
											class="ml-2 text-purple-200 hover:text-white flex-shrink-0"
										>
											✕
										</button>
									</div>
								</div>
							</div>
							<!-- Cart Items -->
							<div class="flex-1 overflow-y-auto p-4 space-y-2">
								<div
									v-if="posCart.length === 0"
									class="text-center py-12 text-gray-400"
								>
									<svg
										class="w-16 h-16 mx-auto mb-3 text-gray-300"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
										/>
									</svg>
									<p class="text-sm">Cart is empty</p>
									<p class="text-xs mt-1">Click products to add</p>
								</div>
								<div
									v-for="item in posCart"
									:key="item.sku"
									class="bg-gray-50 rounded-lg p-3 border border-gray-200"
								>
									<div class="flex justify-between items-start mb-2">
										<div class="flex-1">
											<h4 class="font-semibold text-sm text-gray-900">
												{{ item.name1 }}
											</h4>
											<p class="text-xs text-gray-500">
												₱{{ item.price.toFixed(2) }} each
											</p>
										</div>
										<button
											@click="removeFromCart(item.sku)"
											class="text-red-600 hover:text-red-800"
										>
											<svg
												class="w-5 h-5"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="2"
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										</button>
									</div>
									<div class="flex items-center justify-between">
										<div class="flex items-center gap-2">
											<button
												@click="decreaseQuantity(item.sku)"
												class="w-8 h-8 bg-white border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100"
											>
												-
											</button>
											<span class="w-12 text-center font-semibold">
												{{ item.quantity }}
											</span>
											<button
												@click="increaseQuantity(item.sku)"
												:disabled="item.quantity >= item.stock_level"
												class="w-8 h-8 bg-white border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
											>
												+
											</button>
										</div>
										<span class="font-bold text-blue-600">
											₱{{ (item.price * item.quantity).toFixed(2) }}
										</span>
									</div>
								</div>
							</div>

							<!-- Totals & Checkout -->
							<div class="border-t border-gray-200 p-4 space-y-3 bg-gray-50">
								<div class="space-y-2 text-sm">
									<div class="flex justify-between text-gray-700">
										<span>Vatable Amount:</span>
										<span>₱{{ posSubtotal.toFixed(2) }}</span>
									</div>
									<div class="flex justify-between text-gray-700">
										<span>VAT ({{ posSettings.tax_rate || 12 }}%):</span>
										<span>₱{{ posTax.toFixed(2) }}</span>
									</div>
									<div class="flex justify-between text-gray-700">
										<span>Sales Amount (Net):</span>
										<span>₱{{ (posSubtotal - posTax).toFixed(2) }}</span>
									</div>
									<div
										class="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t"
									>
										<span>Total to Pay:</span>
										<span>₱{{ posTotal.toFixed(2) }}</span>
									</div>
								</div>
								<div class="flex gap-2">
									<Button
										@click="clearPOSCart"
										variant="outline"
										class="flex-1"
										:disabled="posCart.length === 0"
									>
										Clear
									</Button>
									<Button
										@click="proceedToPayment"
										variant="solid"
										class="flex-1 bg-green-600 hover:bg-green-700 text-white"
										:disabled="posCart.length === 0"
									>
										Pay ₱{{ posTotal.toFixed(2) }}
									</Button>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Customers Tab -->
				<div v-else-if="activeTab === 'customers' && canManageCustomers" class="space-y-6">
					<h2 class="text-2xl font-bold text-gray-900">Customer Management</h2>

					<!-- Customer Stats -->
					<div class="grid grid-cols-1 md:grid-cols-4 gap-6">
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">Total Customers</h3>
							<p class="text-3xl font-bold text-blue-600">{{ customers.length }}</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">Loyalty Members</h3>
							<p class="text-3xl font-bold text-purple-600">
								{{ activeLoyaltyMembers }}
							</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">New This Month</h3>
							<p class="text-3xl font-bold text-green-600">24</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-sm font-medium text-gray-600 mb-2">Active Rate</h3>
							<p class="text-3xl font-bold text-orange-600">87%</p>
						</div>
					</div>

					<!-- Add/Edit Customer Form (shown when showAddCustomerForm is true) -->
					<div v-if="showAddCustomerForm" class="bg-white p-6 rounded-lg shadow">
						<div class="flex justify-between items-center mb-6">
							<h3 class="text-2xl font-bold text-gray-900">
								{{ editingCustomer ? "Edit Customer" : "Add New Customer" }}
							</h3>
							<Button
								@click="cancelCustomerForm"
								variant="outline"
								class="text-gray-600 hover:text-gray-900"
							>
								← Back to List
							</Button>
						</div>
						<div class="space-y-4 max-w-2xl">
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Customer Name *
								</label>
								<input
									:key="`name1-${editingCustomer?.name || ''}`"
									:value="customerForm.name1"
									@input="
										(e) => {
											customerForm.name1 = (
												e.target as HTMLInputElement
											).value;
											console.log('Updated name1 to:', customerForm.name1);
										}
									"
									type="text"
									placeholder="Enter customer name"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Email *
								</label>
								<input
									:value="customerForm.email"
									@input="
										(e) => {
											customerForm.email = (
												e.target as HTMLInputElement
											).value;
											console.log('Updated email to:', customerForm.email);
										}
									"
									type="email"
									:disabled="editingCustomer ? true : false"
									placeholder="customer@example.com"
									:class="[
										'w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
										editingCustomer
											? 'bg-gray-100 border-gray-300 cursor-not-allowed text-gray-600'
											: 'border-gray-300',
									]"
								/>
								<p v-if="editingCustomer" class="text-sm text-gray-500 mt-1">
									Email cannot be changed after account creation
								</p>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Customer Type
								</label>
								<select
									v-model="customerForm.customer_type"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								>
									<option value="Individual">Individual</option>
									<option value="Corporate">Corporate</option>
								</select>
							</div>

							<div class="flex items-center">
								<input
									v-model="customerForm.enroll_loyalty"
									type="checkbox"
									id="enroll_loyalty"
									:checked="customerForm.enroll_loyalty"
									class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
								/>
								<label for="enroll_loyalty" class="ml-2 text-sm text-gray-700">
									Enroll in Loyalty Program
								</label>
							</div>
							<!-- Loyalty Card RFID Field (shown when enrollment is checked) -->
							<div
								v-if="customerForm.enroll_loyalty"
								class="p-4 border-2 border-purple-200 rounded-lg bg-purple-50"
							>
								<label class="block text-sm font-medium text-purple-900 mb-2">
									Loyalty Card / RFID Tag
								</label>
								<input
									v-model="customerForm.rfid_tag"
									type="text"
									placeholder="Scan or enter RFID card ID"
									class="w-full px-4 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
									@blur="verifyNewLoyaltyCard"
								/>
								<p class="text-xs text-purple-600 mt-1">
									Scan the customer's loyalty card or enter the RFID tag manually
								</p>
								<!-- Verified Card Display -->
								<div
									v-if="customerForm.rfid_verified"
									class="mt-2 bg-green-100 border border-green-300 text-green-800 px-3 py-2 rounded text-sm flex items-center gap-2"
								>
									<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
										<path
											fill-rule="evenodd"
											d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
											clip-rule="evenodd"
										/>
									</svg>
									<span>Card verified and ready to link</span>
								</div>
								<!-- Error Display -->
								<div
									v-if="customerForm.rfid_error"
									class="mt-2 bg-red-100 border border-red-300 text-red-800 px-3 py-2 rounded text-sm"
								>
									{{ customerForm.rfid_error }}
								</div>
							</div>

							<div class="mt-6 flex justify-between gap-3">
								<div v-if="editingCustomer" class="flex gap-3">
									<Button
										v-if="
											editingCustomer.enabled === 0 ||
											editingCustomer.enabled === false
										"
										@click="showEnableConfirmation"
										variant="outline"
										class="text-green-600 border-green-600 hover:bg-green-50"
									>
										🔓 Enable Account
									</Button>
									<Button
										v-else
										@click="showDisableConfirmation"
										variant="outline"
										class="text-red-600 border-red-600 hover:bg-red-50"
									>
										🔒 Disable Account
									</Button>
								</div>
								<div class="flex gap-3">
									<Button @click="cancelCustomerForm" variant="outline">
										Cancel
									</Button>
									<Button
										@click="
											editingCustomer
												? showUpdateConfirmation()
												: showAddConfirmation()
										"
										variant="solid"
										class="bg-blue-600 hover:bg-blue-700 text-white"
									>
										{{ editingCustomer ? "Update Customer" : "Add Customer" }}
									</Button>
								</div>
							</div>
						</div>
					</div>
					<!-- Customer List -->
					<div v-else class="bg-white p-6 rounded-lg shadow">
						<div class="flex justify-between items-center mb-4">
							<h3 class="text-lg font-medium text-gray-900">All Customers</h3>
							<Button
								@click="showAddCustomerForm = true"
								variant="solid"
								class="bg-blue-600 hover:bg-blue-700 text-white"
							>
								Add Customer
							</Button>
						</div>

						<!-- Search and Filter -->
						<div class="mb-4 flex flex-col md:flex-row gap-4">
							<div class="flex-1">
								<input
									v-model="customerSearchQuery"
									type="text"
									placeholder="Search by name, email, or phone..."
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div class="w-full md:w-48">
								<select
									v-model="customerLoyaltyFilter"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								>
									<option value="all">All Customers</option>
									<option value="member">Loyalty Members</option>
									<option value="non-member">Non-Members</option>
								</select>
							</div>
						</div>

						<div class="overflow-x-auto">
							<table class="min-w-full">
								<thead>
									<tr class="border-b bg-gray-50">
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Name
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Email
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Type
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Status
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Loyalty Status
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Points
										</th>
										<th class="text-left py-3 px-4 font-medium text-gray-700">
											Actions
										</th>
									</tr>
								</thead>
								<tbody>
									<tr
										v-for="customer in displayedCustomers"
										:key="customer.name"
										class="border-b hover:bg-gray-50"
									>
										<td class="py-3 px-4 text-sm">
											{{ customer.name1 || customer.name }}
										</td>
										<td class="py-3 px-4 text-sm">
											{{ customer.email || "N/A" }}
										</td>
										<td class="py-3 px-4">
											<span
												:class="[
													'px-2 py-1 rounded-full text-xs font-medium',
													customer.customer_type === 'Corporate'
														? 'bg-blue-100 text-blue-800'
														: 'bg-gray-100 text-gray-800',
												]"
											>
												{{ customer.customer_type || "Individual" }}
											</span>
										</td>
										<td class="py-3 px-4">
											<span
												v-if="
													customer.enabled === 0 ||
													customer.enabled === false
												"
												class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800"
											>
												🔒 Disabled
											</span>
											<span
												v-else
												class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
											>
												✓ Active
											</span>
										</td>
										<td class="py-3 px-4 text-sm">
											<span
												v-if="customer.loyalty_card"
												class="text-green-600 font-medium"
											>
												✓ Member
											</span>
											<span v-else class="text-gray-400">-</span>
										</td>
										<td class="py-3 px-4">
											<div v-if="customer.loyalty_card">
												<span
													class="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800"
												>
													{{ customer.points_balance || 0 }} pts
												</span>
											</div>
											<span v-else class="text-gray-400 text-sm">-</span>
										</td>
										<td class="py-3 px-4">
											<Button
												@click.stop="editCustomer(customer)"
												variant="outline"
												class="text-sm py-1 px-3"
											>
												Edit
											</Button>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
						<!-- Load More Button -->
						<div
							v-if="filteredCustomers.length > customerDisplayLimit"
							class="mt-4 text-center"
						>
							<button
								@click="customerDisplayLimit += 20"
								class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
							>
								Load More ({{ filteredCustomers.length - customerDisplayLimit }}
								remaining)
							</button>
						</div>
					</div>
				</div>

				<!-- Reports Tab -->
				<div v-else-if="activeTab === 'reports' && canViewReports" class="space-y-6">
					<h2 class="text-2xl font-bold text-gray-900">Reports & Analytics</h2>

					<!-- Quick Stats Summary -->
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
						<div class="bg-white p-6 rounded-lg shadow text-center">
							<p class="text-3xl font-bold text-blue-600">
								{{ products.length }}
							</p>
							<p class="text-sm text-gray-600 mt-1">Total Products</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow text-center">
							<p class="text-3xl font-bold text-green-600">
								₱{{
									todayRevenue.toLocaleString("en-PH", {
										minimumFractionDigits: 2,
									})
								}}
							</p>
							<p class="text-sm text-gray-600 mt-1">Today's Revenue</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow text-center">
							<p class="text-3xl font-bold text-purple-600">
								{{ customers.length }}
							</p>
							<p class="text-sm text-gray-600 mt-1">Total Customers</p>
						</div>
						<div class="bg-white p-6 rounded-lg shadow text-center">
							<p class="text-3xl font-bold text-orange-600">
								{{ lowStockProducts.length }}
							</p>
							<p class="text-sm text-gray-600 mt-1">Low Stock Items</p>
						</div>
					</div>

					<!-- Sales Trend Chart -->
					<div class="bg-white p-6 rounded-lg shadow">
						<div class="flex justify-between items-center mb-4">
							<h3 class="text-lg font-medium text-gray-900">Sales Trend</h3>
							<div class="flex gap-2">
								<button
									@click="reportsPeriod = '7d'"
									:class="[
										'px-3 py-1 rounded text-sm',
										reportsPeriod === '7d'
											? 'bg-blue-600 text-white'
											: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
									]"
								>
									7 Days
								</button>
								<button
									@click="reportsPeriod = '30d'"
									:class="[
										'px-3 py-1 rounded text-sm',
										reportsPeriod === '30d'
											? 'bg-blue-600 text-white'
											: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
									]"
								>
									30 Days
								</button>
							</div>
						</div>

						<!-- Chart -->
						<div class="h-64">
							<svg
								:viewBox="`0 0 ${reportsChartWidth} ${reportsChartHeight}`"
								class="w-full h-full"
							>
								<!-- Grid lines -->
								<g v-for="label in reportsYAxisLabels" :key="label.y">
									<line
										:x1="reportsPadding.left"
										:y1="label.y"
										:x2="reportsChartWidth - reportsPadding.right"
										:y2="label.y"
										stroke="#e5e7eb"
										stroke-width="1"
									/>
									<text
										:x="reportsPadding.left - 10"
										:y="label.y + 5"
										text-anchor="end"
										class="text-xs fill-gray-600"
									>
										₱{{ formatAmount(label.value) }}
									</text>
								</g>

								<!-- Area fill -->
								<defs>
									<linearGradient
										id="reportsAreaGradient"
										x1="0%"
										y1="0%"
										x2="0%"
										y2="100%"
									>
										<stop
											offset="0%"
											stop-color="#3b82f6"
											stop-opacity="0.3"
										/>
										<stop
											offset="100%"
											stop-color="#3b82f6"
											stop-opacity="0.05"
										/>
									</linearGradient>
								</defs>
								<path :d="reportsAreaPath" fill="url(#reportsAreaGradient)" />

								<!-- Line -->
								<path
									:d="reportsLinePath"
									fill="none"
									stroke="#3b82f6"
									stroke-width="3"
								/>

								<!-- Data points -->
								<g v-for="(point, index) in reportsChartPoints" :key="index">
									<circle
										:cx="point.x"
										:cy="point.y"
										r="4"
										fill="#3b82f6"
										stroke="white"
										stroke-width="2"
									/>
								</g>

								<!-- X-axis labels -->
								<g v-for="(label, index) in reportsXAxisLabels" :key="index">
									<text
										:x="label.x"
										:y="reportsChartHeight - reportsPadding.bottom + 20"
										text-anchor="middle"
										class="text-xs fill-gray-600"
									>
										{{ formatChartDate(label.date) }}
									</text>
								</g>
							</svg>
						</div>

						<!-- Summary Stats -->
						<div class="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
							<div class="text-center">
								<p class="text-sm text-gray-600">Total Sales</p>
								<p class="text-xl font-semibold text-gray-900">
									₱{{
										reportsTotalSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
							<div class="text-center">
								<p class="text-sm text-gray-600">Average Daily</p>
								<p class="text-xl font-semibold text-gray-900">
									₱{{
										reportsAverageSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
							<div class="text-center">
								<p class="text-sm text-gray-600">Peak Day</p>
								<p class="text-xl font-semibold text-gray-900">
									₱{{
										reportsPeakSales.toLocaleString("en-PH", {
											minimumFractionDigits: 2,
										})
									}}
								</p>
							</div>
						</div>
					</div>

					<!-- Category Revenue Chart -->
					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">Revenue by Category</h3>

						<div
							v-if="categoryRevenue.length === 0"
							class="text-center py-8 text-gray-500"
						>
							<p>No sales data available</p>
							<p class="text-xs mt-2">
								Revenue will appear here once orders are claimed
							</p>
						</div>

						<div v-else class="space-y-3">
							<div
								v-for="category in categoryRevenue"
								:key="category.name"
								class="flex items-center gap-3"
							>
								<div class="w-32 text-sm text-gray-700 font-medium">
									{{ category.name }}
								</div>
								<div
									class="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden"
								>
									<div
										class="h-full rounded-full transition-all duration-500"
										:style="{
											width: `${(category.revenue / maxCategoryRevenue) * 100}%`,
											backgroundColor: category.color,
										}"
									></div>
									<span
										class="absolute inset-0 flex items-center justify-end pr-2 text-xs font-semibold text-gray-700"
									>
										₱{{
											category.revenue.toLocaleString("en-PH", {
												minimumFractionDigits: 2,
											})
										}}
									</span>
								</div>
							</div>
						</div>
					</div>

					<!-- Payment Method Breakdown -->
					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">
							Payment Method Breakdown
						</h3>

						<div
							v-if="paymentMethodBreakdown.length === 0"
							class="text-center py-8 text-gray-500"
						>
							<p>No payment data available</p>
							<p class="text-xs mt-2">
								Payment methods will appear here once orders are claimed
							</p>
						</div>

						<div v-else class="space-y-4">
							<div
								v-for="method in paymentMethodBreakdown"
								:key="method.method"
								class="space-y-2"
							>
								<!-- Payment method header with name and stats -->
								<div class="flex items-center justify-between">
									<div class="flex items-center gap-2">
										<div
											class="w-3 h-3 rounded-full"
											:style="{ backgroundColor: method.color }"
										></div>
										<span class="text-sm font-medium text-gray-700">
											{{ method.method }}
										</span>
									</div>
									<div class="flex items-center gap-4 text-sm text-gray-600">
										<span
											>{{ method.count }} transaction{{
												method.count !== 1 ? "s" : ""
											}}</span
										>
										<span class="font-semibold text-gray-900">
											{{ method.percentage.toFixed(1) }}%
										</span>
									</div>
								</div>

								<!-- Progress bar -->
								<div
									class="w-full bg-gray-200 rounded-full h-6 relative overflow-hidden"
								>
									<div
										class="h-full rounded-full transition-all duration-500"
										:style="{
											width: `${(method.amount / maxPaymentMethodAmount) * 100}%`,
											backgroundColor: method.color,
										}"
									></div>
									<span
										class="absolute inset-0 flex items-center justify-end pr-2 text-xs font-semibold text-gray-700"
									>
										₱{{
											method.amount.toLocaleString("en-PH", {
												minimumFractionDigits: 2,
											})
										}}
									</span>
								</div>
							</div>
						</div>
					</div>

					<!-- Top Products Chart -->
					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-4">
							Top Selling Products
						</h3>

						<div
							v-if="topProducts.length === 0"
							class="text-center py-8 text-gray-500"
						>
							<p>No sales data available</p>
							<p class="text-xs mt-2">
								Top products will appear here once orders are claimed
							</p>
						</div>

						<div v-else class="space-y-3">
							<div
								v-for="(product, index) in topProducts"
								:key="product.sku"
								class="flex items-center gap-3"
							>
								<div
									class="w-8 text-center text-lg font-bold"
									:class="
										index === 0
											? 'text-yellow-500'
											: index === 1
												? 'text-gray-400'
												: index === 2
													? 'text-orange-600'
													: 'text-gray-500'
									"
								>
									{{ index + 1 }}
								</div>
								<div class="flex-1">
									<div class="flex justify-between items-center mb-1">
										<span class="text-sm font-medium text-gray-900">{{
											product.name
										}}</span>
										<span class="text-sm text-gray-600"
											>{{ product.sales }} sold</span
										>
									</div>
									<div
										class="bg-gray-200 rounded-full h-4 relative overflow-hidden"
									>
										<div
											class="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
											:style="{
												width: `${(product.sales / maxProductSales) * 100}%`,
											}"
										></div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div class="bg-white p-6 rounded-lg shadow">
						<h3 class="text-lg font-medium text-gray-900 mb-6">
							Generate PDF Reports
						</h3>

						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							<div class="border-l-4 border-blue-500 pl-4">
								<h4 class="text-sm font-semibold text-gray-900 mb-3">
									Sales Reports
								</h4>
								<div class="space-y-2">
									<button
										@click="generateDailySalesReport()"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										📊 Daily Sales Report
									</button>
									<button
										@click="generateMonthlySalesReport()"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										📈 Monthly Sales Report
									</button>
								</div>
							</div>

							<!-- Inventory Reports -->
							<div class="border-l-4 border-green-500 pl-4">
								<h4 class="text-sm font-semibold text-gray-900 mb-3">
									Inventory Reports
								</h4>
								<div class="space-y-2">
									<button
										@click="generateStockLevelsReport()"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										📦 Stock Levels
									</button>
									<button
										@click="generateRevenueByCategoryReport()"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										📑 Revenue by Category
									</button>
								</div>
							</div>

							<!-- Customer Reports -->
							<div class="border-l-4 border-purple-500 pl-4">
								<h4 class="text-sm font-semibold text-gray-900 mb-3">
									Customer Reports
								</h4>
								<div class="space-y-2">
									<button
										@click="generateCustomerDatabaseReport()"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										👥 Customer Database
									</button>
									<button
										@click="generateTopCustomersReport(5)"
										:disabled="isGeneratingReport"
										class="w-full px-4 py-2.5 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
									>
										⭐ Top Customers
									</button>
								</div>
							</div>
						</div>

						<!-- Loading Indicator -->
						<div
							v-if="isGeneratingReport"
							class="mt-6 flex items-center justify-center text-sm text-gray-600"
						>
							<svg
								class="animate-spin h-5 w-5 mr-2 text-blue-500"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
							>
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								></circle>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
								></path>
							</svg>
							Generating PDF report, please wait...
						</div>
					</div>
				</div>
				<!-- Settings Tab -->
				<div v-else-if="activeTab === 'settings' && canViewSettings" class="space-y-6">
					<h2 class="text-3xl font-bold text-gray-900">Settings</h2>
				</div>

				<!-- Settings Tab -->
				<div v-else-if="activeTab === 'settings' && isAdmin" class="space-y-6">
					<h2 class="text-2xl font-bold text-gray-900">System Settings</h2>

					<!-- Settings Categories -->
					<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
						<!-- General Settings -->
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-lg font-medium text-gray-900 mb-4">
								General Settings
							</h3>
							<div class="space-y-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Store Name
									</label>
									<input
										type="text"
										v-model="systemSettings.store_name"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Store Contact
									</label>
									<input
										type="tel"
										v-model="systemSettings.store_contact"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Store Address
									</label>
									<textarea
										rows="2"
										v-model="systemSettings.store_address"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									></textarea>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Receipt Footer
									</label>
									<input
										type="text"
										v-model="systemSettings.receipt_footer"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>
						</div>

						<!-- POS Settings -->
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-lg font-medium text-gray-900 mb-4">POS Settings</h3>
							<div class="space-y-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Tax Rate (%)
									</label>
									<input
										type="number"
										:value="systemSettings.tax_rate || ''"
										@input="
											(e) => {
												const val =
													e.target.value === ''
														? 0
														: parseFloat(e.target.value);
												systemSettings.tax_rate = isNaN(val) ? 0 : val;
											}
										"
										step="0.01"
										min="0"
										max="100"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Currency
									</label>
									<select
										v-model="systemSettings.currency"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									>
										<option value="PHP">PHP (₱)</option>
										<option value="USD">USD ($)</option>
										<option value="EUR">EUR (€)</option>
									</select>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input
											type="checkbox"
											v-model="systemSettings.auto_print_receipt"
											class="rounded"
										/>
										<span class="text-sm text-gray-700"
											>Auto Print Receipt</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input
											type="checkbox"
											v-model="systemSettings.enable_rfid_scanner"
											class="rounded"
										/>
										<span class="text-sm text-gray-700"
											>Enable RFID Scanner</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input
											type="checkbox"
											v-model="systemSettings.allow_negative_stock"
											class="rounded"
										/>
										<span class="text-sm text-gray-700"
											>Allow Negative Stock</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input
											type="checkbox"
											v-model="systemSettings.show_stock_warning"
											class="rounded"
										/>
										<span class="text-sm text-gray-700"
											>Show Stock Warnings</span
										>
									</label>
								</div>
							</div>
						</div>

						<!-- Loyalty Settings -->
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-lg font-medium text-gray-900 mb-4">
								Loyalty Program Settings
							</h3>
							<div class="space-y-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Points per Peso
									</label>
									<input
										type="number"
										v-model.number="systemSettings.points_per_currency"
										step="0.1"
										min="0"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Peso per Point (Redemption)
									</label>
									<input
										type="number"
										v-model.number="
											systemSettings.points_to_currency_conversion
										"
										step="0.01"
										min="0"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Minimum Points to Redeem
									</label>
									<input
										type="number"
										v-model.number="systemSettings.minimum_points_to_redeem"
										min="0"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Max Discount Percentage
									</label>
									<input
										type="number"
										v-model.number="systemSettings.max_discount_percentage"
										min="0"
										max="100"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input
											type="checkbox"
											v-model="systemSettings.enable_loyalty_program"
											class="rounded"
										/>
										<span class="text-sm text-gray-700"
											>Enable Loyalty Program</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input type="checkbox" checked class="rounded" />
										<span class="text-sm text-gray-700"
											>Auto-enroll New Customers</span
										>
									</label>
								</div>
							</div>
						</div>

						<!-- Notification Settings -->
						<div class="bg-white p-6 rounded-lg shadow">
							<h3 class="text-lg font-medium text-gray-900 mb-4">Notifications</h3>
							<div class="space-y-4">
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input type="checkbox" checked class="rounded" />
										<span class="text-sm text-gray-700">Low Stock Alerts</span>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input type="checkbox" checked class="rounded" />
										<span class="text-sm text-gray-700"
											>Daily Sales Report Email</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input type="checkbox" class="rounded" />
										<span class="text-sm text-gray-700"
											>Customer Birthday Reminders</span
										>
									</label>
								</div>
								<div>
									<label class="flex items-center space-x-2 cursor-pointer">
										<input type="checkbox" checked class="rounded" />
										<span class="text-sm text-gray-700"
											>New Order Notifications</span
										>
									</label>
								</div>
							</div>
						</div>
					</div>

					<!-- Save Settings Button -->
					<div class="flex justify-end">
						<Button
							variant="solid"
							class="bg-blue-600 hover:bg-blue-700 text-white px-8"
							@click="saveSystemSettings"
							:loading="savingSettings"
						>
							{{ savingSettings ? "Saving..." : "Save All Settings" }}
						</Button>
					</div>
				</div>
				<div v-else class="space-y-6">
					<h2 class="text-3xl font-bold text-gray-900 capitalize">{{ activeTab }}</h2>
					<div class="bg-white p-6 rounded-lg shadow">
						<div class="text-center py-12">
							<svg
								class="w-16 h-16 mx-auto text-gray-400 mb-4"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
								/>
							</svg>
							<h3 class="text-lg font-medium text-gray-900 mb-2">
								Access Restricted
							</h3>
							<p class="text-gray-600">
								You don't have permission to view this section.
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Add Product Modal -->
			<div
				v-if="showAddProductModal"
				class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
				@click.self="showAddProductModal = false"
			>
				<div
					class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
				>
					<div class="p-6">
						<div class="flex justify-between items-center mb-6">
							<h3 class="text-2xl font-bold text-gray-900">Add New Product</h3>
							<button
								@click="showAddProductModal = false"
								class="text-gray-400 hover:text-gray-600"
							>
								<svg
									class="w-6 h-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						<div class="space-y-4">
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Product Name
								</label>
								<input
									v-model="productForm.name1"
									type="text"
									placeholder="Enter product name"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										SKU
									</label>
									<input
										v-model="productForm.sku"
										type="text"
										placeholder="Enter SKU"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Category
									</label>
									<select
										v-model="productForm.category"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									>
										<option value="">Select category</option>
										<option
											v-for="category in categories"
											:key="category"
											:value="category"
										>
											{{ category }}
										</option>
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Stock Level
									</label>
									<input
										v-model.number="productForm.stock_level"
										type="number"
										min="0"
										placeholder="0"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Price (₱)
									</label>
									<input
										v-model.number="productForm.price"
										type="number"
										step="0.01"
										placeholder="0.00"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Description
								</label>
								<textarea
									v-model="productForm.description"
									rows="3"
									placeholder="Enter product description"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								></textarea>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Product Image
								</label>
								<div class="space-y-2">
									<input
										v-model="productForm.product_image"
										type="text"
										placeholder="Enter image URL or upload below"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
									<div class="flex items-center gap-2">
										<FileUploader
											:fileTypes="['image/*']"
											@success="
												(file) => handleProductImageSuccess(file, false)
											"
										>
											<template
												v-slot="{ uploading, progress, openFileSelector }"
											>
												<Button
													@click="openFileSelector()"
													:disabled="uploading"
												>
													<i class="fa fa-upload mr-2"></i>
													{{
														uploading
															? `Uploading ${progress}%`
															: "Upload Image"
													}}
												</Button>
											</template>
										</FileUploader>
										<img
											v-if="productForm.product_image"
											:src="productForm.product_image"
											alt="Preview"
											class="w-16 h-16 object-cover rounded border border-gray-300"
										/>
									</div>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Reorder Threshold
									</label>
									<input
										v-model.number="productForm.reorder_threshold"
										type="number"
										placeholder="10"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Supplier
									</label>
									<input
										v-model="productForm.supplier"
										type="text"
										placeholder="Enter supplier name"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>
						</div>
						<div class="mt-6 flex justify-end gap-3">
							<Button @click="showAddProductModal = false" variant="outline">
								Cancel
							</Button>
							<Button
								@click="addNewProduct"
								variant="solid"
								class="bg-blue-600 hover:bg-blue-700 text-white"
							>
								Add Product
							</Button>
						</div>
					</div>
				</div>
			</div>
			<div
				v-if="showEditProductModal && selectedProduct"
				class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
				@click.self="showEditProductModal = false"
			>
				<div
					class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
				>
					<div class="p-6">
						<div class="flex justify-between items-center mb-6">
							<h3 class="text-2xl font-bold text-gray-900">Edit Product</h3>
							<button
								@click="showEditProductModal = false"
								class="text-gray-400 hover:text-gray-600"
							>
								<svg
									class="w-6 h-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						<div class="space-y-4">
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Product Name
								</label>
								<input
									v-model="selectedProduct.name1"
									type="text"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2"
										>SKU</label
									>
									<input
										v-model="selectedProduct.sku"
										type="text"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Category
									</label>
									<select
										v-model="selectedProduct.category"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									>
										<option
											v-for="category in categories"
											:key="category"
											:value="category"
										>
											{{ category }}
										</option>
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Stock Level
									</label>
									<input
										v-model.number="selectedProduct.stock_level"
										type="number"
										min="0"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Price (₱)
									</label>
									<input
										v-model.number="selectedProduct.price"
										type="number"
										step="0.01"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Description
								</label>
								<textarea
									v-model="selectedProduct.description"
									rows="3"
									class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								></textarea>
							</div>

							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									Product Image
								</label>
								<div class="space-y-2">
									<input
										v-model="selectedProduct.product_image"
										type="text"
										placeholder="Enter image URL or upload below"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
									<div class="flex items-center gap-2">
										<FileUploader
											:fileTypes="['image/*']"
											@success="
												(file) => handleProductImageSuccess(file, true)
											"
										>
											<template
												v-slot="{ uploading, progress, openFileSelector }"
											>
												<button
													@click="openFileSelector()"
													:disabled="uploading"
													class="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-center text-sm text-gray-600 disabled:opacity-50"
												>
													<i class="fa fa-upload mr-2"></i>
													{{
														uploading
															? `Uploading ${progress}%`
															: "Upload Image"
													}}
												</button>
											</template>
										</FileUploader>
										<img
											v-if="selectedProduct.product_image"
											:src="selectedProduct.product_image"
											alt="Preview"
											class="w-16 h-16 object-cover rounded border border-gray-300"
										/>
									</div>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-4">
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Reorder Threshold
									</label>
									<input
										v-model.number="selectedProduct.reorder_threshold"
										type="number"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
								<div>
									<label class="block text-sm font-medium text-gray-700 mb-2">
										Supplier
									</label>
									<input
										v-model="selectedProduct.supplier"
										type="text"
										class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							</div>
						</div>
						<div class="mt-6 flex justify-end gap-3">
							<Button @click="showEditProductModal = false" variant="outline">
								Cancel
							</Button>
							<Button
								@click="saveProductChanges"
								variant="solid"
								class="bg-blue-600 hover:bg-blue-700 text-white"
							>
								Save Changes
							</Button>
						</div>
					</div>
				</div>
			</div>

			<!-- Delete Confirmation Modal -->
			<div
				v-if="showDeleteConfirm && selectedProduct"
				class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
				@click.self="showDeleteConfirm = false"
			>
				<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
					<div
						class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4"
					>
						<svg
							class="w-6 h-6 text-red-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
					</div>

					<h3 class="text-lg font-bold text-gray-900 text-center mb-2">
						Delete Product
					</h3>
					<p class="text-gray-600 text-center mb-6">
						Are you sure you want to delete
						<strong>{{ selectedProduct.name1 }}</strong
						>? This action cannot be undone.
					</p>

					<div class="flex justify-end gap-3">
						<Button @click="showDeleteConfirm = false" variant="outline">
							Cancel
						</Button>
						<Button
							@click="deleteProduct"
							variant="solid"
							class="bg-red-600 hover:bg-red-700 text-white"
						>
							Delete
						</Button>
					</div>
				</div>
			</div>

			<!-- Logout Confirmation Modal -->
			<div
				v-if="showLogoutConfirm"
				class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
				@click.self="showLogoutConfirm = false"
			>
				<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
					<div
						class="flex items-center justify-center w-12 h-12 mx-auto bg-blue-100 rounded-full mb-4"
					>
						<svg
							class="w-6 h-6 text-blue-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
							/>
						</svg>
					</div>

					<h3 class="text-lg font-bold text-gray-900 text-center mb-2">
						Confirm Logout
					</h3>
					<p class="text-gray-600 text-center mb-6">Are you sure you want to logout?</p>

					<div class="flex justify-end gap-3">
						<Button @click="showLogoutConfirm = false" variant="outline">
							Cancel
						</Button>
						<Button
							@click="confirmLogout"
							variant="solid"
							class="bg-blue-600 hover:bg-blue-700 text-white"
						>
							Logout
						</Button>
					</div>
				</div>
			</div>
		</div>

		<!-- Footer -->
		<footer class="bg-gray-800 text-white py-4">
			<div class="text-center">
				<p>&copy; 2025 RG28 Retail System. All rights reserved.</p>
			</div>
		</footer>

		<!-- 
		<RoleSwitcher /> -->

		<!-- Toast Notifications -->
		<div class="fixed top-4 right-4 z-[9999] space-y-2 max-w-md">
			<Toast
				v-for="toast in toasts"
				:key="toast.id"
				:title="toast.title"
				:message="toast.message"
				:type="toast.type"
				:show="toast.show"
				:duration="toast.duration"
				@close="() => removeToast(toast.id)"
			/>
		</div>

		<!-- Confirmation Dialog for Customer Actions -->
		<div
			v-if="showCustomerConfirmDialog"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9998]"
			@click.self="showCustomerConfirmDialog = false"
		>
			<div class="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
				<h3 class="text-lg font-semibold text-gray-900 mb-4">
					{{ customerConfirmTitle }}
				</h3>
				<p class="text-gray-600 mb-6">{{ customerConfirmMessage }}</p>
				<div class="flex gap-3 justify-end">
					<Button
						@click="showCustomerConfirmDialog = false"
						variant="outline"
						class="px-4 py-2"
					>
						Cancel
					</Button>
					<Button @click="confirmCustomerAction" theme="green"> Confirm </Button>
				</div>
			</div>
		</div>

		<!-- POS Add Customer Modal -->
		<div
			v-if="showAddPOSCustomerModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
			@click.self="showAddPOSCustomerModal = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
			>
				<div class="p-6 border-b sticky top-0 bg-white flex justify-between items-center">
					<h3 class="text-xl font-semibold text-gray-900">Add New Customer</h3>
					<button
						@click="showAddPOSCustomerModal = false"
						class="text-gray-400 hover:text-gray-600"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<div class="p-6 space-y-4">
					<!-- Full Name -->
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Full Name *
						</label>
						<input
							v-model="customerForm.value.name1"
							type="text"
							placeholder="Enter customer full name"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<!-- Email -->
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Email *
						</label>
						<input
							v-model="customerForm.value.email"
							type="email"
							placeholder="Enter customer email"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<!-- Phone -->
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Phone Number
						</label>
						<input
							v-model="customerForm.value.phone"
							type="tel"
							placeholder="Enter customer phone number"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<!-- Customer Type -->
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Customer Type
						</label>
						<select
							v-model="customerForm.value.customer_type"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="Individual">Individual</option>
							<option value="Corporate">Corporate</option>
						</select>
					</div>

					<!-- Enroll in Loyalty Program -->
					<div class="flex items-center">
						<input
							v-model="customerForm.value.enroll_loyalty"
							type="checkbox"
							id="enroll_loyalty_pos"
							class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
						/>
						<label for="enroll_loyalty_pos" class="ml-2 block text-sm text-gray-700">
							Enroll in Loyalty Program
						</label>
					</div>
				</div>

				<div class="p-6 border-t bg-gray-50 flex gap-3 justify-end">
					<Button @click="showAddPOSCustomerModal = false" variant="outline">
						Cancel
					</Button>
					<Button
						@click="addCustomerFromPOS"
						variant="solid"
						class="bg-blue-600 hover:bg-blue-700 text-white"
					>
						Create Customer
					</Button>
				</div>
			</div>
		</div>

		<!-- Transactions Modal -->
		<div
			v-if="showTransactionsModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9998]"
			@click.self="showTransactionsModal = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] mx-4 flex flex-col"
			>
				<div class="p-6 border-b flex justify-between items-center">
					<h3 class="text-xl font-semibold text-gray-900">Payment Transactions</h3>
					<button
						@click="showTransactionsModal = false"
						class="text-gray-400 hover:text-gray-600"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<!-- Date Filters -->
				<div class="p-4 border-b bg-gray-50">
					<div class="flex gap-4 items-end">
						<div class="flex-1">
							<label class="block text-sm font-medium text-gray-700 mb-1"
								>From Date</label
							>
							<input
								v-model="transactionDateFrom"
								type="date"
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="flex-1">
							<label class="block text-sm font-medium text-gray-700 mb-1"
								>To Date</label
							>
							<input
								v-model="transactionDateTo"
								type="date"
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<Button @click="fetchTransactions" :loading="loadingTransactions">
							Filter
						</Button>
						<Button
							@click="clearTransactionFilters"
							variant="outline"
							class="px-4 py-2"
						>
							Clear
						</Button>
					</div>
				</div>

				<!-- Transactions List -->
				<div class="flex-1 overflow-y-auto p-6">
					<div v-if="loadingTransactions" class="text-center py-8">
						<div
							class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
						></div>
						<p class="mt-2 text-gray-600">Loading transactions...</p>
					</div>
					<div
						v-else-if="transactions.length === 0"
						class="text-center py-8 text-gray-500"
					>
						No transactions found
					</div>
					<div v-else class="space-y-4">
						<div
							v-for="transaction in transactions"
							:key="transaction.name"
							class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
						>
							<div class="flex justify-between items-start mb-3">
								<div>
									<div class="text-sm text-gray-500">
										Transaction ID: {{ transaction.name }}
									</div>
									<div class="text-xs text-gray-400">{{ transaction.date }}</div>
								</div>
								<div class="text-right">
									<div class="text-lg font-semibold text-gray-900">
										₱{{ transaction.amount?.toFixed(2) || "0.00" }}
									</div>
									<div class="text-xs text-gray-600">
										{{ transaction.method }}
									</div>
								</div>
							</div>
							<div v-if="transaction.change" class="text-sm text-green-600 mb-2">
								Change: ₱{{ transaction.change?.toFixed(2) || "0.00" }}
							</div>
							<div class="text-sm text-gray-600">{{ transaction.history }}</div>
							<!-- Products List -->
							<div
								v-if="transaction.table_vvbe && transaction.table_vvbe.length > 0"
								class="mt-3 border-t pt-3"
							>
								<div class="text-xs font-medium text-gray-700 mb-2">Items:</div>
								<div class="space-y-1">
									<div
										v-for="(item, idx) in transaction.table_vvbe"
										:key="idx"
										class="flex justify-between text-xs text-gray-600"
									>
										<span>{{ item.product }} x{{ item.quantity }}</span>
										<span>₱{{ item.total_price?.toFixed(2) || "0.00" }}</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Online Pre Orders Modal -->
		<div
			v-if="showOnlinePreOrdersModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9998]"
			@click.self="showOnlinePreOrdersModal = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] mx-4 flex flex-col"
			>
				<div class="p-6 border-b flex justify-between items-center">
					<h3 class="text-xl font-semibold text-gray-900">Online Pre Orders</h3>
					<button
						@click="showOnlinePreOrdersModal = false"
						class="text-gray-400 hover:text-gray-600"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<!-- Filters -->
				<div class="px-6 py-4 border-b bg-gray-50">
					<div class="flex flex-wrap gap-4 items-center">
						<div class="flex items-center gap-2">
							<label class="text-sm font-medium text-gray-700">Status:</label>
							<select
								v-model="preOrderStatusFilter"
								class="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
							>
								<option value="">All</option>
								<option value="0">Unclaimed</option>
								<option value="1">Claimed</option>
							</select>
						</div>
						<div class="flex items-center gap-2">
							<label class="text-sm font-medium text-gray-700">Date:</label>
							<input
								v-model="preOrderDateFilter"
								type="date"
								class="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
							/>
							<button
								v-if="preOrderDateFilter"
								@click="preOrderDateFilter = ''"
								class="text-xs text-gray-500 hover:text-gray-700"
							>
								Clear
							</button>
						</div>
						<div class="flex items-center gap-2">
							<Button
								@click="fetchOnlinePreOrdersForModal"
								theme="blue"
								variant="solid"
								size="sm"
							>
								Filter
							</Button>
						</div>
					</div>
				</div>

				<!-- Pre Orders List -->
				<div class="flex-1 overflow-y-auto p-6">
					<div v-if="loadingOnlinePreOrders" class="text-center py-8">
						<div
							class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"
						></div>
						<p class="mt-2 text-gray-600">Loading online pre orders...</p>
					</div>
					<div
						v-else-if="onlinePreOrders.length === 0"
						class="text-center py-8 text-gray-500"
					>
						No online pre orders found
					</div>
					<div v-else class="space-y-4">
						<div
							v-for="order in onlinePreOrders"
							:key="order.name"
							class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
						>
							<div class="flex justify-between items-start mb-3">
								<div>
									<div class="text-lg font-semibold text-gray-900">
										Order #{{ order.name }}
									</div>
									<div class="text-sm text-gray-500">
										Customer: {{ order.customer_name }}
									</div>
									<div class="text-xs text-gray-400">
										Ordered: {{ formatDateTime(order.creation) }}
									</div>
									<div class="text-xs text-gray-400" v-if="order.expiry">
										Expires: {{ order.expiry }}
									</div>
								</div>
								<div class="text-right">
									<div class="text-lg font-semibold text-gray-900">
										₱{{ order.total_amount?.toFixed(2) || "0.00" }}
									</div>
									<div class="text-sm text-blue-600">
										{{ order.status }}
									</div>
								</div>
							</div>

							<!-- Order Items -->
							<div class="mt-3 border-t pt-3">
								<div class="text-sm font-medium text-gray-700 mb-2">Items:</div>
								<div class="space-y-1">
									<div
										v-for="(item, idx) in order.items || []"
										:key="idx"
										class="flex justify-between text-sm text-gray-600"
									>
										<span>{{ item.product_name }} x{{ item.quantity }}</span>
										<span>₱{{ item.total_price?.toFixed(2) || "0.00" }}</span>
									</div>
								</div>
							</div>

							<!-- Action Buttons -->
							<div class="mt-4 flex gap-2 justify-end">
								<Button
									@click="proceedPreOrderToPayment(order)"
									theme="green"
									variant="solid"
									size="sm"
									:disabled="order.claimed"
								>
									Proceed to Payment
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Low Stock Alert Modal -->
		<div
			v-if="showLowStockAlert"
			class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
			@click.self="showLowStockAlert = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden animate-bounce-in"
			>
				<!-- Warning Icon -->
				<div class="bg-orange-500 p-6 text-center">
					<div
						class="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center"
					>
						<svg
							class="w-10 h-10 text-orange-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
					</div>
				</div>

				<!-- Content -->
				<div class="p-6">
					<h2 class="text-2xl font-bold text-center text-gray-800 mb-2">
						Low Stock Alert!
					</h2>
					<p class="text-center text-gray-600 mb-6">
						Inventory is running low on the following item
					</p>

					<!-- Alert Details -->
					<div class="bg-orange-50 rounded-lg p-4 mb-6 space-y-2">
						<div class="flex justify-between text-sm">
							<span class="text-gray-600 font-medium">Product Name:</span>
							<span class="font-semibold text-gray-800">{{
								lowStockAlertData?.product_name
							}}</span>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-gray-600 font-medium">SKU:</span>
							<span class="font-semibold text-gray-800">{{
								lowStockAlertData?.sku
							}}</span>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-gray-600 font-medium">Category:</span>
							<span class="font-semibold text-gray-800">{{
								lowStockAlertData?.category
							}}</span>
						</div>
						<div class="flex justify-between text-sm border-t pt-2">
							<span class="text-gray-600 font-medium">Current Stock:</span>
							<span class="font-bold text-red-600 text-lg">{{
								lowStockAlertData?.stock_level
							}}</span>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-gray-600 font-medium">Reorder Threshold:</span>
							<span class="font-semibold text-orange-600">{{
								lowStockAlertData?.reorder_threshold
							}}</span>
						</div>
					</div>

					<!-- Action -->
					<button
						@click="showLowStockAlert = false"
						class="w-full px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
					>
						Acknowledge
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, h, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import { Button, call, FileUploader } from "frappe-ui";
import { session } from "@/data/session";
import { useSocketEvent } from "@/composables/useSocketEvent";
import { useToast } from "@/composables/useToast";
import { usePOSSettings } from "@/composables/usePOSSettings";
import { useProducts } from "@/composables/products/useProducts";
import Toast from "@/components/Toast.vue";
import AppNavigation from "@/components/AppNavigation.vue";
import { useCustomers } from "@/composables/customers/useCustomers";
import { useSales } from "@/composables/orders/useSales";
import { useOrders } from "@/composables/orders/useOrders";
import { useLoyalty } from "@/composables/loyalty/useLoyalty";
import { useInventory } from "@/composables/products/useInventory";
import { useRole } from "@/composables/auth/useRole";
import { useReports } from "@/composables/reports/useReports";
import placeholderImage from "@/assets/images/logo.jpg";

const router = useRouter();
const route = useRoute();
const activeTab = computed(() => route.meta.tab || "dashboard");
const { toasts, success: showSuccess, error: showError, removeToast } = useToast();

const {
	userName,
	userEmail,
	isAdmin,
	isManager,
	isCashier,
	canAccessAdmin,
	canManageInventory,
	canManageCustomers,
	canViewReports,
	canManageLoyalty,
	initializeRole,
} = useRole();

const { products, fetchProducts, lowStockProducts, categories } = useProducts();
const { customers, fetchCustomers } = useCustomers();
const { sales, todayRevenue, salesCount, fetchSales } = useSales();
const { fetchInStoreOrders, fetchOnlinePreOrders } = useOrders();
const { programs, fetchLoyaltyPrograms, tierDistribution, totalActiveMembers, getTopCustomers } =
	useLoyalty();
const { fetchStockAlerts, getInventoryValue, stockMovementReport } = useInventory();
const {
	isGenerating: isGeneratingReport,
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

const {
	settings: posSettings,
	loading: settingsLoading,
	fetchSettings: refetchPOSSettings,
	getTaxAmount,
	getPointsValue,
	canRedeemPoints,
	getMaxRedeemablePoints,
} = usePOSSettings();

const topCustomers = ref<any[]>([]);
const inventoryValue = ref(0);
const stockAlerts = ref<any[]>([]);

const recentSales = computed(() => {
	return sales.value.slice(0, 10);
});

const formatDateTime = (dateStr: string) => {
	if (!dateStr) return "";
	const date = new Date(dateStr);
	return date.toLocaleString("en-PH", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hour12: true,
	});
};

const formatTimestamp = (timestamp: Date | string) => {
	if (!timestamp) return "";

	// Convert string timestamp to Date object if needed
	const date = typeof timestamp === "string" ? new Date(timestamp) : timestamp;

	const now = new Date();
	const diff = now.getTime() - date.getTime();
	const minutes = Math.floor(diff / 60000);
	const hours = Math.floor(minutes / 60);
	const days = Math.floor(hours / 24);

	if (minutes < 1) return "Just now";
	if (minutes < 60) return `${minutes}m ago`;
	if (hours < 24) return `${hours}h ago`;
	if (days < 7) return `${days}d ago`;

	return date.toLocaleDateString("en-PH", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

const salesPeriod = ref<"7d" | "30d" | "90d">("30d");

const trendChartData = computed(() => {
	const days = salesPeriod.value === "7d" ? 7 : salesPeriod.value === "30d" ? 30 : 90;
	const periodData: { date: string; amount: number }[] = [];
	const today = new Date();

	for (let i = days - 1; i >= 0; i--) {
		const date = new Date(today);
		date.setDate(date.getDate() - i);
		const dateStr = date.toISOString().split("T")[0];
		periodData.push({ date: dateStr, amount: 0 });
	}

	sales.value.forEach((sale) => {
		const saleDate = sale.date ? sale.date.split(" ")[0] : "";
		const dayData = periodData.find((d) => d.date === saleDate);
		if (dayData) {
			dayData.amount += Number(sale.amount) || 0;
		}
	});

	return periodData;
});

const trendChartWidth = 900;
const trendChartHeight = 320;
const trendPadding = { top: 20, right: 20, bottom: 40, left: 70 };

const trendMaxValue = computed(() => {
	const max = Math.max(...trendChartData.value.map((d) => d.amount), 0);
	return max > 0 ? max * 1.15 : 1000;
});

const trendChartPoints = computed(() => {
	const width = trendChartWidth - trendPadding.left - trendPadding.right;
	const height = trendChartHeight - trendPadding.top - trendPadding.bottom;

	return trendChartData.value.map((data, index) => {
		const x =
			trendPadding.left + (index / Math.max(trendChartData.value.length - 1, 1)) * width;
		const y = trendPadding.top + height - (data.amount / trendMaxValue.value) * height;
		return { x, y, amount: data.amount, date: data.date };
	});
});

const trendLinePath = computed(() => {
	if (trendChartPoints.value.length === 0) return "";

	let path = `M ${trendChartPoints.value[0].x} ${trendChartPoints.value[0].y}`;
	for (let i = 1; i < trendChartPoints.value.length; i++) {
		path += ` L ${trendChartPoints.value[i].x} ${trendChartPoints.value[i].y}`;
	}
	return path;
});

const trendAreaPath = computed(() => {
	if (trendChartPoints.value.length === 0) return "";

	const height = trendChartHeight - trendPadding.bottom;
	let path = `M ${trendChartPoints.value[0].x} ${height}`;
	path += ` L ${trendChartPoints.value[0].x} ${trendChartPoints.value[0].y}`;

	for (let i = 1; i < trendChartPoints.value.length; i++) {
		path += ` L ${trendChartPoints.value[i].x} ${trendChartPoints.value[i].y}`;
	}

	path += ` L ${trendChartPoints.value[trendChartPoints.value.length - 1].x} ${height}`;
	path += " Z";
	return path;
});

const trendYAxisLabels = computed(() => {
	const steps = 5;
	const labels = [];
	for (let i = 0; i <= steps; i++) {
		const value = (trendMaxValue.value / steps) * i;
		const y =
			trendPadding.top +
			(trendChartHeight - trendPadding.top - trendPadding.bottom) * (1 - i / steps);
		labels.push({ value: Math.round(value), y });
	}
	return labels;
});

const trendXAxisLabels = computed(() => {
	const days = salesPeriod.value === "7d" ? 7 : salesPeriod.value === "30d" ? 30 : 90;
	const step = days === 7 ? 1 : days === 30 ? 5 : 15;
	return trendChartPoints.value.filter(
		(_, index) => index % step === 0 || index === trendChartPoints.value.length - 1,
	);
});

const trendTotalSales = computed(() => {
	return trendChartData.value.reduce((sum, d) => sum + d.amount, 0);
});

const trendAverageSales = computed(() => {
	const days = trendChartData.value.length;
	return days > 0 ? trendTotalSales.value / days : 0;
});

const trendPeakSales = computed(() => {
	return Math.max(...trendChartData.value.map((d) => d.amount), 0);
});

const formatChartDate = (dateStr: string) => {
	const date = new Date(dateStr);
	return `${date.getMonth() + 1}/${date.getDate()}`;
};

const formatAmount = (value: number) => {
	if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
	if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
	return value.toFixed(0);
};

const reportsPeriod = ref<"7d" | "30d">("30d");
const reportsChartWidth = 900;
const reportsChartHeight = 250;
const reportsPadding = { top: 20, right: 20, bottom: 40, left: 70 };

const reportsChartData = computed(() => {
	const days = reportsPeriod.value === "7d" ? 7 : 30;
	const periodData: { date: string; amount: number }[] = [];
	const today = new Date();

	for (let i = days - 1; i >= 0; i--) {
		const date = new Date(today);
		date.setDate(date.getDate() - i);
		const dateStr = date.toISOString().split("T")[0];
		periodData.push({ date: dateStr, amount: 0 });
	}

	sales.value.forEach((sale) => {
		const saleDate = sale.date ? sale.date.split(" ")[0] : "";
		const dayData = periodData.find((d) => d.date === saleDate);
		if (dayData) {
			dayData.amount += Number(sale.amount) || 0;
		}
	});

	return periodData;
});

const reportsMaxValue = computed(() => {
	const max = Math.max(...reportsChartData.value.map((d) => d.amount), 0);
	return max > 0 ? max * 1.15 : 1000;
});

const reportsChartPoints = computed(() => {
	const width = reportsChartWidth - reportsPadding.left - reportsPadding.right;
	const height = reportsChartHeight - reportsPadding.top - reportsPadding.bottom;

	return reportsChartData.value.map((data, index) => {
		const x =
			reportsPadding.left + (index / Math.max(reportsChartData.value.length - 1, 1)) * width;
		const y = reportsPadding.top + height - (data.amount / reportsMaxValue.value) * height;
		return { x, y, amount: data.amount, date: data.date };
	});
});

const reportsLinePath = computed(() => {
	if (reportsChartPoints.value.length === 0) return "";
	let path = `M ${reportsChartPoints.value[0].x} ${reportsChartPoints.value[0].y}`;
	for (let i = 1; i < reportsChartPoints.value.length; i++) {
		path += ` L ${reportsChartPoints.value[i].x} ${reportsChartPoints.value[i].y}`;
	}
	return path;
});

const reportsAreaPath = computed(() => {
	if (reportsChartPoints.value.length === 0) return "";
	const height = reportsChartHeight - reportsPadding.bottom;
	let path = `M ${reportsChartPoints.value[0].x} ${height}`;
	path += ` L ${reportsChartPoints.value[0].x} ${reportsChartPoints.value[0].y}`;
	for (let i = 1; i < reportsChartPoints.value.length; i++) {
		path += ` L ${reportsChartPoints.value[i].x} ${reportsChartPoints.value[i].y}`;
	}
	path += ` L ${reportsChartPoints.value[reportsChartPoints.value.length - 1].x} ${height}`;
	path += " Z";
	return path;
});

const reportsYAxisLabels = computed(() => {
	const steps = 5;
	const labels = [];
	for (let i = 0; i <= steps; i++) {
		const value = (reportsMaxValue.value / steps) * i;
		const y =
			reportsPadding.top +
			(reportsChartHeight - reportsPadding.top - reportsPadding.bottom) * (1 - i / steps);
		labels.push({ value: Math.round(value), y });
	}
	return labels;
});

const reportsXAxisLabels = computed(() => {
	const days = reportsPeriod.value === "7d" ? 7 : 30;
	const step = days === 7 ? 1 : 5;
	return reportsChartPoints.value.filter(
		(_, index) => index % step === 0 || index === reportsChartPoints.value.length - 1,
	);
});

const reportsTotalSales = computed(() => {
	return reportsChartData.value.reduce((sum, d) => sum + d.amount, 0);
});

const reportsAverageSales = computed(() => {
	const days = reportsChartData.value.length;
	return days > 0 ? reportsTotalSales.value / days : 0;
});

const reportsPeakSales = computed(() => {
	return Math.max(...reportsChartData.value.map((d) => d.amount), 0);
});

const paymentsData = ref<any[]>([]);

const fetchPaymentsData = async () => {
	try {
		const payments = await call("pos.api.get_payments_with_products");

		paymentsData.value = payments || [];
		console.log("Payments with products loaded:", paymentsData.value.length);

		if (paymentsData.value.length > 0) {
			console.log("Sample payment:", paymentsData.value[0]);
		}
	} catch (e) {
		paymentsData.value = [];
	}
};

const categoryRevenue = computed(() => {
	const categoryTotals: { [key: string]: number } = {};

	paymentsData.value.forEach((payment) => {
		payment.products?.forEach((item: any) => {
			const product = products.value.find((p) => p.name1 === item.product);
			if (product) {
				const category = product.category || "Uncategorized";
				const revenue = parseFloat(item.total_price) || 0;
				categoryTotals[category] = (categoryTotals[category] || 0) + revenue;
			}
		});
	});

	const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];
	const result = Object.entries(categoryTotals)
		.map(([name, revenue], index) => ({
			name,
			revenue,
			color: colors[index % colors.length],
		}))
		.sort((a, b) => b.revenue - a.revenue)
		.slice(0, 6);

	return result;
});

const maxCategoryRevenue = computed(() => {
	return Math.max(...categoryRevenue.value.map((c) => c.revenue), 1);
});

const topProducts = computed(() => {
	const productSales: { [key: string]: { name: string; sku: string; sales: number } } = {};

	paymentsData.value.forEach((payment) => {
		payment.products?.forEach((item: any) => {
			const product = products.value.find((p) => p.name1 === item.product);
			if (product) {
				if (!productSales[product.sku]) {
					productSales[product.sku] = {
						sku: product.sku,
						name: product.name1 || product.name,
						sales: 0,
					};
				}
				productSales[product.sku].sales += parseFloat(item.quantity) || 0;
			}
		});
	});

	return Object.values(productSales)
		.filter((p) => p.sales > 0)
		.sort((a, b) => b.sales - a.sales)
		.slice(0, 5);
});

const maxProductSales = computed(() => {
	return Math.max(...topProducts.value.map((p) => p.sales), 1);
});

const paymentMethodBreakdown = computed(() => {
	const methodTotals: { [key: string]: { amount: number; count: number } } = {};

	paymentsData.value.forEach((payment) => {
		const method = payment.method || "Unknown";
		const amount = parseFloat(payment.amount || 0);

		if (!methodTotals[method]) {
			methodTotals[method] = { amount: 0, count: 0 };
		}
		methodTotals[method].amount += amount;
		methodTotals[method].count += 1;
	});

	const totalAmount = Object.values(methodTotals).reduce((sum, m) => sum + m.amount, 0);

	const colors: { [key: string]: string } = {
		Cash: "#10b981",
		Card: "#3b82f6",
		Gcash: "#8b5cf6",
		Online: "#f59e0b",
		QR: "#ec4899",
	};

	return Object.entries(methodTotals)
		.map(([method, data]) => ({
			method,
			amount: data.amount,
			count: data.count,
			percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0,
			color: colors[method] || "#6b7280",
		}))
		.sort((a, b) => b.amount - a.amount);
});

const maxPaymentMethodAmount = computed(() => {
	return Math.max(...paymentMethodBreakdown.value.map((m) => m.amount), 1);
});

const inventorySearch = ref("");
const inventoryFilter = ref("");
const inventoryStockFilter = ref("");
const inventorySortBy = ref("");
const displayedItemsCount = ref(10);
const showAddProductModal = ref(false);
const showEditProductModal = ref(false);
const showDeleteConfirm = ref(false);
const showLogoutConfirm = ref(false);
const selectedProduct = ref<any>(null);
const productForm = ref({
	name1: "",
	sku: "",
	category: "",
	stock_level: 0,
	price: 0,
	description: "",
	product_image: "",
	reorder_threshold: 10,
	supplier: "",
});

// Loyalty management state
const loyaltySearchQuery = ref("");
const loyaltyDisplayLimit = ref(20);

// Customer management state
const showAddCustomerForm = ref(false);
const editingCustomer = ref<any>(null); // Track customer being edited
const customerSearchQuery = ref("");
const customerLoyaltyFilter = ref("all");
const customerDisplayLimit = ref(20);
const customerForm = ref({
	name1: "",
	email: "",
	phone: "",
	customer_type: "Individual",
	enroll_loyalty: false,
	rfid_tag: "",
	rfid_verified: false,
	rfid_error: "",
});

// Confirmation dialog state
const showCustomerConfirmDialog = ref(false);
const customerConfirmTitle = ref("");
const customerConfirmMessage = ref("");
const customerConfirmAction = ref<(() => void) | null>(null);

// Sales filters state
const salesFilters = ref({
	dateRange: "",
	channel: "",
	category: "",
	transactionId: "",
});

// Cashier/POS state
const preOrderId = ref("");
const selectedPreOrder = ref<any>(null);
const loyaltyCardId = ref("");
const selectedCustomerLoyalty = ref<any>(null);
const pendingPreOrders = ref<any[]>([]);
const pendingInStoreOrders = ref<any[]>([]);
const showPaymentModal = ref(false);
const paymentOrder = ref<any>(null);
const paymentMethod = ref("Cash");
const amountReceived = ref(0);
const loyaltyPointsToUse = ref(0);

// Transactions modal state
const showTransactionsModal = ref(false);
const transactions = ref<any[]>([]);
const transactionDateFrom = ref("");
const transactionDateTo = ref("");
const loadingTransactions = ref(false);

// Online Pre Orders modal state
const showOnlinePreOrdersModal = ref(false);
const onlinePreOrders = ref<any[]>([]);
const loadingOnlinePreOrders = ref(false);
const preOrderStatusFilter = ref("");
const preOrderDateFilter = ref("");
const isFetchingOnlinePreOrders = ref(false);

// POS Cart state
const posCart = ref<any[]>([]);
const posProductSearch = ref("");
const posCategoryFilter = ref("");
const showSearchDropdown = ref(false);
const posCustomerSearch = ref("");
const selectedPOSCustomer = ref<any>(null);
const showPOSCustomerDropdown = ref(false);
const showAddPOSCustomerModal = ref(false);

// RFID Scanner state
const rfidConnected = ref(false);
const rfidStatus = ref("");
const rfidSocket = ref<WebSocket | null>(null);

// Low Stock Alert state
const showLowStockAlert = ref(false);
const lowStockAlertData = ref<any>(null);
const lowStockAlertsList = ref<any[]>([]);
const showLowStockNotifications = ref(false);

const unreadLowStockCount = computed(() => {
	return lowStockAlertsList.value.filter((alert) => !alert.read).length;
});

const systemSettings = computed({
	get: () => posSettings.value,
	set: (value) => {
		Object.assign(posSettings.value, value);
	},
});
const savingSettings = ref(false);

// Computed - display name
const displayName = computed(() => {
	return userName.value || userEmail.value || "User";
});

// Computed - role badge
const roleBadge = computed(() => {
	if (isAdmin.value) return { text: "Administrator", color: "bg-red-100 text-red-800" };
	if (isManager.value) return { text: "Manager", color: "bg-blue-100 text-blue-800" };
	if (isCashier.value) return { text: "Cashier", color: "bg-green-100 text-green-800" };
	return { text: "User", color: "bg-gray-100 text-gray-800" };
});

// Computed - available tabs based on permissions
// Icon components as templates
const DashboardIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
		}),
	]);

const SalesIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
		}),
	]);

const CashierIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
		}),
	]);

const InventoryIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
		}),
	]);

const CustomersIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
		}),
	]);

const LoyaltyIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
		}),
	]);

const ReportsIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
		}),
	]);

const SettingsIcon = () =>
	h("svg", { class: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, [
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
		}),
		h("path", {
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z",
		}),
	]);

const availableTabs = computed(() => {
	// If user is only a cashier (not admin or manager), show only cashier tab
	if (isCashier.value && !isAdmin.value && !isManager.value) {
		return [
			{
				id: "cashier",
				name: "Cashier / POS",
				route: "/admin/cashier",
				permission: true,
				icon: CashierIcon,
			},
		];
	}

	// Otherwise, show tabs based on permissions
	const tabs = [
		{
			id: "dashboard",
			name: "Dashboard",
			route: "/admin",
			permission: true,
			icon: DashboardIcon,
		},
	];

	if (canAccessAdmin.value || isCashier.value) {
		tabs.push({
			id: "sales",
			name: "Sales",
			route: "/admin/sales",
			permission: true,
			icon: SalesIcon,
		});
	}

	if (canAccessAdmin.value || isCashier.value) {
		tabs.push({
			id: "cashier",
			name: "Cashier / POS",
			route: "/admin/cashier",
			permission: true,
			icon: CashierIcon,
		});
	}

	if (canManageInventory.value) {
		tabs.push({
			id: "inventory",
			name: "Inventory",
			route: "/admin/inventory",
			permission: true,
			icon: InventoryIcon,
		});
	}

	if (canManageCustomers.value) {
		tabs.push({
			id: "customers",
			name: "Customers",
			route: "/admin/customers",
			permission: true,
			icon: CustomersIcon,
		});
	}

	if (canManageLoyalty.value) {
		tabs.push({
			id: "loyalty",
			name: "Loyalty Program",
			route: "/admin/loyalty",
			permission: true,
			icon: LoyaltyIcon,
		});
	}

	if (canViewReports.value) {
		tabs.push({
			id: "reports",
			name: "Reports",
			route: "/admin/reports",
			permission: true,
			icon: ReportsIcon,
		});
	}

	if (isAdmin.value) {
		tabs.push({
			id: "settings",
			name: "Settings",
			route: "/admin/settings",
			permission: true,
			icon: SettingsIcon,
		});
	}

	return tabs.filter((tab) => tab.permission);
});

const totalStockValue = computed(() => {
	return products.value.reduce((sum, product) => {
		return sum + product.price * product.stock_level;
	}, 0);
});

const activeLoyaltyMembers = computed(() => {
	return customers.value.filter((c) => c.loyalty_card).length;
});

const filteredLoyaltyPrograms = computed(() => {
	if (!loyaltySearchQuery.value) {
		return programs.value;
	}

	const searchLower = loyaltySearchQuery.value.toLowerCase();
	return programs.value.filter((program) => {
		const customerName = program.customer_name || program.customer_id || "";
		const rfidTag = program.rfid_tag || "";
		const cardId = program.name || "";

		return (
			customerName.toLowerCase().includes(searchLower) ||
			rfidTag.toLowerCase().includes(searchLower) ||
			cardId.toLowerCase().includes(searchLower)
		);
	});
});

const displayedLoyaltyPrograms = computed(() => {
	return filteredLoyaltyPrograms.value.slice(0, loyaltyDisplayLimit.value);
});

const filteredCustomers = computed(() => {
	return customers.value.filter((customer) => {
		// Search filter
		const searchLower = customerSearchQuery.value.toLowerCase();
		const matchesSearch =
			!searchLower ||
			(customer.name1 && customer.name1.toLowerCase().includes(searchLower)) ||
			(customer.email && customer.email.toLowerCase().includes(searchLower)) ||
			(customer.contact_number &&
				customer.contact_number.toLowerCase().includes(searchLower));

		// Loyalty filter
		const matchesLoyalty =
			customerLoyaltyFilter.value === "all" ||
			(customerLoyaltyFilter.value === "member" && customer.loyalty_card) ||
			(customerLoyaltyFilter.value === "non-member" && !customer.loyalty_card);

		return matchesSearch && matchesLoyalty;
	});
});

const displayedCustomers = computed(() => {
	return filteredCustomers.value.slice(0, customerDisplayLimit.value);
});

const filteredProducts = computed(() => {
	let filtered = products.value;

	if (inventorySearch.value) {
		const search = inventorySearch.value.toLowerCase();
		filtered = filtered.filter(
			(p) =>
				p.name1.toLowerCase().includes(search) ||
				p.sku.toLowerCase().includes(search) ||
				p.description?.toLowerCase().includes(search),
		);
	}

	if (inventoryFilter.value) {
		filtered = filtered.filter((p) => p.category === inventoryFilter.value);
	}

	if (inventoryStockFilter.value) {
		switch (inventoryStockFilter.value) {
			case "in-stock":
				filtered = filtered.filter((p) => p.stock_level > 0);
				break;
			case "low-stock":
				filtered = filtered.filter((p) => p.stock_level < 10 && p.stock_level > 0);
				break;
			case "out-of-stock":
				filtered = filtered.filter((p) => p.stock_level === 0);
				break;
		}
	}

	// Apply sorting
	if (inventorySortBy.value) {
		const [field, order] = inventorySortBy.value.split("-");
		filtered = [...filtered].sort((a, b) => {
			let aVal, bVal;

			if (field === "name") {
				aVal = a.name1.toLowerCase();
				bVal = b.name1.toLowerCase();
			} else if (field === "price") {
				aVal = a.price;
				bVal = b.price;
			} else if (field === "stock") {
				aVal = a.stock_level;
				bVal = b.stock_level;
			}

			if (order === "asc") {
				return aVal > bVal ? 1 : -1;
			} else {
				return aVal < bVal ? 1 : -1;
			}
		});
	}

	return filtered;
});

// Computed - displayed products with load more functionality
const paginatedProducts = computed(() => {
	return filteredProducts.value.slice(0, displayedItemsCount.value);
});

// Computed - check if there are more items to load
const hasMoreProducts = computed(() => {
	return displayedItemsCount.value < filteredProducts.value.length;
});

// Function - load more products
const loadMoreProducts = () => {
	displayedItemsCount.value += 10;
};

// POS Computed properties
const posFilteredProducts = computed(() => {
	let filtered = products.value.filter((p) => p.stock_level > 0);

	if (posProductSearch.value) {
		const search = posProductSearch.value.toLowerCase();
		filtered = filtered.filter(
			(p) =>
				(p.name1 && p.name1.toLowerCase().includes(search)) ||
				(p.name && p.name.toLowerCase().includes(search)) ||
				(p.sku && p.sku.toLowerCase().includes(search)) ||
				(p.category && p.category.toLowerCase().includes(search)),
		);
	}

	if (posCategoryFilter.value) {
		filtered = filtered.filter((p) => p.category === posCategoryFilter.value);
	}

	return filtered;
});

const posFitleredCustomers = computed(() => {
	if (!posCustomerSearch.value) return [];
	const search = posCustomerSearch.value.toLowerCase();
	return customers.value.filter(
		(c) =>
			(c.name1 && c.name1.toLowerCase().includes(search)) ||
			(c.email && c.email.toLowerCase().includes(search)) ||
			(c.phone && c.phone.toLowerCase().includes(search)),
	);
});

const posSubtotal = computed(() => {
	return posCart.value.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

const posTax = computed(() => {
	// Tax: subtotal × tax_rate / 100
	// Example: 100 × 12% = 12
	return getTaxAmount(posSubtotal.value);
});

const posTotal = computed(() => {
	// Total to pay = Vatable Amount (same as subtotal)
	// Customer pays the full amount
	return posSubtotal.value;
});

// Computed - displayed page numbers
// Save system settings
const saveSystemSettings = async () => {
	if (savingSettings.value) return;

	savingSettings.value = true;
	try {
		await call("pos.pos.doctype.pos_settings.pos_settings.save_pos_settings", {
			settings: posSettings.value,
		});

		// Force refresh the POS settings to get updated values from backend
		await refetchPOSSettings(true);

		showSuccess("Settings saved successfully!");
	} catch (error: any) {
		console.error("Error saving settings:", error);
		showError(error?.message || "Failed to save settings");
	} finally {
		savingSettings.value = false;
	}
};

// Lazy load data based on active tab
const loadedTabs = ref<Set<string>>(new Set());
const loadingTabs = ref<Set<string>>(new Set());

const loadTabData = async (tab: string) => {
	// Skip if already loaded
	if (loadedTabs.value.has(tab)) {
		return;
	}

	// Skip if currently loading
	if (loadingTabs.value.has(tab)) {
		return;
	}

	loadingTabs.value.add(tab);

	try {
		switch (tab) {
			case "dashboard":
				await Promise.all([
					products.value.length === 0 ? fetchProducts() : Promise.resolve(),
					sales.value.length === 0 ? fetchSales() : Promise.resolve(),
					programs.value.length === 0 ? fetchLoyaltyPrograms() : Promise.resolve(),
					canManageCustomers.value && topCustomers.value.length === 0
						? getTopCustomers(5).then((result) => {
								topCustomers.value = result;
							})
						: Promise.resolve(),
					canManageInventory.value && inventoryValue.value === 0
						? getInventoryValue().then((result) => {
								inventoryValue.value = result;
							})
						: Promise.resolve(),
				]);
				break;

			case "reports":
				await Promise.all([
					sales.value.length === 0 ? fetchSales() : Promise.resolve(),
					products.value.length === 0 ? fetchProducts() : Promise.resolve(),
					fetchPaymentsData(),
				]);
				break;

			case "inventory":
				if (products.value.length === 0) {
					await fetchProducts();
				}
				if (canManageInventory.value) {
					await fetchStockAlerts().then((result) => {
						stockAlerts.value = result;
					});
				}
				break;

			case "cashier":
			case "pos":
				await Promise.all([
					products.value.length === 0 ? fetchProducts() : Promise.resolve(),
					customers.value.length === 0 ? fetchCustomers() : Promise.resolve(),
				]);
				if (canAccessAdmin.value || isCashier.value) {
					await loadPendingOrders();
				}
				break;

			case "customers":
				if (customers.value.length === 0) {
					await fetchCustomers();
				}
				break;

			case "orders":
				await Promise.all([fetchInStoreOrders(), fetchOnlinePreOrders()]);
				break;

			case "loyalty":
				await Promise.all([
					customers.value.length === 0 ? fetchCustomers() : Promise.resolve(),
					programs.value.length === 0 ? fetchLoyaltyPrograms() : Promise.resolve(),
				]);
				break;

			case "sales":
				if (sales.value.length === 0) {
					await fetchSales();
				}
				break;
		}

		loadedTabs.value.add(tab);
	} catch (error) {
		console.error(`Error loading ${tab} data:`, error);
	} finally {
		loadingTabs.value.delete(tab);
	}
};

// Fetch all data on mount
onMounted(async () => {
	// Initialize user role
	initializeRole();

	// Redirect cashier-only users to cashier tab
	if (isCashier.value && !isAdmin.value && !isManager.value) {
		if (route.path === "/admin" || route.path === "/rg28-pos/admin") {
			router.push({ name: "AdminCashier" });
			return;
		}
	}

	// Check if returning from payment - clear loyalty card
	const clearLoyaltyCard = sessionStorage.getItem("clear_loyalty_card");

	if (clearLoyaltyCard === "true") {
		loyaltyCardId.value = "";
		selectedCustomerLoyalty.value = null;
		sessionStorage.removeItem("clear_loyalty_card");

		// Also clear any leftover balance update data
		sessionStorage.removeItem("updated_loyalty_balance");
		sessionStorage.removeItem("loyalty_card_id");

		console.log("Loyalty card cleared after payment");
	}

	// Load notifications from database
	await fetchLowStockNotifications();

	// Only load data for the current active tab
	await loadTabData(activeTab.value as string);
});

onUnmounted(() => {
	cleanupRFID();
});

// Watch for route changes to refresh data when navigating between tabs
watch(
	() => route.path,
	async (newPath, oldPath) => {
		console.log("Route changed from", oldPath, "to", newPath);

		// If navigating to dashboard tab (either /admin or /admin/)
		if (
			(newPath === "/admin" || newPath === "/rg28-pos/admin") &&
			oldPath &&
			oldPath !== newPath
		) {
			console.log("Returning to dashboard, refreshing data...");
			// Clear cache for dashboard to reload fresh data
			loadedTabs.value.delete("dashboard");
			await loadTabData("dashboard");
		}
	},
);

// Watch for tab changes to reset customer form
watch(activeTab, async (newTab, oldTab) => {
	if (oldTab === "customers" && newTab !== "customers") {
		// Reset customer form when navigating away from customers tab
		if (showAddCustomerForm.value || editingCustomer.value) {
			cancelCustomerForm();
		}
	}

	// Check if we need to refresh products after payment
	if (newTab === "cashier" && sessionStorage.getItem("payment_success")) {
		sessionStorage.removeItem("payment_success");
		// Force refresh products to get updated stock levels
		await fetchProducts();
	}

	// Lazy load data for the new tab
	if (newTab && typeof newTab === "string") {
		await loadTabData(newTab);
	}
});

// Reset displayed items count when filters change
watch([inventorySearch, inventoryFilter, inventoryStockFilter, inventorySortBy], () => {
	displayedItemsCount.value = 10;
});

// Toggle sort direction
const toggleSort = (field: string) => {
	const currentField = inventorySortBy.value.split("-")[0];
	const currentOrder = inventorySortBy.value.split("-")[1];

	if (currentField === field) {
		// Toggle between asc and desc
		inventorySortBy.value = currentOrder === "asc" ? `${field}-desc` : `${field}-asc`;
	} else {
		// Set new field with ascending order
		inventorySortBy.value = `${field}-asc`;
	}
};

const newProduct = ref({
	search: "",
	vat: "",
	bottle: "",
});

// Methods
const setActiveTab = (tab: string) => {
	const routes: { [key: string]: string } = {
		dashboard: "/admin",
		sales: "/admin/sales",
		cashier: "/admin/cashier",
		inventory: "/admin/inventory",
		customers: "/admin/customers",
		loyalty: "/admin/loyalty",
		reports: "/admin/reports",
		settings: "/admin/settings",
	};
	router.push(routes[tab] || "/admin");
};

const logout = () => {
	showLogoutConfirm.value = true;
};

const confirmLogout = () => {
	showLogoutConfirm.value = false;
	session.logout.submit().then(() => {
		router.push({ name: "Login" });
	});
};

const addProductToSale = () => {
	console.log("Adding product to sale:", newProduct.value.search);
};

const addVATProduct = () => {
	console.log("Adding VAT product:", newProduct.value.vat);
};

const completeSale = () => {
	console.log("Completing sale");
};

const createOrder = () => {
	console.log("Creating order");
};

const editProduct = (product: any) => {
	selectedProduct.value = { ...product };
	showEditProductModal.value = true;
};

const confirmDeleteProduct = (product: any) => {
	selectedProduct.value = product;
	showDeleteConfirm.value = true;
};

const handleProductImageSuccess = (file: any, isEdit = false) => {
	if (file?.file_url) {
		if (isEdit && selectedProduct.value) {
			selectedProduct.value.product_image = file.file_url;
		} else {
			productForm.value.product_image = file.file_url;
		}
		showSuccess("Image uploaded successfully!");
	}
};

const addNewProduct = async () => {
	try {
		// Validate required fields
		if (!productForm.value.name1 || !productForm.value.sku) {
			showError("Product name and SKU are required");
			return;
		}

		// Check if SKU already exists
		const existingProduct = products.value.find((p) => p.sku === productForm.value.sku);
		if (existingProduct) {
			showError("A product with this SKU already exists");
			return;
		}

		// Call the API to create the product
		const result = await call("pos.api.create_product", {
			product_data: {
				name1: productForm.value.name1,
				sku: productForm.value.sku,
				category: productForm.value.category || "Uncategorized",
				stock_level: Math.max(0, productForm.value.stock_level || 0),
				price: productForm.value.price || 0,
				description: productForm.value.description || "",
				product_image: productForm.value.product_image || "",
				reorder_threshold: productForm.value.reorder_threshold || 10,
				supplier: productForm.value.supplier || "",
			},
		});

		if (result.success) {
			// Reload products from database
			await fetchProducts();

			// Reset form
			productForm.value = {
				name1: "",
				sku: "",
				category: "",
				stock_level: 0,
				price: 0,
				description: "",
				product_image: "",
				reorder_threshold: 10,
				supplier: "",
			};

			// Close modal
			showAddProductModal.value = false;

			// Show success message
			showSuccess("Product added successfully!");
		} else {
			showError(`Failed to add product: ${result.message}`);
		}
	} catch (error: any) {
		console.error("Error adding product:", error);
		showError(error?.message || "Failed to add product");
	}
};

const addNewCustomer = async () => {
	try {
		// Validate required fields
		if (!customerForm.value.name1 || !customerForm.value.email) {
			showError("Customer name and email are required");
			return;
		}

		// Check if email already exists
		const existingCustomer = customers.value.find((c) => c.email === customerForm.value.email);
		if (existingCustomer) {
			showError("A customer with this email already exists");
			return;
		}

		// Call the API to create the customer
		const result = await call("pos.api.create_customer_account", {
			full_name: customerForm.value.name1,
			email: customerForm.value.email,
			phone: customerForm.value.phone || null,
			password: "rg28@pos", // Default password
			enroll_loyalty: customerForm.value.enroll_loyalty,
			rfid_tag:
				customerForm.value.enroll_loyalty && customerForm.value.rfid_verified
					? customerForm.value.rfid_tag
					: null,
		});
		if (result && result.success && result.customer) {
			// Show success message
			if (customerForm.value.enroll_loyalty && customerForm.value.rfid_tag) {
				showSuccess("Customer added with loyalty card and RFID linked!");
			} else if (customerForm.value.enroll_loyalty) {
				showSuccess("Customer added with loyalty card!");
			} else {
				showSuccess("Customer added successfully!");
			}
			customerForm.value = {
				name1: "",
				email: "",
				phone: "",
				customer_type: "Individual",
				enroll_loyalty: false,
				rfid_tag: "",
				rfid_verified: false,
				rfid_error: "",
			};
			// Close form
			showAddCustomerForm.value = false; // Refresh customers list
			await fetchCustomers();
		} else {
			showError("Failed to add customer");
		}
	} catch (error: any) {
		console.error("Error adding customer:", error);
		showError(error?.message || "Failed to add customer");
	}
};

const editCustomer = (customer: any) => {
	editingCustomer.value = { ...customer };
	console.log("Editing customer:", customer);
	console.log("Customer name1:", customer.name1, "Type:", typeof customer.name1);
	customerForm.value = {
		name1: String(customer.name1 || ""),
		email: String(customer.email || customer.user_account || ""),
		phone: String(customer.phone || customer.contact_number || ""),
		customer_type: String(customer.customer_type || "Individual"),
		enroll_loyalty: customer.loyalty_card ? true : false,
		rfid_tag: String(customer.rfid_tag || ""),
		rfid_verified: false,
		rfid_error: "",
	};
	console.log("CustomerForm after load:", customerForm.value);
	showAddCustomerForm.value = true;
};

const updateCustomer = async () => {
	try {
		if (!editingCustomer.value) return;

		// Validate required fields
		if (!customerForm.value.name1) {
			showError("Customer name is required");
			return;
		}

		console.log("Updating customer:", {
			customer_name: editingCustomer.value.name,
			full_name: customerForm.value.name1,
			email: customerForm.value.email,
			phone: customerForm.value.phone || null,
			customer_type: customerForm.value.customer_type,
		});

		const result = await call("pos.api.update_customer_account", {
			customer_name: editingCustomer.value.name,
			full_name: customerForm.value.name1,
			email: customerForm.value.email || null,
			phone: customerForm.value.phone || null,
			customer_type: customerForm.value.customer_type,
		});

		console.log("Update result:", result);

		if (result && result.success) {
			try {
				const customerData = await call("frappe.client.get", {
					doctype: "Customer",
					name: editingCustomer.value.name,
				});

				// Handle loyalty card removal
				if (!customerForm.value.enroll_loyalty && customerData.loyalty_card) {
					// First, clear loyalty_card reference from Customer (must do this before deleting)
					await call("frappe.client.set_value", {
						doctype: "Customer",
						name: editingCustomer.value.name,
						fieldname: "loyalty_card",
						value: "",
					});

					// Then delete the loyalty card
					await call("frappe.client.delete", {
						doctype: "Loyalty Card",
						name: customerData.loyalty_card,
					});
				}
				// Handle loyalty card creation or update
				else if (customerForm.value.enroll_loyalty) {
					if (customerData.loyalty_card) {
						// Update existing loyalty card RFID if provided and verified
						if (customerForm.value.rfid_tag && customerForm.value.rfid_verified) {
							await call("frappe.client.set_value", {
								doctype: "Loyalty Card",
								name: customerData.loyalty_card,
								fieldname: "rfid_tag",
								value: customerForm.value.rfid_tag.trim(),
							});
						}
					} else {
						// Create new loyalty card if enrolling and doesn't have one
						const loyaltyCardDoc: any = {
							doctype: "Loyalty Card",
							customer_id: editingCustomer.value.name,
							points_balance: "0",
						};

						if (customerForm.value.rfid_tag && customerForm.value.rfid_verified) {
							loyaltyCardDoc.rfid_tag = customerForm.value.rfid_tag.trim();
						}

						const newLoyaltyCard = await call("frappe.client.insert", {
							doc: loyaltyCardDoc,
						});

						// Link the loyalty card to the customer
						if (newLoyaltyCard && newLoyaltyCard.name) {
							await call("frappe.client.set_value", {
								doctype: "Customer",
								name: editingCustomer.value.name,
								fieldname: "loyalty_card",
								value: newLoyaltyCard.name,
							});
						}
					}
				}
			} catch (loyaltyError: any) {
				console.error("Error managing loyalty card:", loyaltyError);
				showError(loyaltyError?.message || "Error managing loyalty card");
			}

			// Clear form data immediately
			customerForm.value.name1 = "";
			customerForm.value.email = "";
			customerForm.value.phone = "";
			customerForm.value.customer_type = "Individual";
			customerForm.value.enroll_loyalty = false;
			customerForm.value.rfid_tag = "";
			customerForm.value.rfid_verified = false;
			customerForm.value.rfid_error = "";

			showSuccess("Customer updated successfully!");

			// Update the customers list directly
			const customerIndex = customers.value.findIndex(
				(c: any) => c.name === editingCustomer.value.name,
			);
			if (customerIndex !== -1) {
				// Fetch the updated customer data
				const updatedCustomer = await call("frappe.client.get", {
					doctype: "Customer",
					name: editingCustomer.value.name,
				});
				customers.value[customerIndex] = updatedCustomer;
			}

			// Close form and reset editing state
			showAddCustomerForm.value = false;
			editingCustomer.value = null;
		} else {
			showError("Failed to update customer");
		}
	} catch (error: any) {
		console.error("Error updating customer:", error);
		showError(error?.message || "Failed to update customer");
	}
};

const showAddConfirmation = () => {
	customerConfirmTitle.value = "Confirm Customer Creation";
	customerConfirmMessage.value = `Are you sure you want to add ${customerForm.value.name1}?`;
	customerConfirmAction.value = addNewCustomer;
	showCustomerConfirmDialog.value = true;
};

const showUpdateConfirmation = () => {
	customerConfirmTitle.value = "Confirm Customer Update";
	customerConfirmMessage.value = `Are you sure you want to update ${customerForm.value.name1}?`;
	customerConfirmAction.value = updateCustomer;
	showCustomerConfirmDialog.value = true;
};

const confirmCustomerAction = async () => {
	showCustomerConfirmDialog.value = false;
	if (customerConfirmAction.value) {
		await customerConfirmAction.value();
		customerConfirmAction.value = null;
	}
};

const disableCustomer = async () => {
	try {
		if (!editingCustomer.value) return;

		// Disable the user account
		const result = await call("frappe.client.set_value", {
			doctype: "User",
			name: editingCustomer.value.user_account,
			fieldname: "enabled",
			value: 0,
		});

		if (result) {
			showSuccess("Customer account has been disabled");
			await fetchCustomers();
			cancelCustomerForm();
		} else {
			showError("Failed to disable customer account");
		}
	} catch (error: any) {
		console.error("Error disabling customer:", error);
		showError(error?.message || "Failed to disable customer");
	}
};

const showDisableConfirmation = () => {
	if (!editingCustomer.value) return;

	customerConfirmTitle.value = "Disable Customer Account";
	customerConfirmMessage.value = `Are you sure you want to disable the account for ${editingCustomer.value.name1}? The customer will not be able to log in after this action.`;
	customerConfirmAction.value = disableCustomer;
	showCustomerConfirmDialog.value = true;
};

const enableCustomer = async () => {
	try {
		if (!editingCustomer.value) return;

		// Enable the user account
		const result = await call("frappe.client.set_value", {
			doctype: "User",
			name: editingCustomer.value.user_account,
			fieldname: "enabled",
			value: 1,
		});

		if (result) {
			showSuccess("Customer account has been enabled");
			await fetchCustomers();
			cancelCustomerForm();
		} else {
			showError("Failed to enable customer account");
		}
	} catch (error: any) {
		console.error("Error enabling customer:", error);
		showError(error?.message || "Failed to enable customer");
	}
};

const showEnableConfirmation = () => {
	if (!editingCustomer.value) return;

	customerConfirmTitle.value = "Enable Customer Account";
	customerConfirmMessage.value = `Are you sure you want to enable the account for ${editingCustomer.value.name1}? The customer will be able to log in again.`;
	customerConfirmAction.value = enableCustomer;
	showCustomerConfirmDialog.value = true;
};

const cancelCustomerForm = async () => {
	showAddCustomerForm.value = false;
	editingCustomer.value = null;
	// Wait for next tick then reset the form completely
	await nextTick();
	customerForm.value = {
		name1: "",
		email: "",
		phone: "",
		customer_type: "Individual",
		enroll_loyalty: false,
		rfid_tag: "",
		rfid_verified: false,
		rfid_error: "",
	};
};
const deleteProduct = async () => {
	if (!selectedProduct.value) return;
	try {
		const result = await call("pos.api.delete_product", {
			sku: selectedProduct.value.sku,
		});

		if (result.success) {
			const index = products.value.findIndex((p) => p.sku === selectedProduct.value.sku);
			if (index !== -1) {
				products.value.splice(index, 1);
				showSuccess("Product deleted successfully!");
			}
		} else {
			showError(result.message || "Failed to delete product");
		}

		showDeleteConfirm.value = false;
		selectedProduct.value = null;
	} catch (error: any) {
		console.error("Error deleting product:", error);
		showError(error?.message || "Failed to delete product");
	}
};

const saveProductChanges = async () => {
	if (!selectedProduct.value) return;

	try {
		const result = await call("pos.api.update_product", {
			sku: selectedProduct.value.sku,
			product_data: {
				name1: selectedProduct.value.name1,
				sku: selectedProduct.value.sku,
				category: selectedProduct.value.category,
				stock_level: Math.max(0, selectedProduct.value.stock_level || 0),
				price: selectedProduct.value.price,
				description: selectedProduct.value.description,
				product_image: selectedProduct.value.product_image,
				reorder_threshold: selectedProduct.value.reorder_threshold || 10,
				supplier: selectedProduct.value.supplier || "",
			},
		});

		if (result.success) {
			const index = products.value.findIndex((p) => p.sku === selectedProduct.value.sku);
			if (index !== -1) {
				products.value[index] = { ...selectedProduct.value };
			}

			showEditProductModal.value = false;
			selectedProduct.value = null;

			// Show success message
			showSuccess("Product updated successfully!");
		} else {
			showError(`Failed to update product: ${result.message}`);
		}
	} catch (error: any) {
		console.error("Error saving product:", error);
		showError(error?.message || "An error occurred while saving the product");
	}
};

const applySalesFilters = () => {
	console.log("Applying sales filters:", salesFilters.value);
};

const handleRFIDScanned = (data: any) => {
	if (showAddCustomerForm.value && customerForm.value.enroll_loyalty && data.card_uid) {
		console.log("[AdminDashboard] Processing RFID for new customer enrollment");
		console.log("[AdminDashboard] Card registered status:", data.registered);

		// For new customer enrollment, we want UNREGISTERED cards
		if (data.registered === true) {
			// Card is already registered to another customer
			customerForm.value.rfid_tag = "";
			customerForm.value.rfid_verified = false;
			customerForm.value.rfid_error = `Card already registered to ${data.customer?.display_name || "another customer"}`;
			showError("RFID Card Already Registered", customerForm.value.rfid_error);
		} else if (data.registered === false) {
			console.log("[AdminDashboard] Setting RFID tag:", data.card_uid);
			customerForm.value.rfid_tag = data.card_uid;
			customerForm.value.rfid_verified = true;
			customerForm.value.rfid_error = "";
			showSuccess("RFID Card Ready", "Card scanned and verified for enrollment");
		}
		return;
	}

	if (activeTab.value !== "cashier") return;

	if (data.success && data.customer && data.card_uid) {
		loyaltyCardId.value = data.card_uid;

		// Set loyalty info
		selectedCustomerLoyalty.value = {
			name: data.customer.loyalty_card,
			total_points: parseInt(data.customer.loyalty_points) || 0,
			tier: "Bronze", // Default tier, could be enhanced
			customer_name: data.customer.display_name,
		};

		// Show success notification
		showSuccess(
			"Loyalty Card Scanned",
			`${data.customer.display_name} - ${data.customer.loyalty_points || 0} points`,
			4000,
		);
	} else if (!data.success || !data.registered) {
		// Show error notification for unregistered card
		showError(
			"RFID Card Not Registered",
			data.message || `Card ${data.card_uid} is not linked to any loyalty account`,
			5000,
		);
	}
};

useSocketEvent("rfid_card_scanned", handleRFIDScanned);
console.log("[AdminDashboard] Registered RFID socket event listener", handleRFIDScanned);

// Handle low stock alerts
const handleLowStockAlert = (data: any) => {
	console.log("[AdminDashboard] Low stock alert received:", data);

	// Fetch latest notifications from database to ensure sync
	fetchLowStockNotifications();

	// Show popup for immediate alert (only for admin/manager, not cashier-only users)
	if (!isCashier.value || isAdmin.value || isManager.value) {
		lowStockAlertData.value = data;
		showLowStockAlert.value = true;
	}

	// Also refresh products list if on inventory tab
	if (activeTab.value === "inventory") {
		fetchProducts();
	}
};

const fetchLowStockNotifications = async () => {
	try {
		const response = await call(
			"pos.pos.doctype.products.products.get_low_stock_notifications",
		);

		// Transform response to match expected format
		const notifications = response.map((notif: any) => ({
			id: notif.id,
			product_name: notif.product_name,
			sku: notif.sku,
			stock_level: notif.stock_level,
			reorder_threshold: notif.reorder_threshold,
			category: notif.category,
			timestamp: notif.timestamp,
			read: notif.read === 1,
			notification_id: notif.id,
		}));

		lowStockAlertsList.value = notifications;
	} catch (error) {
		console.error("Error fetching notifications:", error);
	}
};

const markAlertAsRead = async (alertId: string) => {
	try {
		await call("pos.pos.doctype.products.products.mark_notification_read", {
			notification_id: alertId,
		});

		// Update local state
		const alert = lowStockAlertsList.value.find((a) => a.id === alertId);
		if (alert) {
			alert.read = true;
		}
	} catch (error) {
		console.error("Error marking notification as read:", error);
	}
};

const markAllAlertsAsRead = async () => {
	try {
		await call("pos.pos.doctype.products.products.mark_all_notifications_read");

		// Update local state
		lowStockAlertsList.value.forEach((alert) => {
			alert.read = true;
		});
	} catch (error) {
		console.error("Error marking all notifications as read:", error);
	}
};

const clearAlert = async (alertId: string) => {
	try {
		await call("pos.pos.doctype.products.products.delete_notification", {
			notification_id: alertId,
		});

		// Update local state
		lowStockAlertsList.value = lowStockAlertsList.value.filter((a) => a.id !== alertId);
	} catch (error) {
		console.error("Error deleting notification:", error);
	}
};

const clearAllAlerts = async () => {
	try {
		await call("pos.pos.doctype.products.products.delete_all_notifications");

		// Update local state
		lowStockAlertsList.value = [];
		showLowStockNotifications.value = false;
	} catch (error) {
		console.error("Error deleting all notifications:", error);
	}
};

useSocketEvent("low_stock_alert", handleLowStockAlert);
console.log("[AdminDashboard] Registered low stock alert listener");

const verifyLoyaltyCard = async () => {
	if (!loyaltyCardId.value || loyaltyCardId.value.trim() === "") {
		selectedCustomerLoyalty.value = null;
		return;
	}

	try {
		// Call API to verify the card UID
		const result = await call("pos.api.verify_rfid_card", {
			card_uid: loyaltyCardId.value.trim(),
		});

		if (result.success && result.customer) {
			selectedCustomerLoyalty.value = {
				name: result.customer.loyalty_card,
				total_points: parseInt(result.customer.loyalty_points) || 0,
				tier: "Bronze",
				customer_name: result.customer.display_name,
			};
		} else {
			selectedCustomerLoyalty.value = null;
			showError(result.message || "Loyalty card not found");
		}
	} catch (error: any) {
		console.error("Error verifying loyalty card:", error);
		selectedCustomerLoyalty.value = null;
		showError(error?.message || "Error verifying loyalty card");
	}
};

const clearLoyaltyCard = () => {
	loyaltyCardId.value = "";
	selectedCustomerLoyalty.value = null;
};

const selectPOSCustomer = (customer: any) => {
	selectedPOSCustomer.value = customer;
	posCustomerSearch.value = "";
	showPOSCustomerDropdown.value = false;
};

const clearPOSCustomer = () => {
	selectedPOSCustomer.value = null;
	posCustomerSearch.value = "";
	showPOSCustomerDropdown.value = false;
};

const openPOSAddCustomerModal = () => {
	showPOSCustomerDropdown.value = false;
	showAddPOSCustomerModal.value = true;
	// Reset the customer form
	customerForm.value = {
		name1: "",
		email: "",
		phone: "",
		customer_type: "Individual",
		enroll_loyalty: false,
		rfid_tag: "",
		rfid_verified: false,
		rfid_error: "",
	};
};

const addCustomerFromPOS = async () => {
	try {
		// Validate inputs
		if (!customerForm.value.name1 || !customerForm.value.email) {
			showError("Full name and email are required");
			return;
		}

		// Check if customer already exists
		const existingCustomer = customers.value.find((c) => c.email === customerForm.value.email);
		if (existingCustomer) {
			showError("A customer with this email already exists");
			return;
		}

		// Call the API to create the customer
		const result = await call("pos.api.create_customer_account", {
			full_name: customerForm.value.name1,
			email: customerForm.value.email,
			phone: customerForm.value.phone || null,
			password: "rg28@pos", // Default password
			enroll_loyalty: customerForm.value.enroll_loyalty,
			rfid_tag: null, // No RFID in quick add from POS
		});

		if (result && result.success && result.customer) {
			showSuccess("Customer created and selected for this transaction");

			// Refresh customers and select the new one
			await fetchCustomers();
			const newCustomer = customers.value.find((c) => c.email === customerForm.value.email);
			if (newCustomer) {
				selectPOSCustomer(newCustomer);
			}

			// Close modal
			showAddPOSCustomerModal.value = false;
			customerForm.value = {
				name1: "",
				email: "",
				phone: "",
				customer_type: "Individual",
				enroll_loyalty: false,
				rfid_tag: "",
				rfid_verified: false,
				rfid_error: "",
			};
		} else {
			showError("Failed to create customer");
		}
	} catch (error: any) {
		console.error("Error adding customer from POS:", error);
		showError(error?.message || "Failed to create customer");
	}
};

// Verify RFID card for new customer enrollment
const verifyNewLoyaltyCard = async () => {
	if (!customerForm.value.rfid_tag || customerForm.value.rfid_tag.trim() === "") {
		customerForm.value.rfid_verified = false;
		customerForm.value.rfid_error = "";
		return;
	}

	try {
		// Check if this RFID is already used
		const existingCards = await call("frappe.client.get_list", {
			doctype: "Loyalty Card",
			filters: { rfid_tag: customerForm.value.rfid_tag.trim() },
			fields: ["name", "customer"],
			limit: 1,
		});

		if (existingCards && existingCards.length > 0) {
			customerForm.value.rfid_verified = false;
			customerForm.value.rfid_error =
				"This RFID card is already registered to another customer";
		} else {
			customerForm.value.rfid_verified = true;
			customerForm.value.rfid_error = "";
		}
	} catch (error: any) {
		console.error("Error verifying RFID card:", error);
		customerForm.value.rfid_verified = false;
		customerForm.value.rfid_error = "Error verifying card";
	}
};

// Pre-Order Methods
const loadPreOrder = async () => {
	if (!preOrderId.value || preOrderId.value.trim() === "") {
		selectedPreOrder.value = null;
		return;
	}

	try {
		// Check if this pre-order is already loaded to prevent duplicates
		if (
			selectedPreOrder.value &&
			selectedPreOrder.value.order_id === preOrderId.value.trim()
		) {
			return; // Already loaded, don't add items again
		}

		// Get pre-order details
		const result = await call("pos.api.get_pre_order_details", {
			order_id: preOrderId.value.trim(),
		});

		if (result && result.order_id) {
			selectedPreOrder.value = result;

			// Get ordered items details
			const orderedItems = await call("pos.api.get_list_ignore_permissions", {
				doctype: "Ordered Item",
				filters: { online_pre_order: result.order_id },
				fields: ["product_id", "quality", "subtotal"],
			});

			// Add items to cart
			for (const item of orderedItems) {
				// Find product by SKU
				const product = products.value.find((p) => p.sku === item.product_id);

				if (product) {
					const existingItem = posCart.value.find(
						(cartItem) => cartItem.sku === product.sku,
					);

					if (existingItem) {
						// Update quantity
						const newQuantity = existingItem.quantity + (item.quality || 1);
						if (newQuantity <= product.stock_level) {
							existingItem.quantity = newQuantity;
						} else {
							showError(`Cannot add more ${product.name1} than available stock`);
						}
					} else {
						posCart.value.push({
							sku: product.sku,
							name: product.name,
							name1: product.name1,
							price: product.price,
							quantity: item.quality || 1,
							stock_level: product.stock_level,
							product_image: product.product_image,
						});
					}
				} else {
					console.warn(`Product not found for SKU: ${item.product_id}`);
				}
			}

			showSuccess(`Pre-order ${result.order_id} loaded successfully`);
		} else {
			showError("Pre-order not found");
			selectedPreOrder.value = null;
		}
	} catch (error: any) {
		console.error("Error loading pre-order:", error);
		showError(error?.message || "Error loading pre-order");
		selectedPreOrder.value = null;
	}
};

const clearPreOrder = () => {
	preOrderId.value = "";
	selectedPreOrder.value = null;
	selectedPOSCustomer.value = null; // Clear the customer when clearing pre-order
};

const hideSearchDropdown = () => {
	setTimeout(() => {
		showSearchDropdown.value = false;
	}, 200);
};

const addToCart = (product: any) => {
	if (product.stock_level <= 0) {
		showError("Product is out of stock");
		return;
	}

	const existingItem = posCart.value.find((item) => item.sku === product.sku);

	if (existingItem) {
		if (existingItem.quantity < product.stock_level) {
			existingItem.quantity++;
		} else {
			showError("Cannot add more than available stock");
		}
	} else {
		posCart.value.push({
			...product,
			quantity: 1,
		});
	}

	showSearchDropdown.value = false;
};

const removeFromCart = (sku: string) => {
	posCart.value = posCart.value.filter((item) => item.sku !== sku);
};

const increaseQuantity = (sku: string) => {
	const item = posCart.value.find((i) => i.sku === sku);
	if (item && item.quantity < item.stock_level) {
		item.quantity++;
	}
};

const decreaseQuantity = (sku: string) => {
	const item = posCart.value.find((i) => i.sku === sku);
	if (item) {
		if (item.quantity > 1) {
			item.quantity--;
		} else {
			removeFromCart(sku);
		}
	}
};

const clearPOSCart = () => {
	if (posCart.value.length > 0) {
		if (confirm("Clear all items from cart?")) {
			posCart.value = [];
			// Also clear related fields
			preOrderId.value = "";
			selectedPreOrder.value = null;
			loyaltyCardId.value = "";
			selectedPOSCustomer.value = null;
		}
	}
};

const proceedToPayment = () => {
	if (posCart.value.length === 0) {
		showError("Cart is empty");
		return;
	}

	const paymentData = {
		items: posCart.value,
		subtotal: posSubtotal.value,
		tax: posTax.value,
		total: posTotal.value,
		loyalty: selectedCustomerLoyalty.value,
		loyaltyCardId: loyaltyCardId.value,
		preOrder: selectedPreOrder.value,
		customer: selectedPOSCustomer.value, // Add selected POS customer
		customerName:
			selectedPOSCustomer.value?.name1 ||
			selectedPreOrder.value?.customer_name || // Add pre-order customer
			selectedCustomerLoyalty.value?.customer_name ||
			null,
		customerEmail:
			selectedPOSCustomer.value?.email ||
			selectedPreOrder.value?.customer_email || // Add pre-order customer email
			selectedCustomerLoyalty.value?.customer_email ||
			null,
	};

	sessionStorage.setItem("paymentData", JSON.stringify(paymentData));
	router.push({ name: "PaymentPage" });
};

const loadPendingOrders = async () => {
	try {
		const preOrders = await call("pos.api.get_list_ignore_permissions", {
			doctype: "Online Pre Order",
			filters: { claimed: 0 },
			fields: ["name", "user_account", "ordered_item", "date", "payment", "claimed"],
			limit_page_length: 50,
		});
		pendingPreOrders.value = preOrders;
	} catch (error: any) {
		console.error("Error loading online pre orders:", error);
		pendingPreOrders.value = [];
	}

	try {
		const inStoreOrders = await call("pos.api.get_list_ignore_permissions", {
			doctype: "In Store Order",
			filters: [["payment", "in", ["", "Pending", "Unpaid"]]],
			fields: ["name", "customer", "order_date", "subtotal", "payment"],
			limit_page_length: 50,
		});
		pendingInStoreOrders.value = inStoreOrders;
	} catch (error: any) {
		console.error("Error loading in-store orders:", error);
		pendingInStoreOrders.value = [];
	}
};

const disconnectRFID = () => {
	if (rfidSocket.value) {
		rfidSocket.value.close();
		rfidSocket.value = null;
	}
	rfidConnected.value = false;
	rfidStatus.value = "";
};

const cleanupRFID = () => {
	disconnectRFID();
};

// Transactions Functions
const openTransactionsModal = async () => {
	showTransactionsModal.value = true;
	// Clear date filters to show all transactions by default
	transactionDateFrom.value = "";
	transactionDateTo.value = "";

	await fetchTransactions();
};

const fetchTransactions = async () => {
	try {
		loadingTransactions.value = true;

		console.log("Fetching transactions...");
		console.log("Date from:", transactionDateFrom.value);
		console.log("Date to:", transactionDateTo.value);

		const result = await call("pos.api.get_payment_transactions", {
			date_from: transactionDateFrom.value || null,
			date_to: transactionDateTo.value || null,
			limit: 100,
		});

		console.log("Transactions result:", result);
		transactions.value = result || [];
		console.log("Transactions value set to:", transactions.value.length, "records");
	} catch (error: any) {
		console.error("Error fetching transactions:", error);
		showError(error?.message || "Failed to load transactions");
		transactions.value = [];
	} finally {
		loadingTransactions.value = false;
	}
};

const clearTransactionFilters = async () => {
	transactionDateFrom.value = "";
	transactionDateTo.value = "";
	await fetchTransactions();
};

// Online Pre Orders Functions
const openOnlinePreOrdersModal = async () => {
	// Reset filters when opening modal
	preOrderStatusFilter.value = "";
	preOrderDateFilter.value = "";
	isFetchingOnlinePreOrders.value = false;
	showOnlinePreOrdersModal.value = true;
	await fetchOnlinePreOrdersForModal();
};

const fetchOnlinePreOrdersForModal = async () => {
	if (isFetchingOnlinePreOrders.value) {
		console.log("Already fetching, skipping");
		return;
	}

	isFetchingOnlinePreOrders.value = true;
	loadingOnlinePreOrders.value = true;

	try {
		const filters: any = {};

		// Add status filter
		if (preOrderStatusFilter.value !== "") {
			filters.claimed = preOrderStatusFilter.value;
		}

		// Add date filter
		if (preOrderDateFilter.value) {
			filters.date = preOrderDateFilter.value;
		}

		const result = await call("pos.api.get_list_ignore_permissions", {
			doctype: "Online Pre Order",
			fields: ["name", "date", "creation", "user_account", "expiry", "claimed", "payment"],
			filters: filters,
			order_by: "creation desc",
			limit_page_length: 50,
		});

		// For each order, fetch the ordered items and calculate totals
		const ordersWithDetails = [];
		for (const order of result || []) {
			// Get ordered items
			const items = await call("pos.api.get_list_ignore_permissions", {
				doctype: "Ordered Item",
				filters: [["online_pre_order", "=", order.name]],
				fields: ["product_id", "quality", "subtotal"],
			});

			// Get product names for each item - use product_id as fallback
			const itemsWithNames = [];
			for (const item of items) {
				itemsWithNames.push({
					product_id: item.product_id,
					product_name: item.product_id, // Use product_id as product name
					quantity: item.quality,
					total_price: item.subtotal,
				});
			}

			// Calculate total amount
			const totalAmount = itemsWithNames.reduce(
				(sum, item) => sum + (item.total_price || 0),
				0,
			);

			let customerName = "N/A";
			let customerEmail = "";
			if (order.user_account) {
				// Try to get customer info from User doctype
				try {
					const userDoc = await call("frappe.client.get", {
						doctype: "User",
						name: order.user_account,
					});
					customerName = userDoc.full_name || userDoc.first_name || order.user_account;
					customerEmail = userDoc.email || "";
				} catch (e) {
					// If user not found, use the email as fallback
					customerName = order.user_account;
					customerEmail = order.user_account;
				}
			}

			ordersWithDetails.push({
				...order,
				customer_name: customerName,
				customer_email: customerEmail,
				total_amount: totalAmount,
				status: order.claimed ? "Paid" : "Pending",
				items: itemsWithNames,
			});
		}

		onlinePreOrders.value = ordersWithDetails;
		loadingOnlinePreOrders.value = false;
	} catch (error: any) {
		console.error("Error fetching online pre orders:", error);
		showError(error?.message || "Failed to load online pre orders");
		onlinePreOrders.value = [];
		loadingOnlinePreOrders.value = false;
	} finally {
		isFetchingOnlinePreOrders.value = false;
	}
};

const proceedPreOrderToPayment = (order: any) => {
	// Clear current cart first
	posCart.value = [];

	// Add order items to cart
	if (order.items && order.items.length > 0) {
		for (const item of order.items) {
			const product = products.value.find((p) => p.sku === item.product_id);
			if (product) {
				// Add new item to cart (similar to loadPreOrder logic)
				posCart.value.push({
					sku: product.sku,
					name: product.name,
					name1: product.name1,
					price: product.price,
					category: product.category,
					description: product.description,
					stock_level: product.stock_level,
					quantity: item.quantity,
					total_price: item.total_price,
				});
			} else {
				console.warn(`Product not found for SKU: ${item.product_id}`);
				showError(`Product not found: ${item.product_name || item.product_id}`);
			}
		}
	}

	// Set pre-order reference for payment (needs to be an object with order_id)
	selectedPreOrder.value = {
		order_id: order.name,
		name: order.name,
		ordered_item: order.items.map((item) => item.product_name).join(", "),
		customer_name: order.customer_name,
		customer_email: order.customer_email,
		total_amount: order.total_amount,
	};

	// Set the pre-order customer as the selected POS customer for the transaction
	// Try to find the customer in the existing customers list by name or email
	const preOrderCustomer = customers.value.find(
		(c) =>
			(order.customer_name &&
				c.name1 &&
				c.name1.toLowerCase() === order.customer_name.toLowerCase()) ||
			(order.customer_email &&
				c.email &&
				c.email.toLowerCase() === order.customer_email.toLowerCase()),
	);

	if (preOrderCustomer) {
		// Customer found in our list - use full customer object with ID
		selectedPOSCustomer.value = preOrderCustomer;
	} else {
		// Customer not in our list - create minimal object with name1 and email
		// This will show the name and email even if we don't have the customer ID
		selectedPOSCustomer.value = {
			name: `GUEST_${Date.now()}`, // Temporary ID for non-existent customer
			name1: order.customer_name,
			email: order.customer_email,
			contact_number: "",
			customer_type: "",
		} as any;
	}

	// Fill the pre-order input field
	preOrderId.value = order.name;

	// Close modal
	showOnlinePreOrdersModal.value = false;

	// Show success message
	showSuccess(`Pre-order ${order.name} loaded into POS cart`);
};
</script>

<style scoped>
@media (max-width: 768px) {
	.grid-cols-1.md\\:grid-cols-3 {
		grid-template-columns: 1fr;
	}

	.grid-cols-1.lg\\:grid-cols-2 {
		grid-template-columns: 1fr;
	}

	.hidden.md\\:flex {
		display: none;
	}
}
</style>
