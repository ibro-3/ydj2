"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { slugifyFr } from "@/lib/taxonomy";
import type { Category } from "@/lib/types";

/** "Plus" tile + scrollable dropdown of the remaining categories. */
export default function PlusCategories({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="col plus-wrap">
      <button
        type="button"
        className="cat-tile"
        style={{ width: "100%" }}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="cat-icon-circle" aria-hidden="true">
          <i className="fi fi-dots-horisontal" />
        </span>
        <span className="cat-tile-title">Plus</span>
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 55, background: "transparent", border: 0 }}
          />
          <div className="plus-panel" role="menu">
            {categories.map((category) => (
              <Link key={category.id} href={`/categorie/${slugifyFr(category.name)}`} role="menuitem" onClick={() => setOpen(false)}>
                {category.icon ? (
                  <Image src={category.icon} alt="" width={16} height={16} />
                ) : (
                  <i className="fi fi-list" aria-hidden="true" style={{ width: 16, textAlign: "center", color: "var(--blue)" }} />
                )}
                {category.name}
              </Link>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
