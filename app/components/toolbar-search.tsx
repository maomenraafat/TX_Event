"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

const SEARCH_KEY = "tx-admin-global-search";
const SEARCH_EVENT = "tx-admin-global-search-change";

export function useGlobalPageSearch(setSearch: Dispatch<SetStateAction<string>>) {
  useEffect(() => {
    setSearch(window.sessionStorage.getItem(SEARCH_KEY) ?? "");
    const onSearch = (event: Event) => setSearch((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(SEARCH_EVENT, onSearch);
    return () => window.removeEventListener(SEARCH_EVENT, onSearch);
  }, [setSearch]);
}

export function ToolbarSearch() {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const stored = window.sessionStorage.getItem(SEARCH_KEY) ?? "";
    setQuery(stored);
    window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: stored }));

    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("global-admin-search")?.focus();
      }
      if (event.key === "Escape" && document.activeElement?.id === "global-admin-search") {
        setQuery("");
        window.sessionStorage.removeItem(SEARCH_KEY);
        window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: "" }));
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const updateQuery = (value: string) => {
    setQuery(value);
    if (value) window.sessionStorage.setItem(SEARCH_KEY, value);
    else window.sessionStorage.removeItem(SEARCH_KEY);
    window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: value }));
  };

  return <label className="toolbar-search">
    <svg aria-hidden="true" className="search-icon" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.7"/><path d="m10.7 10.7 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
    <input id="global-admin-search" type="search" value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search attendees, sessions, orders..." aria-label="Search this page" />
    {query && <button type="button" className="toolbar-search-clear" aria-label="Clear search" onClick={() => updateQuery("")}>×</button>}
    <kbd>⌘K</kbd>
  </label>;
}
