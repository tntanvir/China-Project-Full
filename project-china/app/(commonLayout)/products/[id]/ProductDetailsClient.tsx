"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileSearch,
  Heart,
  Layers,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  getProductBarePcbFallback,
  resolveProductImageUrl,
} from "@/lib/homepage-content";
import type { IProduct } from "@/services/product.service";
import { useCartStore } from "@/store/cartStore";
import { ProductCard } from "../ProductCard";

type DetailTab = "overview" | "specifications" | "shipping" | "reviews";

function formatSpecLabel(rawKey: string): string {
  return rawKey
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export function ProductDetailsClient({
  product,
  specs,
  relatedProducts = [],
}: {
  product: IProduct;
  specs: Record<string, unknown>;
  relatedProducts?: IProduct[];
}) {
  const fallbackImage = getProductBarePcbFallback(product.category, product.name);
  const galleryImages = useMemo(
    () =>
      (product.images && product.images.length > 0 ? product.images : [fallbackImage]).map(
        (img) => resolveProductImageUrl(img, product.category, product.name)
      ),
    [product.images, product.category, product.name, fallbackImage]
  );

  const minQty = Math.max(1, product.minOrderQty || 1);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [mainImage, setMainImage] = useState<string>(galleryImages[0] || fallbackImage);
  const [quantity, setQuantity] = useState<number>(minQty);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    setMainImage(galleryImages[0] || fallbackImage);
  }, [galleryImages, fallbackImage]);

  useEffect(() => {
    setQuantity(minQty);
  }, [product.id, minQty]);

  const addItem = useCartStore((state) => state.addItem);

  const inStock = (product.stock || 0) > 0;
  const unitPrice = Number(product.price || 0);
  const subtotal = unitPrice * quantity;
  const specEntries = Object.entries(specs || {}).filter(
    ([, val]) => val !== undefined && val !== null && String(val).trim() !== ""
  );

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast.success(`${quantity} × ${product.name} added to cart`);
  };

  const handleBuyNow = () => {
    addItem(product, quantity);
    window.location.href = "/checkout";
  };

  return (
    <main className="min-h-screen bg-gray-50/50 dark:bg-slate-950 pb-20">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-gray-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400"
          >
            <Link
              href="/"
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="size-3.5 text-gray-300 dark:text-slate-600" />
            <Link
              href="/products"
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              Products
            </Link>
            <ChevronRight className="size-3.5 text-gray-300 dark:text-slate-600" />
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight className="size-3.5 text-gray-300 dark:text-slate-600" />
            <span className="truncate max-w-[260px] sm:max-w-md font-semibold text-gray-900 dark:text-white">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 pt-8 sm:pt-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Gallery Column (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <Image
                src={mainImage}
                alt={product.name}
                fill
                priority
                unoptimized={
                  mainImage.includes("/uploads/") || mainImage.startsWith("http://")
                }
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                onError={() => setMainImage(fallbackImage)}
              />
              <button
                type="button"
                aria-label="Save to wishlist"
                onClick={() => {
                  setIsWishlisted((v) => !v);
                  toast.success(
                    isWishlisted
                      ? `Removed from wishlist`
                      : `${product.name} saved to wishlist`
                  );
                }}
                className="absolute right-3.5 top-3.5 flex size-10 items-center justify-center rounded-full border border-gray-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/90 text-gray-600 dark:text-slate-300 shadow-sm backdrop-blur-sm transition hover:border-emerald-500 hover:text-emerald-600 cursor-pointer"
              >
                <Heart
                  className={`size-4.5 ${
                    isWishlisted ? "fill-emerald-600 text-emerald-600" : ""
                  }`}
                />
              </button>
            </div>

            {galleryImages.length > 1 ? (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {galleryImages.map((img, i) => {
                  const isSelected = mainImage === img;
                  return (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setMainImage(img)}
                      className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-white dark:bg-slate-900 transition cursor-pointer ${
                        isSelected
                          ? "border-emerald-600 ring-2 ring-emerald-500/20"
                          : "border-gray-200 dark:border-slate-800 opacity-75 hover:opacity-100 hover:border-gray-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        fill
                        unoptimized={
                          img.includes("/uploads/") || img.startsWith("http://")
                        }
                        sizes="140px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Cleanroom QA Highlights Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 text-center">
              <div>
                <div className="text-xs font-bold text-gray-900 dark:text-white">
                  100% E-Tested
                </div>
                <div className="mt-0.5 text-[11px] text-gray-500 dark:text-slate-400">
                  Flying Probe &amp; AOI
                </div>
              </div>
              <div className="border-x border-gray-100 dark:border-slate-800 px-2">
                <div className="text-xs font-bold text-gray-900 dark:text-white">
                  IPC Class 2/3
                </div>
                <div className="mt-0.5 text-[11px] text-gray-500 dark:text-slate-400">
                  Strict Tolerance QA
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-900 dark:text-white">
                  ISO 9001:2015
                </div>
                <div className="mt-0.5 text-[11px] text-gray-500 dark:text-slate-400">
                  Direct Factory Build
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Purchase & Spec Summary Column (6 cols) */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-7 shadow-xs">
              {/* Badges + Rating */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {product.category}
                  </span>
                  {product.isFeatured ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-gray-900 dark:bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                      Featured
                    </span>
                  ) : null}
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span>{Number(product.rating || 5).toFixed(1)}</span>
                  <span className="text-gray-400 dark:text-slate-500 font-normal">
                    ({product.reviewCount || 0} reviews)
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <h1 className="mt-3.5 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white leading-snug">
                {product.name}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                {product.description ||
                  "Precision bare PCB engineered in our ISO-certified cleanroom facility for consistent impedance, flatness, and reliability."}
              </p>

              {/* Price & Availability Panel */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/80 dark:bg-slate-950/60 px-4 py-3.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white tabular-nums">
                    ${unitPrice.toFixed(2)}
                  </span>
                  <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                    / piece
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    inStock
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/70"
                      : "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      inStock ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {inStock
                    ? `In Stock · ${product.stock} pcs`
                    : "Made to Order (Custom Run)"}
                </span>
              </div>

              {/* Meta Pills: MOQ & Lead Time */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/80 dark:border-slate-800 px-3 py-1.5 text-gray-700 dark:text-slate-300">
                  <Package className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    MOQ: <strong className="text-gray-900 dark:text-white">{minQty} pcs</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/80 dark:border-slate-800 px-3 py-1.5 text-gray-700 dark:text-slate-300">
                  <Clock className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    Lead Time:{" "}
                    <strong className="text-gray-900 dark:text-white">
                      {product.leadTimeDays
                        ? `${product.leadTimeDays} business days`
                        : "On request"}
                    </strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/80 dark:border-slate-800 px-3 py-1.5 text-gray-700 dark:text-slate-300">
                  <Layers className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Free DFM Review</span>
                </span>
              </div>

              {/* Inline Key Specs Snapshot */}
              {specEntries.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-gray-100 dark:border-slate-800 pt-5">
                  {specEntries.slice(0, 4).map(([key, value]) => (
                    <div key={key} className="min-w-0">
                      <div className="text-[11px] font-medium text-gray-400 dark:text-slate-500">
                        {formatSpecLabel(key)}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold text-gray-900 dark:text-slate-100">
                        {String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Action Controls */}
              <div className="mt-6 border-t border-gray-100 dark:border-slate-800 pt-5 space-y-4">
                {inStock ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                          Quantity
                        </span>
                        <div className="inline-flex items-center rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                            className="flex size-9 items-center justify-center text-gray-600 dark:text-slate-300 hover:text-emerald-600 transition cursor-pointer"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <input
                            type="number"
                            min={minQty}
                            value={quantity}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              setQuantity(
                                Number.isFinite(parsed) ? Math.max(minQty, parsed) : minQty
                              );
                            }}
                            aria-label="Order quantity"
                            className="h-9 w-14 border-x border-gray-200 dark:border-slate-700 bg-transparent text-center text-sm font-bold text-gray-900 dark:text-white outline-none"
                          />
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setQuantity((q) => q + 1)}
                            className="flex size-9 items-center justify-center text-gray-600 dark:text-slate-300 hover:text-emerald-600 transition cursor-pointer"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[11px] text-gray-400 dark:text-slate-500">
                          Estimated Subtotal
                        </div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white tabular-nums">
                          ${subtotal.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Button
                        type="button"
                        onClick={handleAddToCart}
                        variant="outline"
                        size="lg"
                        className="h-11 rounded-xl border-gray-300 dark:border-slate-700 text-sm font-semibold hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400"
                      >
                        <ShoppingCart className="mr-2 size-4" />
                        Add to Cart
                      </Button>
                      <Button
                        type="button"
                        onClick={handleBuyNow}
                        size="lg"
                        className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold text-white"
                      >
                        Buy Now
                        <ArrowRight className="ml-2 size-4" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <p className="rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                      This specification is fabricated to order. Upload your Gerber files for an exact factory quote and free CAM DFM review.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Button
                        asChild
                        size="lg"
                        className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold text-white"
                      >
                        <Link href="/pcb-quote">
                          <Zap className="mr-2 size-4 fill-current" />
                          Configure Custom Quote
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-11 rounded-xl text-sm font-semibold"
                      >
                        <Link href="/gerber-view">
                          <FileSearch className="mr-2 size-4 text-emerald-600 dark:text-emerald-400" />
                          Free DFM Viewer
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}

                {/* Secondary Engineering Link */}
                {inStock ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <Link
                      href="/pcb-quote"
                      className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Need custom stackup or volume pricing? Request Quote →
                    </Link>
                    <Link
                      href="/gerber-view"
                      className="inline-flex items-center gap-1 font-medium text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                    >
                      <FileSearch className="size-3.5" />
                      Check Gerber DFM
                    </Link>
                  </div>
                ) : null}
              </div>

              {/* Trust Strip */}
              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-gray-100 dark:border-slate-800 pt-5 text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-medium text-gray-600 dark:text-slate-400">
                    Strict NDA
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1 border-x border-gray-100 dark:border-slate-800">
                  <Truck className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-medium text-gray-600 dark:text-slate-400">
                    DHL / FedEx
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-medium text-gray-600 dark:text-slate-400">
                    Quality Guarantee
                  </span>
                </div>
              </div>
            </div>

            {/* Product Tags */}
            {Array.isArray(product.tags) && product.tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 px-1">
                <span className="text-[11px] font-medium text-gray-400 mr-1">Tags:</span>
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-gray-600 dark:text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Tabbed Engineering Details */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 mt-14">
        <div className="overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <div className="flex border-b border-gray-200/80 dark:border-slate-800 overflow-x-auto no-scrollbar px-2 sm:px-4">
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "specifications", label: `Specifications (${specEntries.length})` },
                { id: "shipping", label: "Shipping & QA" },
                { id: "reviews", label: `Reviews (${product.reviewCount || 0})` },
              ] as Array<{ id: DetailTab; label: string }>
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 sm:px-6 py-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                  {active ? (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === "overview" ? (
              <div className="space-y-6">
                <div className="max-w-3xl">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Engineering Overview
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-gray-600 dark:text-slate-400">
                    {product.description ||
                      "Precision circuit boards manufactured directly in our ISO-certified facility with full automated optical and electrical inspection."}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 pt-2">
                  <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/50 p-4">
                    <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                      Minimum Order Quantity
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                      {minQty} Pieces
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/50 p-4">
                    <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                      Estimated Build Time
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                      {product.leadTimeDays
                        ? `${product.leadTimeDays} Business Days`
                        : "Contact CAM Desk"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/50 p-4">
                    <div className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
                      Inspection Standard
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                      IPC-A-600 Class 2/3
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "specifications" ? (
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Technical Specifications
                </h2>
                {specEntries.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-gray-200/80 dark:border-slate-800">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                        {specEntries.map(([key, value], idx) => (
                          <tr
                            key={key}
                            className={
                              idx % 2 === 0
                                ? "bg-gray-50/70 dark:bg-slate-950/40"
                                : "bg-white dark:bg-slate-900/60"
                            }
                          >
                            <th className="w-[38%] sm:w-[32%] px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">
                              {formatSpecLabel(key)}
                            </th>
                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                              {String(value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    Contact our CAM engineering desk for detailed laminate datasheets.
                  </p>
                )}
              </div>
            ) : null}

            {activeTab === "shipping" ? (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-950/40 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Quality Inspection &amp; Testing</span>
                  </div>
                  <p className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">
                    Every bare PCB lot undergoes automated optical inspection (AOI), 100% flying-probe electrical continuity testing, solderability verification, and serialized TDR impedance coupon reports when requested.
                  </p>
                </div>
                <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-950/40 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                    <Truck className="size-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Vacuum Packing &amp; Global Express</span>
                  </div>
                  <p className="text-xs leading-relaxed text-gray-600 dark:text-slate-400">
                    Boards are sealed in ESD moisture-barrier vacuum bags with desiccant and humidity indicator cards, shipped worldwide via tracked DHL Express, FedEx Priority, or UPS within 3–5 business days after fabrication.
                  </p>
                </div>
              </div>
            ) : null}

            {activeTab === "reviews" ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="size-5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  {Number(product.rating || 5).toFixed(1)} out of 5
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  Based on {product.reviewCount || 0} verified hardware engineering orders.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="mx-auto max-w-[1360px] px-4 sm:px-6 mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                Related Boards
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Engineers Also Viewed
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <span>View All Products</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
