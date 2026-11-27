import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, AlertCircle, Loader } from 'lucide-react';

function TripTemplates({ onSelectTemplate }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/services/templates');
        if (response.data.success) {
          setTemplates(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching templates:', err);
        setError('Failed to load trip templates');
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="h-6 w-6 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-900">Choose a Trip Type</h2>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center space-x-2 text-yellow-700">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <button
            key={template._id}
            onClick={() => onSelectTemplate(template)}
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left hover:shadow-lg"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-3xl">{template.icon}</span>
              {template.color && (
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: template.color }}
                />
              )}
            </div>
            
            <h3 className="font-bold text-gray-900 mb-1">{template.displayName}</h3>
            <p className="text-sm text-gray-600 mb-3">{template.description}</p>
            
            <div className="space-y-2 text-xs text-gray-600">
              <div>
                <span className="font-semibold">Duration:</span> {template.idealDuration.min}-{template.idealDuration.max} days
              </div>
              <div>
                <span className="font-semibold">Budget:</span> ₹{template.averageBudget.min.toLocaleString()}-₹{template.averageBudget.max.toLocaleString()}
              </div>
              <div className="pt-2 flex flex-wrap gap-1">
                {template.specialServices && Object.entries(template.specialServices)
                  .filter(([, value]) => value)
                  .map(([service]) => (
                    <span key={service} className="inline-block px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs">
                      {service}
                    </span>
                  ))
                }
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Tip:</strong> Each template includes recommended activities, accommodations, and can include a professional tour guide for a better experience.
        </p>
      </div>
    </div>
  );
}

export default TripTemplates;
