import { createRootRouteWithContext,Outlet } from '@tanstack/react-router';
import React from 'react';

import type { RouterContext } from '@/context/router-context';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
});

function RootComponent() {
  return (
    <React.Fragment>
      <Outlet />
    </React.Fragment>
  );
}
