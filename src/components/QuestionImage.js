import React from 'react';
import clsx from 'clsx';
import { questionImageSrc } from '../lib/questionImages';

/** Taller than wide — allow more vertical space so width scales up with object-contain. */
const RATIO_PORTRAIT = 1.12;
/** Wider than tall — keep height modest to avoid huge horizontal figures. */
const RATIO_LANDSCAPE = 0.88;

function adaptiveImgClass(aspect) {
  if (aspect === 'portrait') {
    return 'w-full max-h-[min(40svh,360px)] lg:max-h-[min(42svh,400px)] object-contain';
  }
  if (aspect === 'landscape') {
    return 'w-full max-h-[min(30svh,260px)] lg:max-h-[min(32svh,280px)] object-contain';
  }
  return 'w-full max-h-[min(36svh,320px)] object-contain';
}

/**
 * @param {'static' | 'adaptive'} [sizing='static'] — adaptive measures intrinsic ratio after load:
 *   portrait charts get a higher vh-capped max height; wide figures stay shorter.
 */
export function QuestionImage({
  questionId,
  imageUrl,
  className,
  containerClassName,
  imgClassName,
  sizing = 'static',
}) {
  const explicit = String(imageUrl ?? '').trim();

  const src = explicit || questionImageSrc(String(questionId));
  const [hidden, setHidden] = React.useState(false);
  const [aspect, setAspect] = React.useState(null);

  React.useEffect(() => {
    setHidden(false);
    setAspect(null);
  }, [src, sizing]);

  if (!src || hidden) return null;

  function handleLoad(e) {
    if (sizing !== 'adaptive') return;
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (!w || !h) return;
    const r = h / w;
    if (r >= RATIO_PORTRAIT) setAspect('portrait');
    else if (r <= RATIO_LANDSCAPE) setAspect('landscape');
    else setAspect('square');
  }

  const imgClasses =
    sizing === 'adaptive'
      ? clsx(
          imgClassName ?? className,
          aspect ? adaptiveImgClass(aspect) : 'w-full max-h-[min(36svh,320px)] object-contain'
        )
      : imgClassName ?? className;

  return (
    <div className={containerClassName}>
      <img
        src={src}
        alt="Figure for this question"
        className={imgClasses}
        loading="lazy"
        onLoad={handleLoad}
        onError={() => setHidden(true)}
      />
    </div>
  );
}
