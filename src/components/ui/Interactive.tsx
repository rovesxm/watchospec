"use client";

import * as React from "react";
import Link from "next/link";

export interface DropdownItem {
  label: string;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
}

export function Dropdown({
  trigger,
  items,
  align = "right",
}: {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          role="menu"
          className={`absolute z-40 mt-2 min-w-[180px] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {items.map((item, idx) =>
            item.href ? (
              <Link
                key={`${item.label}-${idx}`}
                href={item.href}
                prefetch={true}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`block px-3.5 py-2 text-xs transition-opacity hover:bg-[var(--bg-subtle)] ${
                  item.danger
                    ? "text-[var(--status-danger)]"
                    : "text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
                className={`block w-full px-3.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)] ${
                  item.danger
                    ? "text-[var(--status-danger)]"
                    : "text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export interface TabOption {
  id: string;
  label: string;
  content: React.ReactNode;
}

export function Tabs({
  tabs,
  defaultTab,
}: {
  tabs: TabOption[];
  defaultTab?: string;
}) {
  const [activeId, setActiveId] = React.useState(
    defaultTab ?? tabs[0]?.id ?? ""
  );
  const current = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <div>
      <div
        role="tablist"
        className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === current?.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(tab.id)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "border-[var(--accent-color)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {current && (
        <div role="tabpanel" className="pt-4">
          {current.content}
        </div>
      )}
    </div>
  );
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-hairline)]">
          {rows.map((cells, rIdx) => (
            <tr
              key={rIdx}
              className="transition-colors hover:bg-[var(--bg-subtle)]/50"
            >
              {cells.map((cell, cIdx) => (
                <td key={cIdx} className="px-4 py-3 text-[var(--text-primary)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
