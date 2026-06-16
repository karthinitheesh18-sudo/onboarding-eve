import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Signal, 
  Wifi, 
  Battery, 
  Check, 
  Lock, 
  RotateCcw, 
  Copy, 
  ChevronRight, 
  Loader2, 
  GraduationCap, 
  Code, 
  Palette, 
  Presentation, 
  Briefcase, 
  Laptop, 
  Search, 
  Sparkles,
  Mail,
  Phone,
  Globe,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BookmarkCheck,
  User,
  ShieldCheck,
  Smartphone,
  CheckSquare,
  Database
} from 'lucide-react';

import { OnboardingData, OnboardingStepId, SyncStatus } from './types';
import OnboardingIllustration from './components/OnboardingIllustration';
import DropdownSearch from './components/DropdownSearch';
import ProfileAvatarSettings from './components/ProfileAvatarSettings';
import { locationData } from './data/locationData';
import { supabase, isConfigured, mockSupabaseDb } from './lib/supabaseClient';

const initialData: OnboardingData = {
  fullName: '',
  preferredName: '',
  gender: '',
  ageGroup: '',
  country: '',
  state: '',
  city: '',
  educationLevel: '',
  occupation: '',
  languages: [],
  email: '',
  emailVerified: false,
  mobile: '',
  mobileVerified: false,
  profileImg: '',
  avatarType: 'preset',
  presetAvatarId: 'dev'
};

const STEPS_COUNT = 10;

