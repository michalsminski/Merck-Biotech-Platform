import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RecipeList } from '../RecipeList';
import { useRecipeStore } from '@/store/zustand/recipeStore';
import { useUIStore } from '@/store/zustand/uiStore';

// Mock the stores
jest.mock('@/store/zustand/recipeStore');
jest.mock('@/store/zustand/uiStore');

const mockUseRecipeStore = useRecipeStore as jest.MockedFunction<typeof useRecipeStore>;
const mockUseUIStore = useUIStore as jest.MockedFunction<typeof useUIStore>;

describe('RecipeList', () => {
  const mockRecipes = [
    {
      id: '1',
      name: 'Test Recipe 1',
      description: 'Test Description 1',
      category: 'synthesis' as any,
      status: 'active' as any,
      ingredients: [],
      steps: [],
      metadata: {
        version: '1.0',
        author: 'Test Author',
        department: 'Test Department',
        protocol: 'Standard',
        safetyLevel: 'low' as any,
        tags: ['test'],
        estimatedDuration: 60,
      },
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      name: 'Test Recipe 2',
      description: 'Test Description 2',
      category: 'purification' as any,
      status: 'draft' as any,
      ingredients: [],
      steps: [],
      metadata: {
        version: '1.0',
        author: 'Test Author 2',
        department: 'Test Department 2',
        protocol: 'Standard',
        safetyLevel: 'medium' as any,
        tags: ['test2'],
        estimatedDuration: 120,
      },
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
  ];

  const mockStoreState = {
    recipes: mockRecipes,
    selectedRecipe: null,
    filter: {
      status: 'all',
      category: 'all',
      search: '',
    },
    loading: false,
    error: null,
    setRecipes: jest.fn(),
    selectRecipe: jest.fn(),
    setFilter: jest.fn(),
    setLoading: jest.fn(),
    setError: jest.fn(),
    getFilteredRecipes: jest.fn(() => mockRecipes),
  };

  const mockUIStoreState = {
    addNotification: jest.fn(),
  };

  beforeEach(() => {
    mockUseRecipeStore.mockReturnValue(mockStoreState);
    mockUseUIStore.mockReturnValue(mockUIStoreState);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders recipe list with correct title', () => {
    render(<RecipeList />);
    expect(screen.getByText('Recipe Management')).toBeInTheDocument();
  });

  it('renders create recipe button', () => {
    render(<RecipeList />);
    expect(screen.getByText('Create Recipe')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<RecipeList />);
    expect(screen.getByPlaceholderText('Search recipes...')).toBeInTheDocument();
  });

  it('renders filter dropdowns', () => {
    render(<RecipeList />);
    expect(screen.getByDisplayValue('All Statuses')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Categories')).toBeInTheDocument();
  });

  it('renders recipe table with data', () => {
    render(<RecipeList />);
    expect(screen.getByText('Test Recipe 1')).toBeInTheDocument();
    expect(screen.getByText('Test Recipe 2')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    mockUseRecipeStore.mockReturnValue({
      ...mockStoreState,
      loading: true,
    });

    render(<RecipeList />);
    // Check for loading skeleton
    expect(screen.getAllByText('')).toHaveLength(5); // Loading rows
  });

  it('opens create recipe modal when create button is clicked', async () => {
    render(<RecipeList />);
    
    fireEvent.click(screen.getByText('Create Recipe'));
    
    await waitFor(() => {
      expect(screen.getByText('Create New Recipe')).toBeInTheDocument();
    });
  });

  it('filters recipes by search term', () => {
    render(<RecipeList />);
    
    const searchInput = screen.getByPlaceholderText('Search recipes...');
    fireEvent.change(searchInput, { target: { value: 'Test Recipe 1' } });
    
    expect(mockStoreState.setFilter).toHaveBeenCalledWith({ search: 'Test Recipe 1' });
  });

  it('filters recipes by status', () => {
    render(<RecipeList />);
    
    const statusSelect = screen.getByDisplayValue('All Statuses');
    fireEvent.change(statusSelect, { target: { value: 'active' } });
    
    expect(mockStoreState.setFilter).toHaveBeenCalledWith({ status: 'active' });
  });

  it('filters recipes by category', () => {
    render(<RecipeList />);
    
    const categorySelect = screen.getByDisplayValue('All Categories');
    fireEvent.change(categorySelect, { target: { value: 'synthesis' } });
    
    expect(mockStoreState.setFilter).toHaveBeenCalledWith({ category: 'synthesis' });
  });

  it('shows recipe count in header', () => {
    render(<RecipeList />);
    expect(screen.getByText('Recipes (2)')).toBeInTheDocument();
  });

  it('handles empty recipe list', () => {
    mockUseRecipeStore.mockReturnValue({
      ...mockStoreState,
      recipes: [],
      getFilteredRecipes: jest.fn(() => []),
    });

    render(<RecipeList />);
    expect(screen.getByText('Recipes (0)')).toBeInTheDocument();
  });
});
