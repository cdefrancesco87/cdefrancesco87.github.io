import { asyncValue, settle } from './async-value';

describe('asyncValue', () => {
  it('is loading, then holds the value', async () => {
    let resolve!: (value: number) => void;
    const state = asyncValue(() => new Promise<number>((done) => (resolve = done)));

    expect(state.status()).toBe('loading');
    resolve(42);
    await Promise.resolve();
    await Promise.resolve();

    expect(state.status()).toBe('ready');
    expect(state.value()).toBe(42);
  });

  it('holds the error when loading fails, and loads again on reload', async () => {
    let calls = 0;
    const state = asyncValue(() => {
      calls += 1;
      return calls === 1 ? Promise.reject(new Error('down')) : Promise.resolve('up');
    });
    await vi.waitFor(() => {
      expect(state.status()).toBe('error');
    });
    expect(state.error()).toEqual(new Error('down'));

    state.reload();
    expect(state.status()).toBe('loading');
    await vi.waitFor(() => {
      expect(state.value()).toBe('up');
    });
  });

  it('ignores a slower earlier load that finishes after a reload', async () => {
    const pending: ((value: string) => void)[] = [];
    const state = asyncValue(() => new Promise<string>((done) => pending.push(done)));
    state.reload();

    pending[1]?.('second');
    pending[0]?.('first');
    await vi.waitFor(() => {
      expect(state.value()).toBe('second');
    });
  });
});

describe('asyncValue from a load that has already settled', () => {
  // A route resolver loaded the value: the page renders it at once, so a
  // prerendered page and its first render in the browser match.
  it('starts with the value, without loading again', () => {
    const load = vi.fn(() => Promise.resolve(1));
    const state = asyncValue(load, { status: 'ready', value: 42 });

    expect(state.status()).toBe('ready');
    expect(state.value()).toBe(42);
    expect(load).not.toHaveBeenCalled();
  });

  it('starts with the error, and loads again on reload', async () => {
    const state = asyncValue(() => Promise.resolve('up'), { status: 'error', error: 'down' });

    expect(state.status()).toBe('error');
    expect(state.error()).toBe('down');
    state.reload();
    await vi.waitFor(() => {
      expect(state.value()).toBe('up');
    });
  });
});

describe('settle', () => {
  it('turns a load into its outcome, never a rejection', async () => {
    expect(await settle(Promise.resolve(7))).toEqual({ status: 'ready', value: 7 });
    expect(await settle(Promise.reject(new Error('down')))).toEqual({
      status: 'error',
      error: new Error('down'),
    });
  });
});
