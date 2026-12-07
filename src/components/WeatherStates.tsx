"use client";

export function WeatherSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải dữ liệu thời tiết"
      className="space-y-6 animate-pulse"
    >
      <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 sm:p-8 backdrop-blur-md dark:border-white/15 dark:bg-white/10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="h-7 w-48 rounded-lg bg-slate-200 dark:bg-white/20" />
            <div className="h-4 w-64 rounded-lg bg-slate-200/70 dark:bg-white/10" />
            <div className="mt-4 h-16 w-36 rounded-2xl bg-slate-200 dark:bg-white/20" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:w-1/2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 rounded-2xl border border-slate-200/70 bg-white/60 dark:border-white/10 dark:bg-white/10"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-white/15 dark:bg-white/10">
        <div className="mb-4 h-6 w-40 rounded-lg bg-slate-200 dark:bg-white/20" />
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item} className="h-28 rounded-2xl bg-slate-200/70 dark:bg-white/10" />
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-md dark:border-white/15 dark:bg-white/10">
        <div className="mb-4 h-6 w-40 rounded-lg bg-slate-200 dark:bg-white/20" />
        <div className="space-y-3">
          {[0, 1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-12 rounded-xl bg-slate-200/70 dark:bg-white/10" />
          ))}
        </div>
      </div>
    </div>
  );
}

interface WeatherErrorCardProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onUseDefault?: () => void;
}

export function WeatherErrorCard({
  title = "Không thể tải dữ liệu thời tiết",
  message,
  onRetry,
  onUseDefault,
}: WeatherErrorCardProps) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-rose-300 bg-rose-50/90 p-6 sm:p-8 text-rose-950 backdrop-blur-md dark:border-rose-300/35 dark:bg-rose-950/60 dark:text-rose-50"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-rose-950 dark:text-white">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-rose-800 dark:text-rose-100">
            {message}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 dark:focus-visible:outline-white"
            >
              Thử lại
            </button>
          )}
          {onUseDefault && (
            <button
              type="button"
              onClick={onUseDefault}
              className="rounded-xl border border-rose-300 bg-white/80 px-4 py-2 text-sm font-medium text-rose-900 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:focus-visible:outline-white"
            >
              Xem Hà Nội
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface WeatherEmptyCardProps {
  onLoadDefault: () => void;
}

export function WeatherEmptyCard({ onLoadDefault }: WeatherEmptyCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/75 p-8 text-center shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/60">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        Chưa có dữ liệu thời tiết
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
        Hãy tìm kiếm tên thành phố ở ô phía trên hoặc dùng vị trí hiện tại để
        xem dự báo theo giờ và 7 ngày tới.
      </p>
      <button
        type="button"
        onClick={onLoadDefault}
        className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 dark:focus-visible:outline-sky-300"
      >
        Tải thời tiết Hà Nội
      </button>
    </div>
  );
}

interface InlineWarningBannerProps {
  message: string;
  onDismiss: () => void;
}

export function InlineWarningBanner({
  message,
  onDismiss,
}: InlineWarningBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 backdrop-blur-md dark:border-amber-300/35 dark:bg-amber-950/60 dark:text-amber-100"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo cảnh báo"
        className="shrink-0 rounded-lg border border-amber-300 px-2.5 py-1 text-xs font-medium text-amber-900 transition hover:bg-amber-200/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-amber-200/30 dark:text-amber-50 dark:hover:bg-amber-200/20 dark:focus-visible:outline-amber-200"
      >
        Đóng
      </button>
    </div>
  );
}
