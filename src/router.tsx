import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const router = createTanStackRouter({
		routeTree,
		basepath: import.meta.env.BASE_URL,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
	});

	// The router sets history.scrollRestoration to "manual" as it is built, and
	// that switches off the browser's own pre-paint restore — which is what
	// Safari's swipe-back preview is drawn from, so in the home-screen app the
	// gesture peeled back onto a blank or mis-scrolled frame. The router's own
	// restore runs once the route has rendered and does not depend on manual mode,
	// so both can run. TanStack/router#8347 would have removed the assignment
	// upstream but was closed unmerged, so put the browser default back once the
	// router has taken it away.
	//
	// It takes it away twice: once here, and again on `pageshow` when the page
	// comes back from the back/forward cache, as when somebody swipes out of the
	// app's history and back in. Listeners run in the order they were added and
	// the router's went on while it was being built, so this one has the last
	// word.
	if (!router.isServer) {
		const restoreNatively = () => {
			history.scrollRestoration = "auto";
		};
		restoreNatively();
		addEventListener("pageshow", restoreNatively);
	}

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
