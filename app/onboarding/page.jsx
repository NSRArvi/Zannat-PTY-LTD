"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingHeader from "@/components/onboarding/OnboardingHeader";
import OnboardingStepper from "@/components/onboarding/OnboardingStepper";
import Step1Personal from "@/components/onboarding/Step1Personal";
import Step2Business from "@/components/onboarding/Step2Business";
import Step3Professional from "@/components/onboarding/Step3Professional";
import Step4Documents from "@/components/onboarding/Step4Documents";
import Step5JoiningFee from "@/components/onboarding/Step5JoiningFee";
import OnboardingStatusView from "@/components/onboarding/OnboardingStatusView";
import { useToast } from "@/components/ui/ToastProvider";
import { clearAuthSession, getAuthToken, getAuthUser } from "@/lib/api/client";
import {
  deleteOnboardingDocument,
  getJoiningFeeConfig,
  getLoanCategories,
  getOnboardingDraft,
  getOnboardingStatus,
  resubmitOnboarding,
  saveOnboardingDraft,
  saveOnboardingStep,
  submitOnboarding,
  uploadJoiningFeeProof,
  uploadOnboardingDocument,
} from "@/lib/api/brokerOnboarding";

const FALLBACK_SPECIALISATIONS = [
  { id: 1, name: "Home Loans" },
  { id: 2, name: "Investment" },
  { id: 3, name: "Refinance" },
  { id: 4, name: "Car Finance" },
  { id: 5, name: "Personal Loan" },
  { id: 6, name: "Business Loan" },
  { id: 7, name: "Equipment Finance" },
  { id: 8, name: "Commercial" },
];

const STEP_SUBTITLES = {
  1: "Five quick steps. Your progress is saved automatically — you can leave and come back anytime.",
  2: "Tell us about the business you operate under.",
  3: "Your licensing and experience. Parts of this appear on your public profile when you send proposals.",
  4: "Upload clear copies. PDF, JPG or PNG up to 10 MB each.",
  5: "Pay the one-time joining fee by bank transfer, then upload your proof of payment.",
};

