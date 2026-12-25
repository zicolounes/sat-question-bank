import clsx from 'clsx';
import { inputClassName } from './Field';

export function Input({ className, ...props }) {
  return (
    <input
      {...props}
      className={clsx(inputClassName(), className)}
    />
  );
}

