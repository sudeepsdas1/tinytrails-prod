const everyDayOpen = (channel: string | null): boolean => {
  let open = false;
  jest.isolateModules(() => {
    jest.doMock('expo-updates', () => ({ channel }));
    open = jest.requireActual<typeof import('@/lib/env')>('@/lib/env').isEveryDayOpen;
  });
  return open;
};

it('opens every chapter only in test builds', () => {
  expect(everyDayOpen('preview')).toBe(true);
  expect(everyDayOpen('production')).toBe(false);
  expect(everyDayOpen(null)).toBe(false);
});
