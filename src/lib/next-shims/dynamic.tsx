import React, { Suspense, lazy } from 'react';

interface DynamicOptions {
  ssr?: boolean;
  loading?: () => React.ReactNode;
}

type DynamicModule<P> = React.ComponentType<P> | { default: React.ComponentType<P> };

export default function dynamic<P extends object>(
  loader: () => Promise<DynamicModule<P>>,
  options?: DynamicOptions,
): React.ComponentType<P> {
  const LazyComp = lazy(async () => {
    const loaded = await loader();
    return 'default' in loaded ? loaded : { default: loaded };
  });
  return function DynamicWrapper(props: P) {
    const fallback = options?.loading?.() ?? null;
    if (options?.ssr === false && typeof window === 'undefined') {
      return fallback;
    }

    return (
      <Suspense fallback={fallback}>
        <LazyComp {...props} />
      </Suspense>
    );
  };
}
