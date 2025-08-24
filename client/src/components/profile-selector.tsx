import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile-form";
import { FlagIcon } from "@/components/ui/flag-icon";
import { SmartBinLogo } from "@/components/smartbin-logo";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Home, Plus, Trash2, LogOut, Edit, MoreVertical } from "lucide-react";
import type { Profile } from "@shared/schema";
import { useState } from "react";

interface ProfileSelectorProps {
  onProfileSelect: (profileId: string) => void;
  onSignOut: () => void;
}

const binColors = {
  blue: 'bg-blue-500',
  brown: 'bg-amber-700',
  green: 'bg-green-500',
  black: 'bg-gray-700',
  yellow: 'bg-yellow-500',
  pink: 'bg-pink-500',
  orange: 'bg-orange-500',
  purple: 'bg-purple-500'
};

const languages = [
  { code: 'en', flag: 'uk', label: 'US EN' },
  { code: 'fr', flag: 'fr', label: 'FR FR' },
  { code: 'es', flag: 'es', label: 'ES ES' },
  { code: 'zh', flag: 'cn', label: 'CN ZH' },
];

export function ProfileSelector({ onProfileSelect, onSignOut }: ProfileSelectorProps) {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [deleteProfile, setDeleteProfile] = useState<Profile | null>(null);

  const { data: profiles = [], isLoading } = useQuery<Profile[]>({
    queryKey: ['/api/profiles'],
  });

  const deleteProfileMutation = useMutation({
    mutationFn: async (profileId: string) => {
      return await apiRequest('DELETE', `/api/profiles/${profileId}`);
    },
    onSuccess: () => {
      toast({
        title: t('common.success'),
        description: 'Profile deleted successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profiles'] });
      setDeleteProfile(null);
    },
    onError: (error: any) => {
      toast({
        title: t('common.error'),
        description: error.message || 'Failed to delete profile',
        variant: "destructive",
      });
    },
  });

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setShowProfileForm(true);
  };

  const handleDeleteProfile = (profile: Profile) => {
    setDeleteProfile(profile);
  };

  const confirmDeleteProfile = () => {
    if (deleteProfile) {
      deleteProfileMutation.mutate(deleteProfile.id);
    }
  };

  if (isLoading) {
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
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Language Selector */}
      <div className="absolute top-4 right-4 flex space-x-2">
        {languages.map((lang) => (
          <Button
            key={lang.code}
            variant={language === lang.code ? "default" : "outline"}
            size="sm"
            onClick={() => setLanguage(lang.code)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all hover:scale-105 ${
              language === lang.code 
                ? 'bg-blue-100 border-blue-300 text-blue-800' 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
            data-testid={`button-language-${lang.code}`}
          >
            <FlagIcon country={lang.flag} className="w-5 h-4" />
            <span className="text-xs font-medium">{lang.label}</span>
          </Button>
        ))}
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <SmartBinLogo size="xl" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">{t('profile.selectProfile')}</h2>
          <p className="text-gray-500">{t('profile.chooseHousehold')}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {profiles.map((profile: Profile) => (
            <Card
              key={profile.id}
              className="cursor-pointer border-2 border-transparent hover:border-blue-500 transition-all shadow-lg hover:shadow-xl relative group"
              data-testid={`card-profile-${profile.id}`}
            >
              <CardContent className="p-8" onClick={() => onProfileSelect(profile.id)}>
                <div className="text-center">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Home className="text-blue-600 text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2" data-testid={`text-profile-name-${profile.id}`}>
                    {profile.name}
                  </h3>
                  <p className="text-gray-500 mb-2" data-testid={`text-profile-type-${profile.id}`}>
                    {profile.type === 'main' ? t('profile.mainHome') : profile.type}
                  </p>
                  <p className="text-sm text-gray-400 mb-4 truncate" data-testid={`text-profile-address-${profile.id}`}>
                    {profile.address}
                  </p>
                  <div className="flex justify-center space-x-2">
                    {/* Show sample bin colors - these would come from actual bin data */}
                    <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                    <div className="w-4 h-4 bg-amber-700 rounded-full"></div>
                  </div>
                </div>
              </CardContent>
              
              {/* Profile options menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                    data-testid={`button-profile-options-${profile.id}`}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditProfile(profile);
                    }}
                    data-testid={`menu-edit-profile-${profile.id}`}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProfile(profile);
                    }}
                    className="text-red-600 focus:text-red-600"
                    data-testid={`menu-delete-profile-${profile.id}`}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Profile
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Card>
          ))}
          
          {/* Create New Profile */}
          <Card
            className="cursor-pointer border-2 border-dashed border-gray-300 hover:border-blue-500 transition-all shadow-lg hover:shadow-xl"
            onClick={() => setShowProfileForm(true)}
            data-testid="card-create-profile"
          >
            <CardContent className="p-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Plus className="text-gray-400 text-3xl" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{t('profile.createNew')}</h3>
                <p className="text-gray-500">{t('profile.createNewHousehold')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="text-center mt-12">
          <Button
            variant="ghost"
            onClick={onSignOut}
            className="text-gray-500 hover:text-gray-700"
            data-testid="button-sign-out"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t('auth.signOut')}
          </Button>
        </div>
      </div>
      
      <ProfileForm
        isOpen={showProfileForm}
        onClose={() => {
          setShowProfileForm(false);
          setEditingProfile(null);
        }}
        onSuccess={() => {
          setEditingProfile(null);
          // Profile created/updated successfully, data will be refetched automatically
        }}
        editingProfile={editingProfile}
      />
      
      {/* Delete Profile Confirmation Dialog */}
      <AlertDialog open={!!deleteProfile} onOpenChange={() => setDeleteProfile(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Profile</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteProfile?.name}"? This action cannot be undone and will also delete all associated bins and schedules.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProfile}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteProfileMutation.isPending}
            >
              {deleteProfileMutation.isPending ? 'Deleting...' : 'Delete Profile'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
