import { SingleOrderDetails } from "@/Types/orderTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { Document, Font, Image, Page, Text, View } from "@react-pdf/renderer";
import { styles } from "./InvoicePdfStyles";
import { numberToWords } from "@/utils/numberToWordConvert";
import type { ContactInfo } from "@/utils/contactInfo";

Font.register({
  family: "Open Sans",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf",
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-600.ttf",
      fontWeight: 800,
    },
  ],
});

interface Props {
  orderDetails: SingleOrderDetails;
  /** From admin → Shop Settings: `contactFrom(shopSettings)`. */
  contact?: ContactInfo;
}

const InvoicePdf = ({ orderDetails, contact }: Props) => {
  const facebook = contact?.socials.find((s) => s.network === "facebook")?.href;
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <View style={styles.section}>
            <Text style={styles.invoiceText}>INVOICE</Text>
            <Text style={styles.invoiceNo}>
              INVOICE NO : {orderDetails?.orderId}
            </Text>

            <View style={styles.flexAndGap}>
              <Text style={styles.orderDate}>
                {new Date(orderDetails?.createdAt || "")
                  .toDateString()
                  .toUpperCase()}
              </Text>
              <Text style={styles.orderDate}>| </Text>
              <Text style={styles.orderDate}>
                {new Date(orderDetails?.createdAt || "").toLocaleTimeString()}
              </Text>
            </View>
            {/* <Image src={barcode} style={styles.barcode} /> */}
          </View>
          <View style={styles.sectionRight}>
            <Image
              src="/images/logo.png"
              style={styles.companyLogo}
            />
            {contact?.address ? (
              <Text style={styles.companyAddress}>{contact.address}</Text>
            ) : null}
            {contact?.phone ? (
              <Text style={styles.companyAddress}>
                Phone : {contact.phoneDisplay}
              </Text>
            ) : null}
            <Text style={styles.companyOtherTexts}>https://bongoboti.com</Text>
            {facebook ? (
              <Text style={styles.companyOtherTexts}>{facebook}</Text>
            ) : null}
          </View>
        </View>
        <View style={styles.bottomPartContainer}>
          <View style={styles.invoiceToContainer}>
            <Text style={styles.invoiceToText}>INVOICE TO</Text>
            <Text style={styles.customerName}>{orderDetails?.name}</Text>
            <View style={styles.phoneNumberContainer}>
              <Text style={styles.text}>Phone :</Text>
              <Text style={styles.phoneNumber}>
                {orderDetails?.phoneNumber}
              </Text>
            </View>
            <View style={styles.addressContainer}>
              <Text style={styles.text}>Address :</Text>
              <Text style={styles.address}>
                {orderDetails?.deliveryAddress}
              </Text>
            </View>
            <Text style={styles.note}>
              Note :{" "}
              {orderDetails?.notes[0]
                ? orderDetails?.notes[0].message
                : "No Notes Available"}
            </Text>
            <Text style={styles.note}>Delivery Partner : Pathao</Text>
          </View>
          <View style={styles.productsTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.numberTitle}>#</Text>
              <Text style={styles.nameTitle}>Product</Text>
              <Text style={styles.productPrice}>Price</Text>
              <Text style={styles.productQuantity}>QTY</Text>
              <Text style={styles.productTotal}>Total</Text>
            </View>
            <View>
              {orderDetails?.products?.map(
                (
                  singleProduct: SingleProductOfOrderOrCheckout,
                  index: number,
                ) => (
                  <View key={singleProduct?._id} style={styles.productRow}>
                    <Text style={styles.numberTitle}>{index + 1}.</Text>
                    <Text style={styles.productName}>
                      {singleProduct?.name}
                    </Text>
                    <Text style={styles.productPrice}>
                      {singleProduct?.price}
                    </Text>
                    <Text style={styles.productQuantity}>
                      {singleProduct?.quantity}
                    </Text>
                    <Text style={styles.productTotal}>
                      {singleProduct?.price * singleProduct?.quantity}
                    </Text>
                  </View>
                ),
              )}
            </View>
            <View style={styles.flexBetween}>
              <View>
                <View style={styles.duePart}>
                  <Text style={styles.payableAmount}>
                    PAYABLE AMOUNT :{" "}
                    {numberToWords(
                      Number(orderDetails?.dueAmount),
                    ).toLocaleUpperCase()}{" "}
                    TAKA ONLY
                  </Text>
                  <Text style={styles.dueOrPaid}>
                    {Number(orderDetails?.dueAmount) > 0 ? "DUE" : "PAID"}
                  </Text>
                  <Text style={styles.printed}>
                    PRINTED BY : {orderDetails?.name.toUpperCase()}
                  </Text>
                  <Text style={styles.printed}>
                    PRINTED AT : {new Date().toDateString().toUpperCase()}{" "}
                    {new Date().toLocaleTimeString()}
                  </Text>
                  <Text style={styles.systemMessage}>
                    ** THIS IS A GENERATE INVOICE, NO NEED TO HAVE SIGNATURE **
                  </Text>
                </View>
              </View>
              <View style={{ width: "150px", marginTop: "0px" }}>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>Subtotal</Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {orderDetails?.productPrice}
                  </Text>
                </View>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>Discount</Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {Number(orderDetails?.discount) +
                      Number(orderDetails?.adminDiscount) +
                      Number(orderDetails?.couponDiscount ?? 0) +
                      Number(orderDetails?.offerDiscount ?? 0)}
                  </Text>
                </View>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>
                    Delivery Charge
                  </Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {orderDetails?.deliveryCharge}
                  </Text>
                </View>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>Total</Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {orderDetails?.totalAmount}
                  </Text>
                </View>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>Paid Amount</Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {orderDetails?.paidAmount}
                  </Text>
                </View>
                <View style={styles.subTotal}>
                  <Text style={styles.bottomBillingTextLeft}>Due Amount</Text>
                  <Text style={styles.bottomBillingTextRight}>
                    {orderDetails?.dueAmount}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePdf;

