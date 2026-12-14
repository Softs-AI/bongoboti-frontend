export const discountCalculator = (price: number, discount: number) => {
  let dis = 0;
  dis = (price * discount) / 100;
  return dis;
};

export const discountPercentage = (price: number, discountPrice: number) => {
  const percentage = ((price - discountPrice) / price) * 100;
  return Math.floor(percentage);
};
