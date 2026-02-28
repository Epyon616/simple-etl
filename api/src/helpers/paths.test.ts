import { describe, it, expect } from "vitest";
import { isSafePath, setByPath } from "./paths";

describe("isSafePath", () => {
  it("should accept valid paths", () => {
    expect(isSafePath("user")).toBe(true);
    expect(isSafePath("user.name")).toBe(true);
    expect(isSafePath("user.profile.email")).toBe(true);
    expect(isSafePath("user_id")).toBe(true);
    expect(isSafePath("user123")).toBe(true);
  });

  it("should reject invalid paths", () => {
    expect(isSafePath("user[0]")).toBe(false);
    expect(isSafePath("user.name.")).toBe(false);
    expect(isSafePath(".user")).toBe(false);
    expect(isSafePath("user..name")).toBe(false);
    expect(isSafePath("user name")).toBe(false);
    expect(isSafePath("user-name")).toBe(false);
    expect(isSafePath("user/name")).toBe(false);
  });
});

describe("setByPath", () => {
  it("should set simple property", () => {
    const obj = {};
    setByPath(obj, "name", "John");
    expect(obj).toEqual({ name: "John" });
  });

  it("should set nested property", () => {
    const obj = {};
    setByPath(obj, "user.name", "John");
    expect(obj).toEqual({ user: { name: "John" } });
  });

  it("should set deeply nested property", () => {
    const obj = {};
    setByPath(obj, "user.profile.email", "john@example.com");
    expect(obj).toEqual({ user: { profile: { email: "john@example.com" } } });
  });

  it("should overwrite existing values", () => {
    const obj = { user: { name: "Jane" } };
    setByPath(obj, "user.name", "John");
    expect(obj).toEqual({ user: { name: "John" } });
  });

  it("should handle empty path", () => {
    const obj = { name: "John" };
    setByPath(obj, "", "value");
    expect(obj).toEqual({ name: "John" });
  });
});
