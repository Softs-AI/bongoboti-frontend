import SingleProductDetailsSkeleton from "@/Components/ReusableComponents/Loaders/SingleProductDetailsSkeleton";

/* Shown inside app/product/layout.tsx while the next product loads, so the
   header stays put and only the product area is replaced. */
const SingleProductLoadingSuspense = () => <SingleProductDetailsSkeleton />;

export default SingleProductLoadingSuspense;
