import { Logo } from "@/components/logo";
import { RouterLink } from "@/i18n/router-link";
import { site } from "@/lib/site";

/** The name of the app beside its logo, leading to the home page. `hint` says so to who cannot see it. */
export function LogoLink({ href, hint }: { href: string; hint: string }) {
  return (
    <RouterLink
      href={href}
      className="flex items-center gap-[11px] font-lettering text-[1.5rem] leading-none font-semibold text-ink no-underline"
    >
      <Logo className="size-[30px]" />
      {site.name}
      <span className="sr-only">{hint}</span>
    </RouterLink>
  );
}
