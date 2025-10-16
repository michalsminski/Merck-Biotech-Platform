import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Recipe, RecipeStatus, RecipeCategory } from '@/types';

interface RecipeState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  filter: {
    status: RecipeStatus | 'all';
    category: RecipeCategory | 'all';
    search: string;
  };
  loading: boolean;
  error: string | null;
}

interface RecipeActions {
  setRecipes: (recipes: Recipe[]) => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, updates: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  selectRecipe: (recipe: Recipe | null) => void;
  setFilter: (filter: Partial<RecipeState['filter']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getFilteredRecipes: () => Recipe[];
}

export const useRecipeStore = create<RecipeState & RecipeActions>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        recipes: [],
        selectedRecipe: null,
        filter: {
          status: 'all',
          category: 'all',
          search: '',
        },
        loading: false,
        error: null,

        // Actions
        setRecipes: (recipes) => set({ recipes }, false, 'setRecipes'),

        addRecipe: (recipe) =>
          set(
            (state) => ({
              recipes: [...state.recipes, recipe],
            }),
            false,
            'addRecipe'
          ),

        updateRecipe: (id, updates) =>
          set(
            (state) => ({
              recipes: state.recipes.map((recipe) =>
                recipe.id === id ? { ...recipe, ...updates, updatedAt: new Date() } : recipe
              ),
              selectedRecipe:
                state.selectedRecipe?.id === id
                  ? { ...state.selectedRecipe, ...updates, updatedAt: new Date() }
                  : state.selectedRecipe,
            }),
            false,
            'updateRecipe'
          ),

        deleteRecipe: (id) =>
          set(
            (state) => ({
              recipes: state.recipes.filter((recipe) => recipe.id !== id),
              selectedRecipe: state.selectedRecipe?.id === id ? null : state.selectedRecipe,
            }),
            false,
            'deleteRecipe'
          ),

        selectRecipe: (recipe) => set({ selectedRecipe: recipe }, false, 'selectRecipe'),

        setFilter: (filter) =>
          set(
            (state) => ({
              filter: { ...state.filter, ...filter },
            }),
            false,
            'setFilter'
          ),

        setLoading: (loading) => set({ loading }, false, 'setLoading'),

        setError: (error) => set({ error }, false, 'setError'),

        getFilteredRecipes: () => {
          const { recipes, filter } = get();
          return recipes.filter((recipe) => {
            const matchesStatus = filter.status === 'all' || recipe.status === filter.status;
            const matchesCategory = filter.category === 'all' || recipe.category === filter.category;
            const matchesSearch =
              filter.search === '' ||
              recipe.name.toLowerCase().includes(filter.search.toLowerCase()) ||
              recipe.description.toLowerCase().includes(filter.search.toLowerCase()) ||
              recipe.metadata.tags.some((tag) =>
                tag.toLowerCase().includes(filter.search.toLowerCase())
              );

            return matchesStatus && matchesCategory && matchesSearch;
          });
        },
      }),
      {
        name: 'recipe-store',
        partialize: (state) => ({
          recipes: state.recipes,
          filter: state.filter,
        }),
      }
    ),
    {
      name: 'recipe-store',
    }
  )
);
