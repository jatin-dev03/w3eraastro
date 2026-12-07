import React from 'react';

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | { src: string; width?: number; height?: number };
  alt: string;
  width?: number | `${number}`;
  height?: number | `${number}`;
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  unoptimized?: boolean;
  sizes?: string;
}

export default function Image({
  src,
  alt,
  width,
  height,
  fill,
  priority,
  quality: _quality,
  unoptimized: _unoptimized,
  className = '',
  style,
  loading,
  ...rest
}: ImageProps) {
  const resolvedSrc = typeof src === 'string' ? src : src?.src || '';
  const fillClass = fill ? 'absolute inset-0 h-full w-full' : '';
  const mergedClass = [fillClass, className].filter(Boolean).join(' ');

  return (
    <img
      src={resolvedSrc}
      alt={alt || ''}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? 'eager' : loading || 'lazy'}
      className={mergedClass || undefined}
      style={style}
      {...rest}
    />
  );
}
