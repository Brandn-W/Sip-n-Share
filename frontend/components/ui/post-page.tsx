"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, X, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { aiApi } from "@/lib/api";

export default function CreatePost() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [ingredients, setIngredients] = useState([{ name: "", amount: "", unit: "" }]);
  const [instructions, setInstructions] = useState("");
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addIngredient = () => setIngredients([...ingredients, { name: "", amount: "", unit: "" }]);
  const removeIngredient = (i: number) => setIngredients(ingredients.filter((_, idx) => idx !== i));
  const updateIngredient = (i: number, field: string, value: string) => {
    const copy = [...ingredients];
    (copy[i] as any)[field] = value;
    setIngredients(copy);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const post = {
        title,
        content,
        prepTime,
        ingredients: ingredients.filter(i => i.name.trim()),
        instructions: instructions.split("\n").map(s => s.trim()).filter(Boolean),
        // For now upload image later; pass preview or leave undefined
        image: imagePreview,
      };

      // Placeholder API call — implement actual endpoint later
      await aiApi.createPost?.(post); // aiApi.createPost will be added to lib/api.ts
      toast.success("Post created");
      router.push("/");
    } catch (err) {
      toast.error("Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-4">
      <main className="mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Create Post</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="image">Image</Label>
                <div className="mt-2">
                  {imagePreview ? (
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                      <Image src={imagePreview} alt="preview" fill className="object-cover" />
                      <Button type="button" variant="destructive" size="icon" onClick={() => { setImagePreview(undefined); setImageFile(null); }}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                      <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Click to upload image</span>
                      <Input id="image" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>

              <div>
                <Label htmlFor="content">Short Description</Label>
                <Textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} rows={3} />
              </div>

              <div>
                <Label htmlFor="prepTime">Prep Time</Label>
                <Input id="prepTime" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} placeholder="e.g., 10 min" />
              </div>

              <div>
                <Label>Ingredients</Label>
                <div className="space-y-2 mt-2">
                  {ingredients.map((ing, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input placeholder="Name" value={ing.name} onChange={(e) => updateIngredient(idx, "name", e.target.value)} />
                      <Input placeholder="Amount" value={ing.amount} onChange={(e) => updateIngredient(idx, "amount", e.target.value)} className="w-28" />
                      <Input placeholder="Unit" value={ing.unit} onChange={(e) => updateIngredient(idx, "unit", e.target.value)} className="w-24" />
                      {ingredients.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(idx)}><X className="h-4 w-4" /></Button>}
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" onClick={addIngredient} className="mt-2"> <Plus className="h-4 w-4 mr-2" /> Add Ingredient</Button>
              </div>

              <div>
                <Label htmlFor="instructions">Instructions</Label>
                <Textarea id="instructions" placeholder="One step per line" value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={6} />
              </div>

              <div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Post"}
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-muted-foreground">Cancel</Link>
        </div>
      </main>
    </div>
  );
}