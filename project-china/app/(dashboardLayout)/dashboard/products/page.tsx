"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  BARE_PCB_IMAGE_PRESETS,
  getProductBarePcbFallback,
  resolveProductImageUrl,
  resolveSiteImageUrl,
  sanitizeBarePcbImageUrl,
} from "@/lib/homepage-content";
import { ProductService, type IProduct } from "@/services/product.service";
import { useAuthStore } from "@/store/authStore";

type ProductStatus = "DRAFT" | "ACTIVE" | "INACTIVE";

type ProductForm = {
  name: string;
  category: string;
  description: string;
  price: string;
  stock: string;
  minOrderQty: string;
  leadTimeDays: string;
  rating: string;
  status: ProductStatus;
  isFeatured: boolean;
  tags: string;
};

type SpecRow = {
  key: string;
  value: string;
};

const STANDARD_CATEGORIES = [
  "PCB Fabrication",
  "PCBA",
  "Advanced PCB",
  "Rigid PCB",
  "Flexible PCB",
  "Rigid-Flex PCB",
  "Aluminum PCB",
  "High Frequency PCB",
  "HDI PCB",
  "Raw Substrates",
  "Consumables & Raw Materials",
  "Assembly Tools & Stencils",
  "Engineering Service",
];

const emptyForm = (): ProductForm => ({
  name: "",
  category: "PCB Fabrication",
  description: "",
  price: "",
  stock: "100",
  minOrderQty: "5",
  leadTimeDays: "5",
  rating: "5",
  status: "ACTIVE",
  isFeatured: true,
  tags: "",
});

const defaultSpecs = (): SpecRow[] => [
  { key: "layers", value: "1-8" },
  { key: "material", value: "FR-4" },
  { key: "surfaceFinish", value: "ENIG" },
];

function toNumber(value: string, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function specsToRows(raw?: Record<string, unknown> | string): SpecRow[] {
  if (!raw) return defaultSpecs();
  let obj: Record<string, unknown> = {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") obj = parsed as Record<string, unknown>;
    } catch {
      return defaultSpecs();
    }
  } else {
    obj = raw;
  }
  const rows = Object.entries(obj).map(([key, value]) => ({
    key,
    value: String(value ?? ""),
  }));
  return rows.length > 0 ? rows : defaultSpecs();
}

function buildSpecifications(rows: SpecRow[]) {
  return rows.reduce<Record<string, string>>((acc, row) => {
    const key = row.key.trim();
    const value = row.value.trim();
    if (key && value) acc[key] = value;
    return acc;
  }, {});
}

