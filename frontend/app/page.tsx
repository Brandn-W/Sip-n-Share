import UploadImage from "@/components/upload-image";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-3xl font-bold">Welcome to the app</h1>
      <UploadImage />
    </main>
  );
}
