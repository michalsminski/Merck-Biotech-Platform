import { renderHook, act } from '@testing-library/react';
import { useRecipeStore } from '../zustand/recipeStore';
import { Recipe, RecipeCategory, RecipeStatus, SafetyLevel } from '@/types';

// Mock recipe data
const mockRecipe: Recipe = {
  id: '1',
  name: 'Test Recipe',
  description: 'A test recipe',
  category: RecipeCategory.SYNTHESIS,
  ingredients: [],
  steps: [],
  metadata: {
    version: '1.0',
    author: 'Test Author',
    department: 'Test Department',
    protocol: 'Standard',
    safetyLevel: SafetyLevel.LOW,
    tags: ['test'],
    estimatedDuration: 60,
  },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  status: RecipeStatus.ACTIVE,
};

describe('Recipe Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useRecipeStore.setState({
      recipes: [],
      selectedRecipe: null,
      filter: {
        status: 'all',
        category: 'all',
        search: '',
      },
      loading: false,
      error: null,
    });
  });

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    expect(result.current.recipes).toEqual([]);
    expect(result.current.selectedRecipe).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should add a recipe', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.addRecipe(mockRecipe);
    });
    
    expect(result.current.recipes).toHaveLength(1);
    expect(result.current.recipes[0]).toEqual(mockRecipe);
  });

  it('should update a recipe', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.addRecipe(mockRecipe);
    });
    
    act(() => {
      result.current.updateRecipe('1', { name: 'Updated Recipe' });
    });
    
    expect(result.current.recipes[0].name).toBe('Updated Recipe');
    expect(result.current.recipes[0].updatedAt).not.toEqual(mockRecipe.updatedAt);
  });

  it('should delete a recipe', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.addRecipe(mockRecipe);
    });
    
    act(() => {
      result.current.deleteRecipe('1');
    });
    
    expect(result.current.recipes).toHaveLength(0);
  });

  it('should select a recipe', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.selectRecipe(mockRecipe);
    });
    
    expect(result.current.selectedRecipe).toEqual(mockRecipe);
  });

  it('should filter recipes by status', () => {
    const { result } = renderHook(() => useRecipeStore());
    const draftRecipe = { ...mockRecipe, id: '2', status: RecipeStatus.DRAFT };
    
    act(() => {
      result.current.setRecipes([mockRecipe, draftRecipe]);
    });
    
    act(() => {
      result.current.setFilter({ status: RecipeStatus.ACTIVE });
    });
    
    const filteredRecipes = result.current.getFilteredRecipes();
    expect(filteredRecipes).toHaveLength(1);
    expect(filteredRecipes[0].status).toBe(RecipeStatus.ACTIVE);
  });

  it('should filter recipes by category', () => {
    const { result } = renderHook(() => useRecipeStore());
    const purificationRecipe = { ...mockRecipe, id: '2', category: RecipeCategory.PURIFICATION };
    
    act(() => {
      result.current.setRecipes([mockRecipe, purificationRecipe]);
    });
    
    act(() => {
      result.current.setFilter({ category: RecipeCategory.SYNTHESIS });
    });
    
    const filteredRecipes = result.current.getFilteredRecipes();
    expect(filteredRecipes).toHaveLength(1);
    expect(filteredRecipes[0].category).toBe(RecipeCategory.SYNTHESIS);
  });

  it('should filter recipes by search term', () => {
    const { result } = renderHook(() => useRecipeStore());
    const otherRecipe = { ...mockRecipe, id: '2', name: 'Other Recipe' };
    
    act(() => {
      result.current.setRecipes([mockRecipe, otherRecipe]);
    });
    
    act(() => {
      result.current.setFilter({ search: 'Test' });
    });
    
    const filteredRecipes = result.current.getFilteredRecipes();
    expect(filteredRecipes).toHaveLength(1);
    expect(filteredRecipes[0].name).toBe('Test Recipe');
  });

  it('should set loading state', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.setLoading(true);
    });
    
    expect(result.current.loading).toBe(true);
  });

  it('should set error state', () => {
    const { result } = renderHook(() => useRecipeStore());
    
    act(() => {
      result.current.setError('Test error');
    });
    
    expect(result.current.error).toBe('Test error');
  });
});
