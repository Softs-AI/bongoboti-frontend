import Link from "next/link";

/**
 * Server-rendered internal links under a brand / category / main-category
 * listing ("Shop Anua by category", "Top brands for serums", ...). Plain
 * anchors in the initial HTML, so crawlers follow them without running JS.
 */

export interface LinkGroup {
  title: string;
  links: { href: string; label: string; count?: number }[];
}

const TaxonomyLinks = ({ groups }: { groups: LinkGroup[] }) => {
  const visible = groups.filter((group) => group.links.length);
  if (!visible.length) return null;

  return (
    <nav
      aria-label="Related pages"
      className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6"
    >
      {visible.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 text-base font-semibold text-gray-900 md:text-lg">
            {group.title}
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {group.links.map((link) => (
              <li key={link.href} className="m-0">
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6cad1] bg-[#faf3f5] px-3 py-1.5 text-sm text-gray-800 transition hover:border-[#8a1538] hover:text-[#8a1538]"
                >
                  {link.label}
                  {link.count ? (
                    <span className="text-xs text-gray-500">({link.count})</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
};

export default TaxonomyLinks;
