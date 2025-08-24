import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { CountrySelector } from "@/components/country-selector";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Info, Calendar, Bell, Plus, X, Mail, Smartphone } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { MiniCalendar } from "@/components/mini-calendar";
import type { BinWithSchedule } from "@shared/schema";

const binColors = [
  { value: 'blue', color: 'bg-blue-600', wasteType: 'generalWaste', label: 'Blue' },
  { value: 'brown', color: 'bg-amber-800', wasteType: 'gardenWaste', label: 'Brown' },
  { value: 'green', color: 'bg-green-600', wasteType: 'foodWaste', label: 'Green' },
  { value: 'black', color: 'bg-gray-800', wasteType: 'nonRecycling', label: 'Black' },
  { value: 'grey', color: 'bg-gray-500', wasteType: 'nonRecycling', label: 'Grey' },
  { value: 'yellow', color: 'bg-yellow-500', wasteType: 'recycling', label: 'Yellow' },
  { value: 'pink', color: 'bg-pink-500', wasteType: 'clinicalWaste', label: 'Pink' },
  { value: 'orange', color: 'bg-orange-500', wasteType: 'mixedMetal', label: 'Orange' },
  { value: 'purple', color: 'bg-purple-500', wasteType: 'whiteFoodMetal', label: 'Purple' }
];

const binFormSchema = z.object({
  name: z.string().min(1, "Bin name is required"),
  binType: z.enum(['residential', 'commercial', 'clinical', 'industrial']),
  color: z.string().min(1, "Please select a bin color"),
  wasteType: z.string().min(1, "Waste type is required"),
  notificationMethod: z.enum(['email', 'sms', 'both']),
  emails: z.array(z.string().email()).optional(),
  phones: z.array(z.string()).optional(),
});

type BinFormData = z.infer<typeof binFormSchema>;

interface BinFormProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: string;
  editingBin?: BinWithSchedule | null;
}

