const ProductSkeleton = () => {
  return (
    <div className="animate-pulse">
      <div className="aspect-square w-full rounded-xl bg-stone-200" />
      <div className="mt-4 space-y-2">
        <div className="h-3.5 bg-stone-200 rounded w-3/4" />
        <div className="h-3 bg-stone-200 rounded w-1/2" />
        <div className="h-4 bg-stone-200 rounded w-1/3 mt-2" />
      </div>
    </div>
  );
};

export const ProductListSkeleton = ({ count = 8 }) => {
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
};

export default ProductSkeleton;
