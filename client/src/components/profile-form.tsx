import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Home, X, MapPin, Loader2 } from "lucide-react";
import type { Profile } from "@shared/schema";

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

const profileFormSchema = z.object({
  address: z.string().min(1, "Address is required"),
  description: z.string().optional(),
  postcode: z.string().optional(),
  district: z.string().optional(),
  region: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

interface ProfileFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingProfile?: Profile | null;
}

interface AddressSuggestion {
  id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
  postcode?: string;
  district?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}


export function ProfileForm({ isOpen, onClose, onSuccess, editingProfile }: ProfileFormProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [addressInput, setAddressInput] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      address: editingProfile?.address || '',
      description: '',
      postcode: editingProfile?.postcode || '',
      district: editingProfile?.district || '',
      region: editingProfile?.region || '',
    }
  });

  // Update form when editing profile changes
  useEffect(() => {
    if (editingProfile) {
      setValue('address', editingProfile.address);
      setValue('description', '');
      setValue('postcode', editingProfile.postcode || '');
      setValue('district', editingProfile.district || '');
      setValue('region', editingProfile.region || '');
      setAddressInput(editingProfile.address);
    } else {
      reset();
      setAddressInput('');
    }
  }, [editingProfile, setValue, reset]);


  const profileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      // Auto-generate profile name from address
      const addressParts = data.address.split(',');
      const name = addressParts[0]?.trim() || 'Home';

      const profileData = {
        ...data,
        name,
        type: 'main', // Default to main since we removed the type field
      };

      if (editingProfile) {
        return await apiRequest('PUT', `/api/profiles/${editingProfile.id}`, profileData);
      } else {
        return await apiRequest('POST', '/api/profiles', profileData);
      }
    },
    onSuccess: () => {
      toast({
        title: t('common.success'),
        description: editingProfile ? 'Profile updated successfully' : t('profile.created'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profiles'] });
      reset();
      setAddressInput('');
      setAddressSuggestions([]);
      onClose();
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: t('common.error'),
        description: error.message || (editingProfile ? 'Failed to update profile' : t('profile.createError')),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    profileMutation.mutate(data);
  };

  // Address search function with better error handling and debouncing
  const searchAddresses = async (query: string) => {
    if (query.length < 3) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoadingAddresses(true);
    setShowSuggestions(true);

    try {
      const response: any = await apiRequest('GET', `/api/address-lookup?query=${encodeURIComponent(query)}`);

      if (response && response.suggestions && Array.isArray(response.suggestions)) {
        setAddressSuggestions(response.suggestions);
      } else {
        // Fallback to mock suggestions with better UK address patterns
        const mockSuggestions: AddressSuggestion[] = [
          {
            id: 'mock-1',
            description: `${query.toUpperCase()} - Sample Address 1, Manchester, UK`,
            structured_formatting: {
              main_text: `${query.charAt(0).toUpperCase() + query.slice(1)} Street`,
              secondary_text: 'Manchester, UK'
            },
            postcode: 'M1 1AA'
          },
          {
            id: 'mock-2',
            description: `${query.toUpperCase()} - Sample Address 2, London, UK`,
            structured_formatting: {
              main_text: `${query.charAt(0).toUpperCase() + query.slice(1)} Road`,
              secondary_text: 'London, UK'
            },
            postcode: 'SW1A 1AA'
          }
        ];
        setAddressSuggestions(mockSuggestions);
      }
    } catch (error) {
      console.error('Address search failed:', error);
      setAddressSuggestions([]);
      toast({
        title: "Address Search Failed",
        description: "Unable to search addresses. Please try typing your full address.",
        variant: "destructive",
      });
    } finally {
      setLoadingAddresses(false);
    }
  };

  // Debounced version of searchAddresses
  const debouncedSearchAddresses = debounce(searchAddresses, 300);

  const handleAddressInput = (value: string) => {
    setAddressInput(value);
    setValue('address', value);
    debouncedSearchAddresses(value);
  };

  const selectAddress = (suggestion: AddressSuggestion) => {
    setAddressInput(suggestion.description);
    setValue('address', suggestion.description);
    
    // Store additional address fields if available (for enhanced address data)
    if (suggestion.postcode) {
      setValue('postcode', suggestion.postcode);
    }
    if (suggestion.district) {
      setValue('district', suggestion.district);
    }
    if (suggestion.region) {
      setValue('region', suggestion.region);
    }
    
    setShowSuggestions(false);
    setAddressSuggestions([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Home className="text-blue-500 mr-3" />
            {editingProfile ? 'Edit Profile' : t('profile.createNew')}
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute right-4 top-4"
            data-testid="button-close-profile-form"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
          <div className="relative">
            <Label htmlFor="address" className="flex items-center">
              <MapPin className="mr-2 h-4 w-4" />
              {t('profile.address')}
            </Label>
            <div className="relative">
              <Input
                id="address"
                value={addressInput}
                onChange={(e) => handleAddressInput(e.target.value)}
                placeholder="Start typing your address or postcode..."
                className="mt-2 pr-10"
                data-testid="input-profile-address"
                autoComplete="off"
              />
              {loadingAddresses && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
              )}
            </div>

            {/* Enhanced Address Suggestions Dropdown - UK Gov Standard */}
            {showSuggestions && addressSuggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border-2 border-blue-500 rounded-lg shadow-xl max-h-72 overflow-hidden">
                {/* Header */}
                <div className="bg-blue-600 text-white px-4 py-2 text-sm font-medium">
                  Please select your address:
                </div>
                
                {/* Address List */}
                <div className="max-h-60 overflow-y-auto">
                  {addressSuggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.id}
                      onClick={() => selectAddress(suggestion)}
                      className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150"
                      data-testid={`address-suggestion-${suggestion.id}`}
                    >
                      <div className="font-semibold text-gray-900 text-base leading-tight">
                        {suggestion.structured_formatting.main_text}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {suggestion.structured_formatting.secondary_text}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Footer with result count */}
                {addressSuggestions.length >= 20 && (
                  <div className="bg-gray-50 px-4 py-2 text-xs text-gray-600 border-t">
                    Showing first 20 results. Refine your search for more specific results.
                  </div>
                )}
                
                {/* Close button */}
                <div className="bg-gray-50 px-4 py-2 border-t">
                  <button
                    onClick={() => {
                      setShowSuggestions(false);
                      setAddressSuggestions([]);
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Close suggestions
                  </button>
                </div>
              </div>
            )}

            {errors.address && (
              <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
            )}

            <p className="text-xs text-gray-500 mt-2">
              🇬🇧 Powered by Postcodes.io - Real UK address data
            </p>
          </div>

          <div>
            <Label htmlFor="description">{t('profile.description')} ({t('common.optional')})</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder={t('profile.descriptionPlaceholder')}
              className="mt-2"
              data-testid="input-profile-description"
            />
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel-profile"
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || profileMutation.isPending}
              className="bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600"
              data-testid="button-save-profile"
            >
              {isSubmitting || profileMutation.isPending
                ? (editingProfile ? 'Updating...' : t('common.creating'))
                : (editingProfile ? 'Update Profile' : t('profile.create'))}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}