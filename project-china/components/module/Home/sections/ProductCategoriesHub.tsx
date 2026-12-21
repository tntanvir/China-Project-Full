"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDictionary } from "@/components/providers/language-provider";
import {
  DEFAULT_CATALOG_FAMILIES,
  resolveCatalogImageUrl,
  type ProductFamilyItem,
} from "@/lib/catalog-families";
import { CatalogService } from "@/services/catalog.service";
import {
  ArrowRight,
  Grid,
  Table,
} from "lucide-react";

export type { ProductFamilyItem };
export const productFamiliesData = DEFAULT_CATALOG_FAMILIES;

export default function ProductCategoriesHub() {
  const dictionary = useDictionary();
  const prodCopy = dictionary.sections.products;
  const catCopy = dictionary.productCategories;

  const [catalogItems, setCatalogItems] = useState<ProductFamilyItem[]>(DEFAULT_CATALOG_FAMILIES);
  const [activeTab, setActiveTab] = useState<string>("All Families");
  const [viewMode, setViewMode] = useState<"grid" | "matrix">("grid");

  useEffect(() => {
    let active = true;
    CatalogService.getPublicCatalogFamilies().then((items) => {
      if (active && items.length > 0) {
        setCatalogItems(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const categoryTabs = useMemo(() => {
    const dynamicCategories = Array.from(new Set(catalogItems.map((item) => item.category)));
    return ["All Families", ...dynamicCategories];
  }, [catalogItems]);

  const categoryTabLabels: Record<string, string> = {
    "All Families": catCopy?.categories?.all || "All Families",
    "Rigid & Multilayer PCB": catCopy?.categories?.rigid || "Rigid & Multilayer PCB",
    "Flex & Rigid-Flex PCB": catCopy?.categories?.flex || "Flex & Rigid-Flex PCB",
    "Advanced & RF Substrates": catCopy?.categories?.advanced || "Advanced & RF Substrates",
    "Specialty & Metal Core PCB": "Specialty & Metal Core PCB",
  };

  const localizedFamilies = useMemo(() => {
    return catalogItems.map((item) => {
      const trans = catCopy?.items?.[item.id];
      if (!trans) return item;
      return {
        ...item,
        title: trans.title || item.title,
        subtitle: trans.subtitle || item.subtitle,
        description: trans.description || item.description,
        turnaround: trans.turnaround || item.turnaround,
        bestFor: trans.bestFor || item.bestFor,
      };
    });
  }, [catalogItems, catCopy]);

  const filteredFamilies = useMemo(() => {
    if (activeTab === "All Families") return localizedFamilies;
    return localizedFamilies.filter((item) => item.category === activeTab);
  }, [activeTab, localizedFamilies]);

  return (
    <section className="py-16 sm:py-20 bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800/80">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        
        {/* Clean Minimal Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            {catCopy?.eyebrow || prodCopy.eyebrow || "Manufacturing Spectrum"}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            {catCopy?.title || prodCopy.title || "PCB Product Categories"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            {catCopy?.description || prodCopy.description || "Explore our precision bare PCB capabilities."}
          </p>
        </div>

        {/* Minimal Category Switcher & View Toggle */}
        <div className="mt-9 flex flex-col md:flex-row items-center justify-between gap-3 border-b border-gray-100 dark:border-slate-800 pb-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
            {categoryTabs.map((tab) => {
              const count = tab === "All Families"
                ? catalogItems.length
                : catalogItems.filter((item) => item.category === tab).length;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-gray-900 dark:bg-emerald-600 text-white"
                      : "text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800/80 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <span>{categoryTabLabels[tab] || tab}</span>
                  <span
                    className={`text-[10.5px] font-semibold ${
                      isActive ? "text-white/75" : "text-gray-400 dark:text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-0.5 rounded-full border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-800 text-gray-900 dark:text-white shadow-2xs"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Grid className="size-3.5" />
              <span>{catCopy?.viewGrid || "Cards"}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("matrix")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                viewMode === "matrix"
                  ? "bg-white dark:bg-slate-800 text-gray-900 dark:text-white shadow-2xs"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Table className="size-3.5" />
              <span>{catCopy?.viewMatrix || "Matrix"}</span>
            </button>
          </div>
        </div>

        {/* View 1: Simple Minimal Card Grid */}
        {viewMode === "grid" && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFamilies.map((item) => {
              const cleanTurnaround = item.turnaround.replace(/^⚡\s*/, "");
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/70 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none"
                >
                  {/* Clean Unobstructed Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                    <Image
                      src={resolveCatalogImageUrl(item.imageUrl)}
                      alt={item.title}
                      fill
                      unoptimized={item.imageUrl.includes("/uploads/") || item.imageUrl.startsWith("http://")}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Minimal Body Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      {item.category}
                    </span>

                    <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="mt-3.5 text-[11px] font-medium text-gray-400 dark:text-slate-500">
                      {item.badge} · {cleanTurnaround}
                    </div>

                    {/* Simple Borderless Action Row */}
                    <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                      <Link
                        href={item.quoteUrl}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      >
                        <span>{catCopy?.labels?.instantQuote || "Instant Quote"}</span>
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>

                      <Link
                        href="/gerber-view"
                        className="text-xs font-medium text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
                      >
                        {catCopy?.labels?.viewSpecs || "View Specs"}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* View 2: Technical Comparison Matrix */}
        {viewMode === "matrix" && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-slate-800 bg-gray-50/90 dark:bg-slate-800/90 text-gray-700 dark:text-slate-300">
                    <th className="px-5 py-4 font-black text-gray-900 dark:text-white">{catCopy?.labels?.matrixHeaderProduct || "Product Family"}</th>
                    <th className="px-4 py-4 font-extrabold">{catCopy?.labels?.matrixHeaderArch || "Classification"}</th>
                    <th className="px-4 py-4 font-extrabold">Layer Capacity</th>
                    <th className="px-4 py-4 font-extrabold">Min Trace / Space</th>
                    <th className="px-4 py-4 font-extrabold">Core Materials</th>
                    <th className="px-4 py-4 font-extrabold">{catCopy?.labels?.matrixHeaderTurn || "Turnaround Speed"}</th>
                    <th className="px-5 py-4 font-extrabold text-right">{catCopy?.labels?.matrixHeaderAction || "Instant Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {filteredFamilies.map((item) => (
                    <tr key={item.id} className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                            <Image
                              src={resolveCatalogImageUrl(item.imageUrl)}
                              alt={item.title}
                              fill
                              unoptimized={item.imageUrl.includes("/uploads/") || item.imageUrl.startsWith("http://")}
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-extrabold text-gray-900 dark:text-slate-100">{item.title}</div>
                            <div className="text-[11px] text-gray-500 dark:text-slate-400">{item.subtitle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-md bg-gray-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-gray-700 dark:text-slate-300">
                          {item.category.split(" ")[0]}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-bold text-gray-900 dark:text-slate-100">
                        {item.badge}
                      </td>
                      <td className="px-4 py-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {item.specs.find(s => s.label.includes("Trace"))?.value || item.specs[1]?.value || "Standard"}
                      </td>
                      <td className="px-4 py-4 text-gray-600 dark:text-slate-300 max-w-xs truncate" title={item.specs.find(s => s.label.includes("Surface") || s.label.includes("Substrate") || s.label.includes("Base"))?.value}>
                        {item.specs.find(s => s.label.includes("Surface") || s.label.includes("Substrate") || s.label.includes("Base"))?.value || "Standard IPC"}
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded text-[11px]">
                          {item.turnaround}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={item.quoteUrl}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 transition"
                        >
                          {catCopy?.labels?.instantQuote || "Quote"} <ArrowRight className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
