import React from 'react';

type Href = string | { pathname?: string; query?: Record<string, string> };

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: Href;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  passHref?: boolean;
}

export default function Link({
  href,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  shallow: _shallow,
  passHref: _passHref,
  children,
  ...rest
}: LinkProps) {
  const resolvedHref =
    typeof href === 'string'
      ? href
      : `${href?.pathname || '/'}${
          href?.query ? `?${new URLSearchParams(href.query).toString()}` : ''
        }`;

  return (
    <a href={resolvedHref} {...rest}>
      {children}
    </a>
  );
}
