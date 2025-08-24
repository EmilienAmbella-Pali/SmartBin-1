import { Trash2 } from "lucide-react";

interface SmartBinLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export function SmartBinLogo({ size = 'md', showText = true, className = '' }: SmartBinLogoProps) {
  const sizes = {
    sm: { icon: 'w-6 h-6', text: 'text-lg', container: 'space-x-2' },
    md: { icon: 'w-8 h-8', text: 'text-xl', container: 'space-x-3' },
    lg: { icon: 'w-12 h-12', text: 'text-3xl', container: 'space-x-4' },
    xl: { icon: 'w-16 h-16', text: 'text-4xl', container: 'space-x-5' }
  };

  const sizeConfig = sizes[size];

  return (
    <div className={`flex items-center ${sizeConfig.container} ${className}`}>
      <div className={`${sizeConfig.icon} bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center`}>
        <Trash2 className="text-white" style={{ width: '60%', height: '60%' }} />
      </div>
      {showText && (
        <span className={`font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent ${sizeConfig.text}`}>
          SmartBin
        </span>
      )}
    </div>
  );
}