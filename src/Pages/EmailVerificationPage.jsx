"use client";

import { useState, useEffect } from "react";

const EmailVerificationPage = ({ email: propEmail, onVerifySuccess, onBack }) => {
  const [email, setEmail] = useState(propEmail || localStorage.getItem('pendingVerificationEmail') || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!email && propEmail) {
      setEmail(propEmail);
    }
  }, [propEmail, email]);

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !isExpired) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, isExpired]);

  // Reset timer when resend is clicked
  const resetTimer = () => {
    setTimeLeft(120);
    setIsExpired(false);
  };

  const handleVerify = async () => {
    if (!code.trim()) {
      setError("Please enter the verification code");
      return;
    }
    if (!email) {
      setError("Valid email is required");
      return;
    }
    setVerifyLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      setVerifyLoading(false);
      if (res.ok && data.success) {
        setMessage("✅ Account created successfully! Redirecting...");
        localStorage.removeItem('pendingVerificationEmail');
        setTimeout(() => {
          if (onVerifySuccess) onVerifySuccess(data.user);
        }, 1500);
      } else {
        setError("❌ Invalid or expired verification code");
      }
    } catch (err) {
      setVerifyLoading(false);
      console.error("Verification error:", err);
      setError("Something went wrong. Please try again.");
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    setError("");
    if (!email) {
      setError("Valid email is required");
      setResendLoading(false);
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("📨 Verification code resent!");
        resetTimer(); // Reset timer when code is resent
      } else {
        setError(data.error || "Failed to resend code");
      }
    } catch (err) {
      console.error("Resend error:", err);
      setError("Something went wrong.");
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #1e3a8a 100%)",
        display: "flex",
      }}
    >
      {/* Left Side - Form */}
      <div
        style={{
          width: "50%",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Back Arrow */}
        <button
          onClick={onBack}
          style={{
            position: "absolute",
            top: "1.5rem",
            left: "1.5rem",
            color: "#9ca3af",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div style={{ maxWidth: "20rem", margin: "0 auto", width: "100%" }}>
          <h1
            style={{
              color: "white",
              fontSize: "2.25rem",
              fontWeight: "300",
              marginBottom: "1.5rem",
            }}
          >
            Verify Your Email
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            Enter the 6-digit code sent to <b>{email}</b>
          </p>

          {/* Timer Display */}
          <div style={{ 
            textAlign: "center", 
            marginBottom: "1rem",
            padding: "0.5rem",
            borderRadius: "0.25rem",
            background: isExpired ? "rgba(239, 68, 68, 0.1)" : "rgba(59, 130, 246, 0.1)",
            border: `1px solid ${isExpired ? "#ef4444" : "#3b82f6"}`
          }}>
            <span style={{ 
              color: isExpired ? "#ef4444" : "#3b82f6", 
              fontSize: "0.875rem", 
              fontWeight: "500" 
            }}>
              {isExpired ? "Code expired" : `Code expires in ${formatTime(timeLeft)}`}
            </span>
          </div>

          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
              setMessage("");
            }}
            style={{
              ...inputStyle,
              letterSpacing: "0.4rem",
              textAlign: "center",
              fontSize: "1.25rem",
            }}
          />
          {error && <ErrorText message={error} />}
          {message && (
            <span style={{ color: "#4ade80", fontSize: "0.75rem" }}>{message}</span>
          )}

          <button
            onClick={handleVerify}
            disabled={verifyLoading || isExpired}
            style={{
              width: "100%",
              background: verifyLoading || isExpired ? "#1e293b" : "#2563eb",
              color: "white",
              fontWeight: "500",
              padding: "0.75rem 1rem",
              borderRadius: "0.25rem",
              fontSize: "0.875rem",
              border: "none",
              cursor: verifyLoading || isExpired ? "not-allowed" : "pointer",
              marginTop: "1rem",
              position: "relative",
              opacity: verifyLoading || isExpired ? 0.7 : 1,
            }}
            onMouseOver={(e) => { if (!verifyLoading && !isExpired) e.target.style.background = "#1d4ed8"; }}
            onMouseOut={(e) => { if (!verifyLoading && !isExpired) e.target.style.background = "#2563eb"; }}
          >
            {verifyLoading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span className="spinner" style={{
                  width: "1.2em",
                  height: "1.2em",
                  border: "3px solid #fff",
                  borderTop: "3px solid #2563eb",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  marginRight: "0.5em"
                }}></span>
                Verifying...
              </span>
            ) : isExpired ? (
              "Code Expired"
            ) : (
              "VERIFY CODE"
            )}
          </button>

          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>
              Didn't receive the code?
              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                style={{
                  marginLeft: "0.5rem",
                  color: "#60a5fa",
                  background: "none",
                  border: "none",
                  fontWeight: "500",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                }}
              >
                {resendLoading ? "Resending..." : "Resend"}
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div
        style={{
          width: "50%",
          padding: "2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "24rem",
            maxWidth: "32rem",
            borderRadius: "1rem",
            overflow: "hidden",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          }}
        >
          <img
            src="/Analytics.png"
            alt="Verification illustration"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: "100%",
  background: "transparent",
  border: "1px solid #4b5563",
  borderRadius: "0.25rem",
  padding: "0.75rem",
  color: "white",
  outline: "none",
};

const ErrorText = ({ message }) => (
  <span style={{ color: "#f87171", fontSize: "0.75rem" }}>{message}</span>
);

export default EmailVerificationPage;
