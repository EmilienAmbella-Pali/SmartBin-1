import { useState } from "react";
import { FlagIcon } from "@/components/ui/flag-icon";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { Trash2, Key, Github, Twitter, Eye, EyeOff } from "lucide-react";
import { SmartBinLogo } from "@/components/smartbin-logo";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import { SiReplit } from "react-icons/si";

type AuthMode = 'signin' | 'signup' | 'forgot';

const languages = [
  { code: 'en', flag: 'uk', label: 'US EN' },
  { code: 'fr', flag: 'fr', label: 'FR FR' },
  { code: 'es', flag: 'es', label: 'ES ES' },
  { code: 'zh', flag: 'cn', label: 'CN ZH' },
];

export default function Landing() {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation(language);

  const LanguageButtons = () => (
    <div className="absolute top-4 right-4 flex space-x-2">
      {languages.map((lang) => (
        <Button
          key={lang.code}
          variant={language === lang.code ? "default" : "outline"}
          size="sm"
          onClick={() => setLanguage(lang.code)}
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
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
  );

  const renderSignIn = () => (
    <div className="min-h-screen flex items-center justify-center p-4 relative">    
      <LanguageButtons />
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="mx-auto mb-4">
              <SmartBinLogo size="lg" />
            </div>
            <p className="text-gray-600">{t('auth.signInToAccount')}</p>
          </div>
          
          <form className="space-y-6">
            <div>
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                type="email"
                id="email"
                name="email"
                required
                className="mt-2"
                placeholder={t('auth.email')}
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password">{t('auth.password')}</Label>
              <div className="relative mt-2">
                <Input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  required
                  className="pr-10"
                  placeholder={t('auth.password')}
                  data-testid="input-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember-me" />
                <Label htmlFor="remember-me" className="text-sm">{t('auth.rememberMe')}</Label>
              </div>
              <Button
                variant="link"
                className="text-sm text-blue-600 hover:text-blue-500 p-0"
                onClick={() => setAuthMode('forgot')}
                data-testid="link-forgot-password"
              >
                {t('auth.forgotPassword')}
              </Button>
            </div>
            
            <a
              href="/api/login"
              className="w-full bg-gradient-to-r from-blue-500 to-green-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-600 hover:to-green-600 transition-all block text-center"
              data-testid="button-sign-in"
            >
              {t('auth.signIn')}
            </a>
          </form>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">{t('auth.continueWith')}</span>
              </div>
            </div>
            
            <div className="mt-6 space-y-3">
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-google-auth"
              >
                <FaGoogle className="text-red-500 mr-3" />
                Continue with Google
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-github-auth"
              >
                <Github className="mr-3" />
                Continue with GitHub
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-replit-auth"
              >
                <SiReplit className="text-orange-500 mr-3" />
                Continue with Replit
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-twitter-auth"
              >
                <Twitter className="text-blue-400 mr-3" />
                Continue with X (Twitter)
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-facebook-auth"
              >
                <FaFacebook className="text-blue-600 mr-3" />
                Continue with Facebook
              </a>
            </div>
          </div>
          
          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.dontHaveAccount')}{' '}
            <Button
              variant="link"
              className="text-blue-600 hover:text-blue-500 font-semibold p-0"
              onClick={() => setAuthMode('signup')}
              data-testid="link-sign-up"
            >
              {t('auth.signUp')}
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const renderSignUp = () => (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <LanguageButtons />
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 className="text-white text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('app.name')}</h1>
            <p className="text-gray-600">{t('auth.createAccount')}</p>
          </div>
          
          <form className="space-y-6">
            <div>
              <Label htmlFor="fullName">{t('auth.fullName')}</Label>
              <Input
                type="text"
                id="fullName"
                name="fullName"
                required
                className="mt-2"
                placeholder={t('auth.fullName')}
                data-testid="input-full-name"
              />
            </div>
            
            <div>
              <Label htmlFor="signupEmail">{t('auth.email')}</Label>
              <Input
                type="email"
                id="signupEmail"
                name="email"
                required
                className="mt-2"
                placeholder={t('auth.email')}
                data-testid="input-signup-email"
              />
            </div>
            
            <div>
              <Label htmlFor="signupPassword">{t('auth.password')}</Label>
              <Input
                type="password"
                id="signupPassword"
                name="password"
                required
                className="mt-2"
                placeholder={t('auth.password')}
                data-testid="input-signup-password"
              />
            </div>
            
            <div>
              <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
              <Input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                required
                className="mt-2"
                placeholder={t('auth.confirmPassword')}
                data-testid="input-confirm-password"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox id="terms" />
              <Label htmlFor="terms" className="text-sm">
                {t('auth.agreeToTerms')}
              </Label>
            </div>
            
            <a
              href="/api/login"
              className="w-full bg-gradient-to-r from-blue-500 to-green-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-600 hover:to-green-600 transition-all block text-center"
              data-testid="button-sign-up"
            >
              {t('auth.signUp')}
            </a>
          </form>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">{t('auth.continueWith')}</span>
              </div>
            </div>
            
            <div className="mt-6 space-y-3">
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-google-signup"
              >
                <FaGoogle className="text-red-500 mr-3" />
                Continue with Google
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-github-signup"
              >
                <Github className="mr-3" />
                Continue with GitHub
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-replit-signup"
              >
                <SiReplit className="text-orange-500 mr-3" />
                Continue with Replit
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-twitter-signup"
              >
                <Twitter className="text-blue-400 mr-3" />
                Continue with X (Twitter)
              </a>
              
              <a
                href="/api/login"
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                data-testid="button-facebook-signup"
              >
                <FaFacebook className="text-blue-600 mr-3" />
                Continue with Facebook
              </a>
            </div>
          </div>
          
          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.alreadyHaveAccount')}{' '}
            <Button
              variant="link"
              className="text-blue-600 hover:text-blue-500 font-semibold p-0"
              onClick={() => setAuthMode('signin')}
              data-testid="link-sign-in"
            >
              {t('auth.signIn')}
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const renderForgotPassword = () => (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <LanguageButtons />
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Key className="text-white text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('auth.resetPassword')}</h1>
            <p className="text-gray-600">{t('auth.resetInstructions')}</p>
          </div>
          
          <form className="space-y-6">
            <div>
              <Label htmlFor="resetEmail">{t('auth.email')}</Label>
              <Input
                type="email"
                id="resetEmail"
                name="email"
                required
                className="mt-2"
                placeholder={t('auth.email')}
                data-testid="input-reset-email"
              />
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-500 to-green-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-600 hover:to-green-600 transition-all"
              data-testid="button-send-reset"
            >
              {t('auth.sendReset')}
            </Button>
          </form>
          
          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.rememberPassword')}{' '}
            <Button
              variant="link"
              className="text-blue-600 hover:text-blue-500 font-semibold p-0"
              onClick={() => setAuthMode('signin')}
              data-testid="link-back-to-signin"
            >
              {t('auth.signIn')}
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );

  switch (authMode) {
    case 'signin':
      return renderSignIn();
    case 'signup':
      return renderSignUp();
    case 'forgot':
      return renderForgotPassword();
    default:
      return renderSignIn();
  }
}
