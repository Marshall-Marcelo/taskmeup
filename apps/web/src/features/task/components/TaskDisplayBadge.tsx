import type { TaskPriority, TaskStatus } from '@taskmeup/shared';

import { Badge } from '@/components/ui/badge';

type Props = {
  valueKey: 'priority' | 'status';
  value: string;
};

const TaskDisplayBadge = ({ value, valueKey }: Props) => {
  const priorityBackground: Record<TaskPriority, string> = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
  };

  const statusBackground: Record<TaskStatus, string> = {
    todo: 'bg-gray-100 text-gray-700',
    ongoing: 'bg-yellow-100 text-yellow-700',
    review: 'bg-yellow-100 text-yellow-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
  };

  const background =
    valueKey === 'status'
      ? statusBackground[value as TaskStatus]
      : priorityBackground[value as TaskPriority];

  return (
    <Badge variant="secondary" className={background}>
      {value.toUpperCase()}
    </Badge>
  );
};

export default TaskDisplayBadge;
