import router from "@/router";
import { createResource } from "frappe-ui";
import { computed, reactive } from "vue";

import { userResource } from "./user";

export function sessionUser() {
	const cookies = new URLSearchParams(document.cookie.split("; ").join("&"));
	let _sessionUser = cookies.get("user_id");
	if (_sessionUser === "Guest") {
		_sessionUser = null;
	}
	return _sessionUser;
}

export const session = reactive({
	login: createResource({
		url: "login",
		makeParams({ usr, pwd }) {
			return {
				usr: usr,
				pwd: pwd,
			};
		},
		async onSuccess(data) {
			session.user = sessionUser();
			await userResource.fetch();
			session.login.reset();
			router.replace("/");
		},
	}),
	logout: createResource({
		url: "logout",
		onSuccess() {
			userResource.reset();
			session.user = sessionUser();
			router.replace({ name: "Login" });
		},
	}),
	user: sessionUser(),
	isLoggedIn: computed(() => !!session.user),
});
