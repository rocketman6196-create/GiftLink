import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";

test("health endpoint responds", async () => {
  const res = await request(app).get("/api/health").expect(200);
  assert.equal(res.body.ok, true);
});

test("listings can be searched", async () => {
  const res = await request(app).get("/api/listings?q=lamp").expect(200);
  assert.ok(res.body.listings.some((item) => item.title.toLowerCase().includes("lamp")));
});

test("demo user can login", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "demo@giftlink.local", password: "password123" })
    .expect(200);
  assert.ok(res.body.token);
  assert.equal(res.body.user.email, "demo@giftlink.local");
});
