import React, { useEffect, useState } from 'react';
import { useRecipeStore } from '@/store/zustand/recipeStore';
import { useUIStore } from '@/store/zustand/uiStore';
import { Card, CardHeader, CardContent, Button, Input, Select, Table, Modal } from '@/components/ui';
import { Recipe, RecipeStatus, RecipeCategory } from '@/types';
import { Plus, Search, Filter, Edit, Trash2, Eye } from 'lucide-react';
import RecipeForm from './RecipeForm';
import RecipeDetails from './RecipeDetails';

const RecipeList: React.FC = () => {
  const {
    recipes,
    selectedRecipe,
    filter,
    loading,
    error,
    setRecipes,
    selectRecipe,
    setFilter,
    setLoading,
    setError,
    getFilteredRecipes,
  } = useRecipeStore();

  const { addNotification } = useUIStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    setLoading(true);
    try {
      // Mock data - in real app, this would be an API call
      const mockRecipes: Recipe[] = [
        {
          id: '1',
          name: 'Protein Purification Protocol',
          description: 'Standard protocol for purifying recombinant proteins',
          category: RecipeCategory.PURIFICATION,
          ingredients: [
            {
              id: '1',
              name: 'Ni-NTA Resin',
              quantity: 5,
              unit: 'mL' as any,
              concentration: 50,
            },
          ],
          steps: [
            {
              id: '1',
              order: 1,
              description: 'Equilibrate Ni-NTA column with binding buffer',
              duration: 30,
            },
          ],
          metadata: {
            version: '1.0',
            author: 'Dr. Smith',
            department: 'Biochemistry',
            protocol: 'Standard',
            safetyLevel: 'medium' as any,
            tags: ['protein', 'purification'],
            estimatedDuration: 240,
          },
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15'),
          status: RecipeStatus.ACTIVE,
        },
        {
          id: '2',
          name: 'DNA Extraction Kit',
          description: 'High-yield DNA extraction from tissue samples',
          category: RecipeCategory.SYNTHESIS,
          ingredients: [
            {
              id: '2',
              name: 'Proteinase K',
              quantity: 20,
              unit: 'mg' as any,
              concentration: 20,
            },
          ],
          steps: [
            {
              id: '2',
              order: 1,
              description: 'Add proteinase K to sample',
              duration: 60,
            },
          ],
          metadata: {
            version: '2.1',
            author: 'Dr. Johnson',
            department: 'Molecular Biology',
            protocol: 'Standard',
            safetyLevel: 'low' as any,
            tags: ['DNA', 'extraction'],
            estimatedDuration: 180,
          },
          createdAt: new Date('2024-01-10'),
          updatedAt: new Date('2024-01-12'),
          status: RecipeStatus.ACTIVE,
        },
      ];
      setRecipes(mockRecipes);
    } catch (err) {
      setError('Failed to load recipes');
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load recipes',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRecipe = () => {
    setEditingRecipe(null);
    setShowCreateModal(true);
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setShowEditModal(true);
  };

  const handleViewRecipe = (recipe: Recipe) => {
    selectRecipe(recipe);
    setShowDetailsModal(true);
  };

  const handleDeleteRecipe = async (recipeId: string) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      try {
        // In real app, this would be an API call
        addNotification({
          type: 'success',
          title: 'Success',
          message: 'Recipe deleted successfully',
        });
      } catch (err) {
        addNotification({
          type: 'error',
          title: 'Error',
          message: 'Failed to delete recipe',
        });
      }
    }
  };

  const filteredRecipes = getFilteredRecipes();

  const columns = [
    {
      key: 'name',
      title: 'Name',
      render: (value: string, record: Recipe) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{record.description}</div>
        </div>
      ),
    },
    {
      key: 'category',
      title: 'Category',
      render: (value: RecipeCategory) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: RecipeStatus) => {
        const statusColors = {
          [RecipeStatus.ACTIVE]: 'bg-green-100 text-green-800',
          [RecipeStatus.DRAFT]: 'bg-yellow-100 text-yellow-800',
          [RecipeStatus.ARCHIVED]: 'bg-gray-100 text-gray-800',
          [RecipeStatus.DEPRECATED]: 'bg-red-100 text-red-800',
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[value]}`}>
            {value}
          </span>
        );
      },
    },
    {
      key: 'metadata.author',
      title: 'Author',
    },
    {
      key: 'updatedAt',
      title: 'Last Updated',
      render: (value: Date) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Recipe) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleViewRecipe(record)}
            aria-label={`View ${record.name}`}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleEditRecipe(record)}
            aria-label={`Edit ${record.name}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleDeleteRecipe(record.id)}
            aria-label={`Delete ${record.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Recipe Management</h1>
        <Button onClick={handleCreateRecipe} leftIcon={<Plus className="h-4 w-4" />}>
          Create Recipe
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Search recipes..."
              value={filter.search}
              onChange={(e) => setFilter({ search: e.target.value })}
              leftIcon={<Search className="h-4 w-4" />}
            />
            <Select
              placeholder="Filter by status"
              value={filter.status}
              onChange={(e) => setFilter({ status: e.target.value as any })}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: RecipeStatus.ACTIVE, label: 'Active' },
                { value: RecipeStatus.DRAFT, label: 'Draft' },
                { value: RecipeStatus.ARCHIVED, label: 'Archived' },
                { value: RecipeStatus.DEPRECATED, label: 'Deprecated' },
              ]}
            />
            <Select
              placeholder="Filter by category"
              value={filter.category}
              onChange={(e) => setFilter({ category: e.target.value as any })}
              options={[
                { value: 'all', label: 'All Categories' },
                { value: RecipeCategory.SYNTHESIS, label: 'Synthesis' },
                { value: RecipeCategory.PURIFICATION, label: 'Purification' },
                { value: RecipeCategory.ANALYSIS, label: 'Analysis' },
                { value: RecipeCategory.FORMULATION, label: 'Formulation' },
                { value: RecipeCategory.TESTING, label: 'Testing' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Recipe Table */}
      <Card>
        <CardHeader title={`Recipes (${filteredRecipes.length})`} />
        <CardContent>
          <Table
            data={filteredRecipes}
            columns={columns}
            loading={loading}
            emptyText="No recipes found"
            rowKey="id"
            hoverable
            striped
          />
        </CardContent>
      </Card>

      {/* Modals */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Recipe"
        size="lg"
      >
        <RecipeForm
          recipe={null}
          onSave={() => {
            setShowCreateModal(false);
            loadRecipes();
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Recipe"
        size="lg"
      >
        <RecipeForm
          recipe={editingRecipe}
          onSave={() => {
            setShowEditModal(false);
            loadRecipes();
          }}
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Recipe Details"
        size="lg"
      >
        <RecipeDetails recipe={selectedRecipe} />
      </Modal>
    </div>
  );
};

export default RecipeList;
