import React from 'react';
import clsx from 'clsx';
import { questionImageSrc } from '../lib/questionImages';

/** Picture for one answer choice, from `public/question-images/{questionId}{A|B|C|D}`, if it has one. */
export function ChoiceOptionImage({ questionId, optionLetter, className }) {
  const src = questionImageSrc(`${questionId}${String(optionLetter ?? '').toUpperCase()}`);
  if (!src) return null;
  return (
    <div className={clsx('flex justify-center', className)}>
      <img
        src={src}
        alt={`Choice ${optionLetter}`}
        className="max-h-[min(38svh,320px)] w-full max-w-xl object-contain"
        loading="lazy"
      />
    </div>
  );
}
