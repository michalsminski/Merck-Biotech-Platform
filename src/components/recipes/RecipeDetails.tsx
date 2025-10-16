import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui';
import { Recipe, RecipeCategory, RecipeStatus, SafetyLevel } from '@/types';
import { Clock, User, Building, Shield, Tag } from 'lucide-react';

interface RecipeDetailsProps {
  recipe: Recipe | null;
}

const RecipeDetails: React.FC<RecipeDetailsProps> = ({ recipe }) => {
  if (!recipe) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No recipe selected</p>
      </div>
    );
  }

  const getStatusColor = (status: RecipeStatus) => {
    switch (status) {
      case RecipeStatus.ACTIVE:
        return 'bg-green-100 text-green-800';
      case RecipeStatus.DRAFT:
        return 'bg-yellow-100 text-yellow-800';
      case RecipeStatus.ARCHIVED:
        return 'bg-gray-100 text-gray-800';
      case RecipeStatus.DEPRECATED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSafetyLevelColor = (level: SafetyLevel) => {
    switch (level) {
      case SafetyLevel.LOW:
        return 'bg-green-100 text-green-800';
      case SafetyLevel.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case SafetyLevel.HIGH:
        return 'bg-orange-100 text-orange-800';
      case SafetyLevel.CRITICAL:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{recipe.name}</h2>
          <p className="text-gray-600 mt-1">{recipe.description}</p>
        </div>
        <div className="flex space-x-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(recipe.status)}`}>
            {recipe.status}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {recipe.category}
          </span>
        </div>
      </div>

      {/* Metadata */}
      <Card>
        <CardHeader title="Recipe Information" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Author</p>
                  <p className="text-sm text-gray-900">{recipe.metadata.author}</p>
                </div>
              </div>
              <div className="flex items-center">
                <Building className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Department</p>
                  <p className="text-sm text-gray-900">{recipe.metadata.department}</p>
                </div>
              </div>
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Estimated Duration</p>
                  <p className="text-sm text-gray-900">{recipe.metadata.estimatedDuration} minutes</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center">
                <Shield className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Safety Level</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSafetyLevelColor(recipe.metadata.safetyLevel)}`}>
                    {recipe.metadata.safetyLevel}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Version</p>
                <p className="text-sm text-gray-900">{recipe.metadata.version}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Protocol</p>
                <p className="text-sm text-gray-900">{recipe.metadata.protocol}</p>
              </div>
            </div>
          </div>
          {recipe.metadata.tags.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center mb-2">
                <Tag className="h-4 w-4 text-gray-400 mr-2" />
                <p className="text-sm font-medium text-gray-500">Tags</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {recipe.metadata.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ingredients */}
      <Card>
        <CardHeader title="Ingredients" />
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Concentration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purity
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recipe.ingredients.map((ingredient, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {ingredient.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ingredient.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ingredient.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ingredient.concentration || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ingredient.purity ? `${ingredient.purity}%` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Steps */}
      <Card>
        <CardHeader title="Procedure Steps" />
        <CardContent>
          <div className="space-y-6">
            {recipe.steps.map((step, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-semibold text-gray-900">
                    Step {step.order}
                  </h4>
                  {step.duration && (
                    <span className="text-sm text-gray-500">
                      <Clock className="h-4 w-4 inline mr-1" />
                      {step.duration} min
                    </span>
                  )}
                </div>
                <p className="text-gray-700 mb-3">{step.description}</p>
                {(step.temperature || step.pressure || step.pH) && (
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {step.temperature && (
                      <div>
                        <span className="font-medium text-gray-500">Temperature:</span>
                        <span className="ml-1 text-gray-900">{step.temperature}°C</span>
                      </div>
                    )}
                    {step.pressure && (
                      <div>
                        <span className="font-medium text-gray-500">Pressure:</span>
                        <span className="ml-1 text-gray-900">{step.pressure} bar</span>
                      </div>
                    )}
                    {step.pH && (
                      <div>
                        <span className="font-medium text-gray-500">pH:</span>
                        <span className="ml-1 text-gray-900">{step.pH}</span>
                      </div>
                    )}
                  </div>
                )}
                {step.notes && (
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> {step.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timestamps */}
      <Card>
        <CardHeader title="Timestamps" />
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-gray-500">Created</p>
              <p className="text-gray-900">{new Date(recipe.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="font-medium text-gray-500">Last Updated</p>
              <p className="text-gray-900">{new Date(recipe.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RecipeDetails;
