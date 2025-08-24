import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete?: (data: any) => void;
  profileId?: string;
}

export function ScanModal({ isOpen, onClose, onScanComplete, profileId }: ScanModalProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResults, setScanResults] = useState<any>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [applyingToProfile, setApplyingToProfile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showCameraPreview, setShowCameraPreview] = useState(true);

  const scanMutation = useMutation({
    mutationFn: async (file: File) => {
      console.log('Uploading file:', file.name, 'Size:', file.size, 'Type:', file.type);
      const formData = new FormData();
      formData.append('image', file);

      // Use fetch directly for file upload to ensure proper handling
      const response = await fetch('/api/scan-calendar', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },
    onSuccess: (data) => {
      setScanResults(data);
      toast({
        title: t('common.success'),
        description: "Calendar scan completed successfully!",
      });
      if (onScanComplete) {
        onScanComplete(data);
      }
    },
    onError: (error) => {
      console.error('Scan error:', error);
      toast({
        title: t('common.error'),
        description: error.message || "Failed to process image",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a screenshot (PNG, JPG, GIF, WebP, BMP) or PDF file.",
          variant: "destructive",
        });
        return;
      }

      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      setIsProcessing(true);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      try {
        await scanMutation.mutateAsync(file);
      } catch (error) {
        console.error('Upload error:', error);
      } finally {
        setIsProcessing(false);
      }
    }

    // Reset the input value so the same file can be selected again
    event.target.value = '';
  };

  const openCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setCameraOpen(true);
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        // Get captured image as data URL for preview
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedPhoto(imageDataUrl);
        setShowCameraPreview(false);

        toast({
          title: "📷 Photo Captured!",
          description: "Review your photo and click 'Analyze Calendar' to process it.",
        });
      }
    }
  };

  const confirmAndProcessPhoto = async () => {
    if (videoRef.current && canvasRef.current && capturedPhoto) {
      const canvas = canvasRef.current;

      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], 'calendar-photo.jpg', { type: 'image/jpeg' });
          setIsProcessing(true);

          // Create preview
          setPreviewImage(capturedPhoto);

          try {
            await scanMutation.mutateAsync(file);
          } finally {
            setIsProcessing(false);
            closeCamera();
          }
        }
      }, 'image/jpeg', 0.8);
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    setShowCameraPreview(true);
    toast({
      title: "📱 Camera Ready",
      description: "Position your calendar and tap capture when ready.",
    });
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraOpen(false);
    setCapturedPhoto(null);
    setShowCameraPreview(true);
  };

  const handleClose = () => {
    closeCamera();
    setPreviewImage(null);
    setScanResults(null);
    setIsProcessing(false);
    setApplyingToProfile(false);
    onClose();
  };

  const handleApplyToProfile = async () => {
    if (!profileId || !scanResults) {
      toast({
        title: "Error",
        description: "Profile ID and scan results are required",
        variant: "destructive",
      });
      return;
    }

    setApplyingToProfile(true);
    try {
      const response = await apiRequest('POST', '/api/create-bins-from-scan', {
        scanResults: scanResults,
        profileId: profileId,
        emails: [], // You can add email/phone collection here if needed
        phones: []
      });

      toast({
        title: "Success!",
        description: `Created ${response.createdBins?.length || 0} bins from your scan. Check your dashboard to see them.`,
      });

      if (onScanComplete) {
        onScanComplete(response);
      }

      // Refresh the page data
      window.location.reload();

      handleClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create bins from scan",
        variant: "destructive",
      });
    } finally {
      setApplyingToProfile(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Camera className="text-blue-500 mr-3" />
            Scan Your Paper Calendar
          </DialogTitle>
          <p className="text-gray-600 text-sm">
            AI will automatically detect bin colors and collection dates from your calendar
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {!cameraOpen && !previewImage && !scanResults && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Use Camera Option */}
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Button
                    onClick={openCamera}
                    className="w-full h-32 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 flex flex-col items-center justify-center space-y-3"
                    data-testid="button-use-camera"
                  >
                    <Camera className="w-8 h-8" />
                    <span className="text-lg font-semibold">Use Camera</span>
                    <span className="text-sm opacity-90">Take a photo now</span>
                  </Button>
                </CardContent>
              </Card>

              {/* Upload Image Option */}
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 flex flex-col items-center justify-center space-y-3"
                    data-testid="button-upload-image"
                  >
                    <Upload className="w-8 h-8" />
                    <span className="text-lg font-semibold">Upload Image</span>
                    <span className="text-sm opacity-90">Choose from gallery</span>
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/bmp,application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {/* Enhanced Camera View with Capture/Confirm Workflow */}
          {cameraOpen && (
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden">
                {/* Live Camera Preview */}
                {showCameraPreview && !capturedPhoto && (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute inset-0 border-2 border-dashed border-blue-400/60 m-6 rounded-lg flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <span className="text-white bg-black/70 px-4 py-2 rounded-full text-sm font-medium">
                          📅 Position your calendar within this frame
                        </span>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 bg-red-500 rounded-full w-3 h-3 animate-pulse"></div>
                  </>
                )}

                {/* Captured Photo Preview */}
                {capturedPhoto && (
                  <div className="relative">
                    <img 
                      src={capturedPhoto} 
                      alt="Captured calendar" 
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-green-600/90 text-white px-4 py-2 rounded-full text-sm font-medium">
                      ✅ Photo captured successfully!
                    </div>
                    <div className="absolute inset-0 border-2 border-green-400/60 m-6 rounded-lg pointer-events-none"></div>
                  </div>
                )}
              </div>

              {/* Enhanced Camera Controls */}
              <div className="flex justify-center space-x-4">
                {showCameraPreview && !capturedPhoto && (
                  <>
                    <Button
                      onClick={capturePhoto}
                      className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-full shadow-lg font-medium"
                      data-testid="button-capture-photo"
                    >
                      <Camera className="mr-2 h-5 w-5" />
                      📸 Capture Photo
                    </Button>
                    <Button
                      onClick={closeCamera}
                      variant="outline"
                      className="px-6 py-3 rounded-full"
                      data-testid="button-close-camera"
                    >
                      Cancel
                    </Button>
                  </>
                )}

                {capturedPhoto && (
                  <>
                    <Button
                      onClick={confirmAndProcessPhoto}
                      className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-full shadow-lg font-medium"
                      disabled={isProcessing}
                      data-testid="button-analyze-photo"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          🧠 Analyzing...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-5 w-5" />
                          🧠 Analyze Calendar
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={retakePhoto}
                      variant="outline"
                      className="px-6 py-3 rounded-full"
                      disabled={isProcessing}
                      data-testid="button-retake-photo"
                    >
                      📸 Retake
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Preview and Processing */}
          {previewImage && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Preview:</h3>
                <img
                  src={previewImage}
                  alt="Calendar preview"
                  className="w-full max-h-64 object-contain rounded-lg border"
                />
              </div>

              {isProcessing && (
                <Card className="bg-blue-50">
                  <CardContent className="p-4 flex items-center space-x-3">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <div>
                      <div className="font-medium text-blue-900">Processing Image...</div>
                      <div className="text-sm text-blue-700">AI is detecting bin colors and dates</div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Scan Results */}
          {scanResults && (
            <Card className="bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div className="font-medium text-green-900">Scan Complete!</div>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium">Detected bins:</span> {scanResults.bins?.length || 0}
                  </div>
                  <div>
                    <span className="font-medium">Collection dates found:</span> {scanResults.dates?.length || 0}
                  </div>

                  {scanResults.bins && scanResults.bins.length > 0 && (
                    <div className="mt-3">
                      <div className="font-medium mb-2">Detected bins:</div>
                      <div className="space-y-1">
                        {scanResults.bins.map((bin: any, index: number) => (
                          <div key={index} className="flex items-center space-x-2 text-xs">
                            <div className={`w-3 h-3 rounded-full bg-${bin.color}-500`}></div>
                            <span>{bin.name} ({Math.round(bin.confidence * 100)}% confidence)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResults.suggestedSchedules && (
                    <div className="mt-3">
                      <div className="font-medium mb-2">Suggested collection schedules:</div>
                      <div className="space-y-1 text-xs">
                        {scanResults.suggestedSchedules.map((schedule: any, index: number) => (
                          <div key={index}>
                            <span className="capitalize">{schedule.binColor}</span> bin: {schedule.frequency} 
                            (next: {schedule.nextDate})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex space-x-2">
                  <Button
                    onClick={handleApplyToProfile}
                    className="bg-green-600 hover:bg-green-700"
                    disabled={applyingToProfile}
                  >
                    {applyingToProfile ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Bins...
                      </>
                    ) : (
                      'Apply to Profile'
                    )}
                  </Button>
                  <Button
                    onClick={() => {
                      setPreviewImage(null);
                      setScanResults(null);
                    }}
                    variant="outline"
                  >
                    Scan Another
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Hidden canvas for photo capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </DialogContent>
    </Dialog>
  );
}