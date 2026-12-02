import { InvitationShell } from "@/components/InvitationShell";

interface PageProps {
  searchParams: Promise<{
    lang?: string;
    arabic?: string;
  }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const lang = params.lang === "ml" ? "ml" : "en";
  const previewArabic = params.arabic === "1" || params.arabic === "true";

  return (
    <InvitationShell
      initialLang={lang}
      initialPreviewArabic={previewArabic}
    />
  );
}
