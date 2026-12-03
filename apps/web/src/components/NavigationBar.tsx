import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
  BriefcasePlus,
  ClipboardPen,
  Ellipsis,
  Home,
  MailPlus,
  MessageCircle,
} from 'lucide-react';
import { useState } from 'react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

type Props = {
  className?: string;
  currentPath: string;
};

const navigationBarItems = [
  {
    icon: <Home size={32} strokeWidth={1.5} />,
    path: '/dashboard',
    name: 'dashboard',
  },
  {
    icon: <MessageCircle size={32} strokeWidth={1.5} />,
    path: '/messages',
    name: 'messages',
  },
  {
    icon: <ClipboardPen size={32} strokeWidth={1.5} />,
    path: '/task',
    name: 'task',
  },
];

const popoverMenuItems = [
  {
    icon: <MailPlus size={32} strokeWidth={1.5} />,
    path: '/messages/requests',
    name: 'Msg Reqs',
  },
  {
    icon: <BriefcasePlus size={32} strokeWidth={1.5} />,
    path: '/invites',
    name: 'Invites',
  },
];

const NavigationBar = ({ className, currentPath }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = () => {
    setIsOpen(false);
  };
  return (
    <div
      className={cn(
        'flex gap-2 justify-evenly shadow-lg rounded-xl bg-white',
        className,
      )}
    >
      {navigationBarItems.map((item) => (
        <NavigationBarItem
          key={item.name}
          icon={item.icon}
          path={item.path}
          name={item.name}
          currentlySelected={currentPath}
          isDisplayName={false}
        />
      ))}
      <Popover
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
        }}
      >
        <PopoverTrigger>
          <NavigationBarItem
            currentlySelected={currentPath}
            icon={<Ellipsis />}
            name="additonal"
            isDisplayName={false}
          />
        </PopoverTrigger>
        <PopoverContent className="grid grid-cols-2 place-items-center auto-rows-fr">
          {popoverMenuItems.map((item) => (
            <NavigationBarItem
              key={item.name}
              icon={item.icon}
              path={item.path}
              name={item.name}
              currentlySelected={currentPath}
              closePopver={handleClose}
            />
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
};

interface NavigationBarItemProps {
  icon: React.ReactNode;
  path?: string;
  name: string;
  currentlySelected?: string;
  isDisplayName?: boolean;
  closePopver?: () => void;
}

const NavigationBarItem = ({
  icon,
  path,
  name,
  currentlySelected,
  isDisplayName = true,
  closePopver,
}: NavigationBarItemProps) => {
  const formattedName = name.toUpperCase();
  return (
    <div
      onClick={() => closePopver?.()}
      id={name}
      className={cn(
        'p-4 rounded-xl transition-colors duration-200 ease-in-out w-full',
        currentlySelected === path && 'bg-primary text-white',
      )}
    >
      <Link className="flex flex-col gap-2 items-center" to={path}>
        {icon}
        {isDisplayName && (
          <span
            className={cn(
              'text-xs text-muted-foreground',
              currentlySelected === path &&
                'bg-primary text-white  transition-colors duration-200 ease-in-out',
            )}
          >
            {formattedName}
          </span>
        )}
      </Link>
    </div>
  );
};

export default NavigationBar;
