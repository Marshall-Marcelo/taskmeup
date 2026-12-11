import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import React from 'react';

import type { RouterContext } from '@/context/router-context';
import { NotFoundPage } from '@/features/auth';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: () => <NotFoundPage />,
});

function RootComponent() {
  return (
    <React.Fragment>
      <Outlet />
    </React.Fragment>
  );
}
