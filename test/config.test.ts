import { test } from "node:test";
import * as assert from "node:assert/strict";

import { Config, matchConfig, transform } from "../src/config";

const config: Config = {
	exclude: {
		"ZRPC.PROC": ["*"],
	},
	include: {
		"*": ["TodoInfo"],
		"*.psl": ["*"],
		"Z*": ["*"],
	},
};

test("does not match ZRPC.PROC", () => {
	assert.strictEqual(matchConfig("ZRPC.PROC", "arule", transform(config)), false);
});

test("does match x.psl", () => {
	assert.strictEqual(matchConfig("x.psl", "arule", transform(config)), true);
});

test("does match ZRPC1.PROC", () => {
	assert.strictEqual(matchConfig("ZRPC1.PROC", "arule", transform(config)), true);
});

test("TodoInfo match A.PROC", () => {
	assert.strictEqual(matchConfig("A.PROC", "TodoInfo", transform(config)), true);
});

test("arule match A.PROC", () => {
	assert.strictEqual(matchConfig("A.PROC", "arule", transform(config)), false);
});

const pathConfig: Config = {
	exclude: {},
	include: {
		"src/*.psl": ["dir"],
		"**/*.PROC": ["globstar"],
		"Z*_*.PROC": ["multi"],
		"*.hidden": ["dot"],
	},
};

test("directory pattern matches file in that directory only", () => {
	assert.strictEqual(matchConfig("src/a.psl", "dir", transform(pathConfig)), true);
	assert.strictEqual(matchConfig("src/sub/a.psl", "dir", transform(pathConfig)), false);
});

test("globstar matches nested paths", () => {
	assert.strictEqual(matchConfig("a/b/C.PROC", "globstar", transform(pathConfig)), true);
});

test("pattern with several wildcards", () => {
	assert.strictEqual(matchConfig("ZA_B.PROC", "multi", transform(pathConfig)), true);
	assert.strictEqual(matchConfig("ZAB.PROC", "multi", transform(pathConfig)), false);
});

test("wildcard does not match dotfiles", () => {
	assert.strictEqual(matchConfig(".x.hidden", "dot", transform(pathConfig)), false);
});