export default function App() {
  // Primary States
  const [formData, setFormData] = useState<OnboardingData>(() => {
    const saved = localStorage.getItem('eve_onboarding_data');
    return saved ? JSON.parse(saved) : initialData;
  });
  const [currentStep, setCurrentStep] = useState<OnboardingStepId>(() => {
    const saved = localStorage.getItem('eve_onboarding_step');
    return saved ? (parseInt(saved, 10) as OnboardingStepId) : 1;
  });
  const [completed, setCompleted] = useState<boolean>(() => {
    return localStorage.getItem('eve_onboarding_completed') === 'true';
  });

  // Flow State
  const [hasFastReviewPath, setHasFastReviewPath] = useState(false);
  const [isPreferredNameAuto, setIsPreferredNameAuto] = useState(true);
  const [userHasEditedPreferredName, setUserHasEditedPreferredName] = useState(false);

  // Email / Mobile simulation
  const [emailCheckLoading, setEmailCheckLoading] = useState(false);
  const [otpDrawerOpen, setOtpDrawerOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [otpSuccess, setOtpSuccess] = useState(false);
  
  // Database / Sync States
  const [profileId, setProfileId] = useState<string>(() => {
    return localStorage.getItem('eve_active_profile_id') || '';
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline-local');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeSyncSimulation, setActiveSyncSimulation] = useState(true);

  // Error validations states for "Next" clicked
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);

  // Unique member id session store
  const [memberId, setMemberId] = useState(() => {
    const cached = localStorage.getItem('eve_member_id');
    if (cached) return cached;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const id = `MEM-EVE-${randomNum}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
    localStorage.setItem('eve_member_id', id);
    return id;
  });

  // Debounced Sync Hook
  useEffect(() => {
    localStorage.setItem('eve_onboarding_data', JSON.stringify(formData));
    localStorage.setItem('eve_onboarding_step', currentStep.toString());
    localStorage.setItem('eve_onboarding_completed', completed.toString());

    if (!activeSyncSimulation) {
      setSyncStatus('offline-local');
      return;
    }

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        if (isConfigured && supabase) {
          // Real Supabase Ops
          if (profileId) {
            const { error } = await supabase
              .from('profiles')
              .update({
                full_name: formData.fullName,
                preferred_name: formData.preferredName,
                gender: formData.gender,
                age_group: formData.ageGroup,
                country: formData.country,
                state: formData.state,
                city: formData.city,
                education_level: formData.educationLevel,
                occupation: formData.occupation,
                languages: formData.languages,
                email: formData.email,
                email_verified: formData.emailVerified,
                mobile: formData.mobile,
                mobile_verified: formData.mobileVerified,
                profile_img: formData.profileImg,
                avatar_type: formData.avatarType,
                preset_avatar_id: formData.presetAvatarId,
                step: currentStep,
                completed: completed
              })
              .eq('id', profileId);
            
            if (error) {
              console.error("Supabase update error:", error);
              setSyncStatus('error');
            } else {
              setSyncStatus('synced');
            }
          } else {
            const { data, error } = await supabase
              .from('profiles')
              .insert([{
                full_name: formData.fullName,
                preferred_name: formData.preferredName,
                gender: formData.gender,
                age_group: formData.ageGroup,
                country: formData.country,
                state: formData.state,
                city: formData.city,
                education_level: formData.educationLevel,
                occupation: formData.occupation,
                languages: formData.languages,
                email: formData.email,
                email_verified: formData.emailVerified,
                mobile: formData.mobile,
                mobile_verified: formData.mobileVerified,
                profile_img: formData.profileImg,
                avatar_type: formData.avatarType,
                preset_avatar_id: formData.presetAvatarId,
                step: currentStep,
                completed: completed
              }])
              .select()
              .single();

            if (error) {
              console.error("Supabase insert error:", error);
              setSyncStatus('error');
            } else if (data) {
              setProfileId(data.id);
              localStorage.setItem('eve_active_profile_id', data.id);
              setSyncStatus('synced');
            }
          }
        } else {
          // High-fidelity fallback Database simulation
          if (profileId) {
            await mockSupabaseDb.updateProfile(profileId, { ...formData, step: currentStep, completed });
          } else {
            const { data } = await mockSupabaseDb.insertProfile({ ...formData, step: currentStep, completed });
            if (data?.id) {
              setProfileId(data.id);
            }
          }
          setSyncStatus('synced');
        }
      } catch (err) {
        console.error("Database persistence failure:", err);
        setSyncStatus('error');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData, currentStep, completed, activeSyncSimulation]);

  // Email automated verification check simulation:
  // Instantly switches emailVerified to true 1.5 seconds after a correct email syntax matches
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && emailRegex.test(formData.email)) {
      if (!formData.emailVerified) {
        setEmailCheckLoading(true);
        const timer = setTimeout(() => {
          setEmailCheckLoading(false);
          setFormData(prev => ({ ...prev, emailVerified: true }));
          triggerToast("Email security check cleared ✔");
        }, 1500);
        return () => clearTimeout(timer);
      }
    } else {
      if (formData.emailVerified) {
        setFormData(prev => ({ ...prev, emailVerified: false }));
      }
    }
  }, [formData.email]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Helper updates: full name automatically update preferred name
  const handleFullNameChange = (name: string) => {
    setFormData(prev => {
      const updated = { ...prev, fullName: name };
      if (!userHasEditedPreferredName) {
        const firstWord = name.trim().split(/\s+/)[0] || '';
        updated.preferredName = firstWord;
      }
      return updated;
    });
  };

  const handlePreferredNameChange = (pName: string) => {
    setUserHasEditedPreferredName(true);
    setFormData(prev => ({ ...prev, preferredName: pName }));
  };

  // OTP simulation checks
  const handleSendSms = () => {
    if (!formData.mobile || formData.mobile.length < 8) return;
    setOtpDrawerOpen(true);
    setOtpCode('');
    setOtpError(false);
    setOtpSuccess(false);
    triggerToast("Verification coordinates sent! Use code: 1234");
  };

  const handleOtpInput = (code: string) => {
    setOtpCode(code);
    if (code === '1234') {
      setOtpError(false);
      setOtpSuccess(true);
      setTimeout(() => {
        setFormData(prev => ({ ...prev, mobileVerified: true }));
        setOtpDrawerOpen(false);
        triggerToast("Mobile verification successful ✔");
      }, 700);
    } else if (code.length === 4) {
      setOtpError(true);
      setOtpSuccess(false);
    } else {
      setOtpError(false);
    }
  };

  // Country, State, City cascading lists
  const currentCountryObj = locationData.find(c => c.id === formData.country);
  const currentStateObj = currentCountryObj?.states.find(s => s.id === formData.state);

  const countryOptions = locationData.map(c => ({ id: c.id, name: c.name, flag: c.flag }));
  const stateOptions = currentCountryObj ? currentCountryObj.states.map(s => ({ id: s.id, name: s.name })) : [];
  const cityOptions = currentStateObj ? currentStateObj.cities.map(ct => ({ id: ct.id, name: ct.name })) : [];

  const handleCountryChange = (cId: string) => {
    setFormData(prev => ({ 
      ...prev, 
      country: cId, 
      state: '', 
      city: '' 
    }));
  };

  const handleStateChange = (sId: string) => {
    setFormData(prev => ({ 
      ...prev, 
      state: sId, 
      city: '' 
    }));
  };

  const handleCityChange = (ctId: string) => {
    setFormData(prev => ({ ...prev, city: ctId }));
  };

  // Clear state on reset
  const handleReset = () => {
    localStorage.removeItem('eve_onboarding_data');
    localStorage.removeItem('eve_onboarding_step');
    localStorage.removeItem('eve_onboarding_completed');
    localStorage.removeItem('eve_active_profile_id');
    localStorage.removeItem('eve_member_id');
    
    setFormData(initialData);
    setCurrentStep(1);
    setCompleted(false);
    setHasFastReviewPath(false);
    setUserHasEditedPreferredName(false);
    setProfileId('');
    setOtpDrawerOpen(false);
    setMemberId(() => {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const id = `MEM-EVE-${randomNum}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
      localStorage.setItem('eve_member_id', id);
      return id;
    });
    triggerToast("Application reset successfully!");
  };

  // Form validations for each step
  const validateStep = (stepId: number): boolean => {
    const errors: string[] = [];
    
    if (stepId === 2) {
      if (!formData.fullName.trim()) {
        errors.push("Full Name is required.");
      }
      if (!formData.gender) {
        errors.push("Gender preference must be selected.");
      }
    }
    
    if (stepId === 3) {
      if (!formData.ageGroup) {
        errors.push("Age Category must be selected.");
      }
    }
    
    if (stepId === 5) {
      if (!formData.educationLevel) {
        errors.push("Academic path must be selected.");
      }
    }
    
    if (stepId === 6) {
      if (!formData.occupation) {
        errors.push("Occupation role profile must be selected.");
      }
    }
    
    if (stepId === 7) {
      if (formData.languages.length === 0) {
        errors.push("Select at least one fluent language.");
      }
    }

    if (stepId === 8) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email) {
        errors.push("Email address is required.");
      } else if (!emailRegex.test(formData.email)) {
        errors.push("Invalid email format syntax.");
      } else if (!formData.emailVerified) {
        errors.push("Please wait for the email background checks to clear.");
      }

      if (!formData.mobile) {
        errors.push("Mobile phone is required.");
      } else if (formData.mobile.length < 8) {
        errors.push("Invalid mobile number format.");
      } else if (!formData.mobileVerified) {
        errors.push("Mobile number verification is required. Click 'Send Verification SMS' and enter code '1234'.");
      }
    }

    if (stepId === 9) {
      if (!formData.profileImg) {
        errors.push("Please configure or capture a profile image avatar.");
      }
    }

    setFieldErrors(errors);
    return errors.length === 0;
  };

  const handleNext = () => {
    // If we have fast review path active, clicking next jumps back immediately unless there are validation issues
    if (validateStep(currentStep)) {
      setFieldErrors([]);
      
      if (hasFastReviewPath) {
        setCurrentStep(10);
        return;
      }

      if (currentStep < STEPS_COUNT) {
        setCurrentStep((currentStep + 1) as OnboardingStepId);
      } else {
        setCompleted(true);
      }
    }
  };

  const handleBack = () => {
    setFieldErrors([]);
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as OnboardingStepId);
    }
  };

  const handleSkipLocation = () => {
    setFieldErrors([]);
    // Clear location variables to indicate skipped
    setFormData(prev => ({
      ...prev,
      country: '',
      state: '',
      city: ''
    }));
    triggerToast("Location parameters skipped.");
    
    if (hasFastReviewPath) {
      setCurrentStep(10);
    } else {
      setCurrentStep(5);
    }
  };

  const handleEditSection = (stepId: number) => {
    setHasFastReviewPath(true);
    setCurrentStep(stepId as OnboardingStepId);
  };

  const handleReturnToReview = () => {
    if (validateStep(currentStep)) {
      setFieldErrors([]);
      setCurrentStep(10);
    }
  };

  // Persona Badge generation rules
  const generatePersonaDetails = () => {
    const { occupation, ageGroup } = formData;
    const yearsNum = ageGroup === 'under-13' ? 12 : ageGroup === '13-17' ? 16 : ageGroup === '18-24' ? 22 : ageGroup === '25-34' ? 30 : ageGroup === '35-44' ? 40 : 50;
    
    if (occupation === 'developer') {
      if (yearsNum <= 24) {
        return {
          title: "Next-Gen Neo Coder",
          tier: "Mythic Stack Tier",
          theme: "from-cyan-500 to-indigo-600 border-cyan-500",
          textTheme: "text-cyan-500",
          bgOverlay: "bg-cyan-50"
        };
      } else {
        return {
          title: "Senior Systems Architect",
          tier: "Mythic Stack Tier",
          theme: "from-cyan-600 to-indigo-700 border-indigo-600",
          textTheme: "text-indigo-600",
          bgOverlay: "bg-indigo-50"
        };
      }
    } else if (occupation === 'designer') {
      return {
        title: "Visionary Interaction Pioneer",
        tier: "Epic Creative Tier",
        theme: "from-pink-500 to-rose-500 border-pink-400",
        textTheme: "text-pink-600",
        bgOverlay: "bg-pink-50"
      };
    } else if (occupation === 'student') {
      return {
        title: "Sovereign Academic Scholar",
        tier: "Rare Explorer Tier",
        theme: "from-amber-400 to-teal-500 border-amber-400",
        textTheme: "text-amber-600",
        bgOverlay: "bg-amber-50"
      };
    } else if (occupation === 'business-owner') {
      return {
        title: "Strategic Venture Catalyst",
        tier: "Legendary Leader Tier",
        theme: "from-yellow-500 to-orange-600 border-orange-500",
        textTheme: "text-orange-600",
        bgOverlay: "bg-orange-50"
      };
    } else if (occupation === 'teacher') {
      return {
        title: "Empowerment Architect",
        tier: "Divine Sage Tier",
        theme: "from-emerald-400 to-teal-600 border-emerald-500",
        textTheme: "text-emerald-600",
        bgOverlay: "bg-emerald-50"
      };
    } else {
      return {
        title: "EVE Digital Pathfinder",
        tier: "Celestial Citizen Tier",
        theme: "from-purple-500 to-fuchsia-600 border-purple-500",
        textTheme: "text-purple-600",
        bgOverlay: "bg-purple-50"
      };
    }
  };

  const persona = generatePersonaDetails();

  const handleCopyJson = () => {
    const exportData = {
      memberId,
      profileId,
      personalDetails: {
        fullName: formData.fullName,
        preferredName: formData.preferredName,
        gender: formData.gender,
        ageGroup: formData.ageGroup,
      },
      locationCoordinates: {
        country: formData.country,
        state: formData.state,
        city: formData.city,
      },
      backgroundProfile: {
        educationLevel: formData.educationLevel,
        occupation: formData.occupation,
        languages: formData.languages,
      },
      verifications: {
        email: formData.email,
        emailVerified: formData.emailVerified,
        mobile: formData.mobile,
        mobileVerified: formData.mobileVerified
      },
      eveMetadata: {
        assignedTitle: persona.title,
        statusTier: persona.tier,
        avatarType: formData.avatarType
      }
    };

    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2))
      .then(() => triggerToast("Profile JSON copied securely!"))
      .catch((err) => {
        console.error("Copy failed", err);
        triggerToast("Failed to write to clipboard.");
      });
  };

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col items-center justify-center py-6 sm:py-12 overflow-x-hidden font-sans">
      
      {/* 2. BACKDROP ORGANIC BLOB ANIMATIONS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Blue blob: Top-left */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-blue-200/40 blur-[100px] rounded-full animate-blob-1"></div>
        {/* Indigo blob: Bottom-right */}
        <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-200/40 blur-[100px] rounded-full animate-blob-2"></div>
        {/* Purple blob: Center-left */}
        <div className="absolute top-[200px] left-[100px] w-[350px] h-[350px] bg-purple-100/50 blur-[100px] rounded-full animate-blob-3"></div>
      </div>

      {/* Title & Info Bar above smartphone viewport (Desktop Only) */}
      <div className="hidden sm:flex flex-col items-center mb-6 select-none z-10 text-center px-4 max-w-sm">
        <div className="flex items-center gap-2 px-3 py-1 bg-white/70 backdrop-blur rounded-full text-[10px] font-mono border border-slate-200/45 text-slate-500 shadow-sm mb-2.5">
          <Database className="w-3.5 h-3.5 text-blue-500" />
          <span>Configured: {isConfigured ? 'Live Cloud API' : 'High-Fi Sandbox'}</span>
        </div>
        <h1 className="text-2xl font-bold font-display text-slate-900 tracking-tight flex items-center gap-1.5 justify-center">
          ⚡ EVE Onboarding System
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Premium smartphone simulator client-save experience
        </p>
      </div>

      {/* 3. RESPONSIVE CONTAINER WRAPPER */}
      <div className="relative z-10 px-4 w-full flex justify-center items-center">
        
        {/* Smartphone Shell - hidden on small mobile screen sizes to act as normal native mobile page */}
        <div className="w-full max-w-[365px] sm:h-[750px] sm:border-[10px] sm:border-slate-950 sm:rounded-[50px] sm:bg-slate-950 sm:shadow-[0_32px_64px_-12px_rgba(0,0,0,0.15)] sm:flex sm:flex-col sm:justify-between sm:overflow-hidden relative bg-white/75 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl border border-white/65">
          
          {/* Notch and physical speaker (Smartphone Only) */}
          <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-950 rounded-b-xl z-50">
            <div className="w-12 h-1 bg-slate-800 rounded-full mx-auto mt-1.5"></div>
            <div className="absolute right-9 top-1.5 w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
          </div>

          {/* Smartphone Side Buttons Decoration */}
          <div className="hidden sm:block absolute top-[120px] -left-[12px] w-1 h-9 bg-slate-850 rounded-r shadow-md"></div>
          <div className="hidden sm:block absolute top-[165px] -left-[12px] w-1 h-14 bg-slate-850 rounded-r shadow-md"></div>
          <div className="hidden sm:block absolute top-[225px] -left-[12px] w-1 h-14 bg-slate-850 rounded-r shadow-md"></div>
          <div className="hidden sm:block absolute top-[150px] -right-[12px] w-1 h-16 bg-slate-850 rounded-l shadow-md"></div>

          {/* Simulated StatusBar */}
          <div className="flex justify-between items-center px-6 pt-3.5 pb-2 bg-white/40 backdrop-blur-md text-slate-700 font-mono text-[11px] font-bold border-b border-white/50 select-none">
            {/* Left standard hour */}
            <span>11:30</span>
            {/* Right widgets */}
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3 text-slate-700" />
              <Wifi className="w-3.5 h-3.5 text-slate-700" />
              <div className="flex items-center gap-0.5">
                <Battery className="w-4 h-4 text-slate-700" />
                <span className="text-[9px]">100%</span>
              </div>
            </div>
          </div>

          {/* Main Display Body */}
          <div className="flex-1 flex flex-col justify-between overflow-y-auto overflow-x-hidden p-6 sm:pb-4 max-h-[635px] sm:max-h-[645px] bg-white/60 backdrop-blur-md scrollbar-thin">
            
            <AnimatePresence mode="wait">
              {!completed ? (
                <motion.div
                  key={`step-${currentStep}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 flex flex-col justify-between"
                >
                  <div>
                    {/* Header bar metadata */}
                    <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-400 font-mono uppercase tracking-widest">
                      <span>Parameter Set</span>
                      <span className="text-blue-700 bg-blue-100/50 backdrop-blur-xs border border-blue-200/40 px-2 py-0.5 rounded-full text-[10px]">
                        Step {currentStep} of {STEPS_COUNT}
                      </span>
                    </div>

                    {/* Step Title Display */}
                    <div className="mb-4">
                      <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight leading-7">
                        {currentStep === 1 && "Start Onboarding"}
                        {currentStep === 2 && "Personal Details"}
                        {currentStep === 3 && "Age Category"}
                        {currentStep === 4 && "Location Details"}
                        {currentStep === 5 && "Academic Path"}
                        {currentStep === 6 && "Occupation Guild"}
                        {currentStep === 7 && "Fluent Systems"}
                        {currentStep === 8 && "Secure Verification"}
                        {currentStep === 9 && "Face Identification"}
                        {currentStep === 10 && "Confirm Alignment"}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 leading-snug">
                        {currentStep === 1 && "Synchronize coordinates to model EVE interaction parameters."}
                        {currentStep === 2 && "State your authentic naming identity tags so EVE knows you."}
                        {currentStep === 3 && "Determine your lifecycle bracket group category below."}
                        {currentStep === 4 && "Map your regional center locations. Skippable structure active."}
                        {currentStep === 5 && "Acknowledge your highest completed educational track level."}
                        {currentStep === 6 && "Select your guild work environment sector parameters."}
                        {currentStep === 7 && "Declare active speech systems in command (Select at least one)."}
                        {currentStep === 8 && "Activate contacts and clear anti-automation checks."}
                        {currentStep === 9 && "Setup canvas generated, capture vector, or file uploaded credentials."}
                        {currentStep === 10 && "Evaluate parameters closely before committing settings."}
                      </p>
                    </div>

                    {/* Validation Errors Panel */}
                    {fieldErrors.length > 0 && (
                      <div className="mb-4 p-3 bg-rose-50/80 border border-rose-100/60 backdrop-blur-sm rounded-2xl flex items-start gap-2 text-rose-800 text-[11px] leading-tight font-sans animate-bounce">
                        <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">Review Validation Failures:</p>
                          <ul className="list-disc pl-3.5 mt-0.5 space-y-0.5">
                            {fieldErrors.map((err, i) => (
                              <li key={i}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Step Content Rendering */}
                    <div className="mb-6">
                      
                      {/* STEP 1: Welcome Illustration */}
                      {currentStep === 1 && (
                        <div className="space-y-5 text-center mt-3">
                          <OnboardingIllustration step={1} />
                          
                          <div className="glass-card p-4 rounded-2xl text-left bg-white/45 border border-white/50 backdrop-blur-xs">
                            <h3 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1">
                              👋 Dynamic Sandbox Initialized
                            </h3>
                            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2">
                              Identification: {memberId}
                            </p>
                            <p className="text-[11.5px] text-slate-600 leading-relaxed font-sans">
                              EVE is an intelligence portal. This high-end configuration setup secures, classifies, and aligns your professional identity matrix onto active databases instantly.
                            </p>
                          </div>

                          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-2 bg-white/45 border border-white/55 backdrop-blur-xs py-1.5 px-3 rounded-xl w-fit mx-auto">
                            <Lock className="w-3.5 h-3.5 text-blue-500" />
                            <span>Data auto-saves locally instantly</span>
                          </div>
                        </div>
                      )}

                      {/* STEP 2: Personal Info Forms */}
                      {currentStep === 2 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={2} />
                          
                          {/* Inputs */}
                          <div className="text-left" id="full-name-field">
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
                              Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={formData.fullName}
                              onChange={(e) => handleFullNameChange(e.target.value)}
                              placeholder="e.g. Marie Curie"
                              className="w-full px-4 py-3 text-sm rounded-xl border border-white/50 bg-white/45 backdrop-blur-xs focus:bg-white/80 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-150/20 outline-none transition text-slate-900 shadow-inner"
                            />
                          </div>

                          <div className="text-left animate-in fade-in duration-300" id="preferred-name-field">
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
                              Preferred Name
                            </label>
                            <input
                              type="text"
                              value={formData.preferredName}
                              onChange={(e) => handlePreferredNameChange(e.target.value)}
                              placeholder={formData.fullName ? formData.fullName.split(' ')[0] : "e.g. Marie"}
                              className="w-full px-4 py-3 text-sm rounded-xl border border-white/50 bg-white/45 backdrop-blur-xs focus:bg-white/80 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-150/20 outline-none transition text-slate-900 shadow-inner"
                            />
                            {!userHasEditedPreferredName && formData.fullName && (
                              <p className="text-[10px] text-emerald-600 mt-1 font-mono">
                                ✨ Synced dynamically with first name
                              </p>
                            )}
                            <p className="text-[10.5px] text-slate-400 mt-1 leading-snug">
                              If left blank, EVE will address you as "{formData.fullName ? formData.fullName.split(' ')[0] : 'First Name'}"
                            </p>
                          </div>

                          {/* Gender Card Grid Selector */}
                          <div className="text-left" id="gender-selection-field">
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2 font-mono">
                              Gender Preference <span className="text-red-500">*</span>
                            </label>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { val: 'male', label: 'Male', symbol: '♂' },
                                { val: 'female', label: 'Female', symbol: '♀' },
                                { val: 'non-binary', label: 'Non-Binary', symbol: '◈' },
                                { val: 'prefer-not-to-say', label: 'Quiet (...)', symbol: '...' }
                              ].map(item => {
                                const selected = formData.gender === item.val;
                                return (
                                  <button
                                    key={item.val}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, gender: item.val as any }))}
                                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-medium transition duration-200 outline-none text-left backdrop-blur-xs
                                      ${selected 
                                        ? 'border-indigo-500 bg-indigo-100/40 text-indigo-900 shadow-sm ring-2 ring-indigo-200/50' 
                                        : 'border-white/50 bg-white/35 hover:bg-white/65 text-slate-700'
                                      }`}
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <span className="text-indigo-600 font-bold">{item.symbol}</span>
                                      <span>{item.label}</span>
                                    </span>
                                    {selected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: Age Category Grid selection cards */}
                      {currentStep === 3 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={3} />
                          
                          <div className="grid grid-cols-2 gap-2.5">
                            {[
                              { code: 'under-13', text: 'Under 13', subtitle: 'Junior Explorer' },
                              { code: '13-17', text: '13-17', subtitle: 'Sovereign Scholar' },
                              { code: '18-24', text: '18-24', subtitle: 'Striving Academic' },
                              { code: '25-34', text: '25-34', subtitle: 'Working Innovator' },
                              { code: '35-44', text: '35-44', subtitle: 'Strategic Leader' },
                              { code: '45+', text: '45+', subtitle: 'Wise Mentor' }
                            ].map((item) => {
                              const selected = formData.ageGroup === item.code;
                              return (
                                <button
                                  key={item.code}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, ageGroup: item.code as any }))}
                                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 aspect-[16/11] select-none hover:scale-[1.02] active:scale-[0.98] outline-none backdrop-blur-xs
                                    ${selected 
                                      ? 'border-indigo-500 bg-indigo-100/40 ring-2 ring-indigo-200/50' 
                                      : 'border-white/50 bg-white/35 hover:bg-white/65 text-slate-800'
                                    }`}
                                >
                                  <div className="flex justify-between items-start w-full">
                                    <span className="text-xs font-mono font-extrabold text-slate-500 bg-white/45 px-2 py-0.5 rounded border border-white/40">
                                      {item.code}
                                    </span>
                                    {selected && <Check className="w-4 h-4 text-indigo-600 mt-0.5" />}
                                  </div>
                                  <div>
                                    <p className="text-[12.5px] font-bold text-slate-800 tracking-tight leading-tight mt-1">{item.text}</p>
                                    <p className="text-[9.5px] text-slate-400 leading-none truncate mt-0.5 font-sans font-medium">{item.subtitle}</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* STEP 4: Location Parameters Menu */}
                      {currentStep === 4 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={4} />

                          <DropdownSearch
                            idAttr="country-select"
                            options={countryOptions}
                            value={formData.country}
                            onChange={handleCountryChange}
                            placeholder="Connect Country"
                            label="1. Country Station"
                          />

                          <DropdownSearch
                            idAttr="state-select"
                            options={stateOptions}
                            value={formData.state}
                            onChange={handleStateChange}
                            placeholder={formData.country ? "Select State / Region" : "Unavailable — country lock active"}
                            disabled={!formData.country}
                            label="2. Area / State State"
                          />

                          <DropdownSearch
                            idAttr="city-select"
                            options={cityOptions}
                            value={formData.city}
                            onChange={handleCityChange}
                            placeholder={formData.state ? "Select Local Coordinate City" : "Unavailable — state lock active"}
                            disabled={!formData.state}
                            label="3. Direct City Hub"
                          />

                          <div className="bg-blue-50/50 p-2.5 rounded-xl border border-blue-100 text-[10.5px] text-blue-800 leading-normal font-sans">
                            📝 <strong>Coordination lock active:</strong> Region-specific EVE server endpoints will allocate base values automatically.
                          </div>
                        </div>
                      )}

                      {/* STEP 5: Academic Path Vertical Card Deck */}
                      {currentStep === 5 && (
                        <div className="space-y-2.5">
                          <OnboardingIllustration step={5} />
                          
                          <div className="space-y-1.5 max-h-[205px] overflow-y-auto pr-1 scrollbar-thin">
                            {[
                              { val: 'school', text: 'School Student' },
                              { val: 'higher-secondary', text: 'Higher Secondary' },
                              { val: 'diploma', text: 'Diploma Holder' },
                              { val: 'undergraduate', text: 'Undergraduate Program' },
                              { val: 'postgraduate', text: 'Postgraduate Master' },
                              { val: 'professional', text: 'Working Corporate Professional' },
                              { val: 'other', text: 'Other Lifepath Option' }
                            ].map((item) => {
                              const selected = formData.educationLevel === item.val;
                              return (
                                <button
                                  key={item.val}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, educationLevel: item.val as any }))}
                                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs text-left font-semibold transition hover:scale-[1.005] outline-none backdrop-blur-xs
                                    ${selected 
                                      ? 'border-indigo-500 bg-indigo-100/40 text-indigo-950 font-bold shadow-sm' 
                                      : 'border-white/50 bg-white/35 hover:bg-white/65 text-slate-805'
                                    }`}
                                >
                                  <span>{item.text}</span>
                                  {selected && (
                                    <span className="w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center p-0.5">
                                      <Check className="w-3 h-3 text-white" />
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                        {/* STEP 6: Occupation Profile Grid selects with Icons */}
                      {currentStep === 6 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={6} />
                          
                          <div className="grid grid-cols-2 gap-2.5">
                            {[
                              { c: 'student', t: 'Student', icon: GraduationCap },
                              { c: 'developer', t: 'Developer', icon: Code },
                              { c: 'designer', t: 'Designer', icon: Palette },
                              { c: 'teacher', t: 'Teacher', icon: Presentation },
                              { c: 'business-owner', t: 'Venture Owner', icon: Briefcase },
                              { c: 'freelancer', t: 'Freelancer', icon: Laptop },
                              { c: 'job-seeker', t: 'Job Seeker', icon: Search },
                              { c: 'other', t: 'Other Guild', icon: Sparkles }
                            ].map((item) => {
                              const selected = formData.occupation === item.c;
                              const IconComp = item.icon;
                              return (
                                <button
                                  key={item.c}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, occupation: item.c as any }))}
                                  className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition duration-150 hover:scale-[1.01] active:scale-[0.99] outline-none backdrop-blur-xs
                                    ${selected 
                                      ? 'border-indigo-500 bg-indigo-100/40 ring-2 ring-indigo-200/50' 
                                      : 'border-white/50 bg-white/35 hover:bg-white/65 text-slate-800'
                                    }`}
                                >
                                  <div className={`p-2 rounded-xl transition-all ${selected ? 'bg-indigo-600 text-white' : 'bg-white/45 border border-white/55 text-slate-550'}`}>
                                    <IconComp className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-[12.5px] font-bold text-slate-808 leading-tight">{item.t}</p>
                                    <p className="text-[9px] text-slate-400 font-mono italic">Role</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* STEP 7: Language Speech Systems Choice (Checkbox multi-select) */}
                      {currentStep === 7 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={7} />
                          
                          <div className="grid grid-cols-2 gap-2 max-h-[175px] overflow-y-auto pr-1 scrollbar-thin">
                            {[
                              { c: 'English', desc: '🇺🇸 English (Global)' },
                              { c: 'Tamil', desc: '🇮🇳 Tamil (Classical)' },
                              { c: 'Hindi', desc: '🇮🇳 Hindi (Northern)' },
                              { c: 'Telugu', desc: '🇮🇳 Telugu (Southern)' },
                              { c: 'Malayalam', desc: '🇮🇳 Malayalam (Coastal)' },
                              { c: 'Kannada', desc: '🇮🇳 Kannada (Tech Regional)' }
                            ].map((item) => {
                              const checked = formData.languages.includes(item.c);
                              return (
                                <button
                                  key={item.c}
                                  type="button"
                                  onClick={() => {
                                    setFormData(prev => {
                                      const updatedList = prev.languages.includes(item.c)
                                        ? prev.languages.filter(l => l !== item.c)
                                        : [...prev.languages, item.c];
                                      return { ...prev, languages: updatedList };
                                    });
                                  }}
                                  className={`p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition duration-150 outline-none backdrop-blur-xs
                                    ${checked 
                                      ? 'border-purple-500 bg-purple-100/40 text-purple-950 font-bold' 
                                      : 'border-white/50 bg-white/35 hover:bg-white/65 text-slate-805'
                                    }`}
                                >
                                  <span className="truncate">{item.desc}</span>
                                  <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${checked ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-300 bg-white/45'}`}>
                                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] text-slate-400 text-center italic">
                            Requires a minimum of one language preference setup.
                          </p>
                        </div>
                      )}

                      {/* STEP 8: Secure Verification Input & Simulation */}
                      {currentStep === 8 && (
                        <div className="space-y-4">
                          <OnboardingIllustration step={8} />

                          {/* Email Address Section */}
                          <div className="text-left bg-white/45 backdrop-blur-xs p-3 rounded-2xl border border-white/50 shadow-sm">
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">
                                Email Address <span className="text-red-500">*</span>
                              </label>
                              {formData.emailVerified ? (
                                <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-705 bg-emerald-100/55 border border-emerald-200/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3 text-emerald-605" /> Sec Checked
                                </span>
                              ) : (
                                <span className="text-[9px] uppercase font-bold text-slate-400 italic">Unverified syntax</span>
                              )}
                            </div>
                            
                            <div className="relative">
                              <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="e.g. marie.curie@science.org"
                                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-white/50 focus:border-blue-500/80 outline-none bg-white/45 focus:bg-white/80 transition text-slate-850"
                              />
                              <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                            </div>
                            
                            {emailCheckLoading && (
                              <div className="flex items-center gap-1.5 text-[10px] text-blue-500 font-mono mt-1 px-1">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Verifying email syntax check standard...</span>
                              </div>
                            )}
                            {formData.emailVerified && (
                              <p className="text-[10px] text-emerald-600 mt-1 font-mono flex items-center gap-0.5 px-1">
                                <span>✔ Live domain parsed and verified successfully.</span>
                              </p>
                            )}
                          </div>

                          {/* Mobile Phone Verification Section */}
                          <div className="text-left bg-white/45 backdrop-blur-xs p-3 rounded-2xl border border-white/50 shadow-sm">
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">
                                Phone Number <span className="text-red-500">*</span>
                              </label>
                              {formData.mobileVerified ? (
                                <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-750 bg-emerald-100/55 border border-emerald-200/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  ✔ Verified OTP
                                </span>
                              ) : (
                                <span className="text-[9px] uppercase font-bold text-slate-400 italic">OTP Pending</span>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <div className="relative flex-1">
                                <input
                                  type="tel"
                                  value={formData.mobile}
                                  onChange={(e) => setFormData(prev => ({ ...prev, mobile: e.target.value }))}
                                  placeholder="e.g. +91 94285 24060"
                                  className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-white/50 focus:border-blue-500/80 outline-none bg-white/45 focus:bg-white/80 transition text-slate-850"
                                />
                                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                              </div>
                              <button
                                type="button"
                                onClick={handleSendSms}
                                disabled={!formData.mobile || formData.mobile.length < 8 || formData.mobileVerified}
                                className={`text-[10px] font-bold uppercase tracking-wider font-mono px-3 rounded-lg flex items-center justify-center transition
                                  ${formData.mobileVerified
                                    ? 'bg-emerald-100/50 text-emerald-700 border border-emerald-200/40 cursor-not-allowed'
                                    : (!formData.mobile || formData.mobile.length < 8)
                                      ? 'bg-white/30 text-slate-400 border border-white/50 cursor-not-allowed'
                                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                                  }`}
                              >
                                {formData.mobileVerified ? "Linked" : "Send SMS"}
                              </button>
                            </div>

                            {/* SMS OTP Drawer Expand */}
                            {otpDrawerOpen && (
                              <div className="mt-3 p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-2 animate-in slide-in-from-top-2 duration-200">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-semibold text-indigo-950">Confirm Verification SMS code:</span>
                                  <span className="font-mono text-indigo-600 font-extrabold bg-indigo-100/60 px-1.5 py-0.5 rounded">
                                    Hint: 1234
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    maxLength={4}
                                    value={otpCode}
                                    onChange={(e) => handleOtpInput(e.target.value)}
                                    placeholder="Enter 4-digit token code"
                                    className="flex-1 px-3 py-1.5 text-xs text-center font-mono font-bold tracking-widest rounded-lg border border-indigo-250 outline-none bg-white text-slate-850 "
                                  />
                                </div>
                                {otpError && <p className="text-[9.5px] text-rose-600 font-medium">Wrong code. Enter 1234 to clear check.</p>}
                                {otpSuccess && <p className="text-[9.5px] text-emerald-600 font-medium animate-pulse">Checking credentials standard... Success!</p>}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* STEP 9: Profile Avatar Canvas Upload Camera */}
                      {currentStep === 9 && (
                        <div className="space-y-4">
                          <ProfileAvatarSettings
                            profileImg={formData.profileImg}
                            avatarType={formData.avatarType}
                            presetAvatarId={formData.presetAvatarId}
                            onChange={(vals) => {
                              setFormData(prev => ({
                                ...prev,
                                profileImg: vals.profileImg,
                                avatarType: vals.avatarType,
                                presetAvatarId: vals.presetAvatarId
                              }));
                            }}
                          />
                        </div>
                      )}
                                            {/* STEP 10: Final Preview / Fast Review Dashboard */}
                      {currentStep === 10 && (
                        <div className="space-y-3.5 text-left text-xs text-slate-800">
                          <p className="text-[11.5px] text-slate-600 text-center leading-relaxed mb-1 bg-blue-100/50 p-2.5 rounded-2xl border border-blue-200/40 backdrop-blur-xs">
                            ✨ <strong>EVE Matrix ready.</strong> Review entries or click "Edit" to dynamically modify coordinate values before establishing authorization.
                          </p>

                          <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1 scrollbar-thin">
                            {/* Personal Details Row */}
                            <div className="bg-white/45 p-2.5 rounded-xl border border-white/50 backdrop-blur-xs flex justify-between items-start gap-2 shadow-xs">
                              <div className="flex gap-2">
                                <User className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <h4 className="font-bold text-slate-900 text-[11px]">Primary Identity</h4>
                                  <p className="text-[10.5px] text-slate-700 font-mono mt-0.5 leading-tight">{formData.fullName || "—"}</p>
                                  <p className="text-[10px] text-slate-400 mt-0.5">Gender: {formData.gender || "—"} | Age: {formData.ageGroup || "—"}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditSection(2)}
                                className="text-[10px] underline hover:text-blue-600 font-mono text-slate-400 hover:text-slate-600 uppercase font-extrabold tracking-widest cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/50 transition duration-150"
                              >
                                Edit
                              </button>
                            </div>

                            {/* Location Details Row */}
                            <div className="bg-white/45 p-2.5 rounded-xl border border-white/50 backdrop-blur-xs flex justify-between items-start gap-2 shadow-xs">
                              <div className="flex gap-2">
                                <MapPin className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <h4 className="font-bold text-slate-900 text-[11px]">Hub Coordinates</h4>
                                  <p className="text-[10.5px] text-slate-700 font-mono mt-0.5 leading-tight">
                                    {formData.country ? `${formData.city || '(Not Selected)'}, ${formData.state}, ${formData.country.toUpperCase()}` : "Skipped Center Options"}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditSection(4)}
                                className="text-[10px] underline hover:text-blue-600 font-mono text-slate-400 hover:text-slate-600 uppercase font-extrabold tracking-widest cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/50 transition duration-150"
                              >
                                Edit
                              </button>
                            </div>

                            {/* Education & Work Grid Row */}
                            <div className="bg-white/45 p-2.5 rounded-xl border border-white/50 backdrop-blur-xs flex justify-between items-start gap-2 shadow-xs">
                              <div className="flex gap-2">
                                <GraduationCap className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <h4 className="font-bold text-slate-900 text-[11px]">Education & Job</h4>
                                  <p className="text-[10.5px] text-slate-700 font-mono mt-0.5 leading-tight">Level: {formData.educationLevel || "—"}</p>
                                  <p className="text-[10px] text-slate-405 mt-0.5">Role Sectors: {formData.occupation || "—"}</p>
                                  <p className="text-[10px] text-slate-450">Speech Standard: {formData.languages?.join(', ') || "—"}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditSection(5)}
                                className="text-[10px] underline hover:text-blue-600 font-mono text-slate-400 hover:text-slate-600 uppercase font-extrabold tracking-widest cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/50 transition duration-150"
                              >
                                Edit
                              </button>
                            </div>

                            {/* Security Verification Row */}
                            <div className="bg-white/45 p-2.5 rounded-xl border border-white/50 backdrop-blur-xs flex justify-between items-start gap-2 shadow-xs">
                              <div className="flex gap-2">
                                <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <h4 className="font-bold text-slate-900 text-[11px]">Identity Cleared</h4>
                                  <p className="text-[10px] text-slate-700 mt-0.5 leading-tight truncate max-w-[180px]">{formData.email}</p>
                                  <p className="text-[10px] text-slate-700 leading-tight">{formData.mobile}</p>
                                  <div className="flex gap-1.5 mt-1">
                                    <span className="text-[8.5px] bg-emerald-100/60 text-emerald-800 border border-emerald-250/30 font-mono uppercase px-1 py-0.2 rounded font-semibold">Checks Cleared ✔</span>
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditSection(8)}
                                className="text-[10px] underline hover:text-blue-600 font-mono text-slate-400 hover:text-slate-600 uppercase font-extrabold tracking-widest cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/50 transition duration-150"
                              >
                                Edit
                              </button>
                            </div>

                            {/* Avatar Identity Matrix */}
                            <div className="bg-white/45 p-2.5 rounded-xl border border-white/50 backdrop-blur-xs flex justify-between items-start gap-2 shadow-xs">
                              <div className="flex gap-2">
                                <span className="text-xl">🎨</span>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-[11px]">Avatar Representation</h4>
                                  <p className="text-[10px] text-slate-700 mt-0.5">Option: {formData.avatarType} loaded</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditSection(9)}
                                className="text-[10px] underline hover:text-blue-600 font-mono text-slate-400 hover:text-slate-600 uppercase font-extrabold tracking-widest cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/50 transition duration-150"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Navigation Control Area */}
                  <div className="border-t border-slate-100 pt-3 select-none">
                    
                    {/* Floating fast review back to step 10 path */}
                    {hasFastReviewPath && currentStep !== 10 && (
                      <button
                        type="button"
                        onClick={handleReturnToReview}
                        className="w-full mb-3.5 py-2 px-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-250/50 text-[11px] font-bold shadow-xs hover:bg-emerald-100 flex items-center justify-center gap-1 hover:scale-[1.01] active:scale-[0.99] transition duration-150 cursor-pointer"
                      >
                        ⚡ Return to Alignment (Step 10)
                      </button>
                    )}

                    <div className="flex items-center justify-between gap-3">
                      
                      {/* Left Action Button (Back or Skip) */}
                      {currentStep > 1 ? (
                        currentStep === 4 ? (
                          <button
                            type="button"
                            onClick={handleSkipLocation}
                            className="flex-1 py-3 text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-2xl outline-none active:scale-95 transition-all cursor-pointer text-center"
                          >
                            Skip Coordinates
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleBack}
                            className="flex-1 py-3 text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-2xl outline-none active:scale-95 transition-all cursor-pointer text-center"
                          >
                            Back
                          </button>
                        )
                      ) : (
                        // Placeholder block to retain 3-col balance when back button is hidden in step 1
                        <div className="flex-1"></div>
                      )}

                      {/* Center Indicators */}
                      <div className="flex items-center gap-1.5 justify-center py-2">
                        {Array.from({ length: STEPS_COUNT }).map((_, i) => {
                          const stepNum = i + 1;
                          const isActive = currentStep === stepNum;
                          const isVisited = currentStep > stepNum;
                          return (
                            <div
                              key={i}
                              className={`h-2.5 rounded-full transition-all duration-300
                                ${isActive 
                                  ? 'w-6 bg-blue-600' 
                                  : isVisited 
                                    ? 'w-2 bg-blue-400' 
                                    : 'w-2 bg-slate-200'
                                }`}
                            />
                          );
                        })}
                      </div>

                      {/* Right Action Button (Next or Finish) */}
                      <button
                        type="button"
                        onClick={handleNext}
                        className="flex-1 py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 rounded-2xl outline-none active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>
                          {currentStep === 10 ? "Confirm Match" : "Next"}
                        </span>
                        {currentStep < 10 && <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>

                    </div>
                  </div>
                </motion.div>
              ) : (
                
                /* 6. SUCCESS VIEW & PERSONALIZED PERSONA GENERATOR */
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, type: 'spring' }}
                  className="flex-1 flex flex-col justify-between"
                  id="completion-dashboard"
                >
                  <div className="space-y-4">
                    {/* Header check */}
                    <div className="text-center">
                      <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2.5 pulse-glow">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                      </div>
                      <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight leading-none">
                        Alignment Absolute!
                      </h2>
                      <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                        EVE Workspace Configuration complete
                      </p>
                    </div>

                    {/* PERSONALIZED GAMING STYLE BADGE CARD */}
                    <div className={`relative p-4 rounded-3xl border-2 bg-gradient-to-br ${persona.theme} bg-white shadow-xl overflow-hidden select-none`}>
                      {/* background overlay texture */}
                      <div className={`absolute inset-0 opacity-40 mix-blend-multiply ${persona.bgOverlay}`}></div>
                      
                      {/* Inner border trim */}
                      <div className="border border-dashed border-slate-300 p-3.5 rounded-2xl relative bg-white/90 backdrop-blur-xs flex flex-col items-center">
                        
                        <div className="w-full flex justify-between items-center text-[8.5px] font-mono font-extrabold text-slate-400 mb-2.5">
                          <span className="bg-slate-100 px-2 py-0.5 rounded">STATUS_OK</span>
                          <span className="text-slate-500 uppercase tracking-wider">{persona.tier}</span>
                        </div>

                        {/* Centered Large Avatar with Gradient Glow */}
                        <div className="relative mb-3 group">
                          <div className={`absolute inset-0 bg-gradient-to-br ${persona.theme} rounded-full blur-md opacity-55`}></div>
                          <img
                            src={formData.profileImg}
                            alt="EVE Certified Avatar"
                            referrerPolicy="no-referrer"
                            className="relative w-20 h-20 rounded-full object-cover border-2 border-white shadow-sm bg-slate-50"
                          />
                          <div className="absolute -bottom-1 -right-1 bg-indigo-600 text-white rounded-full p-1 border-2 border-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        </div>

                        {/* Title Character Badge */}
                        <span className={`text-[11px] font-bold tracking-widest font-mono uppercase bg-indigo-50 border border-indigo-200 ${persona.textTheme} px-3 py-1 rounded-full shadow-inner mb-2`}>
                          {persona.title}
                        </span>

                        {/* Human Core Info */}
                        <h3 className="text-base font-bold text-slate-900 font-sans tracking-tight">
                          {formData.preferredName || formData.fullName}
                        </h3>
                        
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {formData.city ? `${formData.city}, ${formData.country?.toUpperCase()}` : "Global Network Digital Hub"}
                        </p>

                        {/* Horizontal stats grid */}
                        <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-3.5 border-t border-slate-100 text-center font-mono text-[9px]">
                          <div>
                            <span className="block text-[8px] text-slate-400 font-sans uppercase font-bold tracking-tight">Access ID</span>
                            <span className="font-bold text-slate-700 block truncate max-w-[70px]" title={memberId}>
                              {memberId.split('-').slice(2).join('') || 'EVE-9'}
                            </span>
                          </div>
                          <div className="border-x border-slate-100 px-1">
                            <span className="block text-[8px] text-slate-400 font-sans uppercase font-bold tracking-tight">Occup Guild</span>
                            <span className="font-bold text-slate-700 capitalize">{formData.occupation || "Explorer"}</span>
                          </div>
                          <div>
                            <span className="block text-[8px] text-slate-400 font-sans uppercase font-bold tracking-tight">Database</span>
                            <span className="font-bold text-green-600">ONLINE</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Metadata JSON Copy box summary */}
                    <div className="bg-slate-100 p-3.5 rounded-2xl border border-slate-200/50 text-left font-mono">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10.5px] font-extrabold text-slate-500 tracking-wider">SECURE METADATA TOKEN</span>
                        <span className="text-[8.5px] text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded font-bold">SHA-256</span>
                      </div>
                      <p className="text-[9.5px] text-slate-400 leading-relaxed font-mono select-none">
                        Member session registered successfully globally. Key attributes are locked securely to profile database ID: <span className="text-slate-600 font-extrabold">{profileId || "—"}</span>.
                      </p>
                    </div>

                  </div>

                  {/* Actions buttons */}
                  <div className="mt-6 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-2xl shadow-md text-xs transition active:scale-[0.99] cursor-pointer"
                    >
                      <Copy className="w-4 h-4 text-sky-400" />
                      Copy Profile Metadata JSON
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full flex items-center justify-center gap-1.5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl text-xs transition active:scale-[0.99] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Wizard Flow
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* 7. AUTOSAVE LIVE SYNC FOOTER INDICATOR */}
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-between items-center select-none text-[10px]">
            {/* Sync simulation toggle badge */}
            <button
              onClick={() => {
                setActiveSyncSimulation(!activeSyncSimulation);
                triggerToast(activeSyncSimulation ? "Cloud sync disabled (Simulation Mode: Offline)" : "Cloud sync enabled ✔");
              }}
              title="Click to toggle Network Simulation state"
              className="flex items-center gap-1.5 hover:bg-slate-200/50 px-2 py-0.5 rounded cursor-pointer text-slate-500 transition-colors"
            >
              <Smartphone className={`w-3.5 h-3.5 ${activeSyncSimulation ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className="font-mono text-[9px] uppercase font-bold">Simulator Client</span>
            </button>

            {/* Sync Status Badge */}
            <div className="flex items-center gap-1.5 text-right font-mono text-[9.5px]">
              {syncStatus === 'syncing' && (
                <span className="flex items-center gap-1 text-slate-500 font-medium">
                  <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
                  Syncing with cloud...
                </span>
              )}

              {syncStatus === 'synced' && (
                <span className="flex items-center gap-1 text-emerald-600 font-bold transition-all duration-300">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  Cloud Sync Active
                </span>
              )}

              {syncStatus === 'offline-local' && (
                <span className="flex items-center gap-1 text-slate-400 font-semibold">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                  Saved Locally (Offline)
                </span>
              )}

              {syncStatus === 'error' && (
                <span className="flex items-center gap-1 text-rose-500 font-bold animate-pulse">
                  <XCircle className="w-3 h-3 text-rose-500" />
                  Sync Interrupted
                </span>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Floating Dynamic Toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="fixed bottom-6 z-50 bg-slate-900 text-white border border-slate-800 text-xs py-2 px-4 rounded-full shadow-xl flex items-center gap-2"
          >
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
}
