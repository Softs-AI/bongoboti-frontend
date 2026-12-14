import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import ShopLayout from "@/Layouts/ShopLayout";

const ProductsLoadingSuspense = async () => {
  return (
    <ShopLayout>
      <ProductsListSkeleton />
    </ShopLayout>
  );
};

export default ProductsLoadingSuspense;
