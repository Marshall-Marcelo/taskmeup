import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
const MessagePage = () => {
  return (
    <div className="flex flex-col gap-4">
      <Link className="ml-auto" to="/messages/new">
        <Button className={'w-fit'} variant="outline">
          <Plus /> New Message
        </Button>
      </Link>
    </div>
  );
};

export default MessagePage;
