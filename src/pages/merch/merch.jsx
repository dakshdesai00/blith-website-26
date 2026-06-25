import { useState, useEffect, useRef } from "react";
import "./merch.css";
import { db, storage } from "../../firebase";
import { motion, AnimatePresence } from "framer-motion";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import Navbar from "../../components/navbar/Navbar";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  OrbitControls,
  PresentationControls,
} from "@react-three/drei";
import LoadingScreen from "../../components/loading-screen/LoadingScreen";
import * as THREE from "three";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";

function isWebkitProblematic() {
  const ua = navigator.userAgent;
  const isIOS = /iP(ad|hone|od)/i.test(ua);
  const isMac = /Macintosh/i.test(ua);
  const isSafari =
    /Safari/i.test(ua) && !/Chrome|CriOS|Edg|OPR|Brave/i.test(ua);
  return isIOS || (isMac && isSafari);
}

function MerchModel({ path, position = [0, 0, 0] }) {
  const gltf = useGLTF(path);
  const modelRef = useRef();
  const centerOffsetRef = useRef(new THREE.Vector3());

  // Compute and apply center offset once
  useEffect(() => {
    if (gltf.scene) {
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const center = new THREE.Vector3();
      box.getCenter(center);
      gltf.scene.position.sub(center); // shift model to origin
      centerOffsetRef.current.copy(center);
    }
  }, [gltf]);

  // Auto-rotate
  useFrame((_, delta) => {
    if (modelRef.current) {
      modelRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={modelRef} position={position}>
      <primitive object={gltf.scene} />
    </group>
  );
}

export default function MerchPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [currentMobileBoard, setCurrentMobileBoard] = useState(0);
  const [currentDesktopBoard, setCurrentDesktopBoard] = useState(0);
  const [merchStyle, setMerchStyle] = useState("Noir");
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastType, setToastType] = useState("success");
  const [toastDuration, setToastDuration] = useState(3000);
  const [submiting, setSubmiting] = useState(false);

  const mobileImages = [
    "/assets/merchPage/board-mobile1.svg",
    "/assets/merchPage/board-mobile2.svg",
    "/assets/merchPage/board-mobile3.svg",
    "/assets/merchPage/board-mobile4.svg",
    "/assets/merchPage/board-mobile5.svg",
    "/assets/merchPage/board-mobile6.svg",
    "/assets/merchPage/board-mobile7.svg",
  ];
  const desktopImages = [
    "/assets/merchPage/board.svg",
    // "/assets/merchPage/board2.svg",
  ];

  const assetsToLoad = [
    "/public/assets/merchPage/floor.png",
    "/public/assets/merchPage/bricks.png",
    "/public/assets/merchPage/popupBackground.png",
    "/public/assets/merchPage/popupContentBackground.png",
    "/assets/merchPage/board-mobile1.svg",
    "/assets/merchPage/board-mobile2.svg",
    "/assets/merchPage/board-mobile3.svg",
    "/assets/merchPage/board-mobile4.svg",
    "/assets/merchPage/board-mobile5.svg",
    "/assets/merchPage/board-mobile6.svg",
    "/assets/merchPage/board-mobile7.svg",
    "/assets/merchPage/board.svg",
    "/assets/merchPage/merch1.glb",
    "/assets/merchPage/merch2.glb",
    "/assets/merchPage/merch3.glb",
    "/assets/merchPage/all black.webp",
    "/assets/merchPage/vine jukebox.webp",
    "/assets/merchPage/vol jukebox.webp",
    "/assets/merchPage/all 3.webp",
    // "/assets/merchPage/board2.svg",
  ];

  // Mobile carousel controls
  const handlePrevMobileImage = () => {
    setCurrentMobileBoard((prev) =>
      prev === 0 ? mobileImages.length - 1 : prev - 1
    );
  };

  const handleNextMobileImage = () => {
    setCurrentMobileBoard((prev) =>
      prev === mobileImages.length - 1 ? 0 : prev + 1
    );
  };

  // Desktop carousel controls
  const handlePrevDesktopImage = () => {
    setCurrentDesktopBoard((prev) =>
      prev === 0 ? desktopImages.length - 1 : prev - 1
    );
  };

  const handleNextDesktopImage = () => {
    setCurrentDesktopBoard((prev) =>
      prev === desktopImages.length - 1 ? 0 : prev + 1
    );
  };

  const footerVariants = {
    hidden: {
      y: 100,
      opacity: 0,
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
        delay: 0.2,
      },
    },
  };

  const showToastNotification = (type, duration = 3000) => {
    setToastType(type);
    setToastDuration(duration);
    setShowToast(true);
  };
  const hideToast = () => {
    setShowToast(false);
  };

  // Toast auto-hide effect
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        hideToast();
      }, toastDuration);
      return () => clearTimeout(timer);
    }
  }, [showToast, toastDuration]);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  // Toast animation variants
  const toastVariants = {
    hidden: {
      x: 400,
      opacity: 0,
      scale: 0.8,
    },
    visible: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        duration: 0.4,
      },
    },
    exit: {
      x: 400,
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    },
  };

  async function submit(e) {
    setSubmiting(true);
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const theme = document.getElementById("merchStyle").value;
    const rollnumber = document.getElementById(
      "roll-number-staff-number"
    ).value;
    const overSized =
      theme === "Jukebox (Oversized)" ||
      theme ===
        "Combo Deal - One Jukebox(Oversized) T-shirt and Vinewood T-shirt - Rs825" ||
      theme ===
        "Combo Deal - One Jukebox(Oversized) T-shirt and Noir T-shirt - Rs825" ||
      theme === "Ultra Blith Deal (All three tshirts) - Rs1200"
        ? document.getElementById("oversized").value
        : "-";
    let size =
      theme === "Jukebox (Oversized)" || theme === "Name 5"
        ? "-"
        : document.getElementById("size")?.value || "-";

    const quantityVal = document.getElementById("quantity").value;
    let downloadLink = "";
    let failed = false;

    const image = document.getElementById("screenshotUpload").files[0];
    const storageRef = ref(storage, `merchPayments/${name} ${Date.now()}`);

    const uploadTask = uploadBytesResumable(storageRef, image);

    try {
      await new Promise((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log("Upload is " + progress + "% done");
          },
          (error) => {
            console.error("Upload failed:", error);
            reject(error);
          },
          () => {
            getDownloadURL(uploadTask.snapshot.ref).then((url) => {
              console.log("File available at", url);
              downloadLink = url;
              resolve();
            });
          }
        );
      });
    } catch (error) {
      failed = true;
      showToastNotification("error", 4000);
      return;
    }

    if (failed) {
      console.log("Upload failed, aborting form submission");
      e.target.reset();
      setQuantity(1);
      setMerchStyle("Noir");
      setShowPopup(false);
      return;
    }

    const data = {
      name,
      email,
      phone,
      theme,
      size,
      quantity: quantityVal,
      rollnumber,
      overSized,
    };

    try {
      const docRef = await addDoc(collection(db, "merchPayments"), {
        ...data,
        downloadLink,
        submittedAt: serverTimestamp(),
      });
      console.log("Document written with ID: ", docRef.id);
      e.target.reset();
      setQuantity(1);
      setMerchStyle("Noir");
      setShowPopup(false);
      showToastNotification("success", 3000);
      setSubmiting(false);
    } catch (e) {
      console.log("Error adding document: ", e);
      e.target.reset();
      setQuantity(1);
      setMerchStyle("Noir");
      setShowPopup(false);
      showToastNotification("error", 4000);
      setSubmiting(false);
    }
  }

  return (
    <>
      {isLoading ? (
        <LoadingScreen
          onLoadingComplete={handleLoadingComplete}
          minDuration={500}
          checkAssets={true}
          customAssets={assetsToLoad}
        />
      ) : (
        <div className={`merchPage`}>
          <AnimatePresence>
            {showToast && (
              <motion.div
                className="toast-container"
                variants={toastVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={hideToast}
              >
                <img
                  src={
                    toastType === "success"
                      ? "/assets/merchPage/form-submitted.png"
                      : "/assets/merchPage/form-error.png"
                  }
                  alt={`Form ${toastType}`}
                  className="toast-image"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`merchPageInnerContainer ${
              showPopup ? "merchPageTinted" : ""
            }`}
          >
            <Navbar
              logoSrc="/assets/navbar/blith logo.svg"
              isLandingPage={false}
              sideImage="/assets/merchPage/central arcade.PNG"
              menuItems={MENU_ITEMS}
              onMenuToggle={(isOpen) => {
                document.body.classList.toggle("sidebar-open", isOpen);
              }}
            />
            <div className="content">
              {isWebkitProblematic() ? (
                <>
                  <div className="desktopCarouselContainer">
                    {/* <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-left.png"
                      style={{ left: "0px" }}
                      alt="Previous"
                      onClick={handlePrevDesktopImage}
                    />*/}
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentDesktopBoard}
                        className="boardImageDesktop"
                        src={desktopImages[currentDesktopBoard]}
                        alt={`Board Desktop ${currentDesktopBoard + 1}`}
                        onClick={() => setShowPopup(true)}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{
                          duration: 0.5,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      />
                    </AnimatePresence>
                    {/* <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-right.png"
                      alt="Next"
                      style={{ right: "0px" }}
                      onClick={handleNextDesktopImage}
                    />*/}
                  </div>
                  <div className="mobileCarouselContainer">
                    <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-left.png"
                      alt="Previous"
                      onClick={handlePrevMobileImage}
                      style={{ left: "2.5%" }}
                    />
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentMobileBoard}
                        className="boardImageMobile"
                        src={mobileImages[currentMobileBoard]}
                        alt={`Board Mobile ${currentMobileBoard + 1}`}
                        onClick={() => {
                          setShowPopup(true);
                          if (currentMobileBoard === 0) {
                            setMerchStyle("Noir");
                          } else if (currentMobileBoard === 1) {
                            setMerchStyle("Vinewood");
                          } else if (currentMobileBoard === 2) {
                            setMerchStyle("Jukebox (Oversized)");
                          } else if (currentMobileBoard === 3) {
                            setMerchStyle(
                              "Combo Deal - Vinewood and Noir - Rs725"
                            );
                          } else if (currentMobileBoard === 4) {
                            setMerchStyle(
                              "Combo Deal - One Jukebox(Oversized) T-shirt and Vinewood T-shirt - Rs825"
                            );
                          } else if (currentMobileBoard === 5) {
                            setMerchStyle(
                              "Combo Deal - One Jukebox(Oversized) T-shirt and Noir T-shirt - Rs825"
                            );
                          } else if (currentMobileBoard === 6) {
                            setMerchStyle(
                              "Ultra Blith Deal (All three tshirts) - Rs1200"
                            );
                          }
                        }}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{
                          duration: 0.5,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      />
                    </AnimatePresence>
                    <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-right.png"
                      alt="Next"
                      onClick={handleNextMobileImage}
                      style={{ right: "2.5%" }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="desktopCarouselContainer">
                    {/* <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-right.png"
                      style={{ left: "0px" }}
                      alt="Previous"
                      onClick={handlePrevDesktopImage}
                    />*/}
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentDesktopBoard}
                        className="boardImageDesktop"
                        src={desktopImages[currentDesktopBoard]}
                        alt={`Board Desktop ${currentDesktopBoard + 1}`}
                        onClick={() => {
                          setShowPopup(true);
                        }}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{
                          duration: 0.5,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      />
                    </AnimatePresence>
                    {/* <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-left.png"
                      alt="Next"
                      style={{ right: "0px" }}
                      onClick={handleNextDesktopImage}
                    />*/}
                  </div>
                  <div className="mobileCarouselContainer">
                    <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-right.png"
                      alt="Previous"
                      onClick={handlePrevMobileImage}
                      style={{ left: "2.5%" }}
                    />

                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentMobileBoard}
                        className="boardImageMobile"
                        src={mobileImages[currentMobileBoard]}
                        alt={`Board Mobile ${currentMobileBoard + 1}`}
                        onClick={() => {
                          setShowPopup(true);
                          if (currentMobileBoard === 0) {
                            setMerchStyle("Noir");
                          } else if (currentMobileBoard === 1) {
                            setMerchStyle("Vinewood");
                          } else if (currentMobileBoard === 2) {
                            setMerchStyle("Jukebox (Oversized)");
                          } else if (currentMobileBoard === 3) {
                            setMerchStyle(
                              "Combo Deal - Vinewood and Noir - Rs725"
                            );
                          } else if (currentMobileBoard === 4) {
                            setMerchStyle(
                              "Combo Deal - One Jukebox(Oversized) T-shirt and Vinewood T-shirt - Rs825"
                            );
                          } else if (currentMobileBoard === 5) {
                            setMerchStyle(
                              "Combo Deal - One Jukebox(Oversized) T-shirt and Noir T-shirt - Rs825"
                            );
                          } else if (currentMobileBoard === 6) {
                            setMerchStyle(
                              "Ultra Blith Deal (All three tshirts) - Rs1200"
                            );
                          }
                        }}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{
                          duration: 0.5,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      />
                    </AnimatePresence>

                    <img
                      className="carouselArrow"
                      src="/assets/merchPage/arrow-left.png"
                      alt="Next"
                      onClick={handleNextMobileImage}
                      style={{ right: "2.5%" }}
                    />
                  </div>
                </>
              )}

              <img
                className="mascotImage"
                src="/assets/merchPage/mascot.png"
                alt="Mascot"
                onClick={() => setShowPopup(true)}
              />
            </div>

            <div className="floor">
              <img
                className="buyNowButton"
                src="assets/merchPage/buyNowButton.svg"
                onClick={() => setShowPopup(true)}
                alt="Buy Now"
              />
              <motion.footer
                className="footer"
                data-no-arcade-interaction="true"
                variants={footerVariants}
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
                    <img
                      src="/assets/merchPage/instagramLogo.png"
                      alt="Instagram"
                    />
                  </a>
                  <a
                    href="https://www.youtube.com/user/IITGnBlithchron"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                  >
                    <img
                      src="/assets/merchPage/youtubeLogo.png"
                      alt="YouTube"
                    />
                  </a>
                  <a
                    href="http://x.com/blithchroniitgn"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Twitter"
                  >
                    <img
                      src="/assets/merchPage/twitterLogo.png"
                      alt="Twitter"
                    />
                  </a>
                  <a
                    href="https://www.threads.com/@blithchron_iitgn"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Threads"
                  >
                    <img
                      src="/assets/merchPage/threadsLogo.png"
                      alt="Threads"
                    />
                  </a>
                </div>
              </motion.footer>
            </div>
          </div>

          {showPopup && (
            <div className="popupSoldout">
              <div className="popupSoldoutInner">
                <div className="popupSoldoutHeader">
                  <p className="popupSoldoutTitle">Notice</p>
                  <img
                    src="/assets/merchPage/closeIcon.png"
                    className="popupSoldoutClose"
                    onClick={() => setShowPopup(false)}
                    alt="Close"
                  />
                </div>
                <div className="popupSoldoutContent">
                  <p>We are sold out.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
