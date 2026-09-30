"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import styles from "./NavLink.module.css";

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const isActive = usePathname() === href;

  return (
    <Link
      href={href}
      className={`${styles.link} mono`}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
