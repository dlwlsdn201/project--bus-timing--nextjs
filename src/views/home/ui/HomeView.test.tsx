import { fireEvent, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { expect, it } from 'vitest';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { server } from '../../../../tests/setup';
import { HomeView } from './HomeView';

const STOP = { nodeid: 'demo', nodenm: '시청', nodeno: '001', gpslati: 35, gpslong: 129 };
const ARRIVAL = { nodeid: STOP.nodeid, routeid: 'route', routeno: 123, arrtime: 240 };

const submitSearch = () => {
  render(<QueryProvider><HomeView /></QueryProvider>);
  fireEvent.change(screen.getByLabelText(/정류장 이름/), { target: { value: STOP.nodenm } });
  fireEvent.click(screen.getByText('정류장 찾기'));
};

it('updates boarding estimates when travel times change', async () => {
  server.use(http.get('*/api/bus', ({ request }) =>
    HttpResponse.json(new URL(request.url).searchParams.has('stop') ? [ARRIVAL] : [STOP])));
  submitSearch();
  fireEvent.click(await screen.findByRole('button', { name: /시청 · 001/ }));
  expect(await screen.findByText('판단 불가')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('도보 (분)'), { target: { value: '6' } });
  fireEvent.change(screen.getByLabelText('빠른 이동 (분)'), { target: { value: '3' } });
  expect(await screen.findByText('임박')).toBeTruthy();
});

it.each([401, 500])('offers retry after a %s search failure', async status => {
  server.use(http.get('*/api/bus', () => new HttpResponse(null, { status })));
  submitSearch();
  expect(await screen.findByText('다시 시도')).toBeTruthy();
});

it.each([200, 401, 500])('keeps walking time editable after route response %s', async status => {
  server.use(
    http.get('*/api/bus', ({ request }) =>
      HttpResponse.json(new URL(request.url).searchParams.has('stop') ? [ARRIVAL] : [STOP])),
    http.post('*/api/travel', async ({ request }) =>
      Object.hasOwn(await request.json() as object, 'keyword')
        ? HttpResponse.json([{ name: '울산역', address: '울산', x: 129, y: 35 }])
        : HttpResponse.json(181, { status })),
  );
  submitSearch();
  fireEvent.click(await screen.findByRole('button', { name: /시청 · 001/ }));
  fireEvent.change(screen.getByLabelText(/출발지/), { target: { value: '울산역' } });
  fireEvent.click(screen.getByText('출발지 찾기'));
  fireEvent.click(await screen.findByRole('button', { name: /울산역/ }));
  if (status === 200) expect(await screen.findByDisplayValue('4')).toBeTruthy();
  else expect(await screen.findByText(/계산할 수 없습니다/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('도보 (분)'), { target: { value: '6' } });
  fireEvent.change(screen.getByLabelText('빠른 이동 (분)'), { target: { value: '3' } });
  expect(await screen.findByText('임박')).toBeTruthy();
});

it('shows a three-stop route preview and locates buses in the route dialog', async () => {
  const routeStops = ['기점 정류장', '두 번째 정류장', '가운데 정류장', '네 번째 정류장', '종점 정류장']
    .map((nodenm, nodeord) => ({
      nodenm,
      nodeord,
      nodeid: nodeord === 2 ? STOP.nodeid : String(nodeord),
      nodeno: 30436 + nodeord,
    }));
  server.use(
    http.get('*/api/bus', ({ request }) =>
      HttpResponse.json(new URL(request.url).searchParams.has('stop') ? [ARRIVAL] : [STOP])),
    http.get('*/api/bus-route', ({ request }) =>
      HttpResponse.json(new URL(request.url).searchParams.has('positions')
        ? [{ nodeid: STOP.nodeid, nodeord: 2 }]
        : routeStops)),
  );

  submitSearch();
  fireEvent.click(await screen.findByRole('button', { name: /시청 · 001/ }));
  expect(await screen.findByText('기점 정류장 → 가운데 정류장 → 종점 정류장')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '123번 노선 상세보기' }));
  expect(await screen.findByRole('dialog', { name: '123번 노선 상세' })).toBeTruthy();
  const selectedStop = (await screen.findByText('(30438)')).closest('li');
  expect(selectedStop?.textContent).toContain('가운데 정류장');
  expect(selectedStop?.getAttribute('aria-current')).toBe('location');
  expect((await screen.findByText('버스 1대')).closest('li')?.textContent).toContain('가운데 정류장');
});

it('allows retrying vehicle positions without closing the route dialog', async () => {
  let requests = 0;
  server.use(
    http.get('*/api/bus', ({ request }) =>
      HttpResponse.json(new URL(request.url).searchParams.has('stop') ? [ARRIVAL] : [STOP])),
    http.get('*/api/bus-route', ({ request }) => {
      if (!new URL(request.url).searchParams.has('positions')) {
        return HttpResponse.json([{ ...STOP, nodeord: 1 }]);
      }
      requests += 1;
      return requests === 1
        ? new HttpResponse(null, { status: 502 })
        : HttpResponse.json([{ nodeid: STOP.nodeid, nodeord: 1 }]);
    }),
  );

  submitSearch();
  fireEvent.click(await screen.findByRole('button', { name: /시청 · 001/ }));
  fireEvent.click(await screen.findByRole('button', { name: '123번 노선 상세보기' }));
  expect(await screen.findByText('현재 버스 위치를 확인할 수 없습니다.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '차량 위치 다시 조회' }));
  expect(await screen.findByText('버스 1대')).toBeTruthy();
  expect(screen.getByRole('dialog', { name: '123번 노선 상세' })).toBeTruthy();
});
