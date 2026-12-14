import { AWS_IMAGE_URL } from "@/environment/environment";

export const generateProductImage = (key: string) => {
  return `${AWS_IMAGE_URL}/${key}`;
};
