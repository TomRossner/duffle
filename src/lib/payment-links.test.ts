import assert from "node:assert/strict";
import { test } from "node:test";
import { paymentOptions, readBit, readPaypalMe, readRevolutTag } from "./payment-links.ts";

test("reads PayPal.me handles from links and names", () => {
  assert.equal(readPaypalMe("https://www.paypal.com/paypalme/AlexR"), "AlexR");
  assert.equal(readPaypalMe("paypal.me/alexr/20"), "alexr");
  assert.equal(readPaypalMe("@alexr"), "alexr");
  assert.equal(readPaypalMe(""), null);
  assert.equal(readPaypalMe("https://evil.example/alex"), "invalid");
});

test("reads Revolut tags", () => {
  assert.equal(readRevolutTag("https://revolut.me/Alex_r"), "alex_r");
  assert.equal(readRevolutTag("@alex.r"), "alex.r");
  assert.equal(readRevolutTag("a"), "invalid");
});

test("keeps Bit numbers and only Bit's own links", () => {
  assert.equal(readBit("+972 52-123-4567"), "0521234567");
  assert.equal(readBit("052 123 4567"), "0521234567");
  assert.equal(readBit("https://www.bitpay.co.il/app/me/ABC123"), "https://www.bitpay.co.il/app/me/ABC123");
  assert.equal(readBit("https://bitpay.co.il.evil.example/x"), "invalid");
  assert.equal(readBit("http://www.bitpay.co.il/app/me/ABC"), "invalid");
  assert.equal(readBit("12345"), "invalid");
});

test("builds payment options with the amount where the service takes one", () => {
  const options = paymentOptions({ paypalMe: "alexr", revolutTag: "alexr", bit: "0521234567" }, 42.5, "eur");
  assert.deepEqual(options, [
    { kind: "paypal", url: "https://paypal.me/alexr/42.50EUR" },
    { kind: "revolut", url: "https://revolut.me/alexr" },
    { kind: "bitPhone", phone: "0521234567" },
  ]);
});
