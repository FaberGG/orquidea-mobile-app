import {
  clearAccountLocalData,
  countPendingAccountData,
  registerAccountLocalData,
} from './account-local-data';

describe('datos locales de la cuenta (SCRUM-88)', () => {
  let unregister: (() => void)[] = [];

  afterEach(() => {
    unregister.forEach((remove) => remove());
    unregister = [];
  });

  it('suma los pendientes de todas las fuentes registradas', () => {
    unregister.push(
      registerAccountLocalData({ countPending: () => 2, clear: jest.fn() }),
      registerAccountLocalData({ countPending: (id) => (id === 'u1' ? 1 : 0), clear: jest.fn() }),
    );

    expect(countPendingAccountData('u1')).toBe(3);
    expect(countPendingAccountData('u2')).toBe(2);
  });

  it('borra en todas las fuentes aunque una falle', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const failing = jest.fn().mockRejectedValue(new Error('disco'));
    const working = jest.fn().mockResolvedValue(undefined);
    unregister.push(
      registerAccountLocalData({ countPending: () => 0, clear: failing }),
      registerAccountLocalData({ countPending: () => 0, clear: working }),
    );

    await expect(clearAccountLocalData('u1')).resolves.toBeUndefined();

    expect(failing).toHaveBeenCalledWith('u1');
    expect(working).toHaveBeenCalledWith('u1');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('deja de usar una fuente al anular su registro', () => {
    const remove = registerAccountLocalData({ countPending: () => 5, clear: jest.fn() });
    remove();

    expect(countPendingAccountData('u1')).toBe(0);
  });
});
