"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import styles from "./NavLink.module.css";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  /** Sider under denne stien hører også til lenken, f.eks. /prosjekter/* under «Prosjekter» */
  section?: string;
};

export function NavLink({ href, children, section }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;
  const isInSection = !isActive && section !== undefined && pathname.startsWith(`${section}/`);

  return (
    <Link
      href={href}
      className={`${styles.link} mono`}
      aria-current={isActive ? "page" : isInSection ? "true" : undefined}
    >
      {children}
    </Link>
  );
}
