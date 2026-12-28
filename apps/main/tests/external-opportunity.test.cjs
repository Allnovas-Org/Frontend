const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const Module = require("node:module");

const filename = path.resolve(
  __dirname,
  "../src/pages/applicants/externalOpportunity.ts"
);

const source = fs.readFileSync(filename, "utf8");

const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const loaded = new Module(filename, module);
loaded.filename = filename;
loaded._compile(compiled, filename);

const {
  getExternalApplicationUrl,
  externalCompensation,
} = loaded.exports;

const opportunity = {
  source: "himalayas",
  application_url: "https://himalayas.app/jobs/test",
  compensation: {
    minimum: "2000",
    maximum: "3000",
    currency: "USD",
    period: "monthly",
  },
};

test("Original application URL is preserved", () => {
  assert.equal(
    getExternalApplicationUrl(opportunity),
    opportunity.application_url
  );
});

for (const url of [
  "javascript:alert(1)",
  "http://himalayas.app/jobs/test",
  "https://himalayas.app.attacker.example/jobs/test",
  "https://himalayas.app@attacker.example/jobs/test",
  "https://user@himalayas.app/jobs/test",
  "https://himalayas.app:8080/jobs/test",
]) {
  test(`Reject invalid application URL: ${url}`, () => {
    assert.equal(
      getExternalApplicationUrl({
        ...opportunity,
        application_url: url,
      }),
      null
    );
  });
}

test("Unknown providers cannot supply application links", () => {
  assert.equal(
    getExternalApplicationUrl({
      ...opportunity,
      source: "unknown",
    }),
    null
  );
});

test("Monthly compensation is not a fixed project budget", () => {
  assert.match(
    externalCompensation(opportunity),
    /\/ month$/
  );
});

test("Annual compensation retains annual period", () => {
  assert.match(
    externalCompensation({
      ...opportunity,
      compensation: {
        ...opportunity.compensation,
        period: "annual",
      },
    }),
    /\/ year$/
  );
});

test("Missing compensation remains unspecified", () => {
  assert.equal(
    externalCompensation({
      ...opportunity,
      compensation: {
        minimum: null,
        maximum: null,
        currency: null,
        period: null,
      },
    }),
    "Compensation not specified"
  );
});
