import { Link } from '@tanstack/react-router';
import { MoveRight, QuestionMark } from 'lucide-react';

import { Button } from '@/components/ui/button';

const NotFoundPage = () => {
  return (
    <div className="grid place-items-center h-dvh">
      <div className="flex flex-col items-center gap-2">
        <QuestionMark size={48} />
        <div>The resource could not be found</div>
        <Link to="/dashboard">
          <Button>
            Back to home <MoveRight />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
