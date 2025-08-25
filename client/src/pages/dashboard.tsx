import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ProfileSelector } from "@/components/profile-selector";
import { BinForm } from "@/components/bin-form-new";
import { ScanModal } from "@/components/scan-modal-new";
import { CouncilDataModal } from "@/components/council-data-modal";
import { CalendarView } from "@/components/calendar-view";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { SmartBinLogo } from "@/components/smartbin-logo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Trash2, 
  ArrowLeft, 
  Bell, 
  LogOut, 
  CalendarPlus, 
  Plus, 
  Camera, 
  MoreVertical,
  Smartphone,
  Mail,
  Home,
  Edit,
  Trash,
  MapPin
} from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import type { ProfileWithBins, BinWithSchedule } from "@shared/schema";

const binColorClasses = {
  blue: 'bg-blue-500',
  brown: 'bg-amber-700',
  green: 'bg-green-500', 
  black: 'bg-gray-700',
  yellow: 'bg-yellow-500',
  pink: 'bg-pink-500',
  orange: 'bg-orange-500',
  purple: 'bg-purple-500'
};

export default function Dashboard() {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [showBinForm, setShowBinForm] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showCouncilDataModal, setShowCouncilDataModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [editingBin, setEditingBin] = useState<BinWithSchedule | null>(null);

  // Fetch selected profile data
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useQuery<ProfileWithBins>({
    queryKey: ['/api/profiles', selectedProfileId],
    enabled: !!selectedProfileId,
  });

  const handleProfileSelect = (profileId: string) => {
    setSelectedProfileId(profileId);
  };


  const handleSignOut = () => {
    window.location.href = '/api/logout';
  };

  const handleBackToProfiles = () => {
    setSelectedProfileId(null);
  };

  const handleAddEmail = () => {
    if (emailInput && selectedProfileId) {
      // API call to add email would go here
      toast({
        title: t('common.success'),
        description: `Email ${emailInput} added`,
      });
      setEmailInput('');
    }
  };

  const handleAddPhone = () => {
    if (phoneInput && selectedProfileId) {
      // API call to add phone would go here
      toast({
        title: t('common.success'),
        description: `Phone ${phoneInput} added`,
      });
      setPhoneInput('');
    }
  };

  const handleEditBin = (bin: BinWithSchedule) => {
    setEditingBin(bin);
    setShowBinForm(true);
  };

  const handleDeleteBin = async (binId: string, binName: string) => {
    try {
      await apiRequest('DELETE', `/api/bins/${binId}`);

      // Refresh the profile data
      queryClient.invalidateQueries({ queryKey: ['/api/profiles', selectedProfileId] });

      toast({
        title: t('common.success'),
        description: `${binName} has been deleted`,
      });
    } catch (error: any) {
      console.error('Error deleting bin:', error);
      toast({
        title: t('common.error'),
        description: error.message || 'Failed to delete bin',
        variant: "destructive",
      });
    }
  };

  const handleBinFormClose = () => {
    setShowBinForm(false);
    setEditingBin(null);
  };

  const handleUseProfileAddress = async () => {
    if (!profile?.address) {
      toast({
        title: "No Address Found",
        description: "Please add an address to your profile first",
        variant: "destructive",
      });
      return;
    }

    try {
      toast({
        title: "Fetching Collection Schedule",
        description: "Looking up bin collection dates for your address...",
      });

      // Extract postcode from address
      const postcodeMatch = profile.address.match(/([A-Za-z]{1,2}[0-9][A-Za-z0-9]?\s*[0-9][A-Za-z]{2})/);
      const postcode = postcodeMatch ? postcodeMatch[1] : '';

      if (!postcode) {
        toast({
          title: "Invalid Address",
          description: "Could not extract postcode from address. Please ensure your address includes a valid UK postcode.",
          variant: "destructive",
        });
        return;
      }

      // Fetch council bin data
      const councilResponse: any = await apiRequest('GET', `/api/council-bin-data?postcode=${encodeURIComponent(postcode)}&address=${encodeURIComponent(profile.address)}`);

      // Validate response
      if (!councilResponse || !councilResponse.bins || !Array.isArray(councilResponse.bins)) {
        throw new Error('Invalid council data received');
      }

      if (councilResponse.bins.length === 0) {
        throw new Error('No bin collection data found for this address');
      }

      toast({
        title: "Council Data Found!",
        description: `Found ${councilResponse.bins.length} bins for ${councilResponse.council}`,
      });

      // Display council data in a modal for user confirmation
      setShowCouncilDataModal(true);

    } catch (error: any) {
      console.error('Council data error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch collection schedule. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show profile selector if no profile is selected
  if (!selectedProfileId) {
    return (
      <ProfileSelector
        onProfileSelect={handleProfileSelect}
        onSignOut={handleSignOut}
      />
    );
  }

  // Show loading state
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <ScrollIndicator />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={handleBackToProfiles}
                className="text-gray-500 hover:text-gray-700 mr-4"
                data-testid="button-back-to-profiles"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t('common.backToProfiles')}
              </Button>
              <div className="flex items-center">
                <SmartBinLogo size="md" />
              </div>
              {profile && (
                <div className="ml-6 text-gray-600">
                  <span data-testid="text-profile-name">{(profile as any).name}</span>
                  <span className="text-gray-400 mx-2">•</span>
                  <span data-testid="text-profile-type">
                    {(profile as any).type === 'main' ? t('profile.mainHome') : (profile as any).type}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('common.logout')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Add Bin & Collection Schedule Section */}
      <div className="bg-gradient-to-r from-blue-500 to-green-500 text-white">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                <CalendarPlus className="mr-3 inline" />
                Add Bin & Collection Schedule
              </h2>
              <p className="text-blue-100">Add bins, scan schedules, and configure notifications</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <Button
              variant="ghost"
              className="bg-white bg-opacity-20 backdrop-blur rounded-xl p-6 text-left hover:bg-opacity-30 transition-all h-auto justify-start"
              onClick={() => setShowBinForm(true)}
              data-testid="button-add-bin"
            >
              <div>
                <Plus className="text-2xl mb-3" />
                <h3 className="font-semibold mb-2">{t('bins.addBin')}</h3>
                <p className="text-blue-100 text-sm">Add new bins to track</p>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="bg-white bg-opacity-20 backdrop-blur rounded-xl p-6 text-left hover:bg-opacity-30 transition-all h-auto justify-start"
              onClick={() => setShowScanModal(true)}
              data-testid="button-scan-calendar"
            >
              <div>
                <Camera className="text-2xl mb-3" />
                <h3 className="font-semibold mb-2">{t('bins.scanCalendar')}</h3>
                <p className="text-blue-100 text-sm">Scan your paper calendar</p>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="bg-white bg-opacity-20 backdrop-blur rounded-xl p-6 text-left hover:bg-opacity-30 transition-all h-auto justify-start"
              onClick={handleUseProfileAddress}
              data-testid="button-use-profile-address"
            >
              <div>
                <Home className="text-2xl mb-3" />
                <h3 className="font-semibold mb-2">Use Profile Address</h3>
                <p className="text-blue-100 text-sm">Auto-fetch from council data</p>
              </div>
            </Button>
          </div>

          {/* Contact Information */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white bg-opacity-10 backdrop-blur border-0">
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4 flex items-center">
                  <Mail className="mr-2 h-4 w-4" />
                  {t('contacts.addEmail')}
                </h4>
                <div className="flex">
                  <Input
                    type="email"
                    placeholder="example@email.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="flex-1 rounded-r-none text-gray-800"
                    data-testid="input-contact-email"
                  />
                  <Button
                    onClick={handleAddEmail}
                    className="bg-blue-600 hover:bg-blue-700 rounded-l-none"
                    data-testid="button-add-contact-email"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white bg-opacity-10 backdrop-blur border-0">
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4 flex items-center">
                  <Smartphone className="mr-2 h-4 w-4" />
                  {t('contacts.addPhone')}
                </h4>
                <div className="flex">
                  <Select defaultValue="+44">
                    <SelectTrigger className="w-20 rounded-r-none border-r border-gray-300 text-gray-800">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="+44">+44</SelectItem>
                      <SelectItem value="+33">+33</SelectItem>
                      <SelectItem value="+34">+34</SelectItem>
                      <SelectItem value="+86">+86</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="tel"
                    placeholder="+44 7XXX XXXXXX"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="flex-1 rounded-l-none rounded-r-none border-x-0 text-gray-800"
                    data-testid="input-contact-phone"
                  />
                  <Button
                    onClick={handleAddPhone}
                    className="bg-blue-600 hover:bg-blue-700 rounded-l-none"
                    data-testid="button-add-contact-phone"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Your Bins Section */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('bins.yourBins')}</h2>
          <p className="text-gray-600">Manage your bin collection schedule</p>
        </div>

        {!(profile as any)?.bins || (profile as any).bins.length === 0 ? (
          /* Empty State */
          <Card className="shadow-sm border border-gray-200">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 className="text-gray-400 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{t('bins.noBinsYet')}</h3>
              <p className="text-gray-500 mb-6">{t('bins.addFirstBin')}</p>
              <Button
                onClick={() => setShowBinForm(true)}
                className="bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600"
                data-testid="button-add-first-bin"
              >
                {t('bins.addYourFirstBin')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Bins Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="bins-grid">
            {(profile as any).bins.map((bin: BinWithSchedule) => (
              <Card key={bin.id} className="shadow-sm border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`w-6 h-6 ${binColorClasses[bin.color as keyof typeof binColorClasses]} rounded-full mr-3`}></div>
                      <h3 className="font-semibold text-gray-800" data-testid={`text-bin-name-${bin.id}`}>
                        {bin.name}
                      </h3>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditBin(bin)}>
                          <Edit className="mr-2 h-4 w-4" />
                          {t('common.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteBin(bin.id, bin.name)}
                          className="text-red-600"
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          {t('common.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <p className="text-sm text-gray-500 mb-4" data-testid={`text-bin-type-${bin.id}`}>
                    {bin.wasteType}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{t('bins.nextCollection')}</span>
                    <span className="text-sm font-semibold text-blue-600" data-testid={`text-next-collection-${bin.id}`}>
                      {t('common.tomorrow')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Collection Calendar Section */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <CalendarView bins={(profile as any)?.bins || []} />
      </div>

      {/* Modals */}
      <BinForm
        isOpen={showBinForm}
        onClose={handleBinFormClose}
        profileId={selectedProfileId}
        editingBin={editingBin}
      />

      <ScanModal
        isOpen={showScanModal}
        onClose={() => setShowScanModal(false)}
        profileId={selectedProfileId}
        onScanComplete={(scanData) => {
          // Handle scan results - bins are automatically created
          if (scanData.createdBins && scanData.createdBins.length > 0) {
            toast({
              title: "Bins Created Successfully",
              description: `Created ${scanData.createdBins.length} bins from your calendar scan!`,
            });
          }
        }}
      />

      <CouncilDataModal
        isOpen={showCouncilDataModal}
        onClose={() => setShowCouncilDataModal(false)}
        profile={profile!}
        onSuccess={refetchProfile}
      />
    </div>
  );
}