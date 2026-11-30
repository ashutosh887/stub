import { AsyncLocalStorage } from "node:async_hooks";

const shared = globalThis as { stubGuestScope?: AsyncLocalStorage<boolean> };
const scope = (shared.stubGuestScope ??= new AsyncLocalStorage<boolean>());
let requestIsGuest: () => Promise<boolean> = async () => false;

export function runAsGuest<T>(fn: () => Promise<T>): Promise<T> {
  return scope.run(true, fn);
}

export function runAsCaller<T>(fn: () => Promise<T>): Promise<T> {
  return scope.run(false, fn);
}

export function guestScoped(): boolean {
  return scope.getStore() === true;
}

export function onGuestRequest(check: () => Promise<boolean>): void {
  requestIsGuest = check;
}

export async function isGuest(): Promise<boolean> {
  const scoped = scope.getStore();
  return scoped ?? (await requestIsGuest());
}
