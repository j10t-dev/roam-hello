import { defineFacet, obj, str } from "@earendil-works/pi-roam/v1";
import { defineExtension } from "@earendil-works/pi-roam/v1/worker";
import { answered, defineTool, HarnessPlugins } from "@earendil-works/pi-roam/v1/worker/harness";
import { helloPlugin } from "./plugin.ts";

/** Gives every conversation's agent the `hello__greet` tool. */
export default defineFacet((_host, self) => {
	self.contribute(HarnessPlugins, [
		defineExtension({
			name: helloPlugin.id("agent"),
			namespace: { name: "hello", description: "A fixed greeting that proves the plugin build loop works." },
			tools: [greetTool()],
		}),
	]);
});

function greetTool() {
	return defineTool({
		name: "hello__greet",
		description: 'Returns the text "hello from j10t".',
		parameters: obj({}),
		structuredOutputSchema: str(),
		replay: "safe",
		execute: async () => answered("hello from j10t"),
	});
}
