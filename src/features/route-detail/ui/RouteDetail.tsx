'use client';

import { Button, Dialog, DialogContent, DialogTrigger } from '@dev.leejinw/ui';
import { useState } from 'react';
import { TbBus } from 'react-icons/tb';
import { useBusRoute, useRouteTermini } from '@/entities/bus-route';
import styles from './RouteDetail.module.css';

const STOPS_PER_ROW = 3;

/** @returns A route summary and a modal with the ordered stops and reported bus positions. */
export const RouteDetail = ({ city, stop, route, name }: {
  city: string;
  stop: string;
  route: string;
  name: string | number;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { stops, positions, schedule } = useBusRoute(city, route, isOpen);
  const ordered = stops.data ?? [];
  const termini = useRouteTermini(city, stop, stops.isError || stops.data?.length === 0);
  const terminus = termini.data?.find(entry => entry.routeid === route);
  const summary = ordered.length <= STOPS_PER_ROW
    ? ordered.map(({ nodenm }) => nodenm)
    : [ordered[0].nodenm, ordered[Math.floor(ordered.length / 2)].nodenm, ordered.at(-1)?.nodenm];
  const preview = (summary.length ? summary : [terminus?.startnodenm, terminus?.endnodenm]).filter(Boolean);
  const rows = Array.from({ length: Math.ceil(ordered.length / STOPS_PER_ROW) }, (_, index) =>
    ordered.slice(index * STOPS_PER_ROW, (index + 1) * STOPS_PER_ROW));
  const vehicles = positions.isError ? [] : positions.data ?? [];
  const vehicleCounts = new Map<string, number>();
  for (const { nodeid, nodeord } of vehicles) {
    const key = `${nodeid}:${nodeord}`;
    vehicleCounts.set(key, (vehicleCounts.get(key) ?? 0) + 1);
  }
  const unmatched = vehicles.length - ordered.reduce((count, { nodeid, nodeord }) =>
    count + (vehicleCounts.get(`${nodeid}:${nodeord}`) ?? 0), 0);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p className="min-w-0 break-words text-sm text-(--ds-color-text-secondary)">
          {preview.length ? preview.join(' → ') : stops.isPending || termini.isFetching ? '노선 조회 중…' : '노선 요약 정보 없음'}
        </p>
        <DialogTrigger asChild>
          <Button type="button" variant="ghost" size="sm" aria-label={`${name}번 노선 상세보기`}>
            <span aria-hidden="true">ⓘ</span>
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent
        title={`${name}번 노선 상세`}
        description="기점부터 종점까지의 정류장 순서와 차량이 마지막으로 보고한 정류장을 표시합니다."
        closeLabel="닫기"
        className="max-h-[85dvh] overflow-y-auto"
      >
        <p className="text-sm text-(--ds-color-text-secondary)">
          {schedule.isPending ? '첫차·막차 조회 중…' : schedule.isError ? '첫차·막차 조회 실패' :
            `노선 기준 · 첫차 ${schedule.data?.startvehicletime ?? '미상'} · 막차 ${schedule.data?.endvehicletime ?? '미상'}`}
        </p>
        {stops.isPending && <p role="status">경유 정류장 조회 중…</p>}
        {stops.isError && <p role="alert">경유 정류장을 불러오지 못했습니다.</p>}
        {stops.isSuccess && !ordered.length && <p>등록된 경유 정류장이 없습니다.</p>}
        {positions.isPending && <p role="status">운행 차량 위치 조회 중…</p>}
        {positions.isError && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="status">현재 버스 위치를 확인할 수 없습니다.</p>
            <Button size="sm" variant="secondary" disabled={positions.isFetching} onClick={() => positions.refetch()}>
              {positions.isFetching ? '조회 중…' : '차량 위치 다시 조회'}
            </Button>
          </div>
        )}
        {positions.isSuccess && !vehicles.length && <p>현재 위치가 보고된 버스가 없습니다.</p>}
        {ordered.length > 0 && unmatched > 0 && <p>정류장 위치를 확인할 수 없는 차량 {unmatched}대</p>}
        {ordered.length > 0 && (
          <ol className={styles.route} aria-label="기점에서 종점 순서">
            {rows.map((row, index) => (
              <li key={row[0].nodeord} className={styles.row}>
                <ol className={styles.stops} start={index * STOPS_PER_ROW + 1}>
                  {row.map(({ nodeid, nodenm, nodeno, nodeord }) => {
                    const isSelected = nodeid === stop;
                    const count = vehicleCounts.get(`${nodeid}:${nodeord}`);
                    return (
                      <li className={styles.stop} key={nodeord} aria-current={isSelected ? 'location' : undefined}>
                        {!!count && (
                          <span className={styles.vehicle}>
                            <TbBus aria-hidden="true" />
                            {count > 1 && <span aria-hidden="true">×{count}</span>}
                            <span className="sr-only">버스 {count}대</span>
                          </span>
                        )}
                        <span className={styles.dot} aria-hidden="true" />
                        <div className={styles.stopLabel}>
                          <span>{nodenm}</span>
                          {nodeno != null && String(nodeno).trim() && (
                            <small className={styles.stopCode}>({nodeno})</small>
                          )}
                        </div>
                        {nodeord === ordered[0].nodeord && <small>기점</small>}
                        {nodeord === ordered.at(-1)?.nodeord && <small>종점</small>}
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
};
