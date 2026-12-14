import { Badge, Button, Select, TextField } from '@dev.leejinw/ui';

const REGION_OPTIONS = [
  { value: 'ulsan', label: '울산' },
  { value: 'busan', label: '부산' },
];

const EXAMPLE_TRAVEL_MINUTES = { walk: 6, fast: 3 };

const EXAMPLE_ARRIVALS = [
  { route: '124', destination: '시청 방면', arrival: '2분', status: '어려움', tone: 'error' },
  { route: '401', destination: '터미널 방면', arrival: '4분', status: '임박', tone: 'neutral' },
  { route: '307', destination: '공원 방면', arrival: '8분', status: '여유', tone: 'accent' },
] as const;

const PANEL_CLASS =
  'min-w-0 rounded-(--ds-radius-lg) border border-(--ds-color-border-subtle) bg-(--ds-color-surface-default) p-(--ds-space-6)';
const SECTION_TITLE_CLASS = 'text-(length:--ds-typography-size-heading-sm) font-semibold';
const MUTED_CLASS = 'text-(--ds-color-text-secondary)';

/** @returns The responsive home publishing preview with illustrative arrivals. */
export const HomeView = () => (
  <>
    <header className="border-b border-(--ds-color-border-subtle) bg-(--ds-color-surface-default)">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-(--ds-space-4) px-(--ds-space-4) py-(--ds-space-4) sm:px-(--ds-space-8)">
        <span className="font-semibold text-(--ds-color-text-accent)">Bus Timing</span>
        <Badge tone="accent">화면 미리보기</Badge>
      </div>
    </header>

    <main className="mx-auto max-w-6xl px-(--ds-space-4) py-(--ds-space-8) sm:px-(--ds-space-8) sm:py-(--ds-space-12)">
      <header className="mb-(--ds-space-8)">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">지금 출발해도 될까?</h1>
        <p className={`mt-(--ds-space-3) ${MUTED_CLASS}`}>
          정류장까지 걸리는 시간과 버스 도착 예정 시간을 한눈에 비교하세요.
        </p>
      </header>

      <div className="grid items-start gap-(--ds-space-6) lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid min-w-0 gap-(--ds-space-6)">
          <section className={PANEL_CLASS} aria-labelledby="stop-heading">
            <h2 id="stop-heading" className={SECTION_TITLE_CLASS}>정류장 검색</h2>
            <div className="mt-(--ds-space-4) grid gap-(--ds-space-4)">
              <Select label="지역" options={REGION_OPTIONS} defaultValue="ulsan" />
              <TextField label="정류장 이름" placeholder="정류장 이름을 입력하세요" />
              <Button disabled>정류장 찾기</Button>
            </div>
          </section>

          <section className={PANEL_CLASS} aria-labelledby="travel-heading">
            <h2 id="travel-heading" className={SECTION_TITLE_CLASS}>정류장까지 이동 시간</h2>
            <div className="mt-(--ds-space-4) grid gap-(--ds-space-4)">
              <TextField label="출발지" placeholder="주소 또는 장소 이름" />
              <div className="grid grid-cols-1 gap-(--ds-space-3) min-[360px]:grid-cols-2">
                <TextField label="도보 (분)" type="number" defaultValue={EXAMPLE_TRAVEL_MINUTES.walk} />
                <TextField label="빠른 이동 (분)" type="number" defaultValue={EXAMPLE_TRAVEL_MINUTES.fast} />
              </div>
            </div>
          </section>
        </div>

        <section className={PANEL_CLASS} aria-labelledby="arrivals-heading">
          <div className="flex flex-wrap items-start justify-between gap-(--ds-space-3)">
            <div>
              <p className="text-sm font-semibold text-(--ds-color-text-accent)">예시 정류장</p>
              <h2 id="arrivals-heading" className="mt-(--ds-space-1) text-2xl font-bold">버스 도착 정보</h2>
            </div>
            <Button variant="secondary" size="sm" disabled>새로고침</Button>
          </div>

          <p className={`mt-(--ds-space-3) text-sm ${MUTED_CLASS}`}>
            아래는 도보 {EXAMPLE_TRAVEL_MINUTES.walk}분, 빠른 이동 {EXAMPLE_TRAVEL_MINUTES.fast}분 기준의 예시입니다. 입력값은 예시 결과에 반영되지 않습니다.
          </p>

          <ul className="mt-(--ds-space-6) divide-y divide-(--ds-color-border-subtle) border-y border-(--ds-color-border-subtle)">
            {EXAMPLE_ARRIVALS.map(({ route, destination, arrival, status, tone }) => (
              <li key={route} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-(--ds-space-3) py-(--ds-space-4)">
                <div>
                  <p className="text-xl font-bold tabular-nums">{route}<span className="sr-only">번 버스</span></p>
                  <p className={`text-sm ${MUTED_CLASS}`}>{destination}</p>
                </div>
                <div className="grid justify-items-end gap-(--ds-space-1) sm:grid-cols-2 sm:items-center sm:gap-(--ds-space-4)">
                  <span className="font-semibold whitespace-nowrap tabular-nums">{arrival}<span className="sr-only"> 후 도착 예정</span></span>
                  <Badge tone={tone}>{status}</Badge>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-(--ds-space-6) rounded-(--ds-radius-md) bg-(--ds-color-surface-accent-subtle) p-(--ds-space-4)">
            <p className="font-semibold text-(--ds-color-text-accent)">도착 시간은 예상값이에요</p>
            <p className={`mt-(--ds-space-1) text-sm ${MUTED_CLASS}`}>
              도착 정보가 없거나 오래되면 판단 불가로 표시합니다.
            </p>
          </div>
        </section>
      </div>
    </main>
  </>
);
