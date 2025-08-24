import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, X } from "lucide-react";

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ScanModal({ isOpen, onClose }: ScanModalProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const scanMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return await apiRequest('POST', '/api/scan-calendar', formData);
    },
    onSuccess: (data) => {
      toast({
        title: t('common.success'),
        description: "Calendar scan processing initiated",
      });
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

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        await scanMutation.mutateAsync(file);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleCameraCapture = () => {
    // In a real implementation, this would open the camera
    toast({
      title: "Camera Feature",
      description: "Camera functionality would be implemented here with WebRTC",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Camera className="text-blue-500 mr-3" />
            {t('scanning.scanPaperCalendar')}
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute right-4 top-4"
            data-testid="button-close-scan"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="p-6 space-y-4">
          <Button
            onClick={handleCameraCapture}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center"
            data-testid="button-use-camera"
          >
            <Camera className="mr-3" />
            {t('scanning.useCamera')}
          </Button>
          
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
              data-testid="input-upload-image"
            />
            <Button
              variant="outline"
              className="w-full py-4 px-6 rounded-xl font-semibold flex items-center justify-center"
              disabled={isUploading}
              data-testid="button-upload-image"
            >
              <Upload className="mr-3" />
              {isUploading ? t('common.loading') : t('scanning.uploadImage')}
            </Button>
          </div>
          
          <p className="text-sm text-gray-500 text-center mt-4">
            {t('scanning.aiDetection')}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
