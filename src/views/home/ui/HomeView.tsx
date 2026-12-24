'use client';

import { Badge, Button, Select, TextField } from '@dev.leejinw/ui';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useForm, useWatch } from 'react-hook-form';
import { useArrivals } from '@/entities/arrival';
import { useStops, type Stop } from '@/entities/stop';
import { decideBoarding, SECONDS_PER_MINUTE } from '@/features/boarding-decision';
import { RouteDetail } from '@/features/route-detail';
import { MAX_KEYWORD, useTravel } from '@/entities/travel';
import { POLL_MS, REGIONS } from '@/shared/api';

const PANEL = 'min-w-0 rounded-(--ds-radius-lg) border border-(--ds-color-border-subtle) bg-(--ds-color-surface-default) p-(--ds-space-6)';
const STACK = 'grid gap-(--ds-space-4)';
const MUTED = 'text-sm text-(--ds-color-text-secondary)';
const TONES = { 여유: 'accent', 임박: 'neutral', 어려움: 'error', '판단 불가': 'neutral' } as const;

type Travel = { walk: number; fast: number };

/** @returns Independent loading and recovery controls for each request. */
const BusBoundary = ({ children }: { children: ReactNode }) => (
  <QueryErrorResetBoundary>
    {({ reset }) => (
      <ErrorBoundary onReset={reset} fallbackRender={({ resetErrorBoundary }) => (
        <div role="alert" className={STACK}>
          정보를 불러오지 못했습니다.
          <Button variant="secondary" onClick={resetErrorBoundary}>다시 시도</Button>
        </div>
      )}>
        <Suspense fallback={<p role="status">불러오는 중…</p>}>{children}</Suspense>
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);

/** @returns Stops with their public numbers to distinguish opposite directions. */
const StopList = ({ city, name, onSelect }: {
  city: string;
  name: string;
  onSelect: (stop: Stop) => void;
}) => {
  const { data: stops } = useStops(city, name);
  if (!stops.length) return <p role="status">검색 결과가 없습니다.</p>;
  return (
    <ul className="max-h-64 overflow-auto divide-y divide-(--ds-color-border-subtle)">
      {stops.map(stop => (
        <li key={stop.nodeid} className="py-2">
          <Button variant="ghost" onClick={() => onSelect(stop)}>
            {stop.nodenm} · {stop.nodeno ?? stop.nodeid}
          </Button>
          {stop.directions && (
            <p className={MUTED}>
              {stop.directions.length
                ? `${stop.directionIsReference ? '참고 방면 (이전 확인)' : '경유 노선 종점'} · ${stop.directions.slice(0, 2).map(({ route, destination }) =>
                    `${route} → ${destination}`).join(' · ')}`
                : '방면 정보 없음'}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
};

const SECOND_MS = 1_000;

/** @returns The time until the next automatic arrival request. */
const RefreshCountdown = ({ settledAt }: { settledAt: number }) => {
  const [label, setLabel] = useState(`다음 자동 갱신까지 ${POLL_MS / SECOND_MS}초`);

  useEffect(() => {
    const update = () => {
      const remaining = Math.ceil((settledAt + POLL_MS - Date.now()) / SECOND_MS);
      setLabel(document.hidden
        ? '자동 갱신 일시 중지'
        : remaining > 0 ? `다음 자동 갱신까지 ${remaining}초` : '자동 갱신 대기 중…');
    };
    update();
    const interval = window.setInterval(update, SECOND_MS);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', update);
    };
  }, [settledAt]);

  return <span role="timer">{label}</span>;
};

/** @returns Arrival estimates and boarding labels for one stop. */
const Arrivals = ({ city, stop, walk, fast }: Travel & { city: string; stop: Stop }) => {
  const { data: rows, isFetching, isError, refetch, isStale, dataUpdatedAt, errorUpdatedAt } = useArrivals(city, stop.nodeid);
  const settledAt = Math.max(dataUpdatedAt, errorUpdatedAt);
  const unreliable = isError || isStale;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{stop.nodenm} · {stop.nodeno ?? stop.nodeid}</strong>
        <Button size="sm" variant="secondary" disabled={isFetching} onClick={() => refetch()}>
          {isFetching ? '갱신 중…' : '새로고침'}
        </Button>
      </div>
      <p className={MUTED}>
        마지막 조회 {new Date(dataUpdatedAt).toLocaleTimeString('ko-KR')} ·{' '}
        {isFetching ? '갱신 중…' : <RefreshCountdown key={settledAt} settledAt={settledAt} />}
      </p>
      {unreliable && <p role="alert">갱신 지연 · 현재 탑승 판단 불가</p>}
      {!unreliable && !rows.length && <p>현재 도착 예정 정보가 없습니다.</p>}
      <ul className="divide-y divide-(--ds-color-border-subtle)">
        {rows.map(({ routeid, routeno, arrtime, arrprevstationcnt }, index) => {
          const seconds = unreliable ? null : arrtime;
          const status = decideBoarding(seconds, walk, fast);
          return (
            <li key={`${routeid}-${index}`} className="grid gap-2 py-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <strong className="text-xl">{routeno}번</strong>
                  {!unreliable && arrprevstationcnt !== null && <p className={MUTED}>{arrprevstationcnt}개 정류장 전</p>}
                </div>
                <div className="grid justify-items-end gap-1">
                  <strong>{seconds === null ? '시간 미상' :
                    `${Math.floor(seconds / SECONDS_PER_MINUTE)}분 ${seconds % SECONDS_PER_MINUTE}초`}</strong>
                  <Badge tone={TONES[status]}>{status}</Badge>
                </div>
              </div>
              <RouteDetail city={city} stop={stop.nodeid} route={routeid} name={routeno} />
            </li>
          );
        })}
      </ul>
    </>
  );
};

/** @returns An optional route lookup for the selected stop. */
const OriginSearch = ({ stop, onEstimate, onClear }: {
  stop: Stop;
  onEstimate: (minutes: number) => void;
  onClear: () => void;
}) => {
  const { places, duration } = useTravel();
  const { register, handleSubmit } = useForm<{ keyword: string }>();
  const selected = places.data?.find(place => place === duration.variables?.start);
  const isPending = places.isPending || duration.isPending;
  return (
    <>
      <form className={STACK} onSubmit={handleSubmit(({ keyword }) => {
        if (duration.isSuccess) onClear();
        duration.reset();
        places.mutate(keyword.trim());
      })}>
        <TextField label="출발지" required maxLength={MAX_KEYWORD} disabled={isPending}
          placeholder="예: 울산시청" {...register('keyword', { onChange: () => {
            if (duration.isSuccess) onClear();
            duration.reset();
            places.reset();
          } })} />
        <Button type="submit" variant="secondary" disabled={isPending}>
          {isPending ? '조회 중…' : '출발지 찾기'}
        </Button>
      </form>
      {places.isError && <p role="alert">출발지를 찾지 못했습니다. 시간을 직접 입력하세요.</p>}
      {places.data?.length === 0 && <p>검색 결과가 없습니다.</p>}
      {places.data?.map((place, index) => (
        <Button key={index} variant="ghost" disabled={isPending} onClick={() => {
          onClear();
          duration.mutate({
            start: place, end: { x: stop.gpslong, y: stop.gpslati },
          }, { onSuccess: seconds => onEstimate(Math.ceil(seconds / SECONDS_PER_MINUTE)) });
        }}>
          {place.name} · {place.address}
        </Button>
      ))}
      {duration.isError && <p role="alert">경로를 계산할 수 없습니다. 시간을 직접 입력하세요.</p>}
      {duration.isSuccess && <p className={MUTED}>{selected?.name} · TMAP 도보 예상 {Math.ceil(duration.data / SECONDS_PER_MINUTE)}분 · 직접 수정 가능</p>}
    </>
  );
};

/** @returns The search, travel inputs and selected stop's arrival board. */
export const HomeView = () => {
  const [city, setCity] = useState<string>(REGIONS[0].value);
  const [name, setName] = useState('');
  const [stop, setStop] = useState<Stop>();
  const { register, control, reset, resetField, setValue, getValues } = useForm<Travel>();
  const [walk, fast] = useWatch({ control, name: ['walk', 'fast'] });
  const handleSelect = (selected: Stop) => {
    setStop(selected);
    reset();
  };

  return (
    <>
      <header className="border-b border-(--ds-color-border-subtle) bg-(--ds-color-surface-default)">
        <div className="mx-auto max-w-6xl px-4 py-4 font-semibold text-(--ds-color-text-accent) sm:px-8">Bus Timing</div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">지금 출발해도 될까?</h1>
        <p className="mt-3 mb-8 text-(--ds-color-text-secondary)">정류장까지 걸리는 시간과 버스 도착 예정 시간을 한눈에 비교하세요.</p>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="grid min-w-0 gap-6">
            <section className={`${PANEL} ${STACK}`}>
              <h2 className="text-xl font-semibold">정류장 검색</h2>
              <Select label="지역" options={REGIONS} value={city} onValueChange={value => {
                setCity(value);
                setName('');
                setStop(undefined);
                reset();
              }} />
              <form key={city} className={STACK} onSubmit={event => {
                event.preventDefault();
                setName(String(new FormData(event.currentTarget).get('name')).trim());
                setStop(undefined);
                reset();
              }}>
                <TextField label="정류장 이름" name="name" required pattern=".*\S.*" maxLength={30} placeholder="예: 시청" />
                <Button type="submit">정류장 찾기</Button>
              </form>
              {name && !stop && <BusBoundary key={name}><StopList city={city} name={name} onSelect={handleSelect} /></BusBoundary>}
              {stop && <Button variant="secondary" onClick={() => { setStop(undefined); reset(); }}>{stop.nodenm} · 정류장 변경</Button>}
            </section>
            <section className={`${PANEL} ${STACK}`}>
              <h2 className="text-xl font-semibold">정류장까지 이동 시간</h2>
              <p className={MUTED}>출발지를 선택해 도보 시간을 계산하거나 직접 입력하세요. 빠른 이동 시간은 직접 입력하세요.</p>
              {stop && <OriginSearch key={stop.nodeid} stop={stop}
                onClear={() => resetField('walk')}
                onEstimate={minutes => {
                  if (!getValues('walk')) setValue('walk', minutes);
                }} />}
              <div className="grid gap-3 min-[360px]:grid-cols-2">
                <TextField disabled={!stop} label="도보 (분)" type="number" min="0" step="any" {...register('walk', { valueAsNumber: true })} />
                <TextField disabled={!stop} label="빠른 이동 (분)" type="number" min="0" step="any" {...register('fast', { valueAsNumber: true })} />
              </div>
              {(walk <= 0 || fast <= 0 || fast > walk) && <p role="alert">두 값 모두 0보다 커야 하며 빠른 이동은 도보 시간 이하여야 합니다.</p>}
            </section>
          </div>
          <section className={`${PANEL} ${STACK}`}>
            <h2 className="text-2xl font-bold">버스 도착 정보</h2>
            {stop ? (
              <BusBoundary key={stop.nodeid}>
                <Arrivals city={city} stop={stop} walk={walk} fast={fast} />
              </BusBoundary>
            ) : <p className={MUTED}>검색 결과에서 정류장을 선택하세요.</p>}
          </section>
        </div>
      </main>
    </>
  );
};
