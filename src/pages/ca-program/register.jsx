// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import Navbar from "../../components/navbar/Navbar";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";
import { auth, db } from "../../firebase";
import "./register.css";

const defaultForm = {
  name: "",
  contactNumber: "",
  collegeName: "",
  city: "",
  state: "",
  por: "",
  motivation: "",
  referralCode: "",
};

const Register = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [status, setStatus] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hasExisting, setHasExisting] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  const assetPaths = useMemo(
    () => ({
      cloud: "/assets/ca-program/cloud 1.png",
      cloud2: "/assets/ca-program/cloud 2.png",
      cloud3: "/assets/ca-program/cloud 3.png",
      cloud4: "/assets/ca-program/cloud 4.png",
    }),
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      setStatus("");
      if (!authUser) {
        setFormData(defaultForm);
        setHasExisting(false);
        setLoadingProfile(false);
        setActiveStep(1);
        return;
      }
      setActiveStep(2);
      setLoadingProfile(true);
      const profileRef = doc(db, "capatners", authUser.uid);
      try {
        const snapshot = await getDoc(profileRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          setFormData({
            ...defaultForm,
            ...data,
          });
          setHasExisting(true);
        } else {
          setFormData(defaultForm);
          setHasExisting(false);
        }
      } catch (error) {
        setStatus("Could not load your details. Please retry.");
      } finally {
        setLoadingProfile(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && hasExisting && !loadingProfile) {
      navigate("/ca-program/dashboard", { replace: true });
    }
  }, [hasExisting, loadingProfile, navigate, user]);

  const handleGoogleSignIn = async () => {
    setStatus("");
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setActiveStep(2);
    } catch (error) {
      setStatus("Sign-in failed. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setStatus("Signed out successfully.");
    } catch (error) {
      setStatus("Could not sign out. Please retry.");
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const requiredFields = [
    "name",
    "contactNumber",
    "collegeName",
    "city",
    "state",
  ];

  const validateRequired = () => {
    return requiredFields.every(
      (field) => String(formData[field] || "").trim().length > 0
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setStatus("Please sign in with Google first.");
      return;
    }
    if (!validateRequired()) {
      setStatus("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    setStatus("");

    if (hasExisting) {
      setStatus("You have already registered. Editing is not allowed.");
      setSubmitting(false);
      return;
    }

    const profileRef = doc(db, "capatners", user.uid);
    const payload = {
      ...formData,
      email: user.email || "",
      uid: user.uid,
      displayName: user.displayName || formData.name,
      cacoins: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(profileRef, payload);
      setStatus("Registration saved!");
      setHasExisting(true);
      navigate("/ca-program/dashboard", { replace: true });
    } catch (error) {
      setStatus("Could not save details. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <Navbar
        logoSrc="/assets/ca-program/blith logo-black.svg"
        isLandingPage={false}
        menuItems={MENU_ITEMS}
        onMenuToggle={(isOpen) => {
          document.body.classList.toggle("sidebar-open", isOpen);
        }}
        color="black"
      />
      <div className="register-hero">
        <div className="register-hero__copy">
          <h1>Campus Ambassador</h1>
          <p className="lede-black">
            Complete the steps below to join Blithchron CA Program
          </p>
          <div className="cta-row">
            {user ? (
              <>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <></>
            )}
          </div>
          {user && <p className="signed-in-hint">Signed in as {user.email}</p>}
        </div>

        <div className="clouds">
          <img src={assetPaths.cloud2} alt="cloud" className="cloud cloud-1" />
          <img src={assetPaths.cloud} alt="cloud" className="cloud cloud-2" />
          <img src={assetPaths.cloud3} alt="cloud" className="cloud cloud-3" />
          <img src={assetPaths.cloud4} alt="cloud" className="cloud cloud-4" />
        </div>
      </div>

      <div className="register-form-section">
        <div className="step-tabs">
          <button
            type="button"
            className={`step-tab ${activeStep === 1 ? "active" : ""}`}
            onClick={() => setActiveStep(1)}
          >
            1. Sign in
          </button>
          <button
            type="button"
            className={`step-tab ${activeStep === 2 ? "active" : ""}`}
            onClick={() => {
              if (!user) {
                setStatus("Please sign in with Google first.");
                setActiveStep(1);
                return;
              }
              setActiveStep(2);
            }}
          >
            2. Complete profile
          </button>
        </div>

        {activeStep === 1 && (
          <div className="form-card">
            <div className="form-card__header">
              <div>
                <p className="eyebrow">Step 1</p>
                <h2>Sign in with Google</h2>
                <p className="lede">Authenticate to unlock the form.</p>
              </div>
              <button
                type="button"
                className="primary-btn"
                onClick={handleGoogleSignIn}
              >
                Sign in with Google
              </button>
            </div>
            {status && <p className="status-text">{status}</p>}
          </div>
        )}

        {activeStep === 2 && (
          <div className="form-card">
            <div className="form-card__header">
              <div>
                <p className="eyebrow">Step 2</p>
                <h2>
                  {hasExisting
                    ? "Update your details"
                    : "Complete your profile"}
                </h2>
                <p className="lede">
                  Required fields are marked with a yellow dot. Optional
                  questions help us tailor your experience.
                </p>
              </div>
              {!user && (
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={handleGoogleSignIn}
                >
                  Sign in to fill
                </button>
              )}
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="form-field">
                  <span className="form-label required">Full Name</span>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </label>

                <label className="form-field">
                  <span className="form-label required">
                    Contact Number (WhatsApp)
                  </span>
                  <input
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      updateField("contactNumber", e.target.value)
                    }
                    placeholder="10-digit number"
                    required
                  />
                </label>

                <label className="form-field">
                  <span className="form-label required">College Name</span>
                  <input
                    type="text"
                    value={formData.collegeName}
                    onChange={(e) => updateField("collegeName", e.target.value)}
                    placeholder="College / University"
                    required
                  />
                </label>

                <label className="form-field">
                  <span className="form-label required">City</span>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="City"
                    required
                  />
                </label>

                <label className="form-field">
                  <span className="form-label required">State</span>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="State"
                    required
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Any POR held (optional)</span>
                  <input
                    type="text"
                    value={formData.por}
                    onChange={(e) => updateField("por", e.target.value)}
                    placeholder="Secretary, Representative, etc."
                  />
                </label>

                <label className="form-field form-field--wide">
                  <span className="form-label">
                    Why do you want to join? (optional)
                  </span>
                  <textarea
                    value={formData.motivation}
                    onChange={(e) => updateField("motivation", e.target.value)}
                    placeholder="Tell us in a few lines"
                    rows={3}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Referral Code (optional)</span>
                  <input
                    type="text"
                    value={formData.referralCode}
                    onChange={(e) =>
                      updateField("referralCode", e.target.value)
                    }
                    placeholder="If any"
                  />
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={submitting || loadingProfile || !user}
                >
                  {submitting ? "Saving..." : hasExisting ? "Update" : "Submit"}
                </button>
                {user && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                )}
              </div>
              {status && <p className="status-text">{status}</p>}
              {loadingProfile && (
                <p className="status-text">Loading your profile...</p>
              )}
              {!user && (
                <p className="status-text">
                  Sign in with Google to enable the form.
                </p>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;
