"use client";

import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { authAtom } from "@/atoms/auth";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, X, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { createPost } from "@/lib/api";
import { fileToBase64 } from "@/lib/utils";

export default function CreatePostForm() {
  const router = useRouter();
  const [user] = useAtom(authAtom);
  const username = user?.username || "username";
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [ingredients, setIngredients] = useState([{ name: "", amount: "", unit: "" }]);
  const [instructions, setInstructions] = useState("");
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [_, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check for prefill data from AI generator
  useEffect(() => {
    const prefillData = localStorage.getItem("prefillPostData");
    if (prefillData) {
      try {
        const data = JSON.parse(prefillData);
        setTitle(data.title || "");
        setContent(data.description || "");

        if (data.ingredients && Array.isArray(data.ingredients)) {
          setIngredients(data.ingredients);
        }

        if (data.instructions && Array.isArray(data.instructions)) {
          setInstructions(data.instructions.join("\n"));
        }

        // Load image if present
        if (data.image) {
          setImagePreview(data.image);
        }

        localStorage.removeItem("prefillPostData");
        toast.info("Recipe loaded from AI generator");
      } catch (err) {
        console.error("Failed to parse prefill data:", err);
      }
    }
  }, []);

  const addIngredient = () => setIngredients([...ingredients, { name: "", amount: "", unit: "" }]);

  const removeIngredient = (i: number) => setIngredients(ingredients.filter((_, idx) => idx !== i));

  const updateIngredient = (i: number, field: string, value: string) => {
    const copy = [...ingredients];
    (copy[i] as Record<string, string>)[field] = value;
    setIngredients(copy);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    try {
      setImageFile(file);
      const preview = await fileToBase64(file);
      setImagePreview(preview);
    } catch (err) {
      console.error("Failed to load image:", err);
      toast.error(err instanceof Error ? err.message : "Failed to load image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Prepare image data if present
      const images = imagePreview
        ? [
            {
              data: imagePreview.split(",")[1], // Remove "data:image/jpeg;base64," prefix
              contentType: imagePreview.split(";")[0].split(":")[1] || "image/jpeg",
            },
          ]
        : undefined;

      await createPost({
        username,
        title,
        content,
        prepTime: prepTime ? parseInt(prepTime) : undefined,
        ingredients: ingredients.filter((i) => i.name.trim()),
        instructions: instructions
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        images,
      });

      toast.success("Recipe shared successfully! 🎉");
      router.push("/");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create post";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Share Your Recipe</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <Label htmlFor="image">Recipe Image</Label>
              <div className="mt-2">
                {imagePreview ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <Image src={imagePreview} alt="preview" fill className="object-cover" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setImagePreview(undefined);
                        setImageFile(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                    <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload image</span>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">Recipe Title</Label>
              <Input
                id="title"
                placeholder="Tropical Mojito Paradise"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="content">Description</Label>
              <Textarea
                id="content"
                placeholder="A refreshing blend of..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                required
              />
            </div>

            {/* Prep Time */}
            <div>
              <Label htmlFor="prepTime">Prep Time</Label>
              <Input
                id="prepTime"
                placeholder="e.g., 10 min"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
              />
            </div>

            {/* Ingredients */}
            <div>
              <Label>Ingredients</Label>
              <div className="space-y-2 mt-2">
                {ingredients.map((ing, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input
                      placeholder="Ingredient name"
                      value={ing.name}
                      onChange={(e) => updateIngredient(idx, "name", e.target.value)}
                      required
                    />
                    <Input
                      placeholder="Amount"
                      value={ing.amount}
                      onChange={(e) => updateIngredient(idx, "amount", e.target.value)}
                      className="w-28"
                      required
                    />
                    <Input
                      placeholder="Unit"
                      value={ing.unit}
                      onChange={(e) => updateIngredient(idx, "unit", e.target.value)}
                      className="w-24"
                      required
                    />
                    {ingredients.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeIngredient(idx)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={addIngredient}
                className="mt-2 w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Ingredient
              </Button>
            </div>

            {/* Instructions */}
            <div>
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="1. Mix the rum with lime juice...&#10;2. Add mint leaves...&#10;3. Top with soda water..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={6}
                required
              />
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sharing..." : "Share Recipe"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="mt-4 text-center">
        <Link href="/" className="text-sm text-muted-foreground hover:underline">
          Cancel
        </Link>
      </div>
    </div>
  );
}
