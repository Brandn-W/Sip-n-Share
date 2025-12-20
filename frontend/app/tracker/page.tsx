"use client";

import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { authAtom } from "@/atoms/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Star, Calendar, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/feed";
import { aiApi } from "@/lib/api";
import type { TasteProfile, TasteRecommendation } from "@/types/taste-tracker";

const flavorOptions = [
  "sweet",
  "sour",
  "bitter",
  "spicy",
  "fruity",
  "creamy",
  "refreshing",
  "strong",
  "mild",
  "aromatic",
];

// Mock recipes - in real app, fetch from backend
const mockRecipes = [
  { id: "1", name: "Mojito", category: "Cocktail" },
  { id: "2", name: "Margarita", category: "Cocktail" },
  { id: "3", name: "Old Fashioned", category: "Whiskey" },
  { id: "4", name: "Pina Colada", category: "Tropical" },
  { id: "5", name: "Manhattan", category: "Whiskey" },
  { id: "6", name: "Daiquiri", category: "Rum" },
];

export default function TasteTracker() {
  const [user] = useAtom(authAtom);
  const [tasteProfiles, setTasteProfiles] = useState<TasteProfile[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<typeof mockRecipes[0] | null>(null);
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [dateTried, setDateTried] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [flavorTags, setFlavorTags] = useState<string[]>([]);
  const [gettingRecommendations, setGettingRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<TasteRecommendation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const username = user?.username || "username"; // Fallback to "username" if not logged in

  useEffect(() => {
    loadTasteProfiles();
  }, []);

  const loadTasteProfiles = async () => {
    try {
      const profiles = await aiApi.getTasteProfiles(username);
      setTasteProfiles(profiles);
    } catch (error) {
      toast.error("Failed to load taste profiles");
    }
  };

  const handleSaveTaste = async () => {
    if (!selectedRecipe) return;

    setIsSaving(true);
    try {
      const newProfile = await aiApi.createTasteProfile({
        username,
        recipeId: selectedRecipe.id,
        recipeName: selectedRecipe.name,
        recipeCategory: selectedRecipe.category,
        rating,
        notes,
        dateTried,
        flavorTags,
      });

      setTasteProfiles([newProfile, ...tasteProfiles]);
      toast.success("Taste profile saved! 📊");

      // Reset form
      setSelectedRecipe(null);
      setRating(5);
      setNotes("");
      setFlavorTags([]);
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to save taste profile");
    } finally {
      setIsSaving(false);
    }
  };

  const getRecommendationsHandler = async () => {
    if (tasteProfiles.length === 0) {
      toast.error("Try some drinks first to get personalized recommendations!");
      return;
    }

    setGettingRecommendations(true);
    try {
      const tasteHistory = tasteProfiles.slice(0, 10).map((tp) => ({
        recipe_name: tp.recipeName || "",
        category: tp.recipeCategory || "",
        rating: tp.rating,
        flavor_tags: tp.flavorTags,
        notes: tp.notes,
      }));

      const result = await aiApi.getRecommendations({
        username,
        tasteHistory,
      });

      setRecommendations(result);
      toast.success("Recommendations generated! ✨");
    } catch (error) {
      toast.error("Failed to get recommendations");
    } finally {
      setGettingRecommendations(false);
    }
  };

  const toggleFlavor = (flavor: string) => {
    if (flavorTags.includes(flavor)) {
      setFlavorTags(flavorTags.filter((f) => f !== flavor));
    } else {
      setFlavorTags([...flavorTags, flavor]);
    }
  };

  const averageRating =
    tasteProfiles.length > 0
      ? (
          tasteProfiles.reduce((sum, tp) => sum + tp.rating, 0) /
          tasteProfiles.length
        ).toFixed(1)
      : "0";

  const favoriteCategories = tasteProfiles.reduce((acc: Record<string, number>, tp) => {
    if (tp.recipeCategory) {
      acc[tp.recipeCategory] = (acc[tp.recipeCategory] || 0) + 1;
    }
    return acc;
  }, {});

  const topCategory = Object.entries(favoriteCategories).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <SidebarProvider>
      <AppSidebar
        user={{
          name: user?.displayName || user?.username || "Guest",
          email: user?.username || "guest@example.com",
          avatar: user?.avatarURL || "https://github.com/shadcn.png",
        }}
      />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
          <SidebarTrigger />
          <div>
            <h1 className="text-xl font-bold">Taste Tracker</h1>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Hero */}
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-gray-700">
                  Track your journey
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold">Taste Tracker</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Record your drink experiences and discover how your taste evolves
                over time
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50">
                <CardContent className="pt-6">
                  <div className="text-4xl font-bold text-emerald-600 mb-2">
                    {tasteProfiles.length}
                  </div>
                  <p className="text-gray-600">Drinks Tried</p>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-8 h-8 text-amber-500 fill-current" />
                    <div className="text-4xl font-bold text-amber-600">
                      {averageRating}
                    </div>
                  </div>
                  <p className="text-gray-600">Avg Rating</p>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-purple-600 mb-2">
                    {topCategory || "—"}
                  </div>
                  <p className="text-gray-600">Favorite Category</p>
                </CardContent>
              </Card>

              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
                <CardContent className="pt-6">
                  <Button
                    onClick={getRecommendationsHandler}
                    disabled={
                      gettingRecommendations || tasteProfiles.length === 0
                    }
                    className="w-full"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {gettingRecommendations
                      ? "Analyzing..."
                      : "Get Recommendations"}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recommendations */}
            {recommendations && (
              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-blue-600" />
                    Your Personalized Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-xl bg-white border border-blue-200">
                    <h3 className="font-bold text-gray-800 mb-2">
                      Taste Analysis
                    </h3>
                    <p className="text-gray-700">
                      {recommendations.taste_analysis}
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {recommendations.recommendations?.map((rec, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-400 transition-all"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-bold text-gray-800 text-lg">
                            {rec.name}
                          </h4>
                          <Badge variant="secondary">{rec.category}</Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">
                          {rec.description}
                        </p>
                        <div className="p-2 rounded-lg bg-blue-50 border border-blue-100">
                          <p className="text-xs text-blue-800">
                            <span className="font-semibold">Why:</span>{" "}
                            {rec.why_recommended}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add New Taste Entry */}
            <Card className="border-emerald-200">
              <CardHeader>
                <CardTitle>Log a Drink Experience</CardTitle>
              </CardHeader>
              <CardContent>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full">
                      <Star className="w-4 h-4 mr-2" />
                      Add Tasting Note
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Record Your Tasting Experience</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                      <div>
                        <Label>Select Drink</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                          {mockRecipes.map((recipe) => (
                            <button
                              key={recipe.id}
                              onClick={() => setSelectedRecipe(recipe)}
                              className={`p-3 rounded-lg border-2 text-left transition-all ${
                                selectedRecipe?.id === recipe.id
                                  ? "border-emerald-500 bg-emerald-50"
                                  : "border-gray-200 hover:border-emerald-300"
                              }`}
                            >
                              <p className="font-semibold text-sm">
                                {recipe.name}
                              </p>
                              <Badge variant="secondary" className="mt-1 text-xs">
                                {recipe.category}
                              </Badge>
                            </button>
                          ))}
                        </div>
                      </div>

                      {selectedRecipe && (
                        <>
                          <div>
                            <Label>Rating</Label>
                            <div className="flex gap-2 mt-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setRating(star)}
                                  className="transition-transform hover:scale-110"
                                >
                                  <Star
                                    className={`w-8 h-8 ${
                                      star <= rating
                                        ? "text-amber-500 fill-current"
                                        : "text-gray-300"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="dateTried">Date Tried</Label>
                            <Input
                              id="dateTried"
                              type="date"
                              value={dateTried}
                              onChange={(e) => setDateTried(e.target.value)}
                              className="mt-2"
                            />
                          </div>

                          <div>
                            <Label>Flavor Profile</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {flavorOptions.map((flavor) => (
                                <button
                                  key={flavor}
                                  type="button"
                                  onClick={() => toggleFlavor(flavor)}
                                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                                    flavorTags.includes(flavor)
                                      ? "bg-emerald-500 text-white"
                                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                  }`}
                                >
                                  {flavor}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                              id="notes"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="What did you think? Any special memories?"
                              rows={4}
                              className="mt-2"
                            />
                          </div>

                          <Button
                            onClick={handleSaveTaste}
                            disabled={isSaving}
                            className="w-full"
                          >
                            {isSaving ? "Saving..." : "Save Tasting Note"}
                          </Button>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            {/* Taste History */}
            <Card className="border-emerald-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-emerald-600" />
                  Your Tasting History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tasteProfiles.length > 0 ? (
                  <div className="space-y-4">
                    {tasteProfiles.map((profile) => (
                      <div
                        key={profile.id}
                        className="p-4 rounded-xl border-2 border-emerald-200 hover:border-emerald-400 transition-all"
                      >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-3">
                          <div>
                            <h4 className="font-bold text-gray-800 text-lg">
                              {profile.recipeName}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary">
                                {profile.recipeCategory}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {formatDate(profile.dateTried)}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {Array(5)
                              .fill(0)
                              .map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${
                                    i < profile.rating
                                      ? "text-amber-500 fill-current"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                          </div>
                        </div>

                        {profile.flavorTags &&
                          profile.flavorTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {profile.flavorTags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                        {profile.notes && (
                          <p className="text-gray-700 text-sm italic border-l-4 border-emerald-300 pl-3">
                            "{profile.notes}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No tasting notes yet. Start tracking your drink experiences!
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
