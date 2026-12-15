import type { ComponentId } from '@tinytrails/content';
import { createElement, type ComponentType, type ReactElement } from 'react';
import { StubActivity } from './StubActivity';
import type { ActivityProps } from './types';

/** Built activity components. Any id missing here falls back to the stub. */
const BUILT: Partial<Record<ComponentId, ComponentType<ActivityProps>>> = {};

export function activityFor(id: ComponentId): ComponentType<ActivityProps> {
  return BUILT[id] ?? StubActivity;
}

export const isBuilt = (id: ComponentId): boolean => id in BUILT;

/** Renders the built component for a topic, or the stub while it does not exist yet. */
export function ActivityHost(props: ActivityProps): ReactElement {
  return createElement(activityFor(props.topic.component), props);
}
