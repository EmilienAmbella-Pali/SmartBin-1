import { Card, CardContent } from "@/components/ui/card";
import { FlagIcon } from "@/components/ui/flag-icon";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { Trash2 } from "lucide-react";

const languages = [
  { code: 'en', flag: 'uk', name: 'English', country: 'United Kingdom' },
  { code: 'fr', flag: 'fr', name: 'Français', country: 'France' },
  { code: 'es', flag: 'es', name: 'Español', country: 'España' },
  { code: 'zh', flag: 'cn', name: '中文', country: '中国' }
];

interface LanguageSelectorProps {
  onLanguageSelect: () => void;
}

export function LanguageSelector({ onLanguageSelect }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation(language);

  const handleLanguageSelect = (langCode: string) => {
    setLanguage(langCode);
    onLanguageSelect();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 className="text-white text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('app.name')}</h1>
            <p className="text-gray-600">Select your language</p>
          </div>
          
          <div className="space-y-3">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                className="w-full flex items-center p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all"
                data-testid={`button-language-${lang.code}`}
              >
                <FlagIcon country={lang.flag} className="w-10 h-10 mr-4" />
                <div className="text-left">
                  <p className="font-semibold text-gray-800">{lang.name}</p>
                  <p className="text-sm text-gray-500">{lang.country}</p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
