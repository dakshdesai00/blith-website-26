import {
  useState,
  useEffect,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import { setBootStage, hideSkipButton } from "../../store/slices/arcadeSlice";
import "./ArcadeScreen.css";

const ArcadeScreen = forwardRef((props, ref) => {
  const [currentText, setCurrentText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const [logoHidden, setLogoHidden] = useState(false);
  const containerRef = useRef(null);
  const textIndex = useRef(0);
  const charIndex = useRef(0);
  const bootTriggered = useRef(false);
  const dispatch = useDispatch();
  const { bootStage, skipAnimation } = useSelector((state) => state.arcade);

  useImperativeHandle(ref, () => ({
    handleExternalScroll: (deltaY) => {
      const container = containerRef.current;
      if (container) {
        container.style.scrollBehavior = "smooth";
        const currentScroll = container.scrollTop;
        const maxScroll = container.scrollHeight - container.clientHeight;
        const newScroll = Math.max(
          0,
          Math.min(maxScroll, currentScroll + deltaY)
        );
        container.scrollTop = newScroll;
        setTimeout(() => {
          if (container) {
            container.style.scrollBehavior = "auto";
          }
        }, 100);
        handleScrollLogic(newScroll);
      }
    },
  }));

  const handleScrollLogic = useCallback(
    (scrollTop) => {
      setShowScrollIndicator(scrollTop < 20);

      if (scrollTop > 50 && !logoHidden) {
        setLogoHidden(true);
      } else if (scrollTop <= 50 && logoHidden) {
        setLogoHidden(false);
      }

      if (
        scrollTop > 100 &&
        bootStage === "initial" &&
        !bootTriggered.current
      ) {
        bootTriggered.current = true;
        dispatch(setBootStage("booting"));
      }
    },
    [bootStage, logoHidden, dispatch]
  );

  const bootSequence = useCallback(
    () => [
      "> INITIALIZING...",
      "> LOADING BLITHCHRON OS v2.6...",
      "> LAST UPDATED ON 15th April 2025...",
      "------------------------------",
      "ABOUT BLITHCHRON:",
      "Blithchron, the flagship three-day cultural festival of IIT Gandhinagar, serves as a vibrant platform for emerging talent from universities, colleges, and institutes across India.",
      "",
      "Each year, the fest brings together students in a celebration of creativity, competition, and camaraderie, with events like Antarangee (street play), Panache (fashion show), the electrifying rock competition String Theory, the high-energy dance-off Synchronize, and Pronites among many others.",
      "",
      "With a remarkable footfall of over 22,000 students from Ahmedabad, Vadodara, Surat, and Gandhinagar, Blithchron has become one of the most anticipated college festivals in the region.",
      "",
      "------------------------------",
      "PRESS ENTER OR TAP ANYWHERE ON SCREEN TO CONTINUE ",
    ],
    []
  );

  const logoAscii = [
    "██████╗ ██╗     ██╗████████╗██╗  ██╗",
    "██╔══██╗██║     ██║╚══██╔══╝██║  ██║",
    "██████╔╝██║     ██║   ██║   ███████║",
    "██╔══██╗██║     ██║   ██║   ██╔══██║",
    "██████╔╝███████╗██║   ██║   ██║  ██║",
    "╚═════╝ ╚══════╝╚═╝   ╚═╝   ╚═╝  ╚═╝",
    "",
    " ██████╗██╗  ██╗██████╗  ██████╗ ███╗   ██╗",
    "██╔════╝██║  ██║██╔══██╗██╔═══██╗████╗  ██║",
    "██║     ███████║██████╔╝██║   ██║██╔██╗ ██║",
    "██║     ██╔══██║██╔══██╗██║   ██║██║╚██╗██║",
    "╚██████╗██║  ██║██║  ██║╚██████╔╝██║ ╚████║",
    " ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝",
  ];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      handleScrollLogic(container.scrollTop);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScrollLogic]);

  useEffect(() => {
    if (bootStage !== "booting") return;

    const lines = bootSequence();

    if (skipAnimation) {
      setCurrentText(lines.join("\n"));
      textIndex.current = lines.length;
      charIndex.current = 0;
      dispatch(hideSkipButton());
      setTimeout(() => {
        const container = containerRef.current;
        if (container) container.scrollTop = container.scrollHeight;
      }, 0);
      return;
    }

    const interval = setInterval(() => {
      if (textIndex.current >= lines.length) {
        clearInterval(interval);
        dispatch(hideSkipButton());
        return;
      }

      const currentLine = lines[textIndex.current];
      if (charIndex.current <= currentLine.length) {
        setCurrentText((prev) => {
          const split = prev.split("\n");
          while (split.length <= textIndex.current) split.push("");
          split[textIndex.current] = currentLine.substring(
            0,
            charIndex.current
          );
          return split.join("\n");
        });
        charIndex.current++;
        setTimeout(() => {
          const container = containerRef.current;
          if (container) container.scrollTop = container.scrollHeight;
        }, 0);
      } else {
        textIndex.current++;
        charIndex.current = 0;
        setCurrentText((prev) => {
          const isLastLine = textIndex.current >= lines.length;
          return isLastLine ? prev : prev + "\n";
        });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [bootStage, bootSequence, skipAnimation, dispatch]);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (bootStage !== "booting") return;

    const handleEnter = (e) => {
      if (e.key === "Enter" && textIndex.current >= bootSequence().length) {
        dispatch(setBootStage("image"));
      }
    };

    let touchStartY = 0;

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = (e) => {
      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = Math.abs(touchEndY - touchStartY);
      const isTap = deltaY < 10;

      if (isTap && textIndex.current >= bootSequence().length) {
        dispatch(setBootStage("image"));
      }
    };

    window.addEventListener("keydown", handleEnter);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleEnter);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [bootStage, bootSequence, dispatch]);

  return (
    <div ref={containerRef} className="arcade-screen">
      {bootStage === "initial" && (
        <div className="initial-screen">
          <div className={`logo-container ${logoHidden ? "fade-out" : ""}`}>
            {logoAscii.map((line, i) => (
              <div key={i} className="logo-line">
                {line}
              </div>
            ))}
          </div>
          {showScrollIndicator && !logoHidden && (
            <div className="scroll-indicator">
              <div className="scroll-text">SCROLL TO BOOT</div>
            </div>
          )}
        </div>
      )}

      {bootStage === "booting" && (
        <div className="boot-screen">
          <pre className="boot-text">
            {currentText}
            {showCursor && "_"}
          </pre>
        </div>
      )}

      {bootStage === "image" && (
        <div className="image-screen">
          <img
            src="/assets/landing/x-button.png"
            alt="Close"
            className="x-button"
            onClick={() => dispatch(setBootStage("booting"))}
          />
          <img
            src="/assets/landing/temp-map.png"
            alt="Arcade Placeholder"
            className="placeholder-image"
          />
        </div>
      )}
    </div>
  );
});

ArcadeScreen.displayName = "ArcadeScreen";

export default ArcadeScreen;
