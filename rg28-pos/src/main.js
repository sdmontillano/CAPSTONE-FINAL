import { createApp } from "vue";

import App from "./App.vue";
import router from "./router";
import { initSocket } from "./socket";

import {
	Alert,
	Badge,
	Button,
	Dialog,
	ErrorMessage,
	FormControl,
	Input,
	TextInput,
	frappeRequest,
	pageMetaPlugin,
	resourcesPlugin,
	setConfig,
} from "frappe-ui";

import "./index.css";

const globalComponents = {
	Button,
	TextInput,
	Input,
	FormControl,
	ErrorMessage,
	Dialog,
	Alert,
	Badge,
};

const app = createApp(App);

setConfig("resourceFetcher", frappeRequest);

for (let key in globalComponents) {
	app.component(key, globalComponents[key]);
}

app.use(router);
app.use(resourcesPlugin);
app.use(pageMetaPlugin);

let socket;

function initializeApp() {
	// Set window.sitename from boot data if available
	if (!window.sitename && window.frappe?.boot?.sitename) {
		window.sitename = window.frappe.boot.sitename;
	}
	
	// Set window.socketio_port from boot data if available
	if (!window.socketio_port && window.frappe?.boot?.socketio_port) {
		window.socketio_port = window.frappe.boot.socketio_port;
	}

	if (window.sitename) {
		socket = initSocket();

		if (socket) {
			app.config.globalProperties.$socket = socket;
		}
	} else {
		console.warn("Skipping socket initialization: sitename not available");
	}

	app.mount("#app");
}

initializeApp();
