"use client";

import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { useRouter } from "next/navigation";
import { authAtom } from "@/atoms/auth";
import {
  Sparkles,
  Wand2,
  Wine,
  Flame,
  Leaf,
  RefreshCw,
  Save,
  ImageIcon,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { generateDrink, generateDrinkImage, saveDrink } from "@/lib/api";
import type { AIGeneratedDrink } from "@/types/ai-generator";
import { toast } from "sonner";
import Image from "next/image";
import { fileToBase64 } from "@/lib/utils";

const spiritOptions = ["Vodka", "Gin", "Rum", "Tequila", "Whiskey", "None"];
const flavorOptions = ["Sweet", "Sour", "Bitter", "Fruity", "Herbal", "Smoky"];
const strengthOptions = [
  { value: "light", label: "Light", icon: Leaf },
  { value: "medium", label: "Medium", icon: Wine },
  { value: "strong", label: "Strong", icon: Flame },
] as const;

export default function AIGenerator() {
  const [user] = useAtom(authAtom);
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = !!user;
  const username = user?.username || "";
  const router = useRouter();

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const [prompt, setPrompt] = useState("");
  const [spirit, setSpirit] = useState<string | null>(null);
  const [flavor, setFlavor] = useState<string | null>(null);
  const [strength, setStrength] = useState<"light" | "medium" | "strong" | null>(null);
  const [result, setResult] = useState<AIGeneratedDrink | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [_, setCustomImage] = useState<File | null>(null);
  const [customImagePreview, setCustomImagePreview] = useState<string | undefined>(undefined);

  const handleGenerate = async () => {
    if (!isAuthenticated || !prompt.trim()) {
      toast.error("Please enter a description for your drink");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const generated = await generateDrink({
        prompt,
        preferences: {
          spirit: spirit || undefined,
          flavor: flavor || undefined,
          strength: strength || undefined,
        },
      });
      setResult(generated);
      toast.success("Drink generated successfully!");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate drink. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateImage = async () => {
    if (!result) return;

    setIsGeneratingImage(true);
    try {
      const imageUrl = await generateDrinkImage(result.title, result.description);
      setResult({ ...result, generatedImageUrl: imageUrl });
      toast.success("Image regenerated successfully!");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate image. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSaveDrink = async () => {
    if (!result || !username) return;

    setIsSaving(true);
    try {
      // Use custom image if uploaded, otherwise use AI-generated image
      const imageToUse = customImagePreview || result.generatedImageUrl;

      const drinkData = {
        ...result,
        generatedImageUrl: imageToUse,
      };

      // Create published post and auto-bookmark
      const response = await saveDrink(drinkData, username, true);

      if (response.bookmarked) {
        toast.success("Recipe saved to your bookmarks and posted to feed!");
      } else {
        toast.success("Recipe posted to feed!");
      }
    } catch (err) {
      toast.error("Failed to save recipe. Please try again.");
      console.error("Save drink error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePostDrink = () => {
    if (!result) return;

    // Use custom image if uploaded, otherwise use AI-generated image
    const imageToUse = customImagePreview || result.generatedImageUrl;

    const drinkData = {
      title: result.title,
      description: result.description,
      ingredients: result.ingredients,
      instructions: result.instructions,
      image: imageToUse, // Include the image data URL
    };

    localStorage.setItem("prefillPostData", JSON.stringify(drinkData));
    router.push("/create");
  };

  const handleUploadImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }

      try {
        setCustomImage(file);
        const preview = await fileToBase64(file);
        setCustomImagePreview(preview);
        toast.success("Image uploaded successfully!");
      } catch (err) {
        console.error("Failed to upload image:", err);
        toast.error(err instanceof Error ? err.message : "Failed to upload image");
      }
    };
    input.click();
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4">
        <h1 className="text-xl font-bold">AI Drink Generator</h1>
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 text-center">
            <p className="text-muted-foreground">
              Describe your perfect drink and let AI create a custom recipe for you
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <Sparkles size={24} className="text-white" />
                    </div>
                    <div>
                      <CardTitle>AI Mixologist</CardTitle>
                      <CardDescription>Describe your perfect drink</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Textarea
                    placeholder="e.g., A refreshing summer cocktail with tropical vibes, not too sweet..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                  />

                  {/* Spirit Selection */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Base Spirit <span className="text-muted-foreground">(optional)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {spiritOptions.map((s) => (
                        <Button
                          key={s}
                          type="button"
                          variant={spirit === s ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSpirit(spirit === s ? null : s)}
                        >
                          {s}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Flavor Selection */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Flavor Profile <span className="text-muted-foreground">(optional)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {flavorOptions.map((f) => (
                        <Button
                          key={f}
                          type="button"
                          variant={flavor === f ? "default" : "outline"}
                          size="sm"
                          onClick={() => setFlavor(flavor === f ? null : f)}
                        >
                          {f}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Strength Selection */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Strength <span className="text-muted-foreground">(optional)</span>
                    </label>
                    <div className="flex gap-3">
                      {strengthOptions.map(({ value, label, icon: Icon }) => (
                        <Button
                          key={value}
                          type="button"
                          variant={strength === value ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => setStrength(strength === value ? null : value)}
                        >
                          <Icon className="mr-2 h-4 w-4" />
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {!isAuthenticated && (
                    <p className="text-sm text-muted-foreground">
                      <a href="/login" className="text-primary hover:underline">
                        Sign in
                      </a>{" "}
                      to generate drinks
                    </p>
                  )}

                  <Button
                    onClick={handleGenerate}
                    disabled={!isAuthenticated || !prompt.trim() || isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate Drink
                      </>
                    )}
                  </Button>

                  {error && <p className="text-sm text-destructive text-center">{error}</p>}
                </CardContent>
              </Card>
            </div>

            {/* Result Section */}
            <div>
              {result ? (
                <Card>
                  <CardContent className="space-y-6">
                    {/* Image Section */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
                      {customImagePreview || result.generatedImageUrl ? (
                        <>
                          <Image
                            src={(customImagePreview || result.generatedImageUrl)!}
                            alt={result.title}
                            fill
                            className="object-contain"
                          />
                          {customImagePreview && (
                            <button
                              onClick={() => {
                                setCustomImage(null);
                                setCustomImagePreview(undefined);
                              }}
                              className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
                          <ImageIcon className="h-16 w-16" />
                          <p className="text-sm">No image generated yet</p>
                        </div>
                      )}
                    </div>

                    {/* Image Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRegenerateImage}
                        disabled={isGeneratingImage}
                        className="flex-1"
                      >
                        {isGeneratingImage ? (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Generate Image
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleUploadImage}
                        className="flex-1"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Image
                      </Button>
                    </div>

                    {/* Drink Details */}
                    <div>
                      <h3 className="text-2xl font-bold mb-2">{result.title}</h3>
                      <p className="text-muted-foreground mb-4">{result.description}</p>

                      {/* AI Reasoning */}
                      <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg mb-4">
                        <p className="text-sm flex items-start gap-2">
                          <Sparkles size={16} className="flex-shrink-0 mt-0.5 text-purple-500" />
                          <span>{result.aiReasoning}</span>
                        </p>
                      </div>

                      {/* Tags */}
                      {result.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {result.tags.map((tag) => (
                            <Badge key={tag} variant="secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Ingredients */}
                      <div className="mb-6">
                        <h4 className="text-lg font-semibold mb-3">Ingredients</h4>
                        <ul className="space-y-2">
                          {result.ingredients.map((ingredient, index) => (
                            <li
                              key={index}
                              className="flex justify-between py-2 border-b last:border-0"
                            >
                              <span>{ingredient.name}</span>
                              <span className="text-muted-foreground text-sm">
                                {ingredient.amount} {ingredient.unit}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Instructions */}
                      <div className="mb-6">
                        <h4 className="text-lg font-semibold mb-3">Instructions</h4>
                        <ol className="space-y-3">
                          {result.instructions.map((instruction, index) => (
                            <li key={index} className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-semibold">
                                {index + 1}
                              </span>
                              <p className="text-sm">{instruction}</p>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          onClick={handleSaveDrink}
                          disabled={isSaving}
                          className="flex-1"
                        >
                          {isSaving ? (
                            <>
                              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="mr-2 h-4 w-4" />
                              Save Recipe
                            </>
                          )}
                        </Button>
                        <Button onClick={handlePostDrink} className="flex-1">
                          <Sparkles className="mr-2 h-4 w-4" />
                          Post to Feed
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="h-full min-h-[400px] flex items-center justify-center">
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <Sparkles size={48} className="mb-4 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">
                        Your AI-generated drink will appear here
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
