"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Info } from "lucide-react";
import Steps from "./Steps";
import PersonalDetails from "./PersonalDetails";
import IncomeAssets from "./IncomeAssets";
import ExpenseLiabilities from "./ExpenseLiabilities";
import NeedsObjective from "./NeedsObjective";
import Documents from "./Documents";
import LenderSelection from "./LenderSelection";
import {
  LeaveWithoutSavingModal,
  ScenarioCreatedSuccess,
  SubmitScenarioModal,
} from "./ScenarioModals";
import { useToast } from "@/components/ui/ToastProvider";
import {
  deleteScenarioDocument,
  findOrCreateScenarioCustomer,
  getPublicLoanCategories,
  getScenarioDraft,
  saveScenarioDraft,
  saveScenarioStep,
  searchScenarioCustomers,
  submitScenario,
  uploadScenarioDocument,
} from "@/lib/api/loanScenarios";

function CreateScenarioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDraftId = searchParams?.get("draftId");
  const { toast } = useToast();
  const [personalDetails, setPersonalDetails] = useState({
    loanAmount: "",
    loanType: "",
    citizenshipStatus: "",
    applyingAs: "",
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    currentAddress: "",
    currentAddressStatus: "",
    currentLandlord: "",
    currentRent: "",
    currentLivingDate: "",
    previousAddress: "",
    previousAddressStatus: "",
    previousLandlord: "",
    previousRent: "",
    previousLivingDate: "",
    maritalStatus: "",
    dependents: "",
    accountantName: "",
    accountantPhone: "",
    accountantEmail: "",
  });

  const [incomeAssets, setIncomeAssets] = useState({
    employmentStatus: "",
    occupation: "",
    employerName: "",
    employerPhone: "",
    jobStartDate: "",
    incomeAfterTax: "",
    hasOtherIncome: "No",
    otherIncomeSource: "",
    otherOccupation: "",
    otherEmployerName: "",
    otherEmployerPhone: "",
    otherJobStartDate: "",
    realEstateValue: "",
    superannuation: "",
    vehicleValue: "",
    homeContentsValue: "",
  });

  const [expenseLiabilities, setExpenseLiabilities] = useState({
    monthlyRentShare: "",
    monthlyLivingExpenses: "",
    monthlyUtilityExpenses: "",
    hasCreditCard: "No",
    creditCardProvider: "",
    creditCardLimit: "",
    creditCardOwing: "",
    hasOtherLoan: "No",
    otherLoanAmount: "",
    otherLoanRepayment: "",
  });

  const [needsObjectives, setNeedsObjectives] = useState({
    anticipateChanges: "No",
    anticipateChangesComment: "",
    financialExperience: "Low",
    hasEmergencyFund: "No",
    emergencyFundComment: "",
    hasRepaymentProblems: "No",
    repaymentProblemsComment: "",
    hasUnsatisfiedJudgments: "No",
    unsatisfiedJudgmentsComment: "",
  });

  const [documents, setDocuments] = useState({
    driverLicenseFront: null,
    driverLicenseRear: null,
    medicareOrPassport: null,
    lastPayslip: null,
    secondLastPayslip: null,
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [draftId, setDraftId] = useState(null);
  const [customerId, setCustomerId] = useState(null);
  const [existingCustomer, setExistingCustomer] = useState(null);
  const [isSearchingCustomer, setIsSearchingCustomer] = useState(false);
  const searchTimerRef = useRef(null);
  const [selectedLender, setSelectedLender] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loanCategories, setLoanCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await getPublicLoanCategories();
        if (cancelled) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : res?.data?.categories || res?.data?.items || [];
        setLoanCategories(list);
        if (list.length > 0) {
          setSelectedCategoryId((prev) => prev || list[0].publicId || list[0].id);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [createdScenario, setCreatedScenario] = useState(null);
  const [uploadingField, setUploadingField] = useState(null);

  useEffect(() => {
    if (!urlDraftId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getScenarioDraft({ draftId: urlDraftId });
        if (cancelled || !res?.data) return;
        const d = res.data;
        setDraftId(d.draftPublicId || d.publicId || d.id || d.draftId || urlDraftId);
        if (d.loanCategoryId) setSelectedCategoryId(d.loanCategoryId);
        if (d.currentStep) setCurrentStep(Number(d.currentStep));
        if (d.personalDetails) {
          const pd = d.personalDetails.personalDetails || d.personalDetails;
          setPersonalDetails((prev) => ({ ...prev, ...pd }));
        }
        if (d.incomeAndAssets) {
          setIncomeAssets((prev) => ({ ...prev, ...d.incomeAndAssets }));
        }
        if (d.expensesLiabilities) {
          setExpenseLiabilities((prev) => ({
            ...prev,
            ...d.expensesLiabilities,
          }));
        }
        if (d.needsObjectives) {
          setNeedsObjectives((prev) => ({ ...prev, ...d.needsObjectives }));
        }
        if (d.documents && typeof d.documents === "object") {
          if (Array.isArray(d.documents)) {
            const docMap = {};
            d.documents.forEach((doc) => {
              if (doc?.documentType) docMap[doc.documentType] = doc;
            });
            setDocuments((prev) => ({ ...prev, ...docMap }));
          } else {
            setDocuments((prev) => ({ ...prev, ...d.documents }));
          }
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load scenario draft.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [urlDraftId, toast]);

  const handleUploadDocument = async (documentType, file) => {
    setUploadingField(documentType);
    try {
      const res = await uploadScenarioDocument({
        documentType,
        file,
        ...(draftId ? { draftId } : {}),
      });
      if (res?.data?.draftPublicId || res?.data?.draftId) {
        setDraftId(res.data.draftPublicId || res.data.draftId);
      }
      setDocuments((prev) => ({
        ...prev,
        [documentType]: res?.data?.document ||
          res?.data || {
            documentType,
            originalFileName: file.name,
            fileSize: file.size,
          },
      }));
      setErrors((prev) => ({ ...prev, [documentType]: undefined }));
      toast.success("Document uploaded.");
    } catch (err) {
      toast.error(err?.message || "Failed to upload document.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleDeleteDocument = async (documentType) => {
    try {
      await deleteScenarioDocument(
        documentType,
        draftId ? { draftId } : {}
      );
      setDocuments((prev) => ({ ...prev, [documentType]: null }));
      toast.success("Document removed.");
    } catch (err) {
      toast.error(err?.message || "Failed to remove document.");
    }
  };

  const validateStep = () => {
    const newErrors = {};
    if (currentStep === 1) {
      if (!personalDetails.loanAmount) newErrors.loanAmount = "Required field";
      if (!personalDetails.loanType) newErrors.loanType = "Required field";
      if (!personalDetails.citizenshipStatus)
        newErrors.citizenshipStatus = "Required field";
      if (!personalDetails.applyingAs) newErrors.applyingAs = "Required field";
      if (!personalDetails.fullName) newErrors.fullName = "Required field";
      if (!personalDetails.email) newErrors.email = "Required field";
      if (!personalDetails.phone) newErrors.phone = "Required field";
      if (!personalDetails.dob) newErrors.dob = "Required field";
      if (!personalDetails.currentAddress)
        newErrors.currentAddress = "Required field";
      if (!personalDetails.currentAddressStatus)
        newErrors.currentAddressStatus = "Required field";
      if (!personalDetails.currentLandlord)
        newErrors.currentLandlord = "Required field";
      if (!personalDetails.currentRent)
        newErrors.currentRent = "Required field";
      if (!personalDetails.currentLivingDate)
        newErrors.currentLivingDate = "Required field";
      if (!personalDetails.previousAddress)
        newErrors.previousAddress = "Required field";
      if (!personalDetails.previousAddressStatus)
        newErrors.previousAddressStatus = "Required field";
      if (!personalDetails.previousLandlord)
        newErrors.previousLandlord = "Required field";
      if (!personalDetails.previousRent)
        newErrors.previousRent = "Required field";
      if (!personalDetails.previousLivingDate)
        newErrors.previousLivingDate = "Required field";
      if (!personalDetails.maritalStatus)
        newErrors.maritalStatus = "Required field";
      if (!personalDetails.dependents) newErrors.dependents = "Required field";
    } else if (currentStep === 2) {
      if (!incomeAssets.employmentStatus)
        newErrors.employmentStatus = "Required field";
      if (!incomeAssets.occupation) newErrors.occupation = "Required field";
      if (!incomeAssets.employerName) newErrors.employerName = "Required field";
      if (!incomeAssets.employerPhone)
        newErrors.employerPhone = "Required field";
      if (!incomeAssets.jobStartDate) newErrors.jobStartDate = "Required field";
      if (!incomeAssets.incomeAfterTax)
        newErrors.incomeAfterTax = "Required field";
      if (incomeAssets.hasOtherIncome === "Yes") {
        if (!incomeAssets.otherIncomeSource)
          newErrors.otherIncomeSource = "Required field";
        if (!incomeAssets.otherOccupation)
          newErrors.otherOccupation = "Required field";
        if (!incomeAssets.otherEmployerName)
          newErrors.otherEmployerName = "Required field";
        if (!incomeAssets.otherEmployerPhone)
          newErrors.otherEmployerPhone = "Required field";
        if (!incomeAssets.otherJobStartDate)
          newErrors.otherJobStartDate = "Required field";
      }
      if (!incomeAssets.realEstateValue)
        newErrors.realEstateValue = "Required field";
      if (!incomeAssets.superannuation)
        newErrors.superannuation = "Required field";
      if (!incomeAssets.vehicleValue) newErrors.vehicleValue = "Required field";
      if (!incomeAssets.homeContentsValue)
        newErrors.homeContentsValue = "Required field";
    } else if (currentStep === 3) {
      if (!expenseLiabilities.monthlyRentShare)
        newErrors.monthlyRentShare = "Required field";
      if (!expenseLiabilities.monthlyLivingExpenses)
        newErrors.monthlyLivingExpenses = "Required field";
      if (!expenseLiabilities.monthlyUtilityExpenses)
        newErrors.monthlyUtilityExpenses = "Required field";
      if (expenseLiabilities.hasCreditCard === "Yes") {
        if (!expenseLiabilities.creditCardProvider)
          newErrors.creditCardProvider = "Required field";
        if (!expenseLiabilities.creditCardLimit)
          newErrors.creditCardLimit = "Required field";
        if (!expenseLiabilities.creditCardOwing)
          newErrors.creditCardOwing = "Required field";
      }
      if (expenseLiabilities.hasOtherLoan === "Yes") {
        if (!expenseLiabilities.otherLoanAmount)
          newErrors.otherLoanAmount = "Required field";
        if (!expenseLiabilities.otherLoanRepayment)
          newErrors.otherLoanRepayment = "Required field";
      }
    } else if (currentStep === 4) {
      if (!needsObjectives.financialExperience)
        newErrors.financialExperience = "Required field";
      if (
        needsObjectives.anticipateChanges === "Yes" &&
        !needsObjectives.anticipateChangesComment
      )
        newErrors.anticipateChangesComment = "Required field";
      if (
        needsObjectives.hasEmergencyFund === "Yes" &&
        !needsObjectives.emergencyFundComment
      )
        newErrors.emergencyFundComment = "Required field";
      if (
        needsObjectives.hasRepaymentProblems === "Yes" &&
        !needsObjectives.repaymentProblemsComment
      )
        newErrors.repaymentProblemsComment = "Required field";
      if (
        needsObjectives.hasUnsatisfiedJudgments === "Yes" &&
        !needsObjectives.unsatisfiedJudgmentsComment
      )
        newErrors.unsatisfiedJudgmentsComment = "Required field";
    } else if (currentStep === 5) {
      if (!documents.driverLicenseFront)
        newErrors.driverLicenseFront = "Required field";
      if (!documents.driverLicenseRear)
        newErrors.driverLicenseRear = "Required field";
      if (!documents.medicareOrPassport)
        newErrors.medicareOrPassport = "Required field";
      if (!documents.lastPayslip) newErrors.lastPayslip = "Required field";
      if (!documents.secondLastPayslip)
        newErrors.secondLastPayslip = "Required field";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const triggerCustomerSearch = (params) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(async () => {
      setIsSearchingCustomer(true);
      try {
        const res = await searchScenarioCustomers(params);
        if (res?.exists && res?.data) {
          const c = res.data;
          setExistingCustomer(c);
          setCustomerId(c.id);
          setPersonalDetails((prev) => ({
            ...prev,
            fullName: c.fullName || prev.fullName,
            email: c.email || prev.email,
            phone: c.phone || prev.phone,
            dob: c.dob ? c.dob.slice(0, 10) : prev.dob,
          }));
        } else {
          setExistingCustomer(null);
          setCustomerId(null);
        }
      } catch {
        setExistingCustomer(null);
        setCustomerId(null);
      } finally {
        setIsSearchingCustomer(false);
      }
    }, 450);
  };

  const handleEmailSearch = (emailVal) => {
    const trimmed = emailVal.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setExistingCustomer(null);
      setCustomerId(null);
      return;
    }
    triggerCustomerSearch({ email: trimmed });
  };

  const handleQuerySearch = (qVal) => {
    const trimmed = qVal.trim();
    if (trimmed.length < 2) return;
    triggerCustomerSearch({ q: trimmed });
  };

  const ensureCustomerId = async () => {
    if (customerId) return customerId;
    if (!personalDetails.email?.trim() || !personalDetails.fullName?.trim()) {
      return null;
    }
    const res = await findOrCreateScenarioCustomer({
      fullName: personalDetails.fullName.trim(),
      email: personalDetails.email.trim(),
      phone: personalDetails.phone?.trim() || "",
      dob: personalDetails.dob || undefined,
      countryId: 14,
      countryCode: "+61",
    });
    const cid = res?.data?.publicId || res?.data?.id || res?.data?.customer?.publicId || res?.data?.customer?.id || null;
    if (cid) setCustomerId(cid);
    return cid;
  };

  const toNum = (v) => {
    if (v === "" || v === null || v === undefined) return 0;
    const n = Number(String(v).replace(/[^0-9.-]/g, ""));
    return Number.isNaN(n) ? 0 : n;
  };

  const buildPersonalDetailsPayload = () => ({
    loanAmount: toNum(personalDetails.loanAmount),
    typeOfHomeLoan: personalDetails.loanType,
    citizenshipStatus: personalDetails.citizenshipStatus,
    whoIsApplying: personalDetails.applyingAs,
    currentAddress: personalDetails.currentAddress,
    currentAddressStatus: personalDetails.currentAddressStatus,
    ...(personalDetails.currentAddressStatus === "renting"
      ? {
          landlordName: personalDetails.currentLandlord,
          monthlyRent: toNum(personalDetails.currentRent),
        }
      : {}),
    currentAddressStartDate: personalDetails.currentLivingDate,
    previousAddress: personalDetails.previousAddress,
    previousAddressStatus: personalDetails.previousAddressStatus,
    ...(personalDetails.previousAddressStatus === "renting"
      ? {
          prevLandlordName: personalDetails.previousLandlord,
          prevMonthlyRent: toNum(personalDetails.previousRent),
        }
      : {}),
    prevAddressStartDate: personalDetails.previousLivingDate,
    maritalStatus: personalDetails.maritalStatus,
    dependentsCount: toNum(personalDetails.dependents),
    accountantName: personalDetails.accountantName,
    accountantPhone: personalDetails.accountantPhone,
    accountantEmail: personalDetails.accountantEmail,
  });

  const buildIncomeAssetsPayload = () => {
    const hasOther = incomeAssets.hasOtherIncome === "Yes";
    return {
      employmentStatus: incomeAssets.employmentStatus,
      occupation: incomeAssets.occupation,
      employerName: incomeAssets.employerName,
      employerPhone: incomeAssets.employerPhone,
      jobStartDate: incomeAssets.jobStartDate,
      incomeAfterTaxPerWeek: toNum(incomeAssets.incomeAfterTax),
      hasOtherIncome: hasOther,
      ...(hasOther
        ? {
            incomeSource: incomeAssets.otherIncomeSource,
            additionalOccupation: incomeAssets.otherOccupation,
            additionalEmployerName: incomeAssets.otherEmployerName,
            additionalEmployerPhone: incomeAssets.otherEmployerPhone,
            additionalJobStartDate: incomeAssets.otherJobStartDate,
          }
        : {}),
      realEstateValue: toNum(incomeAssets.realEstateValue),
      superannuationValue: toNum(incomeAssets.superannuation),
      vehiclesValue: toNum(incomeAssets.vehicleValue),
      homeContentsValue: toNum(incomeAssets.homeContentsValue),
    };
  };

  const buildExpensesLiabilitiesPayload = () => {
    const hasCard = expenseLiabilities.hasCreditCard === "Yes";
    const hasLoan = expenseLiabilities.hasOtherLoan === "Yes";
    return {
      rentShare: toNum(expenseLiabilities.monthlyRentShare),
      foodEntertainmentClothing: toNum(expenseLiabilities.monthlyLivingExpenses),
      utilitiesInsuranceMobile: toNum(expenseLiabilities.monthlyUtilityExpenses),
      hasCreditCard: hasCard,
      ...(hasCard
        ? {
            creditCardProvider: expenseLiabilities.creditCardProvider,
            creditCardLimit: toNum(expenseLiabilities.creditCardLimit),
            combinedAmountOwed: toNum(expenseLiabilities.creditCardOwing),
          }
        : {}),
      hasOtherLoan: hasLoan,
      ...(hasLoan
        ? {
            otherLoanAmountOwed: toNum(expenseLiabilities.otherLoanAmount),
            otherLoanMonthlyRepayment: toNum(expenseLiabilities.otherLoanRepayment),
          }
        : {}),
    };
  };

  const buildNeedsObjectivesPayload = () => {
    const anticipate = needsObjectives.anticipateChanges === "Yes";
    const emergency = needsObjectives.hasEmergencyFund === "Yes";
    const problems = needsObjectives.hasRepaymentProblems === "Yes";
    const judgments = needsObjectives.hasUnsatisfiedJudgments === "Yes";
    return {
      anticipateChanges: anticipate,
      ...(anticipate ? { anticipateChangesComment: needsObjectives.anticipateChangesComment } : {}),
      financialExperience: (needsObjectives.financialExperience || "medium").toLowerCase(),
      hasEmergencyFund: emergency,
      ...(emergency ? { emergencyFundComment: needsObjectives.emergencyFundComment } : {}),
      hadRepaymentProblems: problems,
      ...(problems ? { repaymentProblemsComment: needsObjectives.repaymentProblemsComment } : {}),
      hasUnsatisfiedJudgments: judgments,
      ...(judgments ? { unsatisfiedJudgmentsComment: needsObjectives.unsatisfiedJudgmentsComment } : {}),
    };
  };

  const handleNext = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    try {
      let activeCustomerId = customerId;
      if (currentStep === 1) {
        activeCustomerId = await ensureCustomerId();
        const res = await saveScenarioStep(1, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          ...(selectedCategoryId ? { loanCategoryId: selectedCategoryId } : {}),
          personalDetails: buildPersonalDetailsPayload(),
        });
        if (res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id) {
          setDraftId(res.data.draftPublicId || res.data.draftId || res.data.id);
        }
      } else if (currentStep === 2) {
        const res = await saveScenarioStep(2, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          incomeAndAssets: buildIncomeAssetsPayload(),
        });
        if (res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id) {
          setDraftId(res.data.draftPublicId || res.data.draftId || res.data.id);
        }
      } else if (currentStep === 3) {
        const res = await saveScenarioStep(3, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          expensesLiabilities: buildExpensesLiabilitiesPayload(),
        });
        if (res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id) {
          setDraftId(res.data.draftPublicId || res.data.draftId || res.data.id);
        }
      } else if (currentStep === 4) {
        const res = await saveScenarioStep(4, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          needsObjectives: buildNeedsObjectivesPayload(),
        });
        if (res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id) {
          setDraftId(res.data.draftPublicId || res.data.draftId || res.data.id);
        }
      }

      setCurrentStep((prev) => Math.min(6, prev + 1));
      setErrors({});
    } catch (err) {
      toast.error(err?.message || `Failed to save step ${currentStep}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    setErrors({});
  };

  const handleSubmit = () => {
    if (validateStep()) {
      // wire up to API later
      console.log({
        personalDetails,
        incomeAssets,
        expenseLiabilities,
        needsObjectives,
        documents,
      });
      alert("Scenario created successfully!");
    }
  };

  const getNextText = () => {
    if (currentStep === 1) return "Next Income & Assets";
    if (currentStep === 2) return "Next Expense & Liabilities";
    if (currentStep === 3) return "Next Needs & Objectives";
    if (currentStep === 4) return "Next Documents";
    return "Next Step";
  };

  if (createdScenario) {
    return (
      <ScenarioCreatedSuccess
        scenarioCode={createdScenario.code}
        customerName={personalDetails.fullName || "Customer"}
        loanType={
          selectedProduct?.loanCategory?.name ||
          selectedProduct?.name ||
          "Home Loan"
        }
        lenderName={selectedLender?.name}
        productName={
          selectedProduct?.loanCategory?.name || selectedProduct?.name
        }
        amount={personalDetails.loanAmount}
        onCreateAnother={() => {
          setCreatedScenario(null);
          setCurrentStep(1);
          setDraftId(null);
          setSelectedLender(null);
          setSelectedProduct(null);
          setSelectedCategoryId(null);
        }}
      />
    );
  }

  return (
    <div>
      {/* Top Select Loan Type Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8">
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Select Loan Type<span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <select
              value={selectedCategoryId || ""}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="appearance-none w-full bg-[#f8f9fa] border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer focus:border-primary"
            >
              <option value="" disabled>
                Select Loan Type
              </option>
              {loanCategories.map((cat) => (
                <option key={cat.publicId || cat.id} value={cat.publicId || cat.id}>
                  {cat.name || cat.title}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#eef4ff] border border-blue-100 rounded-xl p-4 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-text-primary leading-relaxed">
            The information you provide will help us match the best lenders and
            products for your customer
          </p>
        </div>
      </div>

      <Steps currentStep={currentStep} />

      {currentStep === 1 && (
        <div className="w-full mt-8">
          <PersonalDetails
            data={personalDetails}
            errors={errors}
            onChange={setPersonalDetails}
            existingCustomer={existingCustomer}
            isSearchingCustomer={isSearchingCustomer}
            onEmailSearch={handleEmailSearch}
            onQuerySearch={handleQuerySearch}
          />
        </div>
      )}

      {currentStep === 2 && (
        <div className="w-full mt-8">
          <IncomeAssets
            data={incomeAssets}
            errors={errors}
            onChange={setIncomeAssets}
          />
        </div>
      )}

      {currentStep === 3 && (
        <div className="w-full mt-8">
          <ExpenseLiabilities
            data={expenseLiabilities}
            errors={errors}
            onChange={setExpenseLiabilities}
          />
        </div>
      )}

      {currentStep === 4 && (
        <div className="w-full mt-8">
          <NeedsObjective
            data={needsObjectives}
            errors={errors}
            onChange={setNeedsObjectives}
          />
        </div>
      )}

      {currentStep === 5 && (
        <div className="w-full mt-8">
          <Documents
            data={documents}
            errors={errors}
            onChange={setDocuments}
            onUpload={handleUploadDocument}
            onDelete={handleDeleteDocument}
            uploadingField={uploadingField}
          />
        </div>
      )}

      {currentStep === 6 && (
        <div className="w-full mt-8">
          <LenderSelection
            selectedLenderId={selectedLender?.id}
            selectedCategoryId={selectedCategoryId}
            onSelect={({ lender, product, loanCategoryId }) => {
              setSelectedLender(lender);
              setSelectedProduct(product);
              setSelectedCategoryId(loanCategoryId);
            }}
          />
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <button
          type="button"
          onClick={() => {
            if (currentStep === 1) {
              setShowLeaveModal(true);
            } else {
              handleBack();
            }
          }}
          className="flex items-center gap-2 border border-gray-200 text-text-dark font-semibold px-5 py-3 rounded-xl transition-colors hover:bg-gray-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />{" "}
          {currentStep === 1 ? "Cancel" : "Previous"}
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isSavingDraft}
            onClick={async () => {
              setIsSavingDraft(true);
              try {
                const cid = await ensureCustomerId();
                const res = await saveScenarioDraft({
                  ...(draftId ? { draftId } : {}),
                  ...(cid ? { customerId: cid } : {}),
                  ...(selectedCategoryId ? { loanCategoryId: selectedCategoryId } : {}),
                  ...(selectedLender?.publicId || selectedLender?.id
                    ? { lenderId: selectedLender.publicId || selectedLender.id }
                    : {}),
                  currentStep,
                  personalDetails: buildPersonalDetailsPayload(),
                  incomeAndAssets: buildIncomeAssetsPayload(),
                  expensesLiabilities: buildExpensesLiabilitiesPayload(),
                  needsObjectives: buildNeedsObjectivesPayload(),
                });
                if (res?.data?.draftPublicId || res?.data?.id || res?.data?.draftId) {
                  setDraftId(res.data.draftPublicId || res.data.id || res.data.draftId);
                }
                toast.success("Scenario saved as draft.");
              } catch (err) {
                toast.error(err?.message || "Failed to save draft.");
              } finally {
                setIsSavingDraft(false);
              }
            }}
            className="border border-primary text-primary font-semibold px-5 py-3 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSavingDraft ? "Saving..." : "Save as Draft"}
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 bg-[#596df2] text-white font-semibold px-5 py-3 rounded-xl hover:bg-[#4b5cdc] transition-colors cursor-pointer"
            >
              {currentStep === 5 ? "Next Select Lender" : getNextText()}{" "}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!selectedLender) {
                  toast.error("Please select a lender and product first.");
                  return;
                }
                setShowSubmitModal(true);
              }}
              className="flex items-center gap-2 bg-[#596df2] text-white font-semibold px-5 py-3 rounded-xl hover:bg-[#4b5cdc] transition-colors cursor-pointer"
            >
              Create Scenario <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <SubmitScenarioModal
        isOpen={showSubmitModal}
        customerName={personalDetails.fullName}
        loanType={
          selectedProduct?.loanCategory?.name ||
          selectedProduct?.name ||
          "Home Loan"
        }
        loanAmount={personalDetails.loanAmount}
        homeLoanType={personalDetails.loanType}
        lenderName={selectedLender?.name}
        productName={
          selectedProduct?.loanCategory?.name || selectedProduct?.name
        }
        uploadedDocsCount={Object.values(documents).filter(Boolean).length}
        totalDocsCount={5}
        consent={consent}
        onConsentChange={setConsent}
        onClose={() => setShowSubmitModal(false)}
        isSubmitting={isSubmitting}
        onSubmit={async () => {
          setIsSubmitting(true);
          try {
            const activeLenderId = selectedLender?.publicId || selectedLender?.id;
            if (activeLenderId && selectedCategoryId) {
              await saveScenarioStep(6, {
                ...(draftId ? { draftId } : {}),
                lenderId: activeLenderId,
                loanCategoryId: selectedCategoryId,
              });
            }
            const res = await submitScenario({
              ...(draftId ? { draftId } : {}),
              clientConsentConfirmed: consent,
            });
            setShowSubmitModal(false);
            setCreatedScenario({
              code:
                res?.data?.scenarioSerialNumber ||
                res?.data?.scenarioCode ||
                res?.data?.code ||
                `SCN ${res?.data?.id || 1025}`,
            });
            toast.success("Scenario created successfully!");
          } catch (err) {
            toast.error(err?.message || "Failed to submit scenario.");
          } finally {
            setIsSubmitting(false);
          }
        }}
      />

      {/* Leave Without Saving Modal */}
      <LeaveWithoutSavingModal
        isOpen={showLeaveModal}
        onStay={() => setShowLeaveModal(false)}
        onLeave={() => router.push("/dashboard/scenarios")}
        isSaving={isSavingDraft}
        onSaveDraft={async () => {
          setIsSavingDraft(true);
          try {
            await saveScenarioDraft({
              ...(draftId ? { draftId } : {}),
              currentStep,
              personalDetails,
              incomeAndAssets: incomeAssets,
              expensesLiabilities: expenseLiabilities,
              needsObjectives,
            });
            toast.success("Draft saved.");
            router.push("/dashboard/scenarios");
          } catch (err) {
            toast.error(err?.message || "Failed to save draft.");
          } finally {
            setIsSavingDraft(false);
          }
        }}
      />
    </div>
  );
}

export default function CreateScenarioPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-text-primary">Loading...</div>}>
      <CreateScenarioContent />
    </Suspense>
  );
}