export function BinForm({ isOpen, onClose, profileId, editingBin }: BinFormProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedColor, setSelectedColor] = useState(editingBin?.color || '');
  const [emails, setEmails] = useState<string[]>(editingBin?.emails || []);
  const [phones, setPhones] = useState<string[]>(editingBin?.phones.map(p => p.replace(/^\+\d+/, '')) || []);
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState(editingBin?.phones.find(p => p.startsWith('+'))?.substring(0, editingBin?.phones.find(p => p.startsWith('+'))?.indexOf(' ') ) || '+44');
  const [selectedDates, setSelectedDates] = useState<Date[]>(editingBin?.schedules.map(schedule => new Date(schedule.nextCollectionDate)) || []);


  const form = useForm<BinFormData>({
    resolver: zodResolver(binFormSchema),
    defaultValues: {
      name: editingBin?.name || '',
      binType: editingBin?.binType || 'residential',
      color: editingBin?.color || '',
      wasteType: editingBin?.wasteType || '',
      notificationMethod: 'both',
      emails: editingBin?.emails || [],
      phones: editingBin?.phones.map(p => p.replace(/^\+\d+/, '')) || [],
    },
  });

  const saveBinMutation = useMutation({
    mutationFn: async (data: BinFormData) => {
      const binData = {
        ...data,
        profileId: profileId,
        emails: emails,
        phones: phones,
        collectionDates: selectedDates.map(date => date.toISOString())
      };

      if (editingBin) {
        // Update existing bin
        await apiRequest('PUT', `/api/bins/${editingBin.id}`, {
          name: data.name,
          binType: data.binType,
          color: data.color,
          wasteType: data.wasteType
        });

        // Update or create schedules for collection dates
        if (selectedDates.length > 0) {
          // Delete existing schedules first
          if (editingBin.schedules) {
            for (const schedule of editingBin.schedules) {
              await apiRequest('DELETE', `/api/schedules/${schedule.id}`);
            }
          }

          // Create new schedules
          for (const date of selectedDates) {
            await apiRequest('POST', '/api/schedules', {
              binId: editingBin.id,
              nextCollectionDate: date.toISOString(),
              frequency: 'weekly',
              reminderEnabled: true,
              reminderTime: '09:00',
              isActive: true
            });
          }
        }

        return editingBin;
      } else {
        // Create new bin
        return await apiRequest('POST', '/api/bins', binData);
      }
    },
    onSuccess: () => {
      toast({
        title: t('bins.success'),
        description: editingBin ? t('bins.binUpdated') : t('bins.binCreated'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profiles', profileId] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    form.reset();
    setSelectedColor('');
    setEmails([]);
    setPhones([]);
    setEmailInput('');
    setPhoneInput('');
    setSelectedDates([]);
  };

  useEffect(() => {
    if (editingBin) {
      form.reset({
        name: editingBin.name,
        binType: editingBin.binType,
        color: editingBin.color,
        wasteType: editingBin.wasteType,
        notificationMethod: 'both', // Default or fetch from somewhere if available
        emails: editingBin.emails || [],
        phones: editingBin.phones.map(p => p.replace(/^\+\d+/, '')),
      });
      setSelectedColor(editingBin.color);
      setEmails(editingBin.emails || []);
      setPhones(editingBin.phones.map(p => p.replace(/^\+\d+/, '')));
      setSelectedCountryCode(editingBin.phones.find(p => p.startsWith('+'))?.substring(0, editingBin.phones.find(p => p.startsWith('+'))?.indexOf(' ')) || '+44');
      setSelectedDates(editingBin.schedules.map(schedule => new Date(schedule.nextCollectionDate)));
    } else {
      resetForm();
    }
  }, [editingBin, form]);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    form.setValue('color', color);
    const selectedBinColor = binColors.find(c => c.value === color);
    if (selectedBinColor) {
      form.setValue('wasteType', selectedBinColor.wasteType);
    }
  };

  const addEmail = () => {
    if (emailInput && !emails.includes(emailInput) && emailInput.includes('@')) {
      setEmails([...emails, emailInput]);
      setEmailInput('');
    }
  };

  const addPhone = () => {
    if (phoneInput && !phones.includes(phoneInput)) {
      setPhones([...phones, phoneInput]);
      setPhoneInput('');
    }
  };

  const removeEmail = (email: string) => {
    setEmails(emails.filter(e => e !== email));
  };

  const removePhone = (phone: string) => {
    setPhones(phones.filter(p => p !== phone));
  };

  const handleGoogleCalendar = () => {
    toast({
      title: "Google Calendar",
      description: "Importing from Google Calendar...",
    });
    // TODO: Implement Google Calendar integration
  };

  const onSubmit = (data: BinFormData) => {
    saveBinMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center">
            <Info className="mr-2" />
            {editingBin ? "Edit Bin Information" : "Add Bin Information"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Bin Information Section */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Info className="mr-2" />
                Bin Information
              </h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Bin Name</Label>
                  <Input
                    id="name"
                    placeholder="Bin type, e.g., General waste, recycling, paper, glass..."
                    {...form.register('name')}
                    data-testid="input-bin-name"
                  />
                  {form.formState.errors.name && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <Label>Bin Type</Label>
                  <RadioGroup
                    value={form.watch('binType')}
                    onValueChange={(value) => form.setValue('binType', value as any)}
                    className="grid grid-cols-2 gap-4 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="residential" id="residential" />
                      <Label htmlFor="residential">Residential Waste</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="commercial" id="commercial" />
                      <Label htmlFor="commercial">Commercial Waste</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="clinical" id="clinical" />
                      <Label htmlFor="clinical">Clinical Waste</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="industrial" id="industrial" />
                      <Label htmlFor="industrial">Industrial Waste</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label>Bin Colors</Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {binColors.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => handleColorSelect(color.value)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedColor === color.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        data-testid={`button-color-${color.value}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-6 h-6 ${color.color} rounded-full`}></div>
                          <span className="font-medium">{color.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  {form.formState.errors.color && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.color.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings Section */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Bell className="mr-2" />
                Notification Settings
              </h3>

              <div className="space-y-4">
                <div>
                  <Label>Notification Method</Label>
                  <RadioGroup
                    value={form.watch('notificationMethod')}
                    onValueChange={(value) => form.setValue('notificationMethod', value as any)}
                    className="flex space-x-6 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="email" id="email-only" />
                      <Label htmlFor="email-only">Email only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sms" id="sms-only" />
                      <Label htmlFor="sms-only">SMS only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="both" id="both" />
                      <Label htmlFor="both">Both Email & SMS</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium flex items-center">
                        <Mail className="mr-2 h-4 w-4" />
                        Email Addresses
                      </h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGoogleCalendar}
                        className="text-blue-600 border-blue-600 hover:bg-blue-50"
                      >
                        <FaGoogle className="mr-2 h-4 w-4" />
                        Add Email
                      </Button>
                    </div>

                    <div className="space-y-2 mb-3">
                      {emails.map((email, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-sm">{email}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeEmail(email)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="flex">
                      <Input
                        type="email"
                        placeholder="Add email address"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="rounded-r-none"
                      />
                      <Button
                        type="button"
                        onClick={addEmail}
                        className="rounded-l-none bg-blue-600 hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Phone Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium flex items-center">
                        <Smartphone className="mr-2 h-4 w-4" />
                        Phone Numbers
                      </h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addPhone}
                        className="text-green-600 border-green-600 hover:bg-green-50"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Phone
                      </Button>
                    </div>

                    <div className="space-y-2 mb-3">
                      {phones.map((phone, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-sm">{selectedCountryCode} {phone}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removePhone(phone)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <CountrySelector
                      value={selectedCountryCode}
                      onValueChange={setSelectedCountryCode}
                      phoneNumber={phoneInput}
                      onPhoneNumberChange={setPhoneInput}
                      placeholder="555-0123"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calendar Section */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Calendar className="mr-2" />
                Collection Dates
              </h3>
              <MiniCalendar
                mode="multiple"
                selectedDates={selectedDates}
                onDateChange={setSelectedDates}
              />
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveBinMutation.isPending}
              className="bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600"
              data-testid="button-save-bin"
            >
              {saveBinMutation.isPending ? t('common.loading') : (editingBin ? t('common.save') : t('bins.saveBin'))}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}