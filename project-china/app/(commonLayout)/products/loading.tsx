import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 px-4 pb-24 pt-12">
      <div className="mx-auto max-w-[1360px] space-y-10">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-12 w-full max-w-lg" />
            <Skeleton className="h-5 w-full max-w-md" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-10 w-36 rounded-xl" />
              <Skeleton className="h-10 w-40 rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <Skeleton className="aspect-[4/3] rounded-2xl" />
            <Skeleton className="aspect-[4/3] rounded-2xl" />
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-80 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
