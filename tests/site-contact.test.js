import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SITE_CONTACT,
  normalizeSocialProfileUrl,
  parseSiteContact
} from "../js/site-contact.js";

test("missing contact settings use the supplied business contacts", () => {
  assert.deepEqual(parseSiteContact(null), {
    email: "obuvazi@gmail.com",
    phone: "+256786454809",
    whatsapp: "+256786454809",
    social: {
      instagram: "",
      x: "",
      pinterest: "",
      tiktok: ""
    }
  });
  assert.equal(DEFAULT_SITE_CONTACT.email, "obuvazi@gmail.com");
});

test("social handles are normalized to their platform profiles", () => {
  assert.equal(
    normalizeSocialProfileUrl("instagram", "@obuvazi"),
    "https://www.instagram.com/obuvazi"
  );
  assert.equal(
    normalizeSocialProfileUrl("tiktok", "@obuvazi"),
    "https://www.tiktok.com/@obuvazi"
  );
});

test("contact settings reject malformed phone, email, and off-platform links", () => {
  assert.throws(() => parseSiteContact({ email: "not-an-email" }), /email address/);
  assert.throws(() => parseSiteContact({ phone: "call me" }), /call phone number/);
  assert.throws(() => parseSiteContact({ phone: "++256786454809" }), /call phone number/);
  assert.throws(
    () => normalizeSocialProfileUrl("instagram", "https://example.com/account"),
    /Instagram profile URL/
  );
});
