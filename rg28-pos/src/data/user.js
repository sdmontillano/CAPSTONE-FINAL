import router from "@/router";
import { createResource } from "frappe-ui";

export const userResource = createResource({
	url: "pos.api.get_current_user_with_roles",
	cache: "User",
	auto: false,
	method: "GET",
	onSuccess(data) {
		console.log("User data loaded successfully:", data?.email);
	},
	onError(error) {
		// Don't redirect on error - guests should be able to browse
		// Only log the error for debugging
		if (error && error.exc_type === "AuthenticationError") {
			console.log("No user session - browsing as guest");
		} else {
			console.error("Failed to load user data:", error);
		}
	},
});
