import clsx from 'clsx';
import { Icon } from './Icon';

const TONES = {
  success: ['bg-success-bg text-success', 'check'],
  warning: ['bg-warning-bg text-warning', 'alert'],
  danger: ['bg-danger-bg text-danger', 'alert'],
  info: ['bg-info-bg text-info', 'reference'],
};

/** Status message: always an icon and words, never color alone. */
export function Notice({ tone = 'info', children, className, role = tone === 'danger' ? 'alert' : 'status' }) {
  const [color, icon] = TONES[tone];
  return (
    <div role={role} className={clsx('flex gap-3 rounded p-3 text-base font-medium', color, className)}>
      <Icon name={tone === 'info' ? 'alert' : icon} className="mt-1" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
