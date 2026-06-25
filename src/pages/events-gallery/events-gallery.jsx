import React, { useEffect, useRef, useState } from "react";
import "./events-gallery.css";
import Navbar from "../../components/navbar/Navbar";
import LoadingScreen from "../../components/loading-screen/LoadingScreen";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";
const EventsGallery = () => {
  const [isLoading, setIsLoading] = useState(true);
  const photoframes = [
    { id: 1, image: "/assets/events-gallery/frame1.webp", title: "Frame 1" },
    { id: 2, image: "/assets/events-gallery/frame2.webp", title: "Frame 2" },
    { id: 3, image: "/assets/events-gallery/frame3.webp", title: "Frame 3" },
    { id: 4, image: "/assets/events-gallery/frame4.webp", title: "Frame 4" },
    { id: 5, image: "/assets/events-gallery/frame5.webp", title: "Frame 5" },
    { id: 6, image: "/assets/events-gallery/frame6.webp", title: "Frame 6" },
    { id: 7, image: "/assets/events-gallery/frame7.webp", title: "Frame 7" },
    { id: 8, image: "/assets/events-gallery/frame8.webp", title: "Frame 8" },
    { id: 9, image: "/assets/events-gallery/frame9.webp", title: "Frame 9" },
    { id: 10, image: "/assets/events-gallery/frame10.webp", title: "Frame 10" },
    { id: 11, image: "/assets/events-gallery/frame11.webp", title: "Frame 11" },
    { id: 12, image: "/assets/events-gallery/frame12.webp", title: "Frame 12" },
    { id: 13, image: "/assets/events-gallery/frame13.webp", title: "Frame 13" },
  ];

  const assetPaths = {
    pillar: "/assets/events-gallery/pillar.svg",
    floorTile: "/assets/events-gallery/floor-tile.svg",
    wallTile: "/assets/events-gallery/wall-tile.svg",
    sprite: {
      rightIdle: "/assets/events-gallery/BlithSprite -  right idle.png",
      rightMove: "/assets/events-gallery/BlithSprite - right.gif",
      leftIdle: "/assets/events-gallery/BlithSprite - left idle.png",
      leftMove: "/assets/events-gallery/BlithSprite - left.gif",
    },
  };

  const assetsToLoad = [
    ...photoframes.map((frame) => frame.image),
    assetPaths.pillar,
    assetPaths.floorTile,
    assetPaths.wallTile,
    assetPaths.sprite.rightIdle,
    assetPaths.sprite.rightMove,
    assetPaths.sprite.leftIdle,
    assetPaths.sprite.leftMove,
  ];
  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const galleryRef = useRef(null);
  const lastScrollLeft = useRef(0);
  const scrollTimeout = useRef(null);

  const [spriteSrc, setSpriteSrc] = useState(assetPaths.sprite.rightIdle);

  useEffect(() => {
    if (!isLoading) {
      const gallery = galleryRef.current;

      const handleScroll = () => {
        const scrollLeft = gallery.scrollLeft;
        const scrollDir =
          scrollLeft > lastScrollLeft.current ? "right" : "left";

        if (scrollDir === "right") {
          setSpriteSrc(assetPaths.sprite.rightMove);
        } else {
          setSpriteSrc(assetPaths.sprite.leftMove);
        }

        lastScrollLeft.current = scrollLeft;

        clearTimeout(scrollTimeout.current);
        scrollTimeout.current = setTimeout(() => {
          if (scrollDir === "right") {
            setSpriteSrc(assetPaths.sprite.rightIdle);
          } else {
            setSpriteSrc(assetPaths.sprite.leftIdle);
          }
        }, 150);
      };

      gallery.addEventListener("scroll", handleScroll);
      return () => {
        gallery.removeEventListener("scroll", handleScroll);
      };
    }
  }, [isLoading]);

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
        <div>
          <Navbar
            logoSrc="/assets/navbar/blith logo.svg"
            isLandingPage={false}
            menuItems={MENU_ITEMS}
            onMenuToggle={(isOpen) => {
              document.body.classList.toggle("sidebar-open", isOpen);
            }}
          />
          <div className="horizontal-gallery" ref={galleryRef}>
            <div
              className="background-layer"
              style={{ backgroundImage: `url(${assetPaths.wallTile})` }}
            />
            <div
              className="floor-layer"
              style={{ backgroundImage: `url(${assetPaths.floorTile})` }}
            />

            <div className="sprite-character">
              <img src={spriteSrc} alt="Sprite" />
            </div>

            <div className="gallery-content">
              <div
                className="pillar"
                style={{ backgroundImage: `url(${assetPaths.pillar})` }}
              />

              {photoframes.map((frame, i) => (
                <React.Fragment key={frame.id}>
                  <div className="frame-slot">
                    <div className="photoframe">
                      <div className="frame-content">
                        <img src={frame.image} alt={frame.title} />
                      </div>
                    </div>
                  </div>

                  <div
                    className="pillar"
                    style={{ backgroundImage: `url(${assetPaths.pillar})` }}
                  />
                </React.Fragment>
              ))}
            </div>
          </div>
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
      )}
    </>
  );
};

export default EventsGallery;
