import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import CustomerSupportTickets from "./CustomerSupportTickets";
import React, { useState, useCallback } from "react";

import { api, apiBaseURL } from "../../lib/axios";

interface ContactFormData {
  username: string;
  email: string;
  mobile: string;
  company: string;
  message: string;
}

interface HelpContactSectionProps {
  onEmailClick?: () => void;
}

const HelpContactSection: React.FC<HelpContactSectionProps> = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    username: "",
    email: "",
    mobile: "",
    company: "",
    message: "",
  });

  const [messageLength, setMessageLength] = useState(0);
  const MAX_MESSAGE_LENGTH = 2000;
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [ticketReference, setTicketReference] = useState("");


  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      if (name === "message" && value.length > MAX_MESSAGE_LENGTH) {
        return;
      }

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (name === "message") {
        setMessageLength(value.length);
      }
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (submitting) return;

      setSubmissionError("");
      setTicketReference("");

      if (!localStorage.getItem("auth-token")) {
        setSubmissionError(
          "Please sign in to your Allnova account before submitting a support request."
        );
        return;
      }

      if (!formData.message.trim()) {
        setSubmissionError("Please enter your message.");
        return;
      }

      setSubmitting(true);

      try {
        if (!apiBaseURL) {
          throw new Error("Support service unavailable.");
        }

        const endpoint = new URL(
          "/api/v1/support/tickets/",
          new URL(apiBaseURL, window.location.origin)
        ).toString();

        const response = await api.post(endpoint, {
          platform: "freelance",
          subject: "Freelance support request",
          message: formData.message.trim(),
          mobile: formData.mobile.trim(),
          company: formData.company.trim(),
        });

        if (typeof response.data?.id !== "string") {
          throw new Error("Ticket confirmation unavailable.");
        }

        setTicketReference(response.data.id);

        setFormData({
          username: "",
          email: "",
          mobile: "",
          company: "",
          message: "",
        });

        setMessageLength(0);
      } catch (error: unknown) {
        const status =
          typeof error === "object" && error !== null && "status" in error
            ? Number(error.status)
            : 0;

        setSubmissionError(
          status === 401 || status === 403
            ? "Please sign in again before submitting your request."
            : status === 429
              ? "Too many support requests. Please try again later."
              : status === 400
                ? "Please check your contact information and message."
                : "We could not confirm your request. Your message has been preserved."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [formData, submitting],
  );

  return (
    <section className='w-full py-12 md:py-16 lg:py-20 px-4 md:px-6 bg-white'>
      <div className='max-w-5xl mx-auto'>
        {/* Section Header */}
        <div className='text-center mb-12'>
          <h2 className='text-2xl md:text-3xl font-semibold text-gray-darker mb-2'>
            Get in Touch with Us
          </h2>
          <p className='text-sm md:text-base text-gray-dark'>
            Need assistance?{" "}

          </p>
        </div>

        {/* Contact Container */}
        <div className='bg-white rounded-3xl shadow-lg border border-input overflow-hidden'>
          <div className='flex flex-col lg:flex-row'>
            {/* Illustration Side */}
            <div className='lg:w-1/2 bg-gray-lighter flex items-center justify-center p-8 md:p-12'>
              <div className='relative w-full max-w-sm'>
                {/* Decorative Element */}
                <div className='absolute -top-4 -left-4 w-12 h-12 bg-orange-400 rounded-full opacity-80' />

                {/* Illustration */}
                <img
                  src='/images/help-contact.png'
                  alt='Customer support illustration'
                  className='w-full h-auto relative z-10'
                />
              </div>
            </div>

            {/* Form Side */}
            <div className='lg:w-1/2 p-8 md:p-12'>
              <h3 className='text-xl md:text-2xl font-semibold text-gray-darker mb-2'>
                Need More Help?
              </h3>
              <p className='text-xs md:text-sm text-gray-dark mb-8 leading-relaxed'>
                Sign in and complete the form below to create a support request.
              </p>

              <form onSubmit={handleSubmit} className='space-y-4'>
                <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
                  Your support request will use the identity and email address
                  associated with your signed-in Allnova account.
                </div>

                <fieldset disabled={submitting} className="space-y-4">
                {/* Mobile and Company Fields */}
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-xs font-bold text-gray-700 uppercase mb-2'>
                      Mobile
                    </label>
                    <input
                      type='tel'
                      name='mobile'
                    maxLength={40}
                      placeholder='+234...'
                      value={formData.mobile}
                      onChange={handleInputChange}
                      className='w-full p-3 rounded-lg border border-input bg-gray-lighter focus:bg-white focus:ring-2 focus:ring-primary outline-none text-sm transition-all'
                      aria-label='Mobile number'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-bold text-gray-700 uppercase mb-2'>
                      Company (Optional)
                    </label>
                    <input
                      type='text'
                      name='company'
                    maxLength={150}
                      placeholder='Orlando'
                      value={formData.company}
                      onChange={handleInputChange}
                      className='w-full p-3 rounded-lg border border-input bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none text-sm transition-all'
                      aria-label='Company name'
                    />
                  </div>
                </div>

                {/* Message Field */}
                <div>
                  <label className='block text-xs font-bold text-gray-700 uppercase mb-2'>
                    * Message
                  </label>
                  <textarea
                    name='message'
                    rows={4}
                    placeholder='Please type your message here...'
                    value={formData.message}
                    onChange={handleInputChange}
                    maxLength={MAX_MESSAGE_LENGTH}
                    className='w-full p-3 rounded-lg border border-input bg-gray-lighter focus:bg-white focus:ring-2 focus:ring-primary outline-none text-sm transition-all resize-none'
                    required
                    aria-label='Message'
                  />
                  <div className='text-right text-xs text-input mt-1'>
                    {messageLength}/{MAX_MESSAGE_LENGTH}
                  </div>
                </div>

                </fieldset>

                {submissionError && (
                  <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {submissionError}
                  </div>
                )}

                {ticketReference && (
                  <div role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
                    <p className="font-semibold">Support request received.</p>
                    <p className="mt-2 break-all">
                      Reference: {ticketReference}
                    </p>
                    <p className="mt-2">
                      Please keep this reference for your records.
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type='submit'
                  disabled={submitting}
                  aria-busy={submitting}
                  className='w-full bg-primary hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors group mt-6'
                  aria-label='Send message'
                >
                  {submitting ? "Sending..." : "Send Message"}
                  <ArrowRight className='w-5 h-5 group-hover:translate-x-1 transition-transform' />
                </button>
              </form>
            </div>
          </div>
        </div>
        <CustomerSupportTickets refreshKey={ticketReference} />
      </div>
    </section>
  );
};

export default HelpContactSection;
