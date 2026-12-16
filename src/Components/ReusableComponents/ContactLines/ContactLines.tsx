import { ContactInfo, whatsappHref } from "@/utils/contactInfo";

/**
 * "Email: … / WhatsApp: … / Phone: …" list items for the policy pages, from
 * admin → Shop Settings. Each line appears only when that detail is set.
 */
const ContactLines = ({
  contact,
  linkClassName = "underline-offset-2 hover:underline",
}: {
  contact: ContactInfo;
  linkClassName?: string;
}) => {
  const whatsapp = whatsappHref(contact);
  return (
    <>
      {contact.email ? (
        <li>
          Email:{" "}
          <a href={contact.emailHref} className={linkClassName}>
            {contact.email}
          </a>
        </li>
      ) : null}
      {whatsapp ? (
        <li>
          WhatsApp:{" "}
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            {contact.whatsappDisplay}
          </a>
        </li>
      ) : null}
      {contact.phone ? (
        <li>
          Phone:{" "}
          <a href={contact.phoneHref} className={linkClassName}>
            {contact.phoneDisplay}
          </a>
        </li>
      ) : null}
    </>
  );
};

export default ContactLines;
