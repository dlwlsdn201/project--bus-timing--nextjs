import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('counts down arrivals locally and keeps manual entry available when location is denied', async ({ page }) => {
  await page.clock.install();
  let routeType = '일반버스';
  await page.route('**/api/bus?*', route => route.fulfill({
    json: new URL(route.request().url()).searchParams.has('stop')
      ? [{ nodeid: 'demo', routeid: 'route', routeno: 123, arrtime: 240, routetp: routeType }]
      : [{ nodeid: 'demo', nodenm: '시청', nodeno: '001', gpslati: 35, gpslong: 129 }],
  }));
  await page.route('**/api/bus-route?*', route => route.fulfill({ json: [] }));
  await page.route('**/api/travel', route => route.abort());

  await page.goto('/');
  await page.getByLabel('정류장 이름').fill('시청');
  await page.getByRole('button', { name: '정류장 찾기' }).click();
  await page.getByRole('button', { name: '시청 · 001' }).click();
  await page.getByRole('button', { name: '현재 위치로 도보 시간 계산' }).click();
  await expect(page.getByText(/위치를 확인할 수 없습니다/)).toBeVisible();
  await page.getByLabel('도보 (분)').fill('4');
  await page.getByLabel('빠른 이동 (분)').fill('3');
  await expect(page.getByText('여유', { exact: true })).toBeVisible();
  await page.clock.fastForward(1_100);
  await expect(page.getByText('3분 59초')).toBeVisible();
  await expect(page.getByText('임박', { exact: true })).toBeVisible();
  await page.clock.fastForward(10_000);
  await expect(page.getByText('4분 0초')).toBeVisible();
  await page.getByRole('combobox', { name: '노선 유형' }).click();
  await page.getByRole('option', { name: '일반버스' }).click();
  routeType = '좌석버스';
  await page.getByRole('button', { name: '새로고침' }).click();
  await expect(page.getByText('조건에 맞는 도착 정보가 없습니다.')).toBeVisible();
  await page.getByRole('combobox', { name: '노선 유형' }).click();
  await page.getByRole('option', { name: '전체' }).click();
  await expect(page.getByText('123번', { exact: true })).toBeVisible();
});
