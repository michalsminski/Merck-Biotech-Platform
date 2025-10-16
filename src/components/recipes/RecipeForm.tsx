import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardHeader, CardContent, Button, Input, Select } from '@/components/ui';
import { Recipe, RecipeCategory, RecipeStatus, SafetyLevel, Unit, Ingredient, RecipeStep } from '@/types';
import { Plus, Trash2 } from 'lucide-react';

interface RecipeFormProps {
  recipe: Recipe | null;
  onSave: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

interface RecipeFormData {
  name: string;
  description: string;
  category: RecipeCategory;
  status: RecipeStatus;
  ingredients: Omit<Ingredient, 'id'>[];
  steps: Omit<RecipeStep, 'id'>[];
  metadata: {
    version: string;
    author: string;
    department: string;
    protocol: string;
    safetyLevel: SafetyLevel;
    tags: string[];
    estimatedDuration: number;
  };
}

const RecipeForm: React.FC<RecipeFormProps> = ({ recipe, onSave, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RecipeFormData>({
    defaultValues: {
      name: '',
      description: '',
      category: RecipeCategory.SYNTHESIS,
      status: RecipeStatus.DRAFT,
      ingredients: [],
      steps: [],
      metadata: {
        version: '1.0',
        author: '',
        department: '',
        protocol: 'Standard',
        safetyLevel: SafetyLevel.LOW,
        tags: [],
        estimatedDuration: 0,
      },
    },
  });

  const {
    fields: ingredientFields,
    append: appendIngredient,
    remove: removeIngredient,
  } = useFieldArray({
    control,
    name: 'ingredients',
  });

  const {
    fields: stepFields,
    append: appendStep,
    remove: removeStep,
  } = useFieldArray({
    control,
    name: 'steps',
  });

  useEffect(() => {
    if (recipe) {
      reset({
        name: recipe.name,
        description: recipe.description,
        category: recipe.category,
        status: recipe.status,
        ingredients: recipe.ingredients.map(({ id, ...ingredient }) => ingredient),
        steps: recipe.steps.map(({ id, ...step }) => step),
        metadata: recipe.metadata,
      });
    }
  }, [recipe, reset]);

  const onSubmit = async (data: RecipeFormData) => {
    setLoading(true);
    try {
      await onSave(data);
    } finally {
      setLoading(false);
    }
  };

  const addIngredient = () => {
    appendIngredient({
      name: '',
      quantity: 0,
      unit: Unit.GRAM,
      concentration: 0,
      purity: 100,
    });
  };

  const addStep = () => {
    appendStep({
      order: stepFields.length + 1,
      description: '',
      duration: 0,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader title="Basic Information" />
        <CardContent className="space-y-4">
          <Input
            label="Recipe Name"
            {...register('name', { required: 'Recipe name is required' })}
            error={errors.name?.message}
            fullWidth
          />
          <Input
            label="Description"
            {...register('description', { required: 'Description is required' })}
            error={errors.description?.message}
            fullWidth
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              {...register('category')}
              options={[
                { value: RecipeCategory.SYNTHESIS, label: 'Synthesis' },
                { value: RecipeCategory.PURIFICATION, label: 'Purification' },
                { value: RecipeCategory.ANALYSIS, label: 'Analysis' },
                { value: RecipeCategory.FORMULATION, label: 'Formulation' },
                { value: RecipeCategory.TESTING, label: 'Testing' },
              ]}
            />
            <Select
              label="Status"
              {...register('status')}
              options={[
                { value: RecipeStatus.DRAFT, label: 'Draft' },
                { value: RecipeStatus.ACTIVE, label: 'Active' },
                { value: RecipeStatus.ARCHIVED, label: 'Archived' },
                { value: RecipeStatus.DEPRECATED, label: 'Deprecated' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Ingredients */}
      <Card>
        <CardHeader
          title="Ingredients"
          action={
            <Button type="button" onClick={addIngredient} leftIcon={<Plus className="h-4 w-4" />}>
              Add Ingredient
            </Button>
          }
        />
        <CardContent>
          <div className="space-y-4">
            {ingredientFields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-6 gap-4 items-end">
                <Input
                  label="Name"
                  {...register(`ingredients.${index}.name` as const, {
                    required: 'Ingredient name is required',
                  })}
                  error={errors.ingredients?.[index]?.name?.message}
                />
                <Input
                  label="Quantity"
                  type="number"
                  {...register(`ingredients.${index}.quantity` as const, {
                    required: 'Quantity is required',
                    min: { value: 0, message: 'Quantity must be positive' },
                  })}
                  error={errors.ingredients?.[index]?.quantity?.message}
                />
                <Select
                  label="Unit"
                  {...register(`ingredients.${index}.unit` as const)}
                  options={[
                    { value: Unit.GRAM, label: 'g' },
                    { value: Unit.MILLIGRAM, label: 'mg' },
                    { value: Unit.MICROGRAM, label: 'μg' },
                    { value: Unit.LITER, label: 'L' },
                    { value: Unit.MILLILITER, label: 'mL' },
                    { value: Unit.MICROLITER, label: 'μL' },
                    { value: Unit.MOLAR, label: 'M' },
                    { value: Unit.MILLIMOLAR, label: 'mM' },
                    { value: Unit.MICROMOLAR, label: 'μM' },
                    { value: Unit.PERCENT, label: '%' },
                    { value: Unit.PPM, label: 'ppm' },
                    { value: Unit.UNIT, label: 'unit' },
                  ]}
                />
                <Input
                  label="Concentration"
                  type="number"
                  {...register(`ingredients.${index}.concentration` as const)}
                />
                <Input
                  label="Purity (%)"
                  type="number"
                  {...register(`ingredients.${index}.purity` as const)}
                />
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeIngredient(index)}
                  aria-label={`Remove ingredient ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {ingredientFields.length === 0 && (
              <p className="text-gray-500 text-center py-4">No ingredients added yet.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Steps */}
      <Card>
        <CardHeader
          title="Procedure Steps"
          action={
            <Button type="button" onClick={addStep} leftIcon={<Plus className="h-4 w-4" />}>
              Add Step
            </Button>
          }
        />
        <CardContent>
          <div className="space-y-4">
            {stepFields.map((field, index) => (
              <div key={field.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">Step {index + 1}</h4>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeStep(index)}
                    aria-label={`Remove step ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Input
                  label="Description"
                  {...register(`steps.${index}.description` as const, {
                    required: 'Step description is required',
                  })}
                  error={errors.steps?.[index]?.description?.message}
                  fullWidth
                />
                <div className="grid grid-cols-3 gap-4">
                  <Input
                    label="Duration (min)"
                    type="number"
                    {...register(`steps.${index}.duration` as const)}
                  />
                  <Input
                    label="Temperature (°C)"
                    type="number"
                    {...register(`steps.${index}.temperature` as const)}
                  />
                  <Input
                    label="pH"
                    type="number"
                    step="0.1"
                    {...register(`steps.${index}.pH` as const)}
                  />
                </div>
              </div>
            ))}
            {stepFields.length === 0 && (
              <p className="text-gray-500 text-center py-4">No steps added yet.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader title="Metadata" />
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Version"
              {...register('metadata.version', { required: 'Version is required' })}
              error={errors.metadata?.version?.message}
            />
            <Input
              label="Author"
              {...register('metadata.author', { required: 'Author is required' })}
              error={errors.metadata?.author?.message}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              {...register('metadata.department', { required: 'Department is required' })}
              error={errors.metadata?.department?.message}
            />
            <Select
              label="Safety Level"
              {...register('metadata.safetyLevel')}
              options={[
                { value: SafetyLevel.LOW, label: 'Low' },
                { value: SafetyLevel.MEDIUM, label: 'Medium' },
                { value: SafetyLevel.HIGH, label: 'High' },
                { value: SafetyLevel.CRITICAL, label: 'Critical' },
              ]}
            />
          </div>
          <Input
            label="Estimated Duration (minutes)"
            type="number"
            {...register('metadata.estimatedDuration', {
              required: 'Estimated duration is required',
              min: { value: 0, message: 'Duration must be positive' },
            })}
            error={errors.metadata?.estimatedDuration?.message}
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {recipe ? 'Update Recipe' : 'Create Recipe'}
        </Button>
      </div>
    </form>
  );
};

export default RecipeForm;
