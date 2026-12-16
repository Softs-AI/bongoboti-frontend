"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ContactInfo, contactFrom } from "@/utils/contactInfo";
import { useContext, useMemo } from "react";

/** Contact details and social links from the shop settings in context. */
export const useContactInfo = (): ContactInfo => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  return useMemo(() => contactFrom(shopSettings), [shopSettings]);
};
