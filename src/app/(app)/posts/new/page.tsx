import { PageHeader } from "@/components/layout/page-header";

import { NewPostForm } from "./new-post-form";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; holidayId?: string }>;
}) {
  const params = await searchParams;

  return (
    <div>
      <PageHeader
        description="Defina o tema, o tom de voz e a data pretendida de publicação."
      />
      <NewPostForm initialTheme={params.theme ?? ""} initialHolidayId={params.holidayId ?? null} />
    </div>
  );
}
