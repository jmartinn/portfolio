import * as React from "react";

interface ViewTransitionProps {
  children?: React.ReactNode;
  /** Shared-element name: two elements on different routes with the same
   * name morph into each other during navigation. */
  name?: string;
}

// React's view-transition component. The export is typed here with only the
// props we use.
export const ViewTransition = (
  React as unknown as {
    ViewTransition: React.ComponentType<ViewTransitionProps>;
  }
).ViewTransition;
