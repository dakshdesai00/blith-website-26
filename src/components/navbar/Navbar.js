import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiMenuAlt3 } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import { MdOutlineExplore } from "react-icons/md";
import { IoExitOutline } from "react-icons/io5";
import "./Navbar.css";
import { Link } from "react-router-dom";

const Navbar = ({
  logoSrc,
  logoAlt = "Logo",
  onMenuToggle,
  menuItems = [],
  sideImage = null,
  sideImageAlt = "Side Image",
  isLandingPage = false,
  showExploreButton = false,
  color = "white",
  onExploreClick,
  onExitClick,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        isMenuOpen
      ) {
        setIsMenuOpen(false);
        if (onMenuToggle) onMenuToggle(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen, onMenuToggle]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isMenuOpen) return;

      switch (event.key) {
        case "ArrowUp":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : menuItems.length - 1,
          );
          break;
        case "ArrowDown":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev < menuItems.length - 1 ? prev + 1 : 0,
          );
          break;
        case "Enter":
          event.preventDefault();
          if (menuItems[selectedIndex]) {
            const item = menuItems[selectedIndex];
            if (item.onClick) item.onClick();
            setIsMenuOpen(false);
            if (onMenuToggle) onMenuToggle(false);
          }
          break;
        case "Escape":
          setIsMenuOpen(false);
          if (onMenuToggle) onMenuToggle(false);
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, selectedIndex, menuItems, onMenuToggle]);

  const toggleMenu = () => {
    const newState = !isMenuOpen;
    setIsMenuOpen(newState);
    setSelectedIndex(0);
    if (onMenuToggle) {
      onMenuToggle(newState);
    }
  };

  const navbarVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: 0.2,
      },
    },
  };

  const rightSideVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 20,
        delay: 0.7,
      },
    },
  };

  const hamburgerVariants = {
    hover: {
      scale: 1.1,
      transition: { duration: 0.2 },
    },
    tap: {
      scale: 0.95,
      transition: { duration: 0.1 },
    },
  };

  const sideImageVariants = {
    hover: {
      scale: 1.05,
      transition: { duration: 0.2 },
    },
    tap: {
      scale: 0.95,
      transition: { duration: 0.1 },
    },
  };

  const exploreButtonVariants = {
    hover: {
      scale: 1.1,
      transition: { duration: 0.2 },
    },
    tap: {
      scale: 0.95,
      transition: { duration: 0.1 },
    },
  };

  const backdropVariants = {
    hidden: {
      opacity: 0,
      transition: { duration: 0.3 },
    },
    visible: {
      opacity: 1,
      transition: { duration: 0.3 },
    },
  };

  const sidebarVariants = {
    hidden: {
      x: "100%",
      transition: {
        duration: 0.4,
        ease: "easeInOut",
      },
    },
    visible: {
      x: 0,
      transition: {
        duration: 0.4,
        ease: "easeInOut",
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const menuItemVariants = {
    hidden: {
      opacity: 0,
      x: 30,
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
  };

  return (
    <>
      <motion.nav
        className="navbar"
        variants={navbarVariants}
        initial="hidden"
        animate="visible"
      >
        <Link className="blith-logo-container" to="/">
          {color === "#551e00" ? (
            <img
              src="/assets/navbar/blith-logo-brown.svg"
              alt={logoAlt}
              className="blith-logo-image"
              style={{ color: color }}
            />
          ) : (
            <img
              src={logoSrc}
              alt={logoAlt}
              className="blith-logo-image"
              style={{ color: color }}
            />
          )}
        </Link>
        <motion.div
          className="right-side-container"
          variants={rightSideVariants}
        >
          {isLandingPage ? (
            <>
              <motion.div
                className="navbar-explore-button-container"
                variants={exploreButtonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <motion.button
                  className="navbar-explore-button"
                  onClick={showExploreButton ? onExploreClick : onExitClick}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {showExploreButton ? (
                    <>
                      <MdOutlineExplore className="navbar-explore-icon" />
                    </>
                  ) : (
                    <>
                      <IoExitOutline className="navbar-explore-icon" />
                    </>
                  )}
                </motion.button>
              </motion.div>
              <div className="hamburger-container">
                <motion.button
                  className={`hamburger-button ${isMenuOpen ? "active" : ""}`}
                  onClick={toggleMenu}
                  aria-label="Toggle menu"
                  variants={hamburgerVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  <motion.div
                    animate={{ rotate: isMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {isMenuOpen ? (
                      <IoClose
                        className="hamburger-icon"
                        style={{ color: color || "white" }}
                      />
                    ) : (
                      <HiMenuAlt3
                        className="hamburger-icon"
                        style={{ color: color || "white" }}
                      />
                    )}
                  </motion.div>
                </motion.button>
              </div>
            </>
          ) : (
            <>
              {sideImage && (
                <motion.div
                  className="side-image-container"
                  variants={sideImageVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  <img
                    src={sideImage}
                    alt={sideImageAlt}
                    className="side-image"
                  />
                </motion.div>
              )}

              <div className="hamburger-container-retro">
                <motion.button
                  className={`hamburger-button-retro ${isMenuOpen ? "active" : ""}`}
                  onClick={toggleMenu}
                  aria-label="Toggle menu"
                  variants={hamburgerVariants}
                  whileHover="hover"
                  whileTap="tap"
                  style={{ color: color || "white" }}
                >
                  <motion.div
                    animate={{ rotate: isMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {!isMenuOpen && <HiMenuAlt3 className="hamburger-icon" />}
                  </motion.div>
                </motion.button>
              </div>
            </>
          )}
        </motion.div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && isLandingPage && (
          <>
            <motion.div
              className="simple-backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            />

            <motion.div
              ref={sidebarRef}
              className="simple-retro-menu"
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <div className="simple-header">
                <div className="simple-title">
                  <span className="simple-menu-text">Blithchron'26</span>
                </div>
                <motion.button
                  className="simple-close-btn"
                  onClick={toggleMenu}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <span className="simple-menu-text">×</span>
                </motion.button>
              </div>

              <nav className="simple-nav">
                <ul className="simple-menu-list">
                  {menuItems.map((item, index) => (
                    <motion.li
                      key={index}
                      className={`simple-menu-item ${
                        selectedIndex === index ? "selected" : ""
                      }`}
                      variants={menuItemVariants}
                      onMouseEnter={() => setSelectedIndex(index)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Link
                        to={item.href}
                        className="simple-link"
                        onClick={(e) => {
                          if (item.onClick) item.onClick(e);
                          setIsMenuOpen(false);
                          if (onMenuToggle) onMenuToggle(false);
                        }}
                      >
                        <span className="simple-menu-text">{item.label}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <div className="simple-footer">
                <div className="simple-controls">
                  <span className="simple-menu-text small">
                    Use ↑↓ to navigate • Enter to select
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}

        {isMenuOpen && !isLandingPage && (
          <>
            <>
              <motion.div
                className="mc-backdrop"
                variants={backdropVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              />
              <motion.div
                ref={sidebarRef}
                className="mc-menu"
                variants={sidebarVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <div className="mc-header">
                  <div className="mc-title">BlithChron'26</div>
                  <motion.button
                    className="mc-close"
                    onClick={toggleMenu}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    ×
                  </motion.button>
                </div>
                <ul className="mc-menu-list">
                  {menuItems.map((item, index) => (
                    <motion.li
                      key={index}
                      className={`mc-menu-item ${
                        selectedIndex === index ? "selected" : ""
                      }`}
                      variants={menuItemVariants}
                      onMouseEnter={() => setSelectedIndex(index)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Link
                        to={item.href}
                        className="mc-link"
                        onClick={(e) => {
                          if (item.onClick) item.onClick(e);
                          setIsMenuOpen(false);
                          if (onMenuToggle) onMenuToggle(false);
                        }}
                      >
                        <span className="mc-text">{item.label}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
