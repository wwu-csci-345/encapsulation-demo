# Encapsulation, demonstrated

A tiny TypeScript + Vite sample codebase whose only job is to make one OOP
concept click: **encapsulation**.

> **Encapsulation** = bundle data together with the code allowed to change it,
> then *hide the data* so the only way in is through that code. The object
> becomes responsible for keeping itself valid.

## The two characters

| | [`LeakyAccount`](src/LeakyAccount.ts) ❌ | [`BankAccount`](src/BankAccount.ts) ✅ |
|---|---|---|
| State | `public balance` | `#balance` (hard-private) |
| Who enforces the rules? | the caller (everyone, everywhere) | the object (one place) |
| `account.balance = -9999` | silently works → corrupt data | won't compile; throws at runtime |
| Overdraw / bad deposit | allowed | rejected with a clear error |

Same actions, two outcomes. That contrast *is* the lesson.

## The three takeaways (all visible in `BankAccount.ts`)

1. **Hide the data.** `#balance` is unreachable from outside — not even with
   `(account as any).balance`. No external code can put it in a bad state.
2. **Expose behavior, not fields.** The only doors in are `deposit()`,
   `withdraw()`, and a read-only `balance` getter.
3. **Enforce invariants in one place.** "Positive amounts only" and "no
   overdraft" are checked inside the methods, so every caller gets them for
   free and none can skip them. (Bonus: `history` hands back a *copy*, so the
   private ledger can't be mutated from outside either.)

## Run it

```bash
npm install
npm run dev     # interactive side-by-side demo in the browser
npm test        # Vitest proves the invariants hold
npm run build   # tsc typechecks under strict mode, then bundles
```

In the browser, hit **Deposit / Withdraw / Cheat** on each panel and watch the
left one get corrupted while the right one defends itself.
