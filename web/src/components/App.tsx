"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import Dashboard from "./Dashboard";
import Uploader, { CinematicLoader } from "./Uploader";
import Intro from "./Intro";
import { ChatData } from "@/types/chat";
import { API_URL } from "@/lib/constants";
import { sendEvent } from "@/lib/analytics";
import { sample } from "@/data/sampleResponse";

const App = () => {
  const [showUploader, setShowUploader] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [initialSlideIndex, setInitialSlideIndex] = useState(0);
  const [data, setData] = useState<ChatData>({} as ChatData);
  const [showLoader, setShowLoader] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [isSuccessfulPWAInstall, setIsSuccessfulPWAInstall] = useState(false);

  const handleFileUpload = useCallback((file: File | File[]) => {
    const uploadFile = Array.isArray(file) ? file[0] : file;
    if (!uploadFile) return;

    const lower = uploadFile.name.toLowerCase();
    if (!lower.endsWith(".txt") && !lower.endsWith(".zip")) {
      setUploadError("Please upload a .zip or .txt chat export from WhatsApp.");
      return;
    }

    const formData = new FormData();
    formData.append("file", uploadFile);
    setShowLoader(true);
    setShowUploader(false);
    setUploadError(null);
    document.body.style.overflow = "hidden";

    sendEvent("chat_upload_initiated", {
      category: "Chat Upload",
      action: "submit",
      label: "initiated",
    });

    const endpoint = API_URL ? `${API_URL}wrap` : "/api/wrap";

    axios
      .post(endpoint, formData)
      .then((res) => {
        setData(res.data);
        setIsDemo(false);
        setInitialSlideIndex(0);
        setShowLoader(false);
        setShowResults(true);
        document.body.style.overflow = "hidden";
        sendEvent("chat_upload_success", {
          category: "Chat Upload",
          action: "submit",
          label: "success",
        });
      })
      .catch((err) => {
        const detail = err?.response?.data?.detail;
        setShowLoader(false);
        document.body.style.overflow = "auto";
        setUploadError(
          typeof detail === "string" && detail.trim()
            ? detail
            : "Could not analyze that file right now. Check your connection or try the Demo Story."
        );
        sendEvent("chat_upload_error", {
          category: "Chat Upload",
          action: "submit",
          label: "error",
        });
      });
  }, []);

  const handleLaunchDemo = useCallback((startSlide = 0) => {
    setUploadError(null);
    setIsDemo(true);
    setData(sample);
    setInitialSlideIndex(startSlide);
    setShowUploader(false);
    setShowResults(true);
    document.body.style.overflow = "hidden";
  }, []);

  const handleCloseResults = useCallback(() => {
    setShowResults(false);
    setInitialSlideIndex(0);
    document.body.style.overflow = "auto";
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsSuccessfulPWAInstall(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  // Listen for files shared via PWA Web Share Target
  useEffect(() => {
    if (navigator.serviceWorker) {
      const handler = (event: MessageEvent) => {
        const { action, file } = (event.data || {}) as {
          action?: string;
          file?: { data: ArrayBuffer; type: string; name: string };
        };
        if (action === "load-image" && file) {
          const fileBlob = new Blob([new Uint8Array(file.data)], { type: file.type });
          const reconstructedFile = new File([fileBlob], file.name, { type: file.type });
          handleFileUpload(reconstructedFile);
        }
      };
      navigator.serviceWorker.addEventListener("message", handler);
      return () => navigator.serviceWorker.removeEventListener("message", handler);
    }
  }, [handleFileUpload]);

  return (
    <div className="min-h-screen bg-[#06060a] text-[#f5f5f7] relative">
      <AnimatePresence mode="wait">
        {showResults ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Dashboard
              chatData={data}
              isDemo={isDemo}
              initialSlide={initialSlideIndex}
              onClose={handleCloseResults}
              onOpenUploader={() => {
                setShowResults(false);
                document.body.style.overflow = "hidden";
                setShowUploader(true);
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Intro
              onFileSelect={handleFileUpload}
              onLaunchDemo={handleLaunchDemo}
              onOpenUploader={() => {
                setUploadError(null);
                setShowUploader(true);
                document.body.style.overflow = "hidden";
              }}
              uploadError={uploadError}
              onDismissError={() => setUploadError(null)}
              deferredPrompt={deferredPrompt}
              isSuccessfulPWAInstall={isSuccessfulPWAInstall}
              setIsSuccessfulPWAInstall={setIsSuccessfulPWAInstall}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Cinematic Unwrapping Loader */}
      <AnimatePresence>
        {showLoader && <CinematicLoader />}
      </AnimatePresence>

      {/* Quick Export & Upload Modal */}
      <AnimatePresence>
        {showUploader && !showLoader && (
          <Uploader
            onFileSelect={handleFileUpload}
            onLaunchDemo={() => handleLaunchDemo(0)}
            onClose={() => {
              setShowUploader(false);
              document.body.style.overflow = "auto";
            }}
            error={uploadError}
            deferredPrompt={deferredPrompt}
            isSuccessfulPWAInstall={isSuccessfulPWAInstall}
            setIsSuccessfulPWAInstall={setIsSuccessfulPWAInstall}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
