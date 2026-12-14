import Image from "next/image";
import type { AuthorDetails } from "@/services/blogServices";
import { authorImage, initials } from "@/utils/blogFormat";

/** Author photo, or their initials on a brand-tinted circle. */
const AuthorAvatar = ({
  author,
  size = 32,
  className = "",
}: {
  author?: Pick<AuthorDetails, "name" | "imageUrl"> | null;
  size?: number;
  className?: string;
}) => {
  const src = authorImage(author as AuthorDetails);
  const style = { width: size, height: size };
  if (src) {
    return (
      <Image
        src={src}
        alt={author?.name ?? "Author"}
        width={size}
        height={size}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }
  return (
    <span
      style={{ ...style, fontSize: Math.max(10, size * 0.38) }}
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#8a1538]/15 font-semibold text-[#6b1030] ring-2 ring-white ${className}`}
    >
      {initials(author?.name)}
    </span>
  );
};

export default AuthorAvatar;
