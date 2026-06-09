/**
 * ❌ LeakyAccount — NO encapsulation.
 *
 * Every field is public. There is no class invariant the object can defend,
 * because any code anywhere can reach in and change the state directly:
 *
 *     const acc = new LeakyAccount();
 *     acc.balance = -9999;          // nothing stops this
 *     acc.balance = "oops" as any;  // not even the type, at runtime
 *
 * The "rules" of a bank account (balance can't go negative, you can only
 * spend what you have) live in the caller's head, not in the object. Every
 * place that touches `balance` has to remember them. Miss one spot and the
 * data is corrupt — and you have no idea which of the hundred call sites did it.
 */
export class LeakyAccount {
  // Public state — anyone can read AND write it, bypassing any rule.
  balance: number = 0;
  owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }
}
