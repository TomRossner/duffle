import assert from "node:assert/strict";
import { test } from "node:test";
import { paymentOptions, readBit, readPaybox, readPaypalMe } from "./payment-links.ts";

test("reads PayPal.me handles from links and names", () => {
  assert.equal(readPaypalMe("https://www.paypal.com/paypalme/AlexR"), "AlexR");
  assert.equal(readPaypalMe("paypal.me/alexr/20"), "alexr");
  assert.equal(readPaypalMe("@alexr"), "alexr");
  assert.equal(readPaypalMe(""), null);
  assert.equal(readPaypalMe("https://evil.example/alex"), "invalid");
});

test("keeps Bit numbers and only Bit's own links", () => {
  assert.equal(readBit("+972 52-123-4567"), "0521234567");
  assert.equal(readBit("052 123 4567"), "0521234567");
  assert.equal(readBit("https://www.bitpay.co.il/app/me/ABC123"), "https://www.bitpay.co.il/app/me/ABC123");
  assert.equal(readBit("https://bitpay.co.il.evil.example/x"), "invalid");
  assert.equal(readBit("http://www.bitpay.co.il/app/me/ABC"), "invalid");
  assert.equal(readBit("12345"), "invalid");
});

test("keeps PayBox numbers and only PayBox's own links", () => {
  assert.equal(readPaybox("054-765-4321"), "0547654321");
  assert.equal(readPaybox("https://payboxapp.page.link/abc"), "https://payboxapp.page.link/abc");
  assert.equal(readPaybox("https://links.payboxapp.com/x"), "https://links.payboxapp.com/x");
  assert.equal(readPaybox("https://www.bitpay.co.il/app/me/ABC123"), "invalid");
  assert.equal(readPaybox("https://notpayboxapp.com/x"), "invalid");
});

test("offers only what the traveler saved, with the amount where the service takes one", () => {
  assert.deepEqual(paymentOptions({ paypalMe: "alexr", bit: "0521234567", paybox: "https://payboxapp.page.link/abc" }, 42.5, "eur"), [
    { service: "paypal", url: "https://paypal.me/alexr/42.50EUR" },
    { service: "bit", phone: "0521234567" },
    { service: "paybox", url: "https://payboxapp.page.link/abc" },
  ]);
  assert.deepEqual(paymentOptions({ paypalMe: null, bit: "0521234567", paybox: null }, 10, "ILS"), [
    { service: "bit", phone: "0521234567" },
  ]);
  assert.deepEqual(paymentOptions({ paypalMe: null, bit: null, paybox: null }, 10, "ILS"), []);
});

test("leaves out options the traveler hid", () => {
  const all = { paypalMe: "alexr", bit: "0521234567", paybox: "0547654321" };
  assert.deepEqual(
    paymentOptions(all, 10, "ILS", ["paypal", "paybox"]).map((option) => option.service),
    ["bit"],
  );
});
