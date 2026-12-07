"use client";

import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ComponentRef } from "react";
import { Tabs as RadixTabs } from "radix-ui";
import clsx from "clsx";
import styles from "./Tabs.module.css";

export const Tabs = forwardRef<ComponentRef<typeof RadixTabs.Root>, ComponentPropsWithoutRef<typeof RadixTabs.Root>>(
  function Tabs({ className, ...props }, ref) {
    return <RadixTabs.Root ref={ref} className={clsx(styles.root, className)} {...props} />;
  },
);

export type TabsListProps = ComponentPropsWithoutRef<typeof RadixTabs.List> & { "aria-label": string };

export const TabsList = forwardRef<ComponentRef<typeof RadixTabs.List>, TabsListProps>(function TabsList(
  { className, ...props },
  ref,
) {
  return <RadixTabs.List ref={ref} className={clsx(styles.list, className)} {...props} />;
});

export const TabsTrigger = forwardRef<ComponentRef<typeof RadixTabs.Trigger>, ComponentPropsWithoutRef<typeof RadixTabs.Trigger>>(
  function TabsTrigger({ className, ...props }, ref) {
    return <RadixTabs.Trigger ref={ref} className={clsx(styles.trigger, className)} {...props} />;
  },
);

export const TabsContent = forwardRef<ComponentRef<typeof RadixTabs.Content>, ComponentPropsWithoutRef<typeof RadixTabs.Content>>(
  function TabsContent({ className, ...props }, ref) {
    return <RadixTabs.Content ref={ref} className={clsx(styles.content, className)} {...props} />;
  },
);
