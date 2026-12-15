import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { SAIProvider } from "@/contexts/SAIContext";
import { MicrophoneProvider } from "@/contexts/MicrophoneContext";
import { VoiceSettingsProvider } from "@/contexts/VoiceSettingsContext";
import { EmotionalStateProvider } from "@/contexts/EmotionalStateContext";
import { SupportMapProvider } from "@/contexts/SupportMapContext";
import { SelfStartProvider } from "@/contexts/SelfStartContext";
import { SpeechOnlyProvider } from "@/contexts/SpeechOnlyContext";
import { ServiceDogProvider } from "@/contexts/ServiceDogContext";
import { SAINarratorProvider } from "@/contexts/SAINarratorContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { SAIDailyEngineProvider } from "@/contexts/SAIDailyEngineContext";
import { TourProvider } from "@/components/tour/TourProvider";
import { GlobalMicButton } from "@/components/voice/GlobalMicButton";
import { MicrophoneActivationPrompt } from "@/components/voice/MicrophoneWarningDialog";
import { CompanionCheckIn } from "@/components/companion/CompanionCheckIn";
import { PendingRoutinePopup } from "@/components/routines/PendingRoutinePopup";
import { OfflineStatusBanner } from "@/components/offline/OfflineStatusBanner";
import { StateEngineProvider } from "@/engine/StateEngineContext";
import { StateDebugCycler } from "@/engine/StateDebugCycler";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import SAIRoom from "./pages/SAIRoom";
import SAIChat from "./pages/SAIChat";
import Settings from "./pages/Settings";
import Watcher from "./pages/Watcher";

// Onboarding Pages - New Flow
import WaitingRoom from "./pages/onboarding/WaitingRoom";
import SecurityBriefing from "./pages/onboarding/SecurityBriefing";
import Assessment from "./pages/onboarding/Assessment";
import SafetyPlan from "./pages/onboarding/SafetyPlan";
import OfficeExit from "./pages/onboarding/OfficeExit";
import HomeEntrance from "./pages/onboarding/HomeEntrance";
import PlayRoom from "./pages/PlayRoom";
import BedroomHome from "./pages/BedroomHome";
import SAIHome from "./pages/SAIHome";
import BeachScene from "./pages/BeachScene";
import ForestScene from "./pages/ForestScene";

// Six-room system
import LivingRoom from "./pages/rooms/LivingRoom";
import Playroom from "./pages/rooms/Playroom";
import ToolsSuite from "./pages/rooms/ToolsSuite";
import Advocacy from "./pages/rooms/Advocacy";
import SettingsRoom, { applyPrefs, loadPrefs } from "./pages/rooms/SettingsRoom";
import InnerSanctum from "./pages/rooms/InnerSanctum";
import Bedroom from "./pages/Bedroom";
import ConsentIntake from "./pages/onboarding/ConsentIntake";
import Orientation from "./pages/Orientation";
import SupportResourceRoom from "./pages/SupportResourceRoom";

// Apply saved comfort preferences before first paint of the tree
applyPrefs(loadPrefs());


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AccessibilityProvider>
      <StateEngineProvider>
      <SAIProvider>
        <EmotionalStateProvider>
          <SupportMapProvider>
            <MicrophoneProvider>
              <VoiceSettingsProvider>
                <SpeechOnlyProvider>
                  <SelfStartProvider>
                    <ServiceDogProvider>
                      <SAINarratorProvider>
                        <SAIDailyEngineProvider>
                          <TooltipProvider>
                          <Toaster />
                          <Sonner />
                          <BrowserRouter>
                            <TourProvider>
                              {/* Global floating mic — rendered before routes so the
                                  page's SOS button stays last in tab order */}
                              <GlobalMicButton variant="floating" />
                              {/* Keep development controls before page SOS in tab order. */}
                              {import.meta.env.DEV && <StateDebugCycler />}
                              <Routes>
                                {/* Main entry - logo splash */}
                                <Route path="/" element={<Index />} />
                                
                                {/* New onboarding flow */}
                                <Route path="/onboarding/waiting-room" element={<WaitingRoom />} />
                                <Route path="/onboarding/security" element={<SecurityBriefing />} />
                                <Route path="/onboarding/assessment" element={<Navigate to="/onboarding/safety-plan" replace />} />
                                <Route path="/onboarding/intake" element={<ConsentIntake />} />
                                <Route path="/orientation" element={<Orientation />} />
                                <Route path="/support" element={<SupportResourceRoom />} />
                                <Route path="/onboarding/safety-plan" element={<SafetyPlan />} />
                                <Route path="/onboarding/exit" element={<OfficeExit />} />
                                <Route path="/onboarding/play-room" element={<PlayRoom />} />
                                <Route path="/onboarding/home-entrance" element={<HomeEntrance />} />
                                
                                {/* Six-room system */}
                                <Route path="/living-room" element={<LivingRoom />} />
                                <Route path="/playroom" element={<Playroom />} />
                                <Route path="/tools" element={<ToolsSuite />} />
                                <Route path="/advocacy" element={<Advocacy />} />
                                <Route path="/settings" element={<SettingsRoom />} />
                                <Route path="/bedroom" element={<Bedroom />} />
                                <Route path="/bedroom/private" element={<InnerSanctum />} />

                                {/* Home room aliases */}
                                <Route path="/ocean" element={<BeachScene />} />
                                <Route path="/cabin" element={<SettingsRoom />} />

                                {/* Main app */}
                                <Route path="/sai-room" element={<SAIHome />} />
                                <Route path="/sai-home" element={<SAIHome />} />
                                <Route path="/dashboard" element={<Dashboard />} />
                                <Route path="/chat" element={<SAIChat />} />
                                <Route path="/settings/advanced" element={<Settings />} />
                                <Route path="/house" element={<SAIRoom />} />
                                <Route path="/legacy-bedroom" element={<BedroomHome />} />
                                <Route path="/watcher" element={<Watcher />} />
                                <Route path="/beach" element={<BeachScene />} />
                                <Route path="/forest" element={<ForestScene />} />

                                
                                {/* Catch-all */}
                                <Route path="*" element={<NotFound />} />
                              </Routes>
                              
                              {/* Companion check-in */}
                              <CompanionCheckIn />
                              
                              {/* Pending routine popups */}
                              <PendingRoutinePopup />
                              
                              {/* Offline status banner */}
                              <OfflineStatusBanner />
                              
                              {/* Microphone activation prompt */}
                              <MicrophoneActivationPrompt />

                            </TourProvider>
                          </BrowserRouter>
                          </TooltipProvider>
                        </SAIDailyEngineProvider>
                      </SAINarratorProvider>
                    </ServiceDogProvider>
                  </SelfStartProvider>
                </SpeechOnlyProvider>
              </VoiceSettingsProvider>
            </MicrophoneProvider>
          </SupportMapProvider>
        </EmotionalStateProvider>
      </SAIProvider>
      </StateEngineProvider>
    </AccessibilityProvider>
  </QueryClientProvider>
);

export default App;
