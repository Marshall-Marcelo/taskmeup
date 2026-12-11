import { Link } from '@tanstack/react-router';
import { MoveRight, OctagonAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';

const ForbiddenPage = () => {
  return (
    <div className="grid place-items-center h-dvh">
      <div className="flex flex-col items-center gap-2">
        <OctagonAlert size={48} />
        <div>Forbidden</div>
        <Link to="/dashboard">
          <Button>
            Back to home <MoveRight />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default ForbiddenPage;
