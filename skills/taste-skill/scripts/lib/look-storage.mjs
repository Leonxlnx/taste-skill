// Opt-in local rehearsal for one top-level page. No keys, contents or
// selectors cross into this script. Only the mode travels between visits.
export const storageModes = ['restore', 'blocked', 'full'];

function simulate(initial) {
  if (window !== window.top) return;
  const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
  const native = window.localStorage;
  let mode = initial;
  const check = write => {
    if (mode === 1) throw new DOMException('Storage blocked for this test.', 'SecurityError');
    if (write && mode === 2) throw new DOMException('Storage full for this test.', 'QuotaExceededError');
  };
  // Return a stable object and method references. An app may have captured
  // the store before the visitor edits anything. Quota errors still allow reads.
  const calls = new Map();
  const local = new Proxy(native, {
    get(target, prop) {
      check(false);
      const value = Reflect.get(target, prop, target);
      if (typeof value !== 'function' || prop === 'constructor') return value;
      if (!calls.has(prop)) calls.set(prop, (...args) => {
        check(prop === 'setItem');
        return Reflect.apply(value, target, args);
      });
      return calls.get(prop);
    },
    set(target, prop, value) {
      check(true);
      return Reflect.set(target, prop, value, target);
    },
    defineProperty(target, prop, details) {
      check(true);
      return Reflect.defineProperty(target, prop, details);
    },
    deleteProperty(target, prop) {
      check(false);
      return Reflect.deleteProperty(target, prop);
    },
    ownKeys(target) {
      check(false);
      return Reflect.ownKeys(target);
    }
  });
  const read = () => {
    check(false);
    return local;
  };
  read.rehearse = next => (mode = next);
  Object.defineProperty(window, 'localStorage', { ...descriptor, get: read });
}

function update(index) {
  return Object.getOwnPropertyDescriptor(window, 'localStorage')?.get?.rehearse?.(index);
}

export function rehearsal(steps) {
  let index = steps[0][0] === 'storage' ? storageModes.indexOf(steps[0][1]) : 0;
  return {
    async before(call) {
      // Install before application code, including when reopen creates a new tab.
      await call('Page.addScriptToEvaluateOnNewDocument', { source: '(' + simulate.toString() + ')(' + index + ')' });
    },
    async set(tab, mode) {
      const next = storageModes.indexOf(mode);
      if (next < 0 || await tab.evaluate(update, next) !== next)
        throw Error('Could not simulate local storage on this page.');
      index = next;
    }
  };
}
