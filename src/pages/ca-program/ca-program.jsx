import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import "./ca-program.css";
import LoadingScreen from "../../components/loading-screen/LoadingScreen";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";
import { auth, db } from "../../firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const CAProgram = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(() => {
    return sessionStorage.getItem("caProgramLoaded") === "true" ? false : true;
  });

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [wrapperTop, setWrapperTop] = useState(0);
  const groundWrapperRef = useRef(null);
  const partnersCarouselRef = useRef(null);
  const [isAutoScroll, setIsAutoScroll] = useState(true);

  // Array of partners
  const partnersList = [
    {
      id: 1,
      image: "/assets/ca-program/crazyfit.png",
      alt: "Partner 1",
      link: "https://crazzyfit.in/",
    },
    {
      id: 2,
      image: "/assets/ca-program/dhruvidelight.png",
      alt: "Partner 2",
      link: "https://www.instagram.com/dhruviidelights?igsh=eHNrMWZ0azJ4eGhl",
    },
    {
      id: 3,
      image: "/assets/ca-program/hh.png",
      alt: "Partner 3",
      link: "https://www.henryharvin.com/?utm_source=google&utm_medium=cpc&utm_campaign=brand_search&sitelink=&gad_source=1&gad_campaignid=11517000125&gclid=CjwKCAiAl-_JBhBjEiwAn3rN7WfUGPwFOYu3XGkojYhqcnbduoi6Jck2SCHYIZTAR4n9VtGZHKCGQhoCAR4QAvD_BwE",
    },
    {
      id: 4,
      image: "/assets/ca-program/wafflecastle.png",
      alt: "Partner 4",
      link: "https://www.wafflecastle.in/",
    },
    {
      id: 5,
      image: "/assets/ca-program/neith.png",
      alt: "Partner 5",
      link: "https://www.instagram.com/neith_byshivani?igsh=MWpzaDc3MzAzNTBwdg==",
    },
    {
      id: 6,
      image: "/assets/ca-program/hoverrobotics.png",
      alt: "Partner 6",
      link: "https://hoverrobotix.com/",
    },
    {
      id: 7,
      image: "/assets/ca-program/mentorx.png",
      alt: "Partner 7",
      link: "https://thementorx.com/webinars/",
    },
    {
      id: 8,
      image: "/assets/ca-program/revup.png",
      alt: "Partner 8",
      link: "https://www.instagram.com/revuplifeskills?igsh=dDZqcno3YWFrMHZ3",
    },
    {
      id: 9,
      image: "/assets/ca-program/lucr8.png",
      alt: "Partner 9",
      link: "",
    },
    {
      id: 10,
      image: "/assets/ca-program/pickle.png",
      alt: "Partner 10",
      link: "https://www.instagram.com/thepicklers.24?igsh=MWQ1Ym1mNjRvZWgzZA==",
    },
    {
      id: 11,
      image: "/assets/ca-program/jasvant.png",
      alt: "Partner 11",
      link: "https://www.jasvantsoap.com",
    },
    {
      id: 12,
      image: "/assets/ca-program/aug.png",
      alt: "Partner 12",
      link: "https://www.instagram.com/aug_gamingclub?igsh=MXgxMHFtY25oY3Y1Mg==",
    },
    {
      id: 13,
      image: "/assets/ca-program/vacay.png",
      alt: "Partner 13",
      link: "https://www.instagram.com/thevacayskin?igsh=Z3lldmhvNjJqMGdp",
    },
    {
      id: 14,
      image: "/assets/ca-program/perfume91.png",
      alt: "Partner 14",
      link: "https://www.instagram.com/perfume.91india?igsh=MTVoODhvbWx2d3NtYg==",
    },
    {
      id: 15,
      image: "/assets/ca-program/crazyplantlady.png",
      alt: "Partner 15",
      link: "https://www.crazyplantladycafe.com/",
    },
  ];

  const handleLoadingComplete = () => {
    sessionStorage.setItem("caProgramLoaded", "true");
    setIsLoading(false);
  };

  // Check auth state on mount
  useEffect(() => {
    const checkAuthState = async () => {
      try {
        const currentUser = auth.currentUser;

        if (currentUser) {
          // User is logged in, check if registered
          const userDocRef = doc(db, "capatners", currentUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            // User is registered, go to dashboard
            navigate("/ca-program/dashboard");
          } else {
            // User is not registered, go to register page
            navigate("/ca-program/register");
          }
        }
        // If not logged in, stay on this page
      } catch (error) {
        console.error("Error checking auth state:", error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuthState();
  }, [navigate]);

  const isResizingRef = useRef(false);

  useEffect(() => {
    const carousel = partnersCarouselRef.current;
    if (!carousel) return;

    let animationFrameId;
    const scrollSpeed = 1;
    let scrollTimeout;
    let isPaused = false;

    const autoScroll = () => {
      if (!isPaused) {
        carousel.scrollLeft += scrollSpeed;

        if (
          carousel.scrollLeft >=
          carousel.scrollWidth - carousel.clientWidth - 5
        ) {
          carousel.scrollLeft = 0;
        }
      }

      animationFrameId = requestAnimationFrame(autoScroll);
    };

    const handleScrollLoop = () => {
      if (
        carousel.scrollLeft >=
        carousel.scrollWidth - carousel.clientWidth - 2
      ) {
        carousel.scrollLeft = 0;
      }
    };

    const handleWheel = () => {
      isPaused = true;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isPaused = false;
      }, 2000);
    };

    const handleMouseDown = () => {
      isPaused = true;
    };

    const handleMouseUp = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isPaused = false;
      }, 2000);
    };

    const handleMouseLeave = () => {
      clearTimeout(scrollTimeout);
      isPaused = false;
    };

    carousel.addEventListener("wheel", handleWheel, { passive: true });
    carousel.addEventListener("mousedown", handleMouseDown);
    carousel.addEventListener("mouseup", handleMouseUp);
    carousel.addEventListener("mouseleave", handleMouseLeave);
    carousel.addEventListener("scroll", handleScrollLoop);

    animationFrameId = requestAnimationFrame(autoScroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(scrollTimeout);
      carousel.removeEventListener("wheel", handleWheel);
      carousel.removeEventListener("mousedown", handleMouseDown);
      carousel.removeEventListener("mouseup", handleMouseUp);
      carousel.removeEventListener("mouseleave", handleMouseLeave);
      carousel.removeEventListener("scroll", handleScrollLoop);
    };
  }, []);

  useEffect(() => {
    let resizeTimer;
    let frameId;
    let lastTop = null;

    const watchFrame = () => {
      if (isResizingRef.current && groundWrapperRef.current) {
        const rect = groundWrapperRef.current.getBoundingClientRect();
        const currentTop = rect.top;

        // If layout changed WHILE resizing → refresh once
        if (lastTop !== null && currentTop !== lastTop) {
          console.log("Layout changed during resize → refreshing");
          window.location.reload();
        }

        lastTop = currentTop;
      }

      frameId = requestAnimationFrame(watchFrame);
    };

    frameId = requestAnimationFrame(watchFrame);

    const onResize = () => {
      isResizingRef.current = true;
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        isResizingRef.current = false;
        lastTop = null;
      }, 150);
    };

    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameId);
      clearTimeout(resizeTimer);
    };
  }, []);

  const assetPaths = {
    cloud: "/assets/ca-program/cloud 1.png",
    cloud2: "/assets/ca-program/cloud 2.png",
    cloud3: "/assets/ca-program/cloud 3.png",
    cloud4: "/assets/ca-program/cloud 4.png",
    sun: "/assets/ca-program/sun.png",
    lal: "/assets/ca-program/lal minar.png",
    border: "/assets/ca-program/background-normal.png",
    borderhover: "/assets/ca-program/background-hover.png",
    grass: "/assets/ca-program/grass.png",
    floortile: "/assets/ca-program/floor tile.png",
    faqbg: "/assets/ca-program/floor background.png",
    partner1: "/assets/ca-program/partner1.png",
    partner2: "/assets/ca-program/partner2.png",
  };
  const assetsToLoad = Object.values(assetPaths);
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
        <div className="ca-page">
          <Navbar
            logoSrc="/assets/ca-program/blith logo-black.svg"
            isLandingPage={false}
            menuItems={MENU_ITEMS}
            onMenuToggle={(isOpen) => {
              document.body.classList.toggle("sidebar-open", isOpen);
            }}
            color="black"
          />
          <div id="sky">
            <label id="text1">Campus Ambassador Program</label>

            <label id="text2">
              <br />
              <span id="t1">
                Join the <span className="t1">BlithArmy.</span> Explore.
                Connect. Learn. <span className="t1">Win.</span>
              </span>
            </label>
            <div>
              <img src={assetPaths.cloud2} alt="" id="cloud2" />
            </div>
            <div>
              <img src={assetPaths.cloud} alt="" id="cloud" />
            </div>
            <div>
              <img src={assetPaths.cloud4} alt="" id="cloud3" />
            </div>
            <div>
              <img src={assetPaths.cloud3} alt="" id="cloud4" />
            </div>
            <div>
              <img src={assetPaths.sun} alt="" id="sun" />
            </div>

            <button
              type="button"
              className="img-box"
              onClick={async () => {
                try {
                  const currentUser = auth.currentUser;

                  if (!currentUser) {
                    // Not logged in, go to register page
                    navigate("/ca-program/register");
                  } else {
                    // Already logged in, auth state will trigger redirect
                    // to dashboard or register based on registration status
                  }
                } catch (error) {
                  console.error("Error:", error);
                }
              }}
            >
              <img
                src={assetPaths.border}
                alt=""
                className="image1"
                aria-hidden="true"
              />
              <img
                src={assetPaths.borderhover}
                alt=""
                className="image2"
                aria-hidden="true"
              />
              <span className="text">Register / Sign in</span>
            </button>
          </div>
          <section className="ca-main">
            <div className="ca-text-block">
              <h2 className="ca-section-title">Program Overview</h2>
              <p className="ca-section-body">
                The Campus Ambassador Program is one of the major outreach
                initiatives of Blithchron, IIT Gandhinagar. It provides you
                opportunities to gain invaluable project experience, cultivate
                high-value professional networks, and spearhead high-impact
                promotional campaigns and on-ground activations, positioning you
                as an elite student professional and a direct contributor to
                Blithchron&apos;s success.
              </p>
            </div>
            <div className="ca-rewards">
              <h2 className="ca-rewards-title">Exclusive Rewards</h2>

              <div className="ca-rewards-grid">
                <div className="reward-card">
                  <h3>Certificates and LOR</h3>
                  <p>
                    Receive personalized Letters of Recommendation and an
                    official certificate to boost your resume.
                  </p>
                </div>

                <div className="reward-card">
                  <h3>Gift Vouchers</h3>
                  <p>
                    Earn exclusive vouchers and discount coupons for exceptional
                    campaign performance.
                  </p>
                </div>

                <div className="reward-card">
                  <h3>Free Goodies</h3>
                  <p>
                    Win exclusive goodie bags to enhance your festival
                    experience.
                  </p>
                </div>

                <div className="reward-card">
                  <h3>Internship Opportunities</h3>
                  <p>Internship opportunities for top-performing CA's</p>
                </div>

                <div className="reward-card">
                  <h3>Official Blithchron Merchandise</h3>
                  <p>
                    Receive limited-edition, premium festival merchandise and
                    apparel.
                  </p>
                </div>

                <div className="reward-card">
                  <h3>Free Accomodation</h3>
                  <p>
                    Fully sponsored stay during the three-day festival at IIT
                    Gandhinagar.
                  </p>
                </div>
              </div>
            </div>
            <div className="ca-expect">
              <h2 className="ca-expect-title">What We Expect</h2>
              <div className="expect-list">
                <div className="expect-card">
                  <h3>1. Promotion & Outreach</h3>
                  <p>
                    Generate buzz for our initiatives and events on campus and
                    across relevant social media platforms to increase
                    visibility and participation.
                  </p>
                </div>
                <div className="expect-card">
                  <h3>2. Complete Tasks</h3>
                  <p>
                    Regularly execute and submit assigned weekly challenges and
                    project-based tasks with meticulous attention to detail and
                    adherence to deadlines.
                  </p>
                </div>
                <div className="expect-card">
                  <h3>3. Community Building</h3>
                  <p>
                    Act as the primary link between the organization and the
                    student body, fostering strong, mutually beneficial
                    relationships with campus clubs and groups.
                  </p>
                </div>
                <div className="expect-card">
                  <h3>4. Feedback & Reporting</h3>
                  <p>
                    Collect and relay valuable insights on student needs,
                    preferences, and trends to help us optimize strategies and
                    improve future offerings.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <img
            src={assetPaths.lal}
            alt=""
            className="lal-img"
            style={{
              top: wrapperTop > 0 ? `${wrapperTop}px` : "auto",
              transform: "translateY(calc(-100% + 55px))",
            }}
          />
          <div className="ground-wrapper" ref={groundWrapperRef}>
            <div className="ground-container">
              <section className="faq-section">
                <h2 className="faq-title">Frequently Asked Questions (FAQs)</h2>

                <div className="faq-list">
                  <div className="faq-item">
                    <img src={assetPaths.faqbg} alt="" className="faq-bg" />
                    <div className="faq-content">
                      <p className="faq-question">
                        Who is eligible to apply for the Blithchron CA Program?
                      </p>
                      <p className="faq-answer">
                        The program is open to all students from colleges and
                        universities across India. We seek enthusiastic
                        individuals with strong communication skills and a
                        passion for cultural events.
                      </p>
                    </div>
                  </div>

                  <div className="faq-item">
                    <img src={assetPaths.faqbg} alt="" className="faq-bg" />
                    <div className="faq-content">
                      <p className="faq-question">
                        What is the duration of the Campus Ambassador program?
                      </p>
                      <p className="faq-answer">
                        The campaign typically runs for a few weeks and
                        concludes around the time of the Blithchron festival.
                      </p>
                    </div>
                  </div>

                  <div className="faq-item">
                    <img src={assetPaths.faqbg} alt="" className="faq-bg" />
                    <div className="faq-content">
                      <p className="faq-question">
                        Are there specific targets or performance metrics for
                        CAs?
                      </p>
                      <p className="faq-answer">
                        Yes. CAs are assigned weekly tasks focused on social
                        media, registrations and promotion. Rewards depend on
                        how well these tasks are completed.
                      </p>
                    </div>
                  </div>

                  <div className="faq-item">
                    <img src={assetPaths.faqbg} alt="" className="faq-bg" />
                    <div className="faq-content">
                      <p className="faq-question">
                        Can multiple students from the same college apply?
                      </p>
                      <p className="faq-answer">
                        Absolutely. We encourage team participation and
                        collaboration from the same college.
                      </p>
                    </div>
                  </div>

                  <div className="faq-item">
                    <img src={assetPaths.faqbg} alt="" className="faq-bg" />
                    <div className="faq-content">
                      <p className="faq-question">
                        How will I receive the official LOR and certificates?
                      </p>
                      <p className="faq-answer">
                        Certificates and Letters of Recommendation are issued
                        after successful completion of the tenure based on
                        performance.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
              <section className="partners-section">
                <h2 className="partners-title">Our Partners</h2>

                <p className="partners-subtitle">
                  Collaborate with and gain exposure to leading brands and
                  corporations who partner with Blithchron. Top CAs get
                  exclusive opportunities with these esteemed organizations.
                </p>
                <div className="partners-carousel" ref={partnersCarouselRef}>
                  {partnersList.map((partner) => (
                    <a
                      key={partner.id}
                      href={partner.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="partner-card"
                    >
                      <img
                        src={partner.image}
                        alt={partner.alt}
                        className="partner-img"
                      />
                    </a>
                  ))}
                </div>
              </section>
              <section className="contact-section">
                <h2 className="contact-title">Contact Us</h2>
                <div className="contact-grid">
                  <div className="contact-card">
                    <img
                      src={assetPaths.partner1}
                      alt="Contact 1"
                      className="contact-img"
                    />
                    <div className="contact-info">
                      <div className="contact-info-name">Anubhav</div>
                      <div className="contact-info-detail">+91 91161 42234</div>
                      <div className="contact-info-detail">
                        anubhav.gupta@iitgn.ac.in
                      </div>
                    </div>
                  </div>
                  <div className="contact-card">
                    <img
                      src={assetPaths.partner2}
                      alt="Contact 2"
                      className="contact-img"
                    />
                    <div className="contact-info">
                      <div className="contact-info-name">Aryan</div>
                      <div className="contact-info-detail">+91 83061 47280</div>
                      <div className="contact-info-detail">
                        aryan.mangal@iitgn.ac.in
                      </div>
                    </div>
                  </div>
                </div>
                <p className="contact-email">
                  Mail to:{" "}
                  <a href="mailto:blithchron@iitgn.ac.in">
                    blithchron@iitgn.ac.in
                  </a>{" "}
                  for any other queries
                </p>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CAProgram;
