import { useEffect, useState, useCallback, useRef } from "react";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import { useNavigate } from "react-router-dom";
import LoadingScreen from "../../components/loading-screen/LoadingScreen";
import Navbar from "../../components/navbar/Navbar";
import "./landing.css";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";
const waitForRiveToPaint = (canvas, timeout = 5000) => {
  return new Promise((resolve) => {
    const ctx = canvas.getContext("2d");
    let start = Date.now();

    const check = () => {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

      // Check if at least one pixel is not black
      const hasPainted = pixels.some((value, index) => {
        // skip alpha channel
        if ((index + 1) % 4 === 0) return false;
        return value !== 0;
      });

      if (hasPainted) {
        resolve(true);
      } else if (Date.now() - start > timeout) {
        resolve(false); // fallback if no paint
      } else {
        requestAnimationFrame(check);
      }
    };

    check();
  });
};

const Landing = () => {
  const [animationDuration, setAnimationDuration] = useState(null);
  const [isRiveReady, setIsRiveReady] = useState(false);
  const [isPageReady, setIsPageReady] = useState(false);
  const [isAssetsLoaded, setIsAssetsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);

  const navigate = useNavigate();
  const ANIMATION_NAME = "Scrolltimeline";
  const STATE_MACHINE_NAME = "MainMachine";

  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent;
      const isMobileDevice =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          userAgent
        );
      const isTouchDevice =
        "ontouchstart" in window || navigator.maxTouchPoints > 0;
      setIsMobile(isMobileDevice || isTouchDevice);
    };

    checkMobile();
  }, []);

  const { rive, RiveComponent } = useRive({
    src: "/assets/landing/landing-animation.riv",
    autoplay: true,
    animations: ANIMATION_NAME,
    stateMachines: STATE_MACHINE_NAME,
    isTouchScrollEnabled: true,
    layout: new Layout({
      fit: Fit.Cover,
      alignment: Alignment.BottomCenter,
    }),
    onError: (err) => {
      console.error("Rive load error", err);
      setIsRiveReady(true);
    },
    onStateChange: (event) => {
      if (event.data[0] === "MerchClickState") navigate("/merch");
      if (event.data[0] === "GalleryClickState") navigate("/gallery");
    },
  });
  const handleMenuToggle = useCallback((isOpen) => {
    console.log("Menu toggle:", isOpen);
    setIsMenuOpen(isOpen);
    document.body.classList.toggle("sidebar-open", isOpen);
  }, []);

  const handleResize = useCallback(() => {
    if (!rive || !rive.resizeDrawingSurfaceToCanvas) return;
    if (isMobile && isScrollingRef.current) return;
    requestAnimationFrame(() => {
      if (rive && rive.resizeDrawingSurfaceToCanvas) {
        rive.resizeDrawingSurfaceToCanvas();
      }
    });
  }, [rive, isMobile]);

  useEffect(() => {
    if (rive && rive.loaded && !isRiveReady) {
      rive.pause(ANIMATION_NAME);
      rive.play(STATE_MACHINE_NAME);

      setTimeout(() => {
        if (rive.resizeDrawingSurfaceToCanvas) {
          rive.resizeDrawingSurfaceToCanvas();
        }

        const canvas = document.querySelector("canvas");

        if (canvas) {
          waitForRiveToPaint(canvas).then(() => {
            setIsRiveReady(true);
          });
        } else {
          // fallback if canvas not found
          setIsRiveReady(true);
        }
      }, 100);
    }
  }, [rive, isRiveReady]);

  useEffect(() => {
    if (!rive) return;
    if (isMobile) {
      window.addEventListener("orientationchange", handleResize);
      return () => {
        window.removeEventListener("orientationchange", handleResize);
      };
    } else {
      handleResize();
      window.addEventListener("resize", handleResize);
      window.addEventListener("orientationchange", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("orientationchange", handleResize);
      };
    }
  }, [rive, handleResize, isMobile]);

  useEffect(() => {
    if (!rive || !rive.animator?.animations || !isRiveReady) return;
    const anim = rive.animator.animations.find(
      (a) => a.name === ANIMATION_NAME
    );
    if (!anim) return;
    const duration = anim.animation.duration;
    const fps = anim.animation.fps;
    if (fps === 0) return;
    setAnimationDuration(duration / fps);
  }, [rive, isRiveReady]);

  const handleScroll = useCallback(() => {
    if (!rive || !isRiveReady || animationDuration === null) return;
    if (isMobile) {
      isScrollingRef.current = true;
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 150);
    }
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight;
    const clientHeight = document.documentElement.clientHeight;
    const scrollableHeight = scrollHeight - clientHeight;
    const scrollProgress = Math.min(
      1,
      Math.max(0, scrollTop / scrollableHeight)
    );
    const scrubTime = scrollProgress * animationDuration;
    try {
      rive.scrub(ANIMATION_NAME, scrubTime);
    } catch (err) {
      console.error("Scrub error", err);
    }
  }, [rive, isRiveReady, animationDuration, isMobile]);

  useEffect(() => {
    if (!rive || !isRiveReady || animationDuration === null) return;
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [handleScroll, rive, isRiveReady, animationDuration]);

  const handleAssetsLoadingComplete = useCallback(() => {
    setIsAssetsLoaded(true);
  }, []);

  useEffect(() => {
    if (isAssetsLoaded && isRiveReady) {
      setIsPageReady(true);
    }
  }, [isAssetsLoaded, isRiveReady]);

  return (
    <>
      {!isPageReady && (
        <LoadingScreen
          onLoadingComplete={handleAssetsLoadingComplete}
          customAssets={["/assets/landing/landing-animation.riv"]}
        />
      )}
      <div className={`page-content ${isPageReady ? "" : "hidden"}`}>
        <Navbar
          logoSrc="/assets/navbar/blith logo.svg"
          isLandingPage={false}
          color="#551e00"
          menuItems={MENU_ITEMS}
          onMenuToggle={handleMenuToggle}
        />
        <div className="scroll-container">
          <div className="scroll-content" />
        </div>
        <div className="rive-container">
          <RiveComponent className="rive-component" />
        </div>
        <div className="content-overlay">
          <footer
            className="footer"
            data-no-arcade-interaction="true"
            onWheel={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="social-icons-nl">
              <a
                href="https://www.instagram.com/blithchron_iitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <img src="/assets/merchPage/instagramLogo.png" alt="insta" />
              </a>
              <a
                href="https://www.youtube.com/user/IITGnBlithchron"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <img src="/assets/merchPage/youtubeLogo.png" alt="yt" />
              </a>
              <a
                href="http://x.com/blithchroniitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                <img src="/assets/merchPage/twitterLogo.png" alt="twitter" />
              </a>
              <a
                href="https://www.threads.com/@blithchron_iitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Threads"
              >
                <img src="/assets/merchPage/threadsLogo.png" alt="threads" />
              </a>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
};

export default Landing;
