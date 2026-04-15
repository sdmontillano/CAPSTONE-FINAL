import { io } from "socket.io-client";

let socket = null;
let isInitializing = false;
let initPromise = null;

export function initSocket() {
	if (socket) {
		return socket;
	}

	if (isInitializing && initPromise) {
		return initPromise;
	}

	isInitializing = true;

	const host = window.location.hostname;
	const siteName = window.sitename || window.site_name || "test2";
	const socketio_port = window.socketio_port || 9000;

	// Use the current page's protocol (http/https) for socket connection
	const protocol = window.location.protocol === "https:" ? "https" : "http";

	// In production, socketio is proxied through the same port as the web server
	// In development, use the socketio_port from config
	const isDevelopment =
		window.location.port && window.location.port !== "80" && window.location.port !== "443";
	const port = isDevelopment
		? `:${socketio_port}`
		: window.location.port
			? `:${window.location.port}`
			: "";

	const url = `${protocol}://${host}${port}/${siteName}`;

	socket = io(url, {
		withCredentials: true,
		reconnectionAttempts: 5,
		reconnectionDelay: 1000,
		transports: ["websocket", "polling"],
	});

	initPromise = new Promise((resolve) => {
		if (socket.connected) {
			isInitializing = false;
			resolve(socket);
		} else {
			socket.on("connect", () => {
				isInitializing = false;
				resolve(socket);
			});
		}
	});

	isInitializing = false;
	return socket;
}

export function getSocket() {
	if (!socket) {
		return initSocket();
	}
	console.log("Returning existing socket instance", socket);
	return socket;
}

export function useSocket() {
	return getSocket();
}
