import { AppForm } from "@/components/app-form";

export default function NewAppPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Add New Application</h1>
      <AppForm mode="create" />
    </div>
  );
}
