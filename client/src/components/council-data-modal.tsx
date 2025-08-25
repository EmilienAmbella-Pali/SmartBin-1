
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { MapPin, Search, Loader2, Trash2, Calendar, CheckCircle, Mail, MessageSquare, Phone } from "lucide-react";
import type { Profile } from "@shared/schema";

interface CouncilDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
  onSuccess: () => void;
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
}

interface CouncilBinData {
  council: string;
  postcode: string;
  address: string;
  bins: Array<{
    name: string;
    color: string;
    wasteType: string;
    capacity: string;
    description: string;
  }>;
  schedule: {
    [key: string]: {
      day: number;
      frequency: string;
      time: string;
    };
  };
  nextCollections: {
    [key: string]: string;
  };
}

export function CouncilDataModal({ isOpen, onClose, profile, onSuccess }: CouncilDataModalProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Step states
  const [currentStep, setCurrentStep] = useState<'address' | 'preview' | 'notifications'>('address');
  
  // Address lookup states
  const [postcodeSearch, setPostcodeSearch] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<AddressSuggestion | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [loadingCouncilData, setLoadingCouncilData] = useState(false);
  
  // Council data states
  const [councilData, setCouncilData] = useState<CouncilBinData | null>(null);
  const [selectedBins, setSelectedBins] = useState<string[]>([]);
  
  // Notification preferences
  const [notificationMethod, setNotificationMethod] = useState<'email' | 'sms' | 'both'>('email');
  const [emailAddresses, setEmailAddresses] = useState<string[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([]);
  const [currentEmail, setCurrentEmail] = useState('');
  const [currentPhone, setCurrentPhone] = useState('');

  // Initialize with profile address
  useEffect(() => {
    if (profile?.address && isOpen) {
      // Try to extract postcode from profile address
      const postcodeMatch = profile.address.match(/([A-Z]{1,2}[0-9][A-Z0-9]?\s*[0-9][A-Z]{2})/i);
      if (postcodeMatch) {
        setPostcodeSearch(postcodeMatch[1]);
        handlePostcodeSearch(postcodeMatch[1]);
      }
    }
  }, [profile?.address, isOpen]);

  // Enhanced address search function with improved API connectivity
  const handlePostcodeSearch = async (postcode: string) => {
    if (!postcode || postcode.length < 2) {
      setAddressSuggestions([]);
      return;
    }

    setLoadingAddresses(true);
    try {
      const response = await apiRequest('GET', `/api/address-lookup?query=${encodeURIComponent(postcode)}`);
      
      console.log('Council Modal API Response:', response); // Debug log
      
      if (response && response.suggestions && Array.isArray(response.suggestions) && response.suggestions.length > 0) {
        setAddressSuggestions(response.suggestions);
        
        console.log(`Council modal loaded ${response.suggestions.length} address suggestions`); // Debug log
        
        // Show appropriate success message based on data source
        const fullPostcodeRegex = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s*[0-9][A-Z]{2}$/i;
        if (fullPostcodeRegex.test(postcode.trim()) && response.suggestions.length > 1) {
          const dataSource = response.source === 'api' ? 'live UK address database' : 'cached data';
          toast({
            title: "Addresses Found",
            description: `Found ${response.suggestions.length} addresses for ${postcode.trim().toUpperCase()} from ${dataSource}`,
          });
        }
        
        // Show warning for offline data
        if (response.source === 'fallback') {
          toast({
            title: "Using Cached Data",
            description: "Address suggestions from offline database. Connection may be limited.",
            variant: "default",
          });
        }
      } else {
        console.log('No valid suggestions in council modal response:', response);
        setAddressSuggestions([]);
        if (postcode.length > 2) {
          toast({
            title: "No Results Found",
            description: "No addresses found for this postcode. Please try a different search term.",
            variant: "default",
          });
        }
      }
    } catch (error) {
      console.error('Address search failed:', error);
      setAddressSuggestions([]);
      toast({
        title: "Search Failed",
        description: "Unable to connect to address service. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoadingAddresses(false);
    }
  };

  // Handle address selection from dropdown
  const selectAddress = (suggestion: AddressSuggestion) => {
    setSelectedAddress(suggestion);
    setAddressSuggestions([]);
    setPostcodeSearch(suggestion.description);
    
    // Automatically fetch council data when address is selected
    fetchCouncilData(suggestion.postcode || '', suggestion.description);
  };

  // Fetch council data with proper error handling
  const fetchCouncilData = async (postcode: string, address?: string) => {
    setLoadingCouncilData(true);
    try {
      console.log(`Fetching council data for: ${postcode}, ${address}`);
      
      const response = await apiRequest('GET', `/api/council-bin-data?postcode=${encodeURIComponent(postcode)}&address=${encodeURIComponent(address || '')}`);
      
      console.log('Council data response:', response);
      
      // Validate response structure with more detailed checks
      if (!response) {
        throw new Error('No response received from council data API');
      }
      
      if (typeof response !== 'object') {
        throw new Error('Invalid response format from council data API');
      }
      
      if (!response.council) {
        throw new Error('Council information not found in response');
      }
      
      if (!response.bins) {
        throw new Error('Bin data not found in response');
      }
      
      if (!Array.isArray(response.bins)) {
        throw new Error('Bin data is not in the expected array format');
      }
      
      if (response.bins.length === 0) {
        throw new Error('No bin collection data found for this address');
      }
      
      // Validate each bin has required properties
      const invalidBins = response.bins.filter((bin: any) => !bin.name || !bin.color || !bin.wasteType);
      if (invalidBins.length > 0) {
        throw new Error('Some bin data is incomplete or corrupted');
      }
      
      setCouncilData(response);
      
      // Auto-select all available bins
      setSelectedBins(response.bins.map((bin: any) => bin.wasteType));
      
      setCurrentStep('preview');
      
      toast({
        title: "Council Data Found!",
        description: `Found ${response.bins.length} bins for ${response.council}`,
      });
    } catch (error: any) {
      console.error('Council data error:', error);
      setCouncilData(null);
      setSelectedBins([]);
      
      // More detailed error handling
      let errorMessage = 'Failed to fetch council data. Please try again.';
      if (error?.message && typeof error.message === 'string') {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: "Council Data Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoadingCouncilData(false);
    }
  };

  

  

  const handleBinToggle = (wasteType: string) => {
    setSelectedBins(prev => 
      prev.includes(wasteType) 
        ? prev.filter(type => type !== wasteType)
        : [...prev, wasteType]
    );
  };

  const addEmail = () => {
    if (currentEmail && currentEmail.includes('@') && !emailAddresses.includes(currentEmail)) {
      setEmailAddresses([...emailAddresses, currentEmail]);
      setCurrentEmail('');
    }
  };

  const addPhone = () => {
    if (currentPhone && currentPhone.length > 8 && !phoneNumbers.includes(currentPhone)) {
      setPhoneNumbers([...phoneNumbers, currentPhone]);
      setCurrentPhone('');
    }
  };

  const removeEmail = (email: string) => {
    setEmailAddresses(emailAddresses.filter(e => e !== email));
  };

  const removePhone = (phone: string) => {
    setPhoneNumbers(phoneNumbers.filter(p => p !== phone));
  };

  const createBinsMutation = useMutation({
    mutationFn: async () => {
      if (!councilData) throw new Error('No council data available');
      
      const binsToCreate = councilData.bins
        .filter(bin => selectedBins.includes(bin.wasteType))
        .map(bin => ({
          profileId: profile.id,
          name: bin.name,
          color: bin.color,
          wasteType: bin.wasteType,
          capacity: bin.capacity,
          description: `${bin.description} (Auto-imported from ${councilData.council} Council)`,
          schedule: councilData.schedule[bin.wasteType] ? {
            frequency: councilData.schedule[bin.wasteType].frequency,
            dayOfWeek: councilData.schedule[bin.wasteType].day,
            nextCollectionDate: councilData.nextCollections[bin.wasteType],
            reminderEnabled: true,
            reminderTime: councilData.schedule[bin.wasteType].time || '09:00'
          } : undefined,
          emails: notificationMethod === 'email' || notificationMethod === 'both' ? emailAddresses : [],
          phones: notificationMethod === 'sms' || notificationMethod === 'both' ? phoneNumbers : [],
          collectionDates: Object.values(councilData.nextCollections)
        }));

      const results = [];
      for (const binData of binsToCreate) {
        const bin = await apiRequest('POST', '/api/bins', binData);
        results.push(bin);
      }
      
      return results;
    },
    onSuccess: (createdBins) => {
      toast({
        title: "Bins Created Successfully",
        description: `Created ${createdBins.length} bins from ${councilData?.council} Council data`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profiles'] });
      onSuccess();
      onClose();
      resetModal();
    },
    onError: (error: any) => {
      toast({
        title: "Error Creating Bins",
        description: error.message || "Failed to create bins from council data",
        variant: "destructive",
      });
    },
  });

  const resetModal = () => {
    setCurrentStep('address');
    setPostcodeSearch('');
    setAddressSuggestions([]);
    setSelectedAddress(null);
    setCouncilData(null);
    setSelectedBins([]);
    setNotificationMethod('email');
    setEmailAddresses([]);
    setPhoneNumbers([]);
    setCurrentEmail('');
    setCurrentPhone('');
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const getDayName = (day: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[day];
  };

  const getBinColorClass = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'blue': 'bg-blue-500',
      'green': 'bg-green-500',
      'brown': 'bg-amber-600',
      'black': 'bg-gray-800',
      'grey': 'bg-gray-500',
      'gray': 'bg-gray-500',
      'yellow': 'bg-yellow-400',
      'red': 'bg-red-500'
    };
    return colorMap[color.toLowerCase()] || 'bg-gray-400';
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <MapPin className="text-blue-500 mr-3" />
            UK Council Bin Collection Data
          </DialogTitle>
          <DialogDescription>
            Import official UK council bin collection schedules directly into your SmartBin profile
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Address Selection */}
        {currentStep === 'address' && (
          <div className="space-y-6 p-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Find Your Address</h3>
              <p className="text-sm text-gray-600 mb-4">
                Enter your postcode to find your address and fetch official council bin collection data.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="postcode" className="text-lg font-semibold">
                  Enter your street name or postcode
                </Label>
                <p className="text-sm text-gray-600 mb-3">
                  Start typing your postcode or street name to find your address
                </p>
                
                <div className="space-y-3">
                  {/* Main search input */}
                  <div className="flex space-x-2">
                    <Input
                      id="postcode"
                      value={postcodeSearch}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        setPostcodeSearch(value);
                        handlePostcodeSearch(value);
                      }}
                      placeholder="Enter postcode or street name (e.g. M9 4PZ or Margaret Ashton Close)"
                      className="uppercase flex-1"
                    />
                    <Button
                      onClick={() => handlePostcodeSearch(postcodeSearch)}
                      disabled={loadingAddresses || postcodeSearch.length < 2}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {loadingAddresses ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Search"
                      )}
                    </Button>
                  </div>
                  
                  {/* Enhanced Address suggestions dropdown - UK Gov Standard */}
                  {addressSuggestions.length > 0 && (
                    <div className="border-2 border-blue-500 rounded-lg bg-white shadow-xl max-h-80 overflow-hidden">
                      {/* Header with instruction */}
                      <div className="bg-blue-600 text-white px-4 py-3 text-sm font-semibold">
                        Please select your address:
                      </div>
                      
                      {/* Address list with enhanced styling */}
                      <div className="max-h-64 overflow-y-auto">
                        {addressSuggestions.map((suggestion, index) => (
                          <div
                            key={suggestion.id}
                            onClick={() => selectAddress(suggestion)}
                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150 group"
                          >
                            <div className="font-semibold text-gray-900 text-base leading-tight group-hover:text-blue-800">
                              {suggestion.structured_formatting.main_text}
                            </div>
                            <div className="text-sm text-gray-600 mt-1 group-hover:text-blue-600">
                              {suggestion.structured_formatting.secondary_text}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Footer information */}
                      <div className="bg-gray-50 border-t">
                        {addressSuggestions.length >= 20 && (
                          <div className="px-4 py-2 text-xs text-gray-600">
                            Showing first 20 results. Refine your search for more specific results.
                          </div>
                        )}
                        <div className="px-4 py-2 flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            {addressSuggestions.length} address{addressSuggestions.length !== 1 ? 'es' : ''} found
                          </span>
                          <button
                            onClick={() => setAddressSuggestions([])}
                            className="text-xs text-gray-500 hover:text-gray-700 underline"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Selected address display */}
                  {selectedAddress && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                          <div>
                            <div className="font-medium text-green-800">
                              Selected Address:
                            </div>
                            <div className="text-sm text-green-700">
                              {selectedAddress.description}
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => fetchCouncilData(selectedAddress.postcode || '', selectedAddress.description)}
                          disabled={loadingCouncilData}
                          className="bg-red-600 hover:bg-red-700 ml-4"
                        >
                          {loadingCouncilData ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Loading...
                            </>
                          ) : (
                            "Search again"
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {addressSuggestions.length > 0 && (
                <div>
                  <Label>Select Your Address</Label>
                  <div className="space-y-2 max-h-60 overflow-y-auto border rounded-md p-2">
                    {addressSuggestions.map((address) => (
                      <Button
                        key={address.id}
                        variant="ghost"
                        className="w-full text-left justify-start h-auto p-3"
                        onClick={() => selectAddress(address)}
                        disabled={loadingCouncilData}
                      >
                        <div>
                          <div className="font-medium">{address.structured_formatting.main_text}</div>
                          <div className="text-sm text-gray-500">{address.structured_formatting.secondary_text}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {loadingCouncilData && (
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                    <p>Fetching council bin collection data...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Preview Council Data */}
        {currentStep === 'preview' && councilData && (
          <div className="space-y-6 p-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Council Bin Collection Data</h3>
              <div className="text-sm text-gray-600 mb-4">
                <p><strong>Council:</strong> {councilData.council || 'Unknown'}</p>
                <p><strong>Address:</strong> {councilData.address || 'Not provided'}</p>
                <p><strong>Postcode:</strong> {councilData.postcode || 'Not provided'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Available Bin Collections</h4>
              {councilData.bins && Array.isArray(councilData.bins) && councilData.bins.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {councilData.bins.map((bin, index) => {
                  const schedule = councilData.schedule[bin.wasteType];
                  const nextCollection = councilData.nextCollections[bin.wasteType];
                  const isSelected = selectedBins.includes(bin.wasteType);

                  return (
                    <Card key={index} className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-6 h-6 rounded-full ${getBinColorClass(bin.color)}`} />
                            <div>
                              <CardTitle className="text-base">{bin.name}</CardTitle>
                              <p className="text-sm text-gray-500">{bin.capacity}</p>
                            </div>
                          </div>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleBinToggle(bin.wasteType)}
                          />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-3">{bin.description}</p>
                        {schedule && (
                          <div className="text-sm">
                            <div className="flex items-center mb-1">
                              <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                              <span><strong>Collection:</strong> Every {schedule.frequency} on {getDayName(schedule.day)}</span>
                            </div>
                            {nextCollection && (
                              <div className="flex items-center">
                                <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                                <span><strong>Next:</strong> {new Date(nextCollection).toLocaleDateString('en-GB')}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No bin collection data available</p>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep('address')}
                    className="mt-4"
                  >
                    Try Different Address
                  </Button>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('address')}
              >
                Back to Address
              </Button>
              <Button
                onClick={() => setCurrentStep('notifications')}
                disabled={selectedBins.length === 0}
              >
                Configure Notifications ({selectedBins.length} bins selected)
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Notification Setup */}
        {currentStep === 'notifications' && (
          <div className="space-y-6 p-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Notification Preferences</h3>
              <p className="text-sm text-gray-600 mb-4">
                Choose how you'd like to receive bin collection reminders.
              </p>
            </div>

            <div>
              <Label className="text-base">Notification Method</Label>
              <RadioGroup
                value={notificationMethod}
                onValueChange={(value) => setNotificationMethod(value as any)}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="email" id="email" />
                  <Label htmlFor="email" className="flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Email Only
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sms" id="sms" />
                  <Label htmlFor="sms" className="flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    SMS Only
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="both" id="both" />
                  <Label htmlFor="both" className="flex items-center">
                    <Phone className="w-4 h-4 mr-2" />
                    Both Email & SMS
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {(notificationMethod === 'email' || notificationMethod === 'both') && (
              <div>
                <Label>Email Addresses</Label>
                <div className="flex space-x-2 mt-2">
                  <Input
                    type="email"
                    value={currentEmail}
                    onChange={(e) => setCurrentEmail(e.target.value)}
                    placeholder="Enter email address"
                    onKeyPress={(e) => e.key === 'Enter' && addEmail()}
                  />
                  <Button onClick={addEmail} disabled={!currentEmail || !currentEmail.includes('@')}>
                    Add
                  </Button>
                </div>
                {emailAddresses.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {emailAddresses.map((email, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                        <span>{email}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeEmail(email)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(notificationMethod === 'sms' || notificationMethod === 'both') && (
              <div>
                <Label>Phone Numbers</Label>
                <div className="flex space-x-2 mt-2">
                  <Input
                    type="tel"
                    value={currentPhone}
                    onChange={(e) => setCurrentPhone(e.target.value)}
                    placeholder="Enter phone number with country code"
                    onKeyPress={(e) => e.key === 'Enter' && addPhone()}
                  />
                  <Button onClick={addPhone} disabled={!currentPhone || currentPhone.length < 8}>
                    Add
                  </Button>
                </div>
                {phoneNumbers.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {phoneNumbers.map((phone, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                        <span>{phone}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePhone(phone)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('preview')}
              >
                Back to Preview
              </Button>
              <Button
                onClick={() => createBinsMutation.mutate()}
                disabled={
                  createBinsMutation.isPending || 
                  ((notificationMethod === 'email' || notificationMethod === 'both') && emailAddresses.length === 0) ||
                  ((notificationMethod === 'sms' || notificationMethod === 'both') && phoneNumbers.length === 0)
                }
                className="bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600"
              >
                {createBinsMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Bins...
                  </>
                ) : (
                  `Create ${selectedBins.length} Bins`
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
