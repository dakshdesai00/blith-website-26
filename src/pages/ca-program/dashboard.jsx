// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Navbar from "../../components/navbar/Navbar";
import { MENU_ITEMS } from "../../components/navbar/NavbarItems";
import { auth, db } from "../../firebase";
import "./dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (!authUser) {
        navigate("/ca-program/register", { replace: true });
        return;
      }
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, "capatners", authUser.uid));
        if (!snap.exists()) {
          navigate("/ca-program/register", { replace: true });
          return;
        }
        setProfile(snap.data());
      } catch (error) {
        setStatus("Could not load your profile. Please retry.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/ca-program", { replace: true });
    } catch (error) {
      setStatus("Could not sign out. Please try again.");
    }
  };

  return (
    <div className="dashboard-page">
      <Navbar
        logoSrc="/assets/ca-program/blith logo-black.svg"
        isLandingPage={false}
        menuItems={MENU_ITEMS}
        onMenuToggle={(isOpen) => {
          document.body.classList.toggle("sidebar-open", isOpen);
        }}
        color="black"
      />

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Campus Ambassador Dashboard</h1>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="confirmation-message">
          <p>
            You have already registered. Thank you for registering. Further
            details will be shared very soon via mail. Stay tuned for more
            updates!
          </p>
        </div>

        {status && <p className="status-text">{status}</p>}
        {loading && <p className="loading-text">Loading your profile...</p>}
        {!loading && profile && (
          <div className="profile-card">
            <h2>Your Details</h2>
            <div className="profile-grid">
              <div className="profile-field">
                <span className="label">Name</span>
                <span className="value">{profile.name || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">Email</span>
                <span className="value">{profile.email || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">Contact</span>
                <span className="value">{profile.contactNumber || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">College</span>
                <span className="value">{profile.collegeName || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">City</span>
                <span className="value">{profile.city || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">State</span>
                <span className="value">{profile.state || "-"}</span>
              </div>
              <div className="profile-field">
                <span className="label">POR</span>
                <span className="value">{profile.por || "—"}</span>
              </div>
              <div className="profile-field">
                <span className="label">Why CA?</span>
                <span className="value">{profile.motivation || "—"}</span>
              </div>
              <div className="profile-field">
                <span className="label">Referral Code</span>
                <span className="value">{profile.referralCode || "—"}</span>
              </div>
            </div>
          </div>
        )}
        {!loading && !profile && (
          <p className="status-text">No profile found. Redirecting...</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
