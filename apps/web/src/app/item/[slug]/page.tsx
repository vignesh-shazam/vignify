import { notFound, redirect } from "next/navigation";
import { isValidUuid } from "@vignify/shared";

type ItemPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ItemDetailsRedirectPage({ params }: ItemPageProps) {
  const { slug } = await params;

  if (isValidUuid(slug)) {
    redirect(`/wallpapers/${slug}`);
  }

  notFound();
}
