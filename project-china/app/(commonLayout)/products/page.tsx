import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductService } from "@/services/product.service";
import { CatalogService } from "@/services/catalog.service";
import { HomepageService } from "@/services/homepage.service";
import { ProductCatalogClient } from "./ProductCatalogClient";
import ProductsLoading from "./loading";

export const metadata: Metadata = {
  title: "PCB Fabrication & Manufacturing Products | FT PCB",
  description:
    "Explore precision bare PCB fabrication (1-32L Rigid, Flex, Rigid-Flex, Aluminum MCPCB, Rogers RF, HDI) and production capabilities with instant quotes and free DFM review.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sub?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [productsRes, catalogFamilies, homepageContent] = await Promise.all([
    ProductService.getProducts(),
    CatalogService.getPublicCatalogFamilies(),
    HomepageService.getPublicContent(true),
  ]);

  const products = productsRes?.data ?? [];

  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductCatalogClient
        products={products}
        catalogFamilies={catalogFamilies}
        siteImages={homepageContent.siteImages}
        initialCategory={params.category || "all"}
        initialSub={params.sub || "all"}
        initialQuery={params.q || ""}
      />
    </Suspense>
  );
}
