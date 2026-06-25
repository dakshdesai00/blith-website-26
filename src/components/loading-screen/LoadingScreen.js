import { useState, useEffect } from "react";
import "./LoadingScreen.css";

const translations = [
  "Blithchron",
  "ब्लिथक्रोन",
  "Blithchron",
  "બબ્લિથક્રોન",
  "Blithchron",
  "বব্লিথক্রোন",
  "Blithchron",
  "ବ୍ଲିଥ୍ରନ୍ |",
  "Blithchron",
  "బ్లిత్క్రోన్",
  "Blithchron",
  "பிளித்க்ரோன்",
  "Blithchron",
  "بلیتھکرون",
  "Blithchron",
  "ಬ್ಲಿತ್ಕ್ರಾನ್",
  "Blithchron",
  "ਬਲਿਥਕ੍ਰੋਨ",
  "Blithchron",
];

export default function LoadingScreen({
  onLoadingComplete, // This will now be `handleAssetsLoadingComplete`
  minDuration = 1000,
  checkAssets = true,
  customAssets = [],
}) {
  const [textIndex, setTextIndex] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const [assetsLoaded, setAssetsLoaded] = useState(!checkAssets);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    const textInterval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % translations.length);
    }, 100);

    return () => clearInterval(textInterval);
  }, []);

  useEffect(() => {
    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, minDuration);

    return () => clearTimeout(minTimer);
  }, [minDuration]);

  useEffect(() => {
    if (!checkAssets) {
      setAssetsLoaded(true);
      return;
    }

    const checkGenericAssets = () => {
      const promises = [];
      const images = document.querySelectorAll("img");
      const imagePromises = Array.from(images).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      });

      const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
      const stylesheetPromises = Array.from(stylesheets).map((link) => {
        if (link.sheet) return Promise.resolve();
        return new Promise((resolve) => {
          link.addEventListener("load", resolve, { once: true });
          link.addEventListener("error", resolve, { once: true });
        });
      });

      const customAssetPromises = customAssets.map((url) => {
        return new Promise((resolve) => {
          if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = url;
          } else {
            fetch(url, { method: "HEAD" })
              .then(() => resolve())
              .catch(() => resolve());
          }
        });
      });

      promises.push(
        ...imagePromises,
        ...stylesheetPromises,
        ...customAssetPromises,
      );

      if (promises.length === 0) {
        setAssetsLoaded(true);
        return;
      }

      Promise.allSettled(promises).then(() => {
        setAssetsLoaded(true);
      });
    };

    checkGenericAssets();
    const handleLoad = () => {
      setAssetsLoaded(true);
    };

    window.addEventListener("load", handleLoad);
    return () => window.removeEventListener("load", handleLoad);
  }, [checkAssets, customAssets]);

  useEffect(() => {
    // The loading screen now only needs to wait for its own assets to load and minimum time to pass.
    if (assetsLoaded && minTimeElapsed) {
      setFadeOut(true);
      setTimeout(() => {
        onLoadingComplete(); // Call the parent's handler
      }, 500); // Must match the CSS transition duration
    }
  }, [assetsLoaded, minTimeElapsed, onLoadingComplete]);

  return (
    <div className={`loading-screen ${fadeOut ? "fade-out" : ""}`}>
      <div className="loading-content">
        <img
          src="/assets/loading-screen/iit gn.webp"
          alt="IITGN Logo"
          className="iitgn-logo-centered"
        />
        <div className="presents-text">Presents</div>
        <div className="blithchron-text-wrapper">
          <h1 className="blithchron-text">{translations[textIndex]}</h1>
        </div>
      </div>
    </div>
  );
}
