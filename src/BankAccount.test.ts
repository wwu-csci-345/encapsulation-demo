import { describe, it, expect } from "vitest";
import { BankAccount, InvalidOperationError } from "./BankAccount";

describe("BankAccount — encapsulation enforces invariants", () => {
  it("rejects a negative opening balance", () => {
    expect(() => new BankAccount("Ada", -1)).toThrow(InvalidOperationError);
  });

  it("deposits and withdraws update the balance correctly", () => {
    const acc = new BankAccount("Ada", 100);
    acc.deposit(50);
    acc.withdraw(30);
    expect(acc.balance).toBe(120);
  });

  it("rejects non-positive deposit amounts", () => {
    const acc = new BankAccount("Ada");
    expect(() => acc.deposit(0)).toThrow(InvalidOperationError);
    expect(() => acc.deposit(-10)).toThrow(InvalidOperationError);
    expect(() => acc.deposit(NaN)).toThrow(InvalidOperationError);
  });

  it("refuses to overdraw — you can't spend what you don't have", () => {
    const acc = new BankAccount("Ada", 40);
    expect(() => acc.withdraw(41)).toThrow(InvalidOperationError);
    expect(acc.balance).toBe(40); // state untouched after a rejected op
  });

  it("the balance has no setter — it is view-only from outside", () => {
    const acc = new BankAccount("Ada", 100);
    expect(() => {
      // @ts-expect-error: `balance` is a getter only; assigning is a type error...
      acc.balance = 999999; // ...and in strict mode it throws at runtime too.
    }).toThrow(TypeError);
    expect(acc.balance).toBe(100); // state stayed valid
  });

  it("private state cannot be reached, even via an `any` cast", () => {
    const acc = new BankAccount("Ada", 100);
    // `#balance` is hard-private; there is no public `balance` field to find.
    expect((acc as any).balance).toBe(100); // hits the getter, not the field
    expect((acc as any)["#balance"]).toBeUndefined();
  });

  it("history is a defensive copy — mutating it does not corrupt the ledger", () => {
    const acc = new BankAccount("Ada", 100);
    acc.deposit(10);
    const before = acc.history.length;
    (acc.history as string[]).push("fake entry"); // mutate the returned copy
    expect(acc.history.length).toBe(before); // internal ledger unaffected
  });
});