export default function ProductsDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const [products, setProducts] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [homepageOnly, setHomepageOnly] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Read optional ?search= query param (client-safe without Suspense requirement)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("search");
    if (q) setSearch(q);
  }, []);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [specs, setSpecs] = useState<SpecRow[]>(defaultSpecs);
  const [keptImageUrls, setKeptImageUrls] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await ProductService.listProducts();
      setProducts(list);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filePreviews = useMemo(
    () => newFiles.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
    [newFiles]
  );

  useEffect(() => {
    return () => {
      filePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [filePreviews]);

  const allCategories = useMemo(() => {
    const set = new Set<string>(STANDARD_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const stats = useMemo(() => {
    const total = products.length;
    const featured = products.filter((p) => p.isFeatured).length;
    const active = products.filter((p) => p.status === "ACTIVE").length;
    const outOfStock = products.filter((p) => (p.stock || 0) <= 0).length;
    return { total, featured, active, outOfStock };
  }, [products]);

  // Exact same top-6 selection rule used by the Homepage "Featured Bare PCB Boards" section
  const homepageLiveIds = useMemo(() => {
    const active = products.filter((p) => p.status !== "INACTIVE");
    const pool = active.length > 0 ? active : products;
    return new Set(
      [...pool]
        .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
        .slice(0, 6)
        .map((p) => p.id)
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    let q = search.trim().toLowerCase();
    // Allow pasting full product URLs (e.g. http://localhost:3000/products/sac305-...)
    if (q.includes("/products/")) {
      q = q.split("/products/")[1]?.split(/[?#]/)[0]?.replace(/-/g, " ") || q;
    }
    const tokens = q.split(/[\s-]+/).filter(Boolean);

    return products.filter((product) => {
      const hay = `${product.name} ${product.category} ${product.description || ""} ${product.slug}`.toLowerCase();
      const matchesSearch = tokens.length === 0 || tokens.every((tok) => hay.includes(tok));
      const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || product.status === statusFilter;
      const matchesFeatured = !featuredOnly || Boolean(product.isFeatured);
      const matchesHomepage = !homepageOnly || homepageLiveIds.has(product.id);
      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesFeatured &&
        matchesHomepage
      );
    });
  }, [products, search, categoryFilter, statusFilter, featuredOnly, homepageOnly, homepageLiveIds]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedProducts = useMemo(
    () => filteredProducts.slice(startIndex, endIndex),
    [filteredProducts, startIndex, endIndex]
  );

  // Reset to page 1 when filters or page size change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter, featuredOnly, homepageOnly, pageSize]);

  // Clamp page if items are deleted on the last page
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const pageNumbers = useMemo(() => {
    const pages: Array<number | "ellipsis"> = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }
    pages.push(1);
    const left = Math.max(2, safePage - 1);
    const right = Math.min(totalPages - 1, safePage + 1);
    if (left > 2) pages.push("ellipsis");
    for (let i = left; i <= right; i += 1) pages.push(i);
    if (right < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(emptyForm());
    setSpecs(defaultSpecs());
    setKeptImageUrls(["/images/generated/bare_rigid_pcb.png"]);
    setNewFiles([]);
    setModalOpen(true);
  };

  const openEditModal = (product: IProduct) => {
    setEditingProduct(product);
    const normalizedStatus: ProductStatus =
      product.status === "DRAFT" || product.status === "INACTIVE"
        ? product.status
        : "ACTIVE";
    setForm({
      name: product.name || "",
      category: product.category || "PCB Fabrication",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 0),
      minOrderQty: String(product.minOrderQty ?? 1),
      leadTimeDays: String(product.leadTimeDays ?? 5),
      rating: String(product.rating ?? 5),
      status: normalizedStatus,
      isFeatured: Boolean(product.isFeatured),
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
    });
    setSpecs(specsToRows(product.specifications));
    const fallback = getProductBarePcbFallback(product.category, product.name);
    const cleanedImages =
      Array.isArray(product.images) && product.images.length > 0
        ? Array.from(
            new Set(product.images.map((url) => sanitizeBarePcbImageUrl(url, fallback)))
          )
        : [fallback];
    setKeptImageUrls(cleanedImages);
    setNewFiles([]);
    setModalOpen(true);
  };

  const handleToggleFeatured = async (product: IProduct) => {
    if (!isAdmin) {
      toast.error("Only Admin and Super Admin can update products.");
      return;
    }
    setBusyId(product.id);
    try {
      const nextValue = !product.isFeatured;
      await ProductService.updateProduct(product.id, { isFeatured: nextValue });
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? { ...item, isFeatured: nextValue } : item))
      );
      toast.success(
        nextValue
          ? `"${product.name}" added to Featured Boards.`
          : `"${product.name}" removed from Featured Boards.`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update featured flag.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: IProduct) => {
    if (!isAdmin) {
      toast.error("Only Admin and Super Admin can delete products.");
      return;
    }
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setBusyId(product.id);
    try {
      await ProductService.deleteProduct(product.id);
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      toast.success(`"${product.name}" deleted.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete product.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast.error("Only Admin and Super Admin can save products.");
      return;
    }
    if (form.name.trim().length < 3) {
      toast.error("Product name must be at least 3 characters.");
      return;
    }
    if (form.description.trim().length < 20) {
      toast.error("Description must be at least 20 characters.");
      return;
    }
    if (toNumber(form.price) <= 0) {
      toast.error("Price must be greater than $0.00.");
      return;
    }
    const specMap = buildSpecifications(specs);
    if (Object.keys(specMap).length < 1) {
      toast.error("Please add at least 1 technical specification.");
      return;
    }
    if (keptImageUrls.length + newFiles.length > 5) {
      toast.error("Maximum 5 images allowed per product.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price: toNumber(form.price),
        stock: toNumber(form.stock),
        minOrderQty: Math.max(1, toNumber(form.minOrderQty, 1)),
        leadTimeDays: Math.max(0, toNumber(form.leadTimeDays, 5)),
        rating: Math.max(0, Math.min(5, toNumber(form.rating, 5))),
        status: form.status,
        isFeatured: form.isFeatured,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        specifications: specMap,
        imageUrls: keptImageUrls,
        images: newFiles,
      };

      if (editingProduct) {
        await ProductService.updateProduct(editingProduct.id, payload);
        toast.success(`"${payload.name}" updated.`);
      } else {
        await ProductService.createProduct(payload);
        toast.success(`"${payload.name}" created.`);
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Boxes className="size-3.5" />
            <span>Online Catalog &amp; Homepage Featured Boards</span>
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Products Catalog Manager
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Add, edit, delete, or star any product. Active products marked{" "}
            <strong className="text-foreground">Featured</strong> appear first in{" "}
            <strong className="text-foreground">Featured Bare PCB Boards</strong> on the homepage (top 6).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground transition"
          >
            <ExternalLink className="size-3.5 text-emerald-600" />
            <span>View Homepage</span>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadProducts()}
            disabled={isLoading}
            className="rounded-xl gap-1.5"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={openCreateModal}
            disabled={!isAdmin}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <Plus className="size-4" />
            <span>Add New Product</span>
          </Button>
        </div>
      </div>

      {!isAdmin ? (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <ShieldAlert className="mt-0.5 size-5 text-destructive shrink-0" />
          <div>
            <p className="font-bold text-foreground">Admin access required</p>
            <p className="text-xs text-muted-foreground">
              Only Admin and Super Admin accounts can add, edit, or delete catalog products.
            </p>
          </div>
        </div>
      ) : null}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Products", value: stats.total, tone: "text-foreground" },
          { label: "Featured on Homepage", value: stats.featured, tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Active", value: stats.active, tone: "text-foreground" },
          { label: "Out of Stock", value: stats.outOfStock, tone: stats.outOfStock > 0 ? "text-rose-600" : "text-foreground" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-border bg-card px-4 py-3.5">
            <div className="text-[11px] font-semibold text-muted-foreground">{kpi.label}</div>
            <div className={`mt-1 text-2xl font-black ${kpi.tone}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-2.5 rounded-2xl border border-border bg-card p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, category, or slug..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground"
        >
          <option value="all">All Categories</option>
          {allCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground"
        >
          <option value="all">All Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="DRAFT">DRAFT</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
        <Button
          type="button"
          size="sm"
          variant={homepageOnly ? "default" : "outline"}
          onClick={() => setHomepageOnly((v) => !v)}
          className={`h-9 rounded-md text-xs gap-1.5 ${
            homepageOnly ? "bg-emerald-700 hover:bg-emerald-800 text-white" : ""
          }`}
        >
          <span>Live on Homepage ({homepageLiveIds.size})</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant={featuredOnly ? "default" : "outline"}
          onClick={() => setFeaturedOnly((v) => !v)}
          className={`h-9 rounded-md text-xs gap-1.5 ${
            featuredOnly ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""
          }`}
        >
          <Star className={`size-3.5 ${featuredOnly ? "fill-current" : ""}`} />
          <span>Featured Only</span>
        </Button>
      </div>

      {/* Product List View (Table) with Proper Pagination */}
      {isLoading ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-emerald-600" />
          <span className="text-xs font-mono">Loading database products...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center px-6">
          <Boxes className="mx-auto mb-3 size-10 text-muted-foreground/40" />
          <p className="text-sm font-bold text-foreground">No matching products found</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Adjust your filters or click &ldquo;Add New Product&rdquo; to publish a new board.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3.5 w-[34%]">Product</th>
                  <th className="px-3 py-3.5">Category</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5 text-right">Price</th>
                  <th className="px-3 py-3.5">Stock</th>
                  <th className="px-3 py-3.5 text-center">Rating</th>
                  <th className="px-3 py-3.5 text-center">Featured</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {paginatedProducts.map((product) => {
                  const thumb = resolveProductImageUrl(
                    product.images?.[0],
                    product.category,
                    product.name
                  );
                  const isLiveOnHome = homepageLiveIds.has(product.id);
                  const isBusy = busyId === product.id;
                  const inStock = (product.stock || 0) > 0;

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      {/* Product Cell */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={thumb}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate font-bold text-foreground text-[13px] max-w-[260px]">
                                {product.name}
                              </span>
                              {isLiveOnHome ? (
                                <span className="shrink-0 rounded bg-emerald-600/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                                  On Homepage
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground max-w-[300px]">
                              /{product.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded-md bg-muted px-2 py-1 text-[11px] font-semibold text-foreground/85">
                          {product.category}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            product.status === "ACTIVE"
                              ? "bg-emerald-600 text-white"
                              : product.status === "INACTIVE"
                                ? "bg-slate-800 text-slate-200 dark:bg-slate-700"
                                : "bg-amber-500 text-white"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-3 py-3 text-right whitespace-nowrap font-black text-foreground tabular-nums text-[13px]">
                        ${Number(product.price || 0).toFixed(2)}
                      </td>

                      {/* Stock */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            inStock
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              inStock ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                          />
                          {inStock ? `${product.stock} pcs` : "Out of Stock"}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          {Number(product.rating || 5).toFixed(1)}
                        </span>
                      </td>

                      {/* Featured Toggle */}
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <Button
                          type="button"
                          size="sm"
                          variant={product.isFeatured ? "secondary" : "outline"}
                          disabled={!isAdmin || isBusy}
                          onClick={() => void handleToggleFeatured(product)}
                          className={`h-7 rounded-lg px-2.5 text-[11px] font-bold gap-1 ${
                            product.isFeatured
                              ? "bg-amber-50 text-amber-800 border border-amber-300/70 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60"
                              : ""
                          }`}
                        >
                          <Star
                            className={`size-3 ${
                              product.isFeatured ? "fill-amber-400 text-amber-400" : ""
                            }`}
                          />
                          <span>{product.isFeatured ? "Featured" : "Feature"}</span>
                        </Button>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:border-emerald-500/60 hover:text-emerald-600"
                            title="View live product page"
                            aria-label={`View ${product.name}`}
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!isAdmin || isBusy}
                            onClick={() => openEditModal(product)}
                            className="h-8 rounded-lg px-2.5 text-xs font-semibold gap-1"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={!isAdmin || isBusy}
                            onClick={() => void handleDelete(product)}
                            className="size-8 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border bg-muted/25 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="font-bold text-foreground">
                  {totalItems === 0 ? 0 : startIndex + 1}–{endIndex}
                </strong>{" "}
                of <strong className="font-bold text-foreground">{totalItems}</strong> products
              </span>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px]">Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  aria-label="Rows per page"
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs font-semibold text-foreground"
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <nav
              aria-label="Products pagination"
              className="flex flex-wrap items-center gap-1"
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-lg"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(1)}
                aria-label="First page"
              >
                <ChevronsLeft className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-lg px-2.5 text-xs gap-1"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="size-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Button>

              {pageNumbers.map((entry, idx) =>
                entry === "ellipsis" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2 text-xs font-bold text-muted-foreground"
                  >
                    …
                  </span>
                ) : (
                  <Button
                    key={entry}
                    type="button"
                    size="sm"
                    variant={entry === safePage ? "default" : "outline"}
                    onClick={() => setCurrentPage(entry)}
                    aria-current={entry === safePage ? "page" : undefined}
                    className={`size-8 rounded-lg p-0 text-xs font-bold ${
                      entry === safePage
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                        : ""
                    }`}
                  >
                    {entry}
                  </Button>
                )
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-lg px-2.5 text-xs gap-1"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-lg"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                aria-label="Last page"
              >
                <ChevronsRight className="size-3.5" />
              </Button>
            </nav>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              Manage details, stock, pricing, bare-PCB images, and homepage Featured status.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2 space-y-1.5">
                <Label className="text-xs font-bold">Product Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Example: 4 Layer High-TG Rigid PCB"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(value) => setForm((f) => ({ ...f, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, status: value as ProductStatus }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                    <SelectItem value="DRAFT">DRAFT</SelectItem>
                    <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Price (USD) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Stock Quantity *</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Min Order Qty</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.minOrderQty}
                  onChange={(e) => setForm((f) => ({ ...f, minOrderQty: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Lead Time (Days)</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.leadTimeDays}
                  onChange={(e) => setForm((f) => ({ ...f, leadTimeDays: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Rating (0–5)</Label>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tags (comma-separated)</Label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                  placeholder="FR-4, ENIG, QuickTurn"
                />
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <Label className="text-xs font-bold">Description *</Label>
                <Textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Write a clear description (at least 20 characters)..."
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5">
              <div>
                <Label className="text-xs font-bold">Featured on Homepage</Label>
                <p className="text-[11px] text-muted-foreground">
                  Show this product inside &ldquo;Featured Bare PCB Boards&rdquo; on the homepage.
                </p>
              </div>
              <Switch
                checked={form.isFeatured}
                onCheckedChange={(checked) => setForm((f) => ({ ...f, isFeatured: checked }))}
              />
            </div>

            {/* Image Manager */}
            <div className="space-y-3 rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="flex items-center gap-1.5 text-xs font-bold">
                  <ImagePlus className="size-4 text-emerald-600" />
                  Product Images ({keptImageUrls.length + newFiles.length}/5)
                </Label>
                <select
                  value=""
                  onChange={(e) => {
                    const url = e.target.value;
                    if (!url) return;
                    if (keptImageUrls.length + newFiles.length >= 5) {
                      toast.error("Maximum 5 images per product.");
                      return;
                    }
                    if (!keptImageUrls.includes(url)) {
                      setKeptImageUrls((prev) => [...prev, url]);
                    }
                  }}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="">+ Add Bare PCB Preset</option>
                  {BARE_PCB_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              {(keptImageUrls.length > 0 || filePreviews.length > 0) ? (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {keptImageUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveSiteImageUrl(url)}
                        alt={`Product image ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setKeptImageUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-rose-600 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                  {filePreviews.map((p, idx) => (
                    <div
                      key={p.url}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border border-emerald-500/60 bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setNewFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-rose-600 cursor-pointer"
                        aria-label="Remove uploaded file"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  const remaining = Math.max(0, 5 - keptImageUrls.length);
                  setNewFiles(files.slice(0, remaining));
                }}
              />
            </div>

            {/* Specs */}
            <div className="space-y-2.5 rounded-xl border border-border p-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold">Technical Specifications</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSpecs((prev) => [...prev, { key: "", value: "" }])}
                  className="h-7 rounded-lg text-xs gap-1"
                >
                  <Plus className="size-3" /> Add Spec
                </Button>
              </div>
              <div className="space-y-2">
                {specs.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <Input
                      value={row.key}
                      placeholder="layers"
                      className="h-8 text-xs"
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, key: e.target.value } : r))
                        )
                      }
                    />
                    <Input
                      value={row.value}
                      placeholder="1-8"
                      className="h-8 text-xs"
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                        )
                      }
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={specs.length <= 1}
                      className="size-8 text-rose-600"
                      onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            >
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
              <span>{editingProduct ? "Save Changes" : "Create Product"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
