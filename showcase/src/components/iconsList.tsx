import { useDebounce } from "@/lib/hooks";
import { ArrowDownUp, SearchIcon, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { IconDataType } from "../../../lib/iconsData";
import NoIconsFound from "./noIconsFound";
import { IconCard } from "./ui/iconCard";
import { TooltipProvider } from "./ui/tooltip";

export const IconsList = ({
  category,
  iconsData,
}: {
  category: string;
  iconsData: IconDataType[];
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"latest" | "alphabetical">(
    typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("sort") === "alphabetical"
      ? "alphabetical"
      : "latest",
  );
  const debouncedSearch = useDebounce(searchQuery.toLowerCase(), 300);

  const syncCategoryLinks = (value: "latest" | "alphabetical") => {
    document
      .querySelectorAll<HTMLAnchorElement>("[data-category-link]")
      .forEach((link) => {
        const categoryUrl = new URL(link.href);
        if (value === "latest") {
          categoryUrl.searchParams.delete("sort");
        } else {
          categoryUrl.searchParams.set("sort", value);
        }
        link.href = categoryUrl.toString();
      });
  };

  const changeSortOrder = (value: "latest" | "alphabetical") => {
    const url = new URL(window.location.href);
    if (value === "latest") {
      url.searchParams.delete("sort");
    } else {
      url.searchParams.set("sort", value);
    }
    window.history.pushState({}, "", url);
    syncCategoryLinks(value);
    setSortOrder(value);
  };

  useEffect(() => {
    syncCategoryLinks(sortOrder);

    const syncSortOrder = () => {
      const nextValue =
        new URLSearchParams(window.location.search).get("sort") ===
        "alphabetical"
          ? "alphabetical"
          : "latest";
      setSortOrder(nextValue);
      syncCategoryLinks(nextValue);
    };
    window.addEventListener("popstate", syncSortOrder);
    return () => window.removeEventListener("popstate", syncSortOrder);
  }, [sortOrder]);

  const filteredIcons = useMemo(() => {
    const matchingIcons = iconsData.filter(
      (icon) =>
        icon.keywords.some((key) =>
          key.toLowerCase().includes(debouncedSearch),
        ) || icon.name.toLowerCase().includes(debouncedSearch),
    );

    return matchingIcons.sort((a, b) => {
      const nameOrder = a.name
        .toLowerCase()
        .localeCompare(b.name.toLowerCase());

      return sortOrder === "latest"
        ? Date.parse(b.addedAt) - Date.parse(a.addedAt) || nameOrder
        : nameOrder;
    });
  }, [iconsData, debouncedSearch, sortOrder]);

  return (
    <section className="relative w-full flex flex-col h-full max-h-full overflow-auto">
      <div className="sticky top-0 bg-zinc-100 dark:bg-zinc-900 pb-3 pr-1 z-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="relative min-w-0 flex-1">
            <SearchIcon
              className="absolute top-1/2 left-3 -translate-y-1/2"
              size={16}
            />
            <input
              type="text"
              placeholder={`Search across ${iconsData.length} ${
                category === "All" ? "developer" : `${category}`
              } icons`}
              className="w-full p-2 px-5 pl-10 rounded-xl bg-transparent border border-zinc-200 dark:border-zinc-800 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              autoFocus
            />
            {!!searchQuery && (
              <X
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-400 cursor-pointer"
                size={16}
                onClick={() => setSearchQuery("")}
              />
            )}
          </div>
          <div
            className="flex h-[42px] w-full shrink-0 items-center gap-1 rounded-xl border border-zinc-200 p-1 dark:border-zinc-800 sm:w-auto"
            role="group"
            aria-label="Sort icons"
          >
            <ArrowDownUp
              className="mx-1.5 shrink-0 text-zinc-500 dark:text-zinc-400"
              size={16}
              aria-hidden="true"
            />
            {[
              ["latest", "Newest"],
              ["alphabetical", "A–Z"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                data-sort-option={value}
                aria-pressed={sortOrder === value}
                className="h-full min-w-[78px] flex-1 rounded-lg px-3 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 sm:flex-none aria-[pressed=true]:bg-zinc-200 aria-[pressed=true]:text-zinc-950 aria-[pressed=true]:shadow-sm dark:aria-[pressed=true]:bg-zinc-700 dark:aria-[pressed=true]:text-zinc-50"
                onClick={() =>
                  changeSortOrder(value as "latest" | "alphabetical")
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <TooltipProvider>
        {filteredIcons.length === 0 ? (
          <NoIconsFound />
        ) : (
          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-auto-fit auto-rows-min gap-4 pr-1 h-[calc(100vh-130px)]">
            {filteredIcons.map((icon) => (
              <IconCard key={icon.id} icon={icon} />
            ))}
          </div>
        )}
      </TooltipProvider>
    </section>
  );
};
