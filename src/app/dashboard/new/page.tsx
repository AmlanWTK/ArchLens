import { PageHeader } from "@/components/dashboard/page-header";
import { UploadForm } from "@/components/upload/upload-form";

export const metadata = { title: "New review" };

export default function NewReviewPage() {
  return (
    <div className="mx-auto max-w-2xl animate-in fade-in slide-in-from-bottom-2 duration-500">
      <PageHeader
        title="New review"
        description="Upload a PNG, JPG, or PDF — or paste Mermaid source."
      />
      <UploadForm />
    </div>
  );
}
