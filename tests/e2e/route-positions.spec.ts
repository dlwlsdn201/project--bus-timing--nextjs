import { expect, test } from '@playwright/test';

const STOP = { nodeid: 'demo', nodenm: '시청', nodeno: '001', gpslati: 35, gpslong: 129 };
const ARRIVAL = { nodeid: STOP.nodeid, routeid: 'route', routeno: 123, arrtime: 240 };
const ROUTE_STOPS = [{ nodeid: STOP.nodeid, nodenm: STOP.nodenm, nodeno: STOP.nodeno, nodeord: 1 }];

test('recovers vehicle positions in an open dialog after a temporary API failure', async ({ page }) => {
  let positionsRequests = 0;
  await page.clock.install();
  await page.route('**/api/bus?*', route => route.fulfill({
    json: new URL(route.request().url()).searchParams.has('stop') ? [ARRIVAL] : [STOP],
  }));
  await page.route('**/api/bus-route?*', route => {
    if (!new URL(route.request().url()).searchParams.has('positions')) {
      return route.fulfill({ json: ROUTE_STOPS });
    }
    positionsRequests += 1;
    return positionsRequests === 2
      ? route.fulfill({ status: 502, json: null })
      : route.fulfill({ json: [{ nodeid: STOP.nodeid, nodeord: 1 }] });
  });

  await page.goto('/');
  await page.getByLabel('정류장 이름').fill(STOP.nodenm);
  await page.getByRole('button', { name: '정류장 찾기' }).click();
  await page.getByRole('button', { name: '시청 · 001' }).click();
  await page.getByRole('button', { name: '123번 노선 상세보기' }).click();
  const dialog = page.getByRole('dialog', { name: '123번 노선 상세' });
  await expect(dialog.getByText('버스 1대')).toBeAttached();
  await page.clock.fastForward(11_000);
  await expect(dialog.getByText('현재 버스 위치를 확인할 수 없습니다.')).toBeVisible();
  await expect(dialog.getByText('버스 1대')).toHaveCount(0);
  await page.clock.fastForward(31_000);
  await expect(dialog.getByText('버스 1대')).toBeAttached();
  await expect(dialog.getByText('현재 버스 위치를 확인할 수 없습니다.')).toHaveCount(0);
  await expect(dialog).toBeVisible();
});
