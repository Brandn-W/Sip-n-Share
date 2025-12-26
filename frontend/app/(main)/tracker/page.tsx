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
import { getTasteProfiles, createTasteProfile, getRecommendations } from "@/lib/api";
import { getUserPosts } from "@/lib/api/posts";
import { fetchBookmarks } from "@/lib/api/bookmarks";
import type { TasteProfile, TasteRecommendation } from "@/types/taste-tracker";
import { getTranslatedText } from "@/lib/utils";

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

type DrinkOption = {
  id: string;
  name: string;
  category: string;
};

export default function TasteTracker() {
  const [user] = useAtom(authAtom);
  const [tasteProfiles, setTasteProfiles] = useState<TasteProfile[]>([]);
  const [userPosts, setUserPosts] = useState<DrinkOption[]>([]);
  const [bookmarkedPosts, setBookmarkedPosts] = useState<DrinkOption[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<DrinkOption | null>(null);
  const [useManualEntry, setUseManualEntry] = useState(false);
  const [manualDrinkName, setManualDrinkName] = useState("");
  const [manualDrinkCategory, setManualDrinkCategory] = useState("");
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [dateTried, setDateTried] = useState(new Date().toISOString().split("T")[0]);
  const [flavorTags, setFlavorTags] = useState<string[]>([]);
  const [gettingRecommendations, setGettingRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<TasteRecommendation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const username = user?.username || "username";

  // Load taste profiles
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const profiles = await getTasteProfiles(username);
        setTasteProfiles(profiles);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to load taste profiles";
        toast.error(errorMessage);
      }
    };

    loadProfiles();
  }, [username]);

  // Load user posts and bookmarks
  useEffect(() => {
    const loadUserPosts = async () => {
      if (!username) return;

      setLoadingPosts(true);
      try {
        // Fetch both user posts and bookmarked posts in parallel
        const [posts, bookmarks] = await Promise.all([
          getUserPosts(username),
          fetchBookmarks(username),
        ]);

        // Convert posts to drink options
        const userDrinkOptions: DrinkOption[] = posts.map((post) => ({
          id: post.id,
          name: getTranslatedText(post.title),
          category: post.ingredients && post.ingredients.length > 0 ? "Recipe" : "Drink",
        }));

        // Convert bookmarks to drink options
        const bookmarkedDrinkOptions: DrinkOption[] = bookmarks.map((post) => ({
          id: post.id,
          name: getTranslatedText(post.title),
          category: post.ingredients && post.ingredients.length > 0 ? "Recipe" : "Drink",
        }));

        // Deduplicate - remove bookmarks that are also user posts
        const userPostIds = new Set(userDrinkOptions.map((p) => p.id));
        const uniqueBookmarks = bookmarkedDrinkOptions.filter((b) => !userPostIds.has(b.id));

        setUserPosts(userDrinkOptions);
        setBookmarkedPosts(uniqueBookmarks);
      } catch (error) {
        console.error("Failed to load posts:", error);
        // Don't show error toast - user can still use manual entry
      } finally {
        setLoadingPosts(false);
      }
    };

    loadUserPosts();
  }, [username]);

  const handleSaveTaste = async () => {
    // Validate inputs
    if (useManualEntry) {
      if (!manualDrinkName.trim()) {
        toast.error("Please enter a drink name");
        return;
      }
    } else {
      if (!selectedRecipe) {
        toast.error("Please select a drink");
        return;
      }
    }

    setIsSaving(true);
    try {
      // Use manual entry or selected recipe
      const drinkId = useManualEntry ? `manual-${Date.now()}` : selectedRecipe!.id;
      const drinkName = useManualEntry ? manualDrinkName.trim() : selectedRecipe!.name;
      const drinkCategory = useManualEntry
        ? manualDrinkCategory.trim() || "Other"
        : selectedRecipe!.category;

      const newProfile = await createTasteProfile({
        username,
        recipeId: drinkId,
        recipeName: drinkName,
        recipeCategory: drinkCategory,
        rating,
        notes,
        dateTried,
        flavorTags,
      });

      setTasteProfiles([newProfile, ...tasteProfiles]);
      toast.success("Taste profile saved! 📊");

      // Reset form
      setSelectedRecipe(null);
      setManualDrinkName("");
      setManualDrinkCategory("");
      setRating(5);
      setNotes("");
      setFlavorTags([]);
      setIsDialogOpen(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save taste profile";
      toast.error(errorMessage);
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

      const result = await getRecommendations({
        username,
        tasteHistory,
      });

      setRecommendations(result);
      toast.success("Recommendations generated! ✨");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to get recommendations";
      toast.error(errorMessage);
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
      ? (tasteProfiles.reduce((sum, tp) => sum + tp.rating, 0) / tasteProfiles.length).toFixed(1)
      : "0";

  const favoriteCategories = tasteProfiles.reduce((acc: Record<string, number>, tp) => {
    if (tp.recipeCategory) {
      acc[tp.recipeCategory] = (acc[tp.recipeCategory] || 0) + 1;
    }
    return acc;
  }, {});

  const topCategory = Object.entries(favoriteCategories).sort((a, b) => b[1] - a[1])[0]?.[0];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4">
        <h1 className="text-xl font-bold">Taste Tracker</h1>
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Hero */}
          <div className="text-center space-y-4 py-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-medium text-gray-700">Track your journey</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold">Taste Tracker</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Record your drink experiences and discover how your taste evolves over time
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="border-emerald-200 bg-linear-to-br from-emerald-50 to-teal-50">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-emerald-600 mb-2">
                  {tasteProfiles.length}
                </div>
                <p className="text-gray-600">Drinks Tried</p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-linear-to-br from-amber-50 to-orange-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-8 h-8 text-amber-500 fill-current" />
                  <div className="text-4xl font-bold text-amber-600">{averageRating}</div>
                </div>
                <p className="text-gray-600">Avg Rating</p>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-linear-to-br from-purple-50 to-pink-50">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-purple-600 mb-2">{topCategory || "—"}</div>
                <p className="text-gray-600">Favorite Category</p>
              </CardContent>
            </Card>

            <Card className="border-blue-200 bg-linear-to-br from-blue-50 to-cyan-50">
              <CardContent className="pt-6">
                <Button
                  onClick={getRecommendationsHandler}
                  disabled={gettingRecommendations || tasteProfiles.length === 0}
                  className="w-full"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {gettingRecommendations ? "Analyzing..." : "Get Recommendations"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          {recommendations && (
            <Card className="border-blue-200 bg-linear-to-br from-blue-50 via-cyan-50 to-teal-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                  Your Personalized Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl bg-white border border-blue-200">
                  <h3 className="font-bold text-gray-800 mb-2">Taste Analysis</h3>
                  <p className="text-gray-700">{recommendations.taste_analysis}</p>
                </div>

                <div className="space-y-4">
                  {recommendations.recommendations?.map((rec, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-400 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-gray-800 text-2xl">{rec.name}</h4>
                        <Badge variant="secondary" className="text-sm">
                          {rec.category}
                        </Badge>
                      </div>

                      <p className="text-gray-600 mb-4">{rec.description}</p>

                      <div className="p-3 rounded-lg bg-blue-50 border border-blue-100 mb-4">
                        <p className="text-sm text-blue-800">
                          <span className="font-semibold">Why recommended:</span>{" "}
                          {rec.why_recommended}
                        </p>
                      </div>

                      {/* Ingredients */}
                      {rec.ingredients && rec.ingredients.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <span className="text-emerald-600">🥃</span> Ingredients
                          </h5>
                          <ul className="space-y-1">
                            {rec.ingredients.map((ingredient, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-emerald-500 mt-1">•</span>
                                <span>
                                  {ingredient.amount} {ingredient.unit} {ingredient.name}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Instructions */}
                      {rec.instructions && rec.instructions.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <span className="text-blue-600">📝</span> Instructions
                          </h5>
                          <ol className="space-y-2">
                            {rec.instructions.map((instruction, i) => (
                              <li key={i} className="text-sm text-gray-700 flex gap-2">
                                <span className="font-semibold text-blue-600 min-w-[20px]">
                                  {i + 1}.
                                </span>
                                <span>{instruction}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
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
                    {/* Toggle between selection and manual entry */}
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={!useManualEntry ? "default" : "outline"}
                        onClick={() => setUseManualEntry(false)}
                        className="flex-1"
                      >
                        Select from My Drinks
                      </Button>
                      <Button
                        type="button"
                        variant={useManualEntry ? "default" : "outline"}
                        onClick={() => setUseManualEntry(true)}
                        className="flex-1"
                      >
                        Enter Manually
                      </Button>
                    </div>

                    {!useManualEntry ? (
                      <div>
                        <Label>Select Drink from Your Posts & Bookmarks</Label>
                        {loadingPosts ? (
                          <div className="text-center py-8 text-gray-500">
                            Loading your drinks...
                          </div>
                        ) : userPosts.length > 0 || bookmarkedPosts.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2 mt-2 max-h-64 overflow-y-auto p-2 border rounded-lg">
                            {/* User Posts Section */}
                            {userPosts.length > 0 && (
                              <>
                                <div className="col-span-2 text-xs font-semibold text-emerald-600 uppercase pt-1">
                                  Your Posts
                                </div>
                                {userPosts.map((recipe) => (
                                  <button
                                    key={recipe.id}
                                    type="button"
                                    onClick={() => setSelectedRecipe(recipe)}
                                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                                      selectedRecipe?.id === recipe.id
                                        ? "border-emerald-500 bg-emerald-50"
                                        : "border-gray-200 hover:border-emerald-300"
                                    }`}
                                  >
                                    <p className="font-semibold text-sm">{recipe.name}</p>
                                    <Badge variant="secondary" className="mt-1 text-xs">
                                      {recipe.category}
                                    </Badge>
                                  </button>
                                ))}
                              </>
                            )}

                            {/* Bookmarked Posts Section */}
                            {bookmarkedPosts.length > 0 && (
                              <>
                                <div className="col-span-2 text-xs font-semibold text-blue-600 uppercase pt-2">
                                  Bookmarked Recipes
                                </div>
                                {bookmarkedPosts.map((recipe) => (
                                  <button
                                    key={recipe.id}
                                    type="button"
                                    onClick={() => setSelectedRecipe(recipe)}
                                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                                      selectedRecipe?.id === recipe.id
                                        ? "border-emerald-500 bg-emerald-50"
                                        : "border-gray-200 hover:border-emerald-300"
                                    }`}
                                  >
                                    <p className="font-semibold text-sm">{recipe.name}</p>
                                    <Badge variant="secondary" className="mt-1 text-xs">
                                      {recipe.category}
                                    </Badge>
                                  </button>
                                ))}
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 border rounded-lg mt-2">
                            <p className="mb-2">
                              You haven&apos;t posted or bookmarked any drinks yet.
                            </p>
                            <p className="text-sm">
                              Try manual entry or create a drink post first!
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="manualDrinkName">Drink Name</Label>
                          <Input
                            id="manualDrinkName"
                            value={manualDrinkName}
                            onChange={(e) => setManualDrinkName(e.target.value)}
                            placeholder="e.g., Mojito, Old Fashioned..."
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="manualDrinkCategory">Category (Optional)</Label>
                          <Input
                            id="manualDrinkCategory"
                            value={manualDrinkCategory}
                            onChange={(e) => setManualDrinkCategory(e.target.value)}
                            placeholder="e.g., Cocktail, Whiskey, Rum..."
                            className="mt-2"
                          />
                        </div>
                      </div>
                    )}

                    {(selectedRecipe || (useManualEntry && manualDrinkName.trim())) && (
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
                                    star <= rating ? "text-amber-500 fill-current" : "text-gray-300"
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

                        <Button onClick={handleSaveTaste} disabled={isSaving} className="w-full">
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
                          <h4 className="font-bold text-gray-800 text-lg">{profile.recipeName}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary">{profile.recipeCategory}</Badge>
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

                      {profile.flavorTags && profile.flavorTags.length > 0 && (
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
                          &quot;{profile.notes}&quot;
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
    </>
  );
}
