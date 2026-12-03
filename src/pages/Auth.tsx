import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AuthBackgroundTiles } from '@/components/AuthBackgroundTiles';
import BrandLogo from '@/components/BrandLogo';

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showUpdatePassword, setShowUpdatePassword] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { signIn, signUp, resetPassword } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Handle recovery token from URL hash on mount
  useEffect(() => {
    const handleRecoveryFromUrl = async () => {
      const hashParams = new URLSearchParams(location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      const type = hashParams.get('type');
      if (type === 'recovery' && accessToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken || ''
        });
        if (!error) {
          setShowUpdatePassword(true);
          setShowForgotPassword(false);
          window.history.replaceState(null, '', location.pathname);
        } else {
          toast({
            variant: "destructive",
            title: "Recovery link expired",
            description: "Please request a new password reset link."
          });
        }
      }
    };
    handleRecoveryFromUrl();
  }, [location.hash, toast, location.pathname]);

  // Listen for PASSWORD_RECOVERY event when user clicks reset link
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') {
        setShowUpdatePassword(true);
        setShowForgotPassword(false);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, isSignUp: boolean) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    try {
      const { error } = isSignUp ? await signUp(email, password) : await signIn(email, password);
      if (error) {
        toast({
          variant: "destructive",
          title: isSignUp ? "Sign up failed" : "Sign in failed",
          description: error.message || "An unexpected error occurred"
        });
      } else {
        toast({
          title: isSignUp ? "Check your email" : "Welcome back!",
          description: isSignUp ? "We've sent you a confirmation link to complete your registration." : "You've been successfully signed in."
        });
        if (!isSignUp) {
          navigate('/');
        }
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Authentication error",
        description: "An unexpected error occurred. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    try {
      const { error } = await resetPassword(email);
      if (error) {
        toast({
          variant: "destructive",
          title: "Password reset failed",
          description: error.message || "An unexpected error occurred"
        });
      } else {
        toast({
          title: "Password reset email sent",
          description: "Check your email for the password reset link."
        });
        setShowForgotPassword(false);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Password reset error",
        description: "An unexpected error occurred. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords don't match",
        description: "Please make sure both passwords are the same."
      });
      setIsLoading(false);
      return;
    }
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast({
          variant: "destructive",
          title: "Password update failed",
          description: error.message || "An unexpected error occurred"
        });
      } else {
        toast({
          title: "Password updated successfully",
          description: "You can now sign in with your new password."
        });
        setShowUpdatePassword(false);
        navigate('/');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Password update error",
        description: "An unexpected error occurred. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white">
      <AuthBackgroundTiles />

      {/* Top bar with logo */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-12 md:py-6">
        <a href="/" aria-label="NoFOMO home" className="inline-flex items-center">
          <BrandLogo appearance="dark" className="h-14 w-52 md:h-16 md:w-60" />
        </a>
      </header>

      {/* Centered auth card */}
      <main className="relative z-10 flex items-center justify-center px-4 pb-16 pt-4 md:pt-8">
        <Card className="w-full max-w-md rounded-[28px] border border-white/15 bg-black/70 backdrop-blur-2xl text-white shadow-[0_24px_80px_-16px_rgba(0,0,0,0.65)]">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-[28px] font-semibold tracking-[-0.025em] text-white">
              {showUpdatePassword ? 'Set New Password' : 'Welcome'}
            </CardTitle>
            <CardDescription className="text-[14px] text-neutral-300">
              {showUpdatePassword ? 'Enter your new password below' : 'Sign in to your account or create a new one'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showUpdatePassword ? (
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-neutral-200">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      name="password"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      minLength={6}
                      required
                      disabled={isLoading}
                      className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                      tabIndex={-1}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-neutral-200">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                      minLength={6}
                      required
                      disabled={isLoading}
                      className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-medium shadow-sm" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Update Password
                </Button>
              </form>
            ) : showForgotPassword ? (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold">Reset Password</h3>
                  <p className="text-sm text-neutral-400">
                    Enter your email to receive a password reset link
                  </p>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email" className="text-neutral-200">Email</Label>
                    <Input id="reset-email" name="email" type="email" placeholder="Enter your email" required disabled={isLoading} className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand" />
                  </div>
                  <Button type="submit" className="w-full h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-medium shadow-sm" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Reset Link
                  </Button>
                  <Button type="button" variant="ghost" className="w-full h-10 rounded-full text-neutral-300 hover:text-white hover:bg-white/10" onClick={() => setShowForgotPassword(false)} disabled={isLoading}>
                    Back to Sign In
                  </Button>
                </form>
              </div>
            ) : (
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2 rounded-full p-1 h-11 bg-white/10 border border-white/10 mb-5">
                  <TabsTrigger value="signin" className="rounded-full text-[14px] font-medium data-[state=active]:bg-brand data-[state=active]:text-brand-foreground">Sign In</TabsTrigger>
                  <TabsTrigger value="signup" className="rounded-full text-[14px] font-medium data-[state=active]:bg-brand data-[state=active]:text-brand-foreground">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="signin">
                  <form onSubmit={e => handleSubmit(e, false)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email" className="text-neutral-200">Email</Label>
                      <Input id="signin-email" name="email" type="email" placeholder="Enter your email" required disabled={isLoading} className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password" className="text-neutral-200">Password</Label>
                      <div className="relative">
                        <Input
                          id="signin-password"
                          name="password"
                          type={showSignInPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          required
                          disabled={isLoading}
                          className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignInPassword(v => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                          tabIndex={-1}
                        >
                          {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-medium shadow-sm" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Sign In
                    </Button>
                    <Button type="button" variant="ghost" className="w-full h-10 rounded-full text-sm text-neutral-300 hover:text-white hover:bg-white/10" onClick={() => setShowForgotPassword(true)} disabled={isLoading}>
                      Forgot your password?
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={e => handleSubmit(e, true)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-neutral-200">Email</Label>
                      <Input id="signup-email" name="email" type="email" placeholder="Enter your email" required disabled={isLoading} className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-neutral-200">Password</Label>
                      <div className="relative">
                        <Input
                          id="signup-password"
                          name="password"
                          type={showSignUpPassword ? 'text' : 'password'}
                          placeholder="Create a password"
                          minLength={6}
                          required
                          disabled={isLoading}
                          className="h-11 rounded-xl bg-white/10 border-white/15 text-white placeholder:text-neutral-400 focus-visible:ring-brand pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignUpPassword(v => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                          tabIndex={-1}
                        >
                          {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-medium shadow-sm" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Sign Up
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Auth;
