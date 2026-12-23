"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { IProduct } from "@/services/product.service";
import {
  getProductBarePcbFallback,
  resolveProductImageUrl,
} from "@/lib/homepage-content";
import { useCartStore } from "@/store/cartStore";

export function ProductCard({ product }: { product: IProduct }) {
  const addItem = useCartStore((state) => state.addItem);
  const fallbackImage = getProductBarePcbFallback(product.category, product.name);
  const resolvedPrimary = resolveProductImageUrl(
    product.images?.[0],
    product.category,
    product.name
  );
  const [imgSrc, setImgSrc] = useState<string>(resolvedPrimary);

  useEffect(() => {
    setImgSrc(resolvedPrimary);
  }, [resolvedPrimary]);

  const handleAddToCart = () => {
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const discountPrice = product.price ? product.price * 0.9 : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none">
      <Link href={`/products/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-slate-800">
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            unoptimized={imgSrc.includes("/uploads/") || imgSrc.startsWith("http://")}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setImgSrc(fallbackImage)}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate font-medium text-emerald-600 dark:text-emerald-400">
            {product.category}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-gray-500 dark:text-slate-400">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            {product.rating || "5.0"}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-1 text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          {product.description ||
            "Precision bare PCB engineered for clean signal integrity and rapid prototyping."}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              ${discountPrice.toFixed(2)}
            </span>
            {product.price ? (
              <span className="text-xs text-gray-400 line-through">
                ${product.price.toFixed(2)}
              </span>
            ) : null}
          </div>

          <span
            className={`text-[11px] font-medium ${
              (product.stock || 0) > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-500"
            }`}
          >
            {(product.stock || 0) > 0 ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <Button
            onClick={handleAddToCart}
            type="button"
            variant="outline"
            size="sm"
            className="h-9 rounded-lg text-xs font-medium"
          >
            <ShoppingCart className="mr-1.5 size-3.5" />
            Add
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              handleAddToCart();
              window.location.href = "/checkout";
            }}
            className="h-9 rounded-lg bg-gray-900 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-xs font-semibold text-white"
          >
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}
