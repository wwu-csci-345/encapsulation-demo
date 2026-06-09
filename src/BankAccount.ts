/**
 * ✅ BankAccount — encapsulated.
 *
 * Encapsulation = bundling data together with the code that is allowed to
 * change it, and HIDING the data so the only way in is through that code.
 *
 * Here the balance is a TRUE private field (`#balance`). It is unreachable
 * from outside the class — not by accident, not on purpose, not even with a
 * cast. The only doors into the state are the methods below, and each door
 * enforces the rules ("invariants") of what a valid account looks like:
 *
 *   - balance is always a finite number >= 0
 *   - you can only deposit a positive amount
 *   - you can never withdraw more than you have
 *
 * Because those checks live in ONE place, every user of the class gets them
 * for free and they can never be skipped. The object protects itself.
 */

export class InvalidOperationError extends Error {}

export class BankAccount {
  // The `#` makes this hard-private: `account.#balance` outside this class
  // is a *syntax error*, and `(account as any).balance` finds nothing.
  #balance: number;

  // Readonly: set once at construction, then permanently fixed.
  readonly owner: string;

  // A private append-only log — outsiders can read a *copy*, never mutate it.
  #ledger: string[] = [];

  constructor(owner: string, openingBalance: number = 0) {
    if (openingBalance < 0) {
      throw new InvalidOperationError("Opening balance cannot be negative.");
    }
    this.owner = owner;
    this.#balance = openingBalance;
    this.#log(`Opened account with $${openingBalance}`);
  }

  /** Read-only window onto the state. No setter exists, so it's view-only. */
  get balance(): number {
    return this.#balance;
  }

  deposit(amount: number): void {
    this.#assertValidAmount(amount);
    this.#balance += amount;
    this.#log(`Deposited $${amount} → balance $${this.#balance}`);
  }

  withdraw(amount: number): void {
    this.#assertValidAmount(amount);
    if (amount > this.#balance) {
      throw new InvalidOperationError(
        `Cannot withdraw $${amount}: balance is only $${this.#balance}.`
      );
    }
    this.#balance -= amount;
    this.#log(`Withdrew $${amount} → balance $${this.#balance}`);
  }

  /** Hand back a COPY of the history. The real array stays private. */
  get history(): readonly string[] {
    return [...this.#ledger];
  }

  // --- Private helpers: implementation details nobody outside needs to see ---

  #assertValidAmount(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new InvalidOperationError(
        `Amount must be a positive number, got: ${amount}`
      );
    }
  }

  #log(entry: string): void {
    this.#ledger.push(entry);
  }
}
