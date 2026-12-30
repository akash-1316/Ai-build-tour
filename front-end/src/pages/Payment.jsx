
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
  Image as ImageIcon,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import "../styles/payment.css";

export default function Payment() {
  const navigate = useNavigate();

  const [amount, setAmount] = useState(350);
  const [payment, setPayment] = useState(null);
  const [transactionId, setTransactionId] = useState("");
  const [screenshot, setScreenshot] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const fetchPayment = async () => {
      try {
        const response = await api.get("/api/payments/my");

        if (!active) return;

        setAmount(response.data.amount || 350);
        setPayment(response.data.payment || null);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load payment details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPayment();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleScreenshot = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setScreenshot(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!transactionId.trim()) {
      setError("Please enter your UTR or transaction ID.");
      return;
    }

    if (!screenshot) {
      setError("Please upload your payment screenshot.");
      return;
    }

    const formData = new FormData();
    formData.append("transactionId", transactionId.trim());
    formData.append("screenshot", screenshot);

    try {
      setSubmitting(true);

      const response = await api.post(
        "/api/payments/submit",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setPayment(response.data.payment);
      setTransactionId("");
      setScreenshot(null);
      setPreview("");
      setSuccess(
        "Payment submitted successfully. Await admin verification."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Payment submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-loading">
        <LoaderCircle className="payment-loader" size={30} />
        <p>Loading payment details...</p>
      </div>
    );
  }

  const status = payment?.status;

  return (
    <div className="payment-page">
      <div className="payment-container">
        <Link to="/dashboard" className="payment-back">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="payment-heading">
          <span className="payment-eyebrow">
            AI BUILD TOUR 2K27
          </span>

          <h1>
            Registration <span>Payment</span>
          </h1>

          <p>
            Complete your team registration payment and
            submit your transaction proof for verification.
          </p>
        </div>

        <div className="payment-layout">
          <section className="payment-card payment-qr-card">
            <div className="payment-card-heading">
              <CreditCard size={20} />
              <h2>Pay Registration Fee</h2>
            </div>

            <div className="payment-amount">
              <span>AMOUNT TO PAY</span>
              <strong>₹{amount.toLocaleString("en-IN")}</strong>
            </div>

            <div className="payment-qr">
              <img
                src="/images/upi-qr.jpeg"
                alt="Official AI Build Tour payment QR code"
              />
            </div>

            <p className="payment-qr-note">
              Scan this official QR code using any supported
              UPI application.
            </p>

            <div className="payment-instructions">
              <h3>Payment instructions</h3>
              <ol>
                <li>Scan the official QR code.</li>
                <li>Pay the exact registration amount.</li>
                <li>Save your successful payment screenshot.</li>
                <li>Enter your UTR and upload the screenshot.</li>
              </ol>
            </div>
          </section>

          <section className="payment-card payment-submit-card">
            <div className="payment-card-heading">
              <Upload size={20} />
              <h2>Submit Payment Proof</h2>
            </div>

            {status === "verified" ? (
              <div className="payment-result payment-verified">
                <CheckCircle size={38} />
                <h3>Payment Verified</h3>
                <p>
                  Your team's payment has been successfully
                  verified by the admin.
                </p>
                <span>UTR: {payment.transactionId}</span>
              </div>
            ) : status === "pending" ? (
              <div className="payment-result payment-pending">
                <Clock size={38} />
                <h3>Verification Pending</h3>
                <p>
                  Your payment proof has been submitted.
                  Please wait for admin verification.
                </p>
                <span>UTR: {payment.transactionId}</span>
              </div>
            ) : (
              <>
                {status === "rejected" && (
                  <div className="payment-result payment-rejected">
                    <XCircle size={30} />
                    <h3>Payment Rejected</h3>
                    <p>
                      {payment.rejectionReason ||
                        "Please review your payment and submit again."}
                    </p>
                  </div>
                )}

                <form
                  className="payment-form"
                  onSubmit={handleSubmit}
                >
                  <label htmlFor="transactionId">
                    UTR / TRANSACTION ID
                  </label>

                  <input
                    id="transactionId"
                    type="text"
                    value={transactionId}
                    onChange={(event) =>
                      setTransactionId(event.target.value)
                    }
                    placeholder="Enter transaction reference"
                    maxLength={100}
                    required
                  />

                  <label htmlFor="paymentScreenshot">
                    PAYMENT SCREENSHOT
                  </label>

                  <label
                    className="payment-upload"
                    htmlFor="paymentScreenshot"
                  >
                    {preview ? (
                      <img
                        className="payment-preview"
                        src={preview}
                        alt="Payment screenshot preview"
                      />
                    ) : (
                      <>
                        <ImageIcon size={34} />
                        <strong>Upload payment screenshot</strong>
                        <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                      </>
                    )}
                  </label>

                  <input
                    id="paymentScreenshot"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleScreenshot}
                    hidden
                  />

                  {screenshot && (
                    <p className="payment-file-name">
                      Selected: {screenshot.name}
                    </p>
                  )}

                  {error && (
                    <p className="payment-error">{error}</p>
                  )}

                  {success && (
                    <p className="payment-success">{success}</p>
                  )}

                  <button
                    type="submit"
                    className="payment-submit"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={18} />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Payment Proof
                        <Upload size={17} />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            {status === "verified" && (
              <p className="payment-success">
                Your registration payment is confirmed.
              </p>
            )}

            {error && (
              <p className="payment-error">{error}</p>
            )}
          </section>
        </div>

        <p className="payment-footer-note">
          Payment verification is performed manually by the
          AI Build Tour 2K27 administration team.
        </p>
      </div>
    </div>
  );
}
