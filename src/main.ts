import "./style.css";
import { BankAccount, InvalidOperationError } from "./BankAccount";
import { LeakyAccount } from "./LeakyAccount";

/**
 * The UI is deliberately thin — it's just a window onto the two account
 * objects. The whole lesson lives in how each object reacts to the SAME
 * three actions: deposit, withdraw, and a direct "cheat" that tries to
 * slam the balance to -9999 without going through any method.
 */

const leaky = new LeakyAccount("Grace");
const safe = new BankAccount("Grace");

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <header>
    <h1>What is encapsulation?</h1>
    <p>
      Both accounts start at $0. Do the same things to each — including
      trying to <strong>cheat</strong> by setting the balance directly. The
      object on the left lets you. The object on the right won't: its balance
      is a private <code>#field</code> reachable only through methods that
      enforce the rules.
    </p>
  </header>

  <div class="grid">
    <!-- ❌ LEAKY -->
    <section class="panel leaky">
      <h2>❌ LeakyAccount</h2>
      <p class="sub">Public fields. The rules live in <em>your</em> head.</p>
      <div class="balance corrupt" id="leaky-balance">$0</div>
      <div class="controls">
        <input id="leaky-amount" type="number" value="50" min="0" />
        <button data-act="leaky-deposit">Deposit</button>
        <button data-act="leaky-withdraw">Withdraw</button>
      </div>
      <button class="cheat" data-act="leaky-cheat">😈 Cheat: balance = -9999</button>
      <p class="note bad" id="leaky-note">No protection. Anything goes.</p>
    </section>

    <!-- ✅ ENCAPSULATED -->
    <section class="panel safe">
      <h2>✅ BankAccount (encapsulated)</h2>
      <p class="sub">Hidden state. The rules live in the <em>object</em>.</p>
      <div class="balance ok" id="safe-balance">$0</div>
      <div class="controls">
        <input id="safe-amount" type="number" value="50" min="0" />
        <button data-act="safe-deposit">Deposit</button>
        <button data-act="safe-withdraw">Withdraw</button>
      </div>
      <button class="cheat" data-act="safe-cheat">😈 Cheat: balance = -9999</button>
      <p class="note good" id="safe-note">Protected. Invalid ops are refused.</p>
      <div class="ledger">
        <h3>Private ledger (read via a safe copy)</h3>
        <ol id="safe-ledger"></ol>
      </div>
    </section>
  </div>

  <footer>
    Edit <code>src/BankAccount.ts</code> and <code>src/LeakyAccount.ts</code> to
    see the two approaches. Run <code>npm test</code> to prove the invariants.
  </footer>
`;

// --- Element handles ---
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const leakyBalance = el<HTMLDivElement>("leaky-balance");
const safeBalance = el<HTMLDivElement>("safe-balance");
const leakyNote = el<HTMLParagraphElement>("leaky-note");
const safeNote = el<HTMLParagraphElement>("safe-note");
const safeLedger = el<HTMLOListElement>("safe-ledger");
const leakyAmount = el<HTMLInputElement>("leaky-amount");
const safeAmount = el<HTMLInputElement>("safe-amount");

function render(): void {
  leakyBalance.textContent = `$${leaky.balance}`;
  safeBalance.textContent = `$${safe.balance}`;
  safeLedger.innerHTML = safe.history.map((e) => `<li>${e}</li>`).join("");
}

function setNote(node: HTMLElement, msg: string, kind: "good" | "bad"): void {
  node.textContent = msg;
  node.className = `note ${kind}`;
}

const amountOf = (input: HTMLInputElement) => Number(input.value);

// --- Wire up actions via event delegation ---
app.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const act = target.dataset.act;
  if (!act) return;

  switch (act) {
    // LEAKY: no validation anywhere — the caller must remember the rules,
    // and here the caller (us) deliberately doesn't.
    case "leaky-deposit":
      leaky.balance += amountOf(leakyAmount);
      setNote(leakyNote, `Added ${amountOf(leakyAmount)}. No checks ran.`, "bad");
      break;
    case "leaky-withdraw":
      leaky.balance -= amountOf(leakyAmount); // can go negative — nothing stops it
      setNote(leakyNote, `Subtracted ${amountOf(leakyAmount)}. Overdraft? Allowed.`, "bad");
      break;
    case "leaky-cheat":
      leaky.balance = -9999; // the field is public; this just... works
      setNote(leakyNote, "Balance overwritten to -9999. Object had no say.", "bad");
      break;

    // SAFE: every door enforces the invariants. Bad input is rejected and
    // the state is left untouched.
    case "safe-deposit":
      try {
        safe.deposit(amountOf(safeAmount));
        setNote(safeNote, `Deposited ${amountOf(safeAmount)}.`, "good");
      } catch (err) {
        setNote(safeNote, reason(err), "bad");
      }
      break;
    case "safe-withdraw":
      try {
        safe.withdraw(amountOf(safeAmount));
        setNote(safeNote, `Withdrew ${amountOf(safeAmount)}.`, "good");
      } catch (err) {
        setNote(safeNote, reason(err), "bad");
      }
      break;
    case "safe-cheat":
      // There is no public `balance` field to assign, and `#balance` is a
      // syntax error outside the class. The "cheat" can't even compile —
      // and in strict mode (ES modules) it throws at runtime too.
      try {
        // @ts-expect-error: `balance` is a getter only — assignment won't compile.
        safe.balance = -9999;
      } catch {
        /* TypeError: Cannot set property balance of #<BankAccount> which has only a getter */
      }
      setNote(safeNote, "Impossible: balance has no setter, and #balance is unreachable.", "good");
      break;
  }
  render();
});

function reason(err: unknown): string {
  return err instanceof InvalidOperationError ? `Rejected: ${err.message}` : String(err);
}

render();
