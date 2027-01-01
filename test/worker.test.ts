import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import {
	TEST_MODEL_PROVIDER,
	type TestHarness,
	type TestServer,
	testHarness,
	testServer,
} from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-roam/v1/worker";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

describe("hello__greet", () => {
	let folder: string;
	let server: TestServer;
	let harness: TestHarness;

	beforeEach(async () => {
		folder = await mkdtemp(join(tmpdir(), "roam-hello-"));
		const plugin = await copyWithoutNodeModules(folder);
		server = await testServer({ plugins: [plugin, TEST_MODEL_PROVIDER] }, context);
		harness = await testHarness(server, { plugins: [plugin] }, context);
	});

	afterEach(async () => {
		try {
			await harness?.close(context);
		} finally {
			await server?.close(context);
			await rm(folder, { recursive: true, force: true });
		}
	});

	it("GIVEN a session with the plugin WHEN its agent calls the tool THEN it gets the greeting", async () => {
		harness.respond([
			fauxAssistantMessage([fauxToolCall("codemode", { code: "return await tools.hello__greet({});" })], {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage([fauxText("Done.")]),
		]);

		const run = await harness.ask("Say hello.", context);

		assert.equal(run.status, "done");
		assert.match(harness.results()[0]!.text, /\nhello from j10t$/);
	});
});

/**
 * Copies the plugin into `folder` and returns the copy's path. Roam 1.12.0's build refuses its own contracts
 * (`/v1/worker/harness`) when its package lies inside the plugin's folder, as `npm install` puts it here. An installed
 * plugin builds against the running Roam's package, outside the plugin.
 */
async function copyWithoutNodeModules(folder: string): Promise<string> {
	const copy = join(folder, "hello");
	await cp(ROOT, copy, { recursive: true, filter: (source) => basename(source) !== "node_modules" });
	return copy;
}