export default function BrokerOnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [broker, setBroker] = useState(null);
  const [onboardingStatus, setOnboardingStatus] = useState("not_started");
  const [statusData, setStatusData] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [editingFromActionRequired, setEditingFromActionRequired] =
    useState(false);

  const [personal, setPersonal] = useState({
    fullName: "",
    email: "",
    phone: "",
    residentialAddress: "",
    dob: "",
    idType: "driver_licence",
    idNumber: "",
    idExpiryDate: "",
  });

  const [business, setBusiness] = useState({
    companyName: "",
    abn: "",
    acn: "",
    businessStructure: "company",
    businessPhone: "",
    website: "",
    streetAddress: "",
    suburb: "",
    state: "VIC",
    postcode: "",
  });

  const [professional, setProfessional] = useState({
    aclOrCrnNumber: "",
    aggregatorName: "",
    licenceExpiryDate: "",
    industryAssociation: "MFAA",
    membershipNumber: "",
    yearsOfExperience: "5 – 10 years",
    specialisationIds: [],
    bio: "",
  });

  const [specialisations, setSpecialisations] = useState(
    FALLBACK_SPECIALISATIONS
  );
  const [documents, setDocuments] = useState({});
  const [piExpiryDate, setPiExpiryDate] = useState("");
  const [uploadingType, setUploadingType] = useState(null);

  const [feeConfig, setFeeConfig] = useState(null);
  const [payment, setPayment] = useState({
    transferDate: "",
    referenceNumber: "",
    receiptName: "",
    receiptFilePath: "",
  });
  const [receiptFile, setReceiptFile] = useState(null);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isResubmitting, setIsResubmitting] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.replace("/");
      return;
    }

    const storedUser = getAuthUser();

    async function hydrate() {
      try {
        const [statusRes, draftRes, categoriesRes, feeRes] =
          await Promise.allSettled([
            getOnboardingStatus(),
            getOnboardingDraft(),
            getLoanCategories(),
            getJoiningFeeConfig(),
          ]);

        if (storedUser) {
          setBroker(storedUser);
          setPersonal((prev) => ({
            ...prev,
            fullName: storedUser.fullName || prev.fullName,
            email: storedUser.email || prev.email,
          }));
        }

        if (statusRes.status === "fulfilled" && statusRes.value?.data) {
          const sd = statusRes.value.data;
          setStatusData(sd);
          const b = sd.broker || storedUser;
          if (b) setBroker(b);

          const st = sd.onboardingStatus || b?.onboardingStatus || "not_started";
          setOnboardingStatus(st);

          if (b?.status === "active" && st === "approved") {
            // show approved welcome screen
          } else if (sd.currentOnboardingStep || b?.currentOnboardingStep) {
            setCurrentStep(
              Number(sd.currentOnboardingStep || b?.currentOnboardingStep) || 1
            );
          }
        }

        if (draftRes.status === "fulfilled" && draftRes.value?.data) {
          const d = draftRes.value.data;
          if (d.personal) {
            setPersonal((prev) => ({
              ...prev,
              ...d.personal,
              email: d.personal.email || storedUser?.email || prev.email,
              idType: d.personal.idType || "driver_licence",
            }));
          }
          if (d.business) {
            setBusiness((prev) => ({
              ...prev,
              ...d.business,
              businessStructure: d.business.businessStructure || "company",
              state: d.business.state || "VIC",
            }));
          }
          if (d.professional) {
            setProfessional((prev) => ({
              ...prev,
              ...d.professional,
              industryAssociation:
                d.professional.industryAssociation || "MFAA",
              yearsOfExperience:
                d.professional.yearsOfExperience || "5 – 10 years",
              specialisationIds: Array.isArray(d.professional.specialisationIds)
                ? d.professional.specialisationIds
                : [],
            }));
          }
          if (Array.isArray(d.documents)) {
            const map = {};
            d.documents.forEach((item) => {
              if (!item?.documentType) return;
              // Draft returns slot objects with { documentType, status, document: null | {...} }
              const uploadedDoc =
                "document" in item ? item.document : item;
              if (uploadedDoc) {
                map[item.documentType] = uploadedDoc;
                if (
                  item.documentType === "pi_insurance" &&
                  uploadedDoc.expiryDate
                ) {
                  setPiExpiryDate(uploadedDoc.expiryDate.slice(0, 10));
                }
              }
            });
            setDocuments(map);
          }
          if (d.joiningFeeConfig) {
            setFeeConfig(d.joiningFeeConfig);
          }
          const latestPay =
            d.latestPayment ||
            (Array.isArray(d.joiningFeePayments) &&
            d.joiningFeePayments.length > 0
              ? d.joiningFeePayments[0]
              : null);
          if (latestPay) {
            setPayment({
              transferDate: latestPay.transferDate
                ? latestPay.transferDate.slice(0, 10)
                : "",
              referenceNumber: latestPay.referenceNumber || "",
              receiptName:
                latestPay.originalFileName ||
                latestPay.receiptFileName ||
                "",
              receiptFilePath: latestPay.receiptFilePath || "",
            });
          }
        }

        if (
          categoriesRes.status === "fulfilled" &&
          Array.isArray(categoriesRes.value?.data) &&
          categoriesRes.value.data.length > 0
        ) {
          setSpecialisations(
            categoriesRes.value.data.map((c) => ({
              id: c.id,
              name: c.name || c.title,
            }))
          );
        }

        if (feeRes.status === "fulfilled" && feeRes.value?.data) {
          setFeeConfig(feeRes.value.data);
        }
      } catch (err) {
        toast.error(err?.message || "Failed to load onboarding data.");
      } finally {
        setIsLoading(false);
      }
    }

    hydrate();
  }, [router, toast]);

  const handleSaveDraft = async (redirectAfter = false) => {
    setIsSavingDraft(true);
    try {
      await saveOnboardingDraft({
        currentStep,
        personal,
        business,
        professional,
      });
      toast.success("Progress saved as draft.");
      if (redirectAfter) {
        clearAuthSession();
        router.push("/");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to save draft.");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleStep1Next = async () => {
    const nextErrors = {};
    if (!personal.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!personal.phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!personal.residentialAddress.trim())
      nextErrors.residentialAddress = "Residential address is required.";
    if (!personal.dob) nextErrors.dob = "Date of birth is required.";
    if (!personal.idType) nextErrors.idType = "ID type is required.";
    if (!personal.idNumber.trim()) nextErrors.idNumber = "ID number is required.";
    if (!personal.idExpiryDate)
      nextErrors.idExpiryDate = "Expiry date is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await saveOnboardingStep(1, {
        fullName: personal.fullName.trim(),
        phone: personal.phone.trim(),
        residentialAddress: personal.residentialAddress.trim(),
        dob: personal.dob,
        idType: personal.idType,
        idNumber: personal.idNumber.trim(),
        idExpiryDate: personal.idExpiryDate,
      });
      setCurrentStep(2);
    } catch (err) {
      toast.error(err?.message || "Failed to save personal details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep2Next = async () => {
    const nextErrors = {};
    if (!business.companyName.trim())
      nextErrors.companyName = "Business name is required.";
    if (!business.abn.trim()) nextErrors.abn = "ABN is required.";
    if (!business.businessStructure)
      nextErrors.businessStructure = "Business structure is required.";
    if (!business.businessPhone.trim())
      nextErrors.businessPhone = "Business phone is required.";
    if (!business.streetAddress.trim())
      nextErrors.streetAddress = "Street address is required.";
    if (!business.suburb.trim()) nextErrors.suburb = "Suburb is required.";
    if (!business.state) nextErrors.state = "State is required.";
    if (!business.postcode.trim()) nextErrors.postcode = "Postcode is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await saveOnboardingStep(2, {
        companyName: business.companyName.trim(),
        abn: business.abn.trim(),
        acn: business.acn.trim() || undefined,
        businessStructure: business.businessStructure,
        businessPhone: business.businessPhone.trim(),
        website: business.website.trim() || undefined,
        streetAddress: business.streetAddress.trim(),
        suburb: business.suburb.trim(),
        state: business.state,
        postcode: business.postcode.trim(),
      });
      setCurrentStep(3);
    } catch (err) {
      toast.error(err?.message || "Failed to save business details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep3Next = async () => {
    const nextErrors = {};
    if (!professional.aclOrCrnNumber.trim())
      nextErrors.aclOrCrnNumber = "Credit Licence / ACR Number is required.";
    if (!professional.aggregatorName.trim())
      nextErrors.aggregatorName = "Licensee name is required.";
    if (!professional.licenceExpiryDate)
      nextErrors.licenceExpiryDate = "Licence expiry date is required.";
    if (!professional.industryAssociation)
      nextErrors.industryAssociation = "Industry association is required.";
    if (!professional.membershipNumber.trim())
      nextErrors.membershipNumber = "Membership number is required.";
    if (!professional.yearsOfExperience)
      nextErrors.yearsOfExperience = "Years of experience is required.";
    if (!professional.specialisationIds?.length)
      nextErrors.specialisationIds = "Select at least one specialisation.";
    if (!professional.bio.trim()) nextErrors.bio = "Short bio is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await saveOnboardingStep(3, {
        aclOrCrnNumber: professional.aclOrCrnNumber.trim(),
        aggregatorName: professional.aggregatorName.trim(),
        licenceExpiryDate: professional.licenceExpiryDate,
        industryAssociation: professional.industryAssociation,
        membershipNumber: professional.membershipNumber.trim(),
        yearsOfExperience: professional.yearsOfExperience,
        specialisationIds: professional.specialisationIds,
        bio: professional.bio.trim(),
      });
      setCurrentStep(4);
    } catch (err) {
      toast.error(err?.message || "Failed to save professional details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDocumentUpload = async (docType, file) => {
    if (docType === "pi_insurance" && !piExpiryDate) {
      toast.error("Please select the Policy Expiry Date before uploading.");
      return;
    }
    setUploadingType(docType);
    try {
      const res = await uploadOnboardingDocument({
        documentType: docType,
        file,
        expiryDate: docType === "pi_insurance" ? piExpiryDate : undefined,
      });
      const uploaded = res?.data || {};
      setDocuments((prev) => ({
        ...prev,
        [docType]: {
          documentType: docType,
          fileName: file.name,
          fileSize: file.size,
          ...uploaded,
          previewUrl:
            uploaded.fileUrl ||
            uploaded.url ||
            uploaded.documentUrl ||
            URL.createObjectURL(file),
        },
      }));
      toast.success("Document uploaded successfully.");
    } catch (err) {
      toast.error(err?.message || "Document upload failed.");
    } finally {
      setUploadingType(null);
    }
  };

  const handleDocumentDelete = async (docType) => {
    try {
      await deleteOnboardingDocument(docType);
      setDocuments((prev) => {
        const next = { ...prev };
        delete next[docType];
        return next;
      });
      toast.success("Document removed.");
    } catch (err) {
      toast.error(err?.message || "Failed to remove document.");
    }
  };

  const handleStep4Next = () => {
    const requiredDocs = [
      "photo_id",
      "credit_licence",
      "association_certificate",
      "pi_insurance",
    ];
    const missing = requiredDocs.filter((type) => !documents[type]);
    if (missing.length > 0) {
      toast.error("Please upload all 4 required documents before continuing.");
      return;
    }
    setCurrentStep(5);
  };

  const handleFinalSubmit = async () => {
    const nextErrors = {};
    if (!payment.transferDate)
      nextErrors.transferDate = "Transfer date is required.";
    if (!payment.referenceNumber.trim())
      nextErrors.referenceNumber = "Transaction reference is required.";
    if (!receiptFile && !payment.receiptName)
      nextErrors.receipt = "Please upload your payment receipt.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      if (receiptFile) {
        await uploadJoiningFeeProof({
          transferDate: payment.transferDate,
          referenceNumber: payment.referenceNumber.trim(),
          receipt: receiptFile,
          amount: feeConfig?.amount ?? 400,
          currency: feeConfig?.currency || "AUD",
        });
      }

      if (editingFromActionRequired) {
        await resubmitOnboarding();
        setEditingFromActionRequired(false);
      } else {
        await submitOnboarding();
      }

      toast.success("Application submitted for review!");
      setOnboardingStatus("under_review");
    } catch (err) {
      toast.error(err?.message || "Failed to submit application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResubmit = async () => {
    setIsResubmitting(true);
    try {
      await resubmitOnboarding();
      toast.success("Application resubmitted for review!");
      setOnboardingStatus("under_review");
    } catch (err) {
      toast.error(err?.message || "Failed to resubmit application.");
    } finally {
      setIsResubmitting(false);
    }
  };

  const handleSignOut = () => {
    clearAuthSession();
    router.push("/");
  };

  const showStatusView =
    !editingFromActionRequired &&
    ["under_review", "action_required", "approved", "rejected"].includes(
      onboardingStatus
    );

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans flex flex-col">
      <OnboardingHeader
        onSaveAndExit={() =>
          showStatusView ? handleSignOut() : handleSaveDraft(true)
        }
        isSaving={isSavingDraft}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {isLoading ? (
          <div className="py-24 text-center text-sm text-text-primary">
            Loading your onboarding profile...
          </div>
        ) : showStatusView ? (
          <OnboardingStatusView
            status={onboardingStatus}
            broker={broker}
            statusData={statusData}
            onGoToStep={(step) => {
              setEditingFromActionRequired(true);
              setCurrentStep(step);
            }}
            onResubmit={handleResubmit}
            onSignOut={handleSignOut}
            isResubmitting={isResubmitting}
          />
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
                Complete your broker profile
              </h1>
              <p className="text-sm text-text-primary mt-1">
                {STEP_SUBTITLES[currentStep]}
              </p>
            </div>

            <OnboardingStepper
              currentStep={currentStep}
              onStepClick={(step) => setCurrentStep(step)}
            />

            {currentStep === 1 && (
              <Step1Personal
                data={personal}
                onChange={(k, v) => {
                  setPersonal((prev) => ({ ...prev, [k]: v }));
                  if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
                }}
                errors={errors}
                onSaveDraft={() => handleSaveDraft(false)}
                onNext={handleStep1Next}
                isSubmitting={isSubmitting}
                isSavingDraft={isSavingDraft}
              />
            )}

            {currentStep === 2 && (
              <Step2Business
                data={business}
                onChange={(k, v) => {
                  setBusiness((prev) => ({ ...prev, [k]: v }));
                  if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
                }}
                errors={errors}
                onPrevious={() => setCurrentStep(1)}
                onSaveDraft={() => handleSaveDraft(false)}
                onNext={handleStep2Next}
                isSubmitting={isSubmitting}
                isSavingDraft={isSavingDraft}
              />
            )}

            {currentStep === 3 && (
              <Step3Professional
                data={professional}
                onChange={(k, v) => {
                  setProfessional((prev) => ({ ...prev, [k]: v }));
                  if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
                }}
                specialisations={specialisations}
                errors={errors}
                onPrevious={() => setCurrentStep(2)}
                onSaveDraft={() => handleSaveDraft(false)}
                onNext={handleStep3Next}
                isSubmitting={isSubmitting}
                isSavingDraft={isSavingDraft}
              />
            )}

            {currentStep === 4 && (
              <Step4Documents
                documents={documents}
                piExpiryDate={piExpiryDate}
                onPiExpiryChange={setPiExpiryDate}
                onUpload={handleDocumentUpload}
                onDelete={handleDocumentDelete}
                uploadingType={uploadingType}
                onPrevious={() => setCurrentStep(3)}
                onSaveDraft={() => handleSaveDraft(false)}
                onNext={handleStep4Next}
                isSavingDraft={isSavingDraft}
              />
            )}

            {currentStep === 5 && (
              <Step5JoiningFee
                feeConfig={feeConfig}
                payment={payment}
                onChange={(k, v) => {
                  setPayment((prev) => ({ ...prev, [k]: v }));
                  if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
                }}
                receiptFile={receiptFile}
                onReceiptSelect={(file) => {
                  setReceiptFile(file);
                  if (errors.receipt) {
                    setErrors((prev) => ({ ...prev, receipt: "" }));
                  }
                }}
                errors={errors}
                onPrevious={() => setCurrentStep(4)}
                onSaveDraft={() => handleSaveDraft(false)}
                onSubmit={handleFinalSubmit}
                isSubmitting={isSubmitting}
                isSavingDraft={isSavingDraft}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
